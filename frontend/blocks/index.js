import { authorizeExport } from "../membership";
import { includeAssets } from "../assets";
import { strToU8, zipSync } from "fflate";
import list from "./list.json";
import license from "./SHADCN-LICENSE.txt?raw";
import { dependencies } from "../package.json";

const pages = import.meta.glob("./*.jsx", { eager: true, import: "default" });
const source = import.meta.glob("./*.jsx", {
  eager: true,
  import: "default",
  query: "?raw",
});
const photos = import.meta.glob("./assets/*.webp", {
  eager: true,
  import: "default",
  query: "?inline",
});
const shots = import.meta.glob("./previews/*.webp", {
  eager: true,
  import: "default",
  query: "?inline",
});
const base =
  "https://github.com/shadcn-ui/ui/blob/main/apps/v4/registry/new-york-v4/examples/";
export const blocks = list.map((info, index) => {
  const { name, block, bg, summary, ref, assets } = info;
  const path = "./" + block + ".jsx",
    code = source[path];
  const reference = ref ? base + ref + "-demo.tsx" : "";
  const packages = [
    "react",
    "react-dom",
    "@fontsource-variable/geist",
    ...Object.keys(dependencies).filter(
      (d) =>
        code.includes('from "' + d + '"') || code.includes("from '" + d + "'"),
    ),
  ];
  const manifest = {
    name: "forge-" + block,
    private: true,
    type: "module",
    scripts: { dev: "vite", build: "vite build", preview: "vite preview" },
    dependencies: Object.fromEntries(packages.map((p) => [p, dependencies[p]])),
    devDependencies: { vite: dependencies.vite },
  };
  const css =
    "body{margin:0;background:" +
    bg +
    "} #root{padding:clamp(12px,4vw,36px);min-height:100svh;box-sizing:border-box;display:grid;place-items:center;grid-template-columns:minmax(0,1fr)} @media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}";
  const prompt =
    summary +
    "\n\nUtilise React, JavaScript et du CSS limité au composant. Prévois une largeur de 320 px, des commandes nommées, un focus visible et des données locales. Inclus le JSX complet, les dépendances et un exemple de montage dans Vite.\n\nBibliothèques disponibles\n" +
    [...new Set(packages)].join(", ") +
    (reference
      ? "\n\nExemple de référence sous licence MIT\n" + reference
      : "");
  const files = {
    "Component.jsx": code,
    "Prompt.txt": prompt,
    "main.jsx":
      'import React from "react"\nimport { createRoot } from "react-dom/client"\nimport "@fontsource-variable/geist"\nimport Component from "./Component.jsx"\n\ncreateRoot(document.getElementById("root")).render(<Component />)\n',
    "index.html":
      '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>' +
      name +
      "</title>\n<style>" +
      css +
      '</style>\n</head>\n<body>\n<div id="root"></div>\n<script type="module" src="/main.jsx"></script>\n</body>\n</html>\n',
    "package.json": JSON.stringify(manifest, null, 2),
    "README.md":
      "# " +
      name +
      " · UI Forge\n\nInstall Node.js 22 or later. From this folder run `npm install` then `npm run dev`. Open the Vite URL. Use `npm run build` for production.\n\nFor integration copy Component.jsx and any assets folder together, then install the dependencies listed in package.json. Demo interactions run locally. No data is sent or charged.\n\n" +
      (reference
        ? "UI pattern adapted from the shadcn/ui example (MIT)\n" +
          reference +
          "\n\n"
        : "") +
      Object.entries(assets)
        .map(([id, url]) => "Photo from Unsplash · " + id + " · " + url)
        .join("\n"),
    ...(reference ? { "SHADCN-LICENSE.txt": license } : {}),
  };
  return {
    ...info,
    reference,
    css,
    files,
    Page: pages[path],
    cover: shots["./previews/" + block + ".webp"],
    kind: "React",
    batch: Math.floor(index / 10) + 1,
    id: "block-" + block,
  };
});
export async function downloadBlocks(items) {
  if (!(await authorizeExport(items))) return;
  const assets = {};
  const files = {};
  for (const item of items) {
    const prefix = "UI-Forge-" + item.block + "/";
    for (const [name, content] of Object.entries(item.files))
      files[prefix + name] = strToU8(content);
    for (const id of Object.keys(item.assets))
      assets[prefix + "assets/" + id + ".webp"] =
        photos["./assets/" + id + ".webp"];
    if (item.cover) assets[prefix + "Preview.webp"] = item.cover;
  }
  if (!(await includeAssets(files, assets))) return;
  const link = document.createElement("a");
  link.download =
    "UI-Forge-" + (items.length === 1 ? items[0].block : "Components") + ".zip";
  link.href = URL.createObjectURL(
    new Blob([zipSync(files, { level: 3 })], { type: "application/zip" }),
  );
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}
