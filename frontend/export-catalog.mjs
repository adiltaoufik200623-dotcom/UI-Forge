// Run from frontend. Read the same modules and Vite globs as the gallery.
import { createServer } from "vite";
import { access, readFile, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";

const read = async (path) => JSON.parse(await readFile(path, "utf8"));
const vite = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
});
const rows = { categories: [], templates: [], components: [] };
const names = new Set();
const ids = [];
try {
  const { templates } = await vite.ssrLoadModule("/collection.js");
  const { websites } = await vite.ssrLoadModule("/websites/index.js");
  const { catalog } = await vite.ssrLoadModule("/catalog.js");
  const studios = await read("templates/studio.json");
  const studioPrompts = await read("../backend/premium/templates/studio-prompts.json").catch(() => ({ briefs: {} }));
  for (const item of [...templates, ...websites, ...catalog]) {
    const { id, name, slug, block, web, summary, batch } = item;
    const category = slug ? item.kind : item.type;
    names.add(category);
    ids.push(id);
    let source, cover;
    if (slug) {
      const first = slug === "first-snow";
      source = first ? "Intro.jsx" : (web ? "websites/" : "templates/") + slug + "/App.jsx";
      cover = first ? "stills/cover.webp" : web ? "websites/covers/" + slug + ".webp" : "templates/" + slug + "/cover.webp";
      const { format, feature, photos, brief, number } = item;
      const studioMeta = studios[slug] ? { ...studios[slug], ...(studioPrompts.briefs?.[slug] ? { brief: studioPrompts.briefs[slug] } : {}) } : {};
      const metadata = { number, format, feature, photos, brief, ...studioMeta };
      delete metadata.name;
      delete metadata.summary;
      delete metadata.kind;
      rows.templates.push([id, name, category, summary, web ? "2d" : "3d",
        Number(!!item.studio), Number(!!item.premium), source, cover, JSON.stringify(metadata)]);
    } else {
      source = block ? "blocks/" + block + ".jsx" : id === "portfolio-panel" ? "home/Dashboard.jsx" : "catalog.js";
      cover = block && item.cover ? "blocks/previews/" + block + ".webp" : null;
      const { bg, assets, reference } = item;
      rows.components.push([String(id), name, category, summary ?? null, batch ?? null,
        source, cover, JSON.stringify({ bg, assets, reference })]);
    }
    await access((item.premium ? "../backend/premium/" : "") + source);
    if (cover) await access(cover);
  }
} finally {
  await vite.close();
}
assert.equal(new Set(ids.map(String)).size, ids.length);
assert.deepEqual(ids.sort(), (await read("../backend/catalog.json")).sort());
rows.categories = [...names].sort().map((name) => [name]);

// Escape apostrophes by doubling them. Keep backslashes literal, including JSON escapes.
const literal = (value) => value === null ? "NULL" : typeof value === "number"
  ? String(value) : "'" + value.replaceAll("'", "''") + "'";
const columns = {
  categories: "name",
  templates: "id,name,category,summary,format,studio,premium,source_path,cover_path,metadata",
  components: "id,name,category,summary,batch,source_path,cover_path,metadata",
};
let sql = "";
sql += "\nSET @ui_previous_mode = @@SESSION.sql_mode;\nSET SESSION sql_mode = 'STRICT_ALL_TABLES,NO_BACKSLASH_ESCAPES';\nSTART TRANSACTION;\n";
for (const [table, records] of Object.entries(rows)) {
  const key = columns[table].split(",")[0];
  sql += "\nINSERT INTO " + table + " (" + columns[table] + ") VALUES\n";
  sql += records.map((row) => "(" + row.map(literal).join(", ") + ")").join(",\n");
  sql += "\nON DUPLICATE KEY UPDATE " + key + "=" + key + ";\n";
  console.log(table, records.length);
}
sql += "\nCOMMIT;\nSET SESSION sql_mode = @ui_previous_mode;\n";
await writeFile("../database/seed.sql",sql);
await writeFile("../database/ui_forge.sql",await readFile("../database/schema.sql","utf8")+sql);
