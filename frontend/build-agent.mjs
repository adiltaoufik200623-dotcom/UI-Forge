import { readFileSync, writeFileSync } from "node:fs";
import { parse } from "@babel/parser";
import { resolve } from "node:path";
import { build } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";
await build({
  root: resolve("agent"),
  configFile: false,
  plugins: [viteSingleFile()],
  build: {
    outDir: resolve("../backend/var/studio"),
    emptyOutDir: true,
    sourcemap: false,
  },
});

// Extract only literal markup and styles for the six legacy inline examples.
const source = parse(readFileSync("catalog.js", "utf8"), {
  sourceType: "module",
});
const entries = source.program.body
  .flatMap((n) => n.declarations || [])
  .find((n) => n.id.name === "entries").init.elements;
const snippets = entries.map((n) =>
  n.elements
    .slice(2)
    .map((v) => {
      if (v.type !== "StringLiteral") throw Error("Expected static snippet");
      return v.value;
    })
    .join("\n"),
);
writeFileSync(
  resolve("../backend/var/studio/snippets.json"),
  JSON.stringify(snippets),
);
