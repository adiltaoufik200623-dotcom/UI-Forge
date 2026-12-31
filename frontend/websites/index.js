import list from "./data.json";
import base from "./base.css?raw";
import { dependencies } from "../package.json";
const pages = import.meta.glob("./*/App.jsx", {
  eager: true,
  import: "default",
});
const source = import.meta.glob("./*/App.jsx", {
  query: "?raw",
  eager: true,
  import: "default",
});
const styles = import.meta.glob("./*/style.css", {
  query: "?raw",
  eager: true,
  import: "default",
});
const photos = import.meta.glob("./photos/*.webp", {
  query: "?inline",
  eager: true,
  import: "default",
});
const covers = import.meta.glob("./covers/*.webp", {
  query: "?inline",
  eager: true,
  import: "default",
});
export const categories = [...new Set(list.map((w) => w.category))].sort();
export const websites = list.map((entry, index) => {
  const { slug, name, category, summary, brief, photos: credits } = entry;
  const prefix = "./" + slug + "/";
  const css = base + "\n" + styles[prefix + "style.css"];
  const images = {};
  for (const asset of Object.keys(credits))
    images["src/photos/" + asset + ".webp"] =
      photos["./photos/" + asset + ".webp"];
  const cover = covers["./covers/" + slug + ".webp"];
  if (cover) images["Preview.webp"] = cover;
  const files = {
    ["src/" + slug + "/App.jsx"]: source[prefix + "App.jsx"],
    ["src/" + slug + "/style.css"]: styles[prefix + "style.css"],
    "src/base.css": base,
    "src/main.jsx": `import React from 'react'
import {createRoot} from 'react-dom/client'
import '@fontsource-variable/geist'
import './base.css'
import './${slug}/style.css'
import App from './${slug}/App.jsx'
createRoot(document.getElementById('root')).render(<App />)
`,
    "index.html": `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>${name}</title>
</head>
<body>
<div id="root"></div>
<script type="module" src="/src/main.jsx"></script>
</body>
</html>`,
    "package.json": JSON.stringify(
      {
        name: "forge-" + slug,
        private: true,
        type: "module",
        scripts: { dev: "vite", build: "vite build", preview: "vite preview" },
        dependencies: Object.fromEntries(
          ["react", "react-dom", "@fontsource-variable/geist"].map((key) => [
            key,
            dependencies[key],
          ]),
        ),
        devDependencies: { vite: dependencies.vite },
      },
      null,
      2,
    ),
    "Prompt.txt":
      "Développe un site responsive 2D en React et CSS pour " +
      name +
      " (" +
      category +
      "). " +
      brief +
      " Propose un en-tête, une introduction, une section interactive, une présentation et un pied de page. Prévois une navigation clavier et une mise en page mobile. Inclus un projet Vite autonome.",
    "README.md":
      "# " +
      name +
      " · UI Forge\n\n" +
      summary +
      "\n\nWith Node 22, run npm install and npm run dev in this folder. Run npm run build to create dist. Edit src/" +
      slug +
      "/App.jsx and style.css. All interactions run locally. No live purchases, appointments or messages.\n\n## Photography\nImages from Unsplash under https://unsplash.com/license\n\n" +
      Object.entries(credits)
        .map(([key, url]) => "- " + key + ".webp · " + url)
        .join("\n"),
  };
  return {
    ...entry,
    type: "Web templates",
    id: "web-" + slug,
    web: true,
    kind: category,
    number: String(index + 1).padStart(2, "0"),
    css,
    images,
    cover,
    Page: pages[prefix + "App.jsx"],
    files,
  };
});
