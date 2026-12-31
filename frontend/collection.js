import { authorizeExport } from "./membership";
import { includeAssets } from "./assets";
import { firstSnow } from "./firstSnow";
import { strToU8, zipSync } from "fflate";
import studioCSS from "./templates/studio.css?raw";
import studios from "./templates/studio.json";
import stage from "./templates/Stage.jsx?raw";
import base from "./templates/base.css?raw";
const sources = import.meta.glob("./templates/*/App.jsx", {
  eager: true,
  query: "?raw",
  import: "default",
});
const pages = import.meta.glob("./templates/*/App.jsx", {
  eager: true,
  import: "default",
});
const styles = import.meta.glob("./templates/*/styles.css", {
  eager: true,
  query: "?raw",
  import: "default",
});
const previews = import.meta.glob("./templates/*/cover.webp", {
  eager: true,
  query: "?inline",
  import: "default",
});
const fallbacks = import.meta.glob("./templates/*/poster.webp", {
  eager: true,
  query: "?inline",
  import: "default",
});

const info = [
  [
    "mono",
    "Mono",
    "Audio player",
    "Spin vinyl records and play original synth loops at two speeds.",
  ],
  [
    "aube",
    "Aube",
    "Fragrance shop",
    "Explore fragrances in 3D, pick a size and edit the shopping bag.",
  ],
  [
    "veloce",
    "Veloce",
    "Racing simulator",
    "Change the livery, wheel speed and wing angle of a single-seater.",
  ],
  [
    "cabane",
    "Cabane",
    "Travel & stays",
    "Explore an alpine retreat by season and estimate a stay.",
  ],
  [
    "shift",
    "Shift",
    "Keyboard configurator",
    "Choose keycaps, lift the keys and export a build sheet.",
  ],
  [
    "flori",
    "Flori",
    "Digital florist",
    "Build a bouquet and export a personalised postcard.",
  ],
  [
    "atlas",
    "Kepler",
    "Space atlas",
    "Rotate three planets and compare orbital data.",
  ],
  [
    "akari",
    "Orin",
    "Lighting studio",
    "Adjust the glow of three paper lanterns.",
  ],
  [
    "forma",
    "Forma",
    "Design portfolio",
    "Explore three kinetic sculptures and change their rotation.",
  ],
  [
    "milo",
    "Milo",
    "Productivity app",
    "Manage a local task list with a robot that reacts when you finish.",
  ],
];

function project(slug, name, summary, path) {
  const pkg = {
    name: "ui-forge-" + slug,
    private: true,
    version: "1.0.0",
    type: "module",
    scripts: { dev: "vite", build: "vite build", preview: "vite preview" },
    dependencies: { react: "19.3.1", "react-dom": "19.3.1", three: "0.177.0" },
    devDependencies: { vite: "6.4.6" },
  };
  return {
    ["src/" + slug + "/App.jsx"]: sources[path + "App.jsx"],
    ["src/" + slug + "/styles.css"]: styles[path + "styles.css"],
    "src/Stage.jsx": stage,
    "src/base.css": base,
    "src/main.jsx": `import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './${slug}/App.jsx'
import './base.css'
import './${slug}/styles.css'

createRoot(document.getElementById('root')).render(<App />)
`,
    "index.html": `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${name} · UI Forge</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>`,
    "package.json": JSON.stringify(pkg, null, 2),
    "README.md": `# ${name} · UI Forge
Adil Tawfik — React + Three.js

${summary}

## Installation
With Node.js 22 installed, open a terminal in this folder.

    npm install
    npm run dev

Open the local URL printed by Vite. Use npm run build to produce dist/ and npm run preview to test the production build.

## Editing
- src/${slug}/App.jsx contains the React interface, interactions and 3D model.
- src/${slug}/styles.css controls the page layout.
- src/Stage.jsx provides lighting, camera, drag controls and cleanup.
- src/${slug}/poster.webp is the fallback image when WebGL 2 is unavailable.

Drag the model to rotate it. Double-click to reset. With the canvas focused, use the left and right arrow keys or Home. Decorative motion respects reduced-motion preferences.

This independent front-end example uses fictional brands and local data. No account, payment, email delivery or reservation service is connected. Replace sample content and email addresses before production use.
`,
  };
}

const collectionOne = info.map(([slug, name, kind, summary], i) => {
  const path = "./templates/" + slug + "/";
  return {
    slug,
    name,
    kind,
    summary,
    id: "3d-" + slug,
    type: "Templates",
    number: String(i + 1).padStart(2, "0"),
    Page: pages[path + "App.jsx"],
    cover: previews[path + "cover.webp"],
    poster: fallbacks[path + "poster.webp"],
    css: base + "\n" + styles[path + "styles.css"],
    files: project(slug, name, summary, path),
  };
});
const sharedPhotos = import.meta.glob("./blocks/assets/*.webp", {
  eager: true,
  import: "default",
  query: "?inline",
});
const studioPrompts = Object.values(
  import.meta.glob("./templates/studio-prompts.json", {
    eager: true,
    import: "default",
  }),
)[0] || null;
export const studio = Object.entries(studios).map(([slug, info], index) => {
  const { name, kind, summary, theme, url, preview, price, sales } = info;
  const path = "./templates/" + slug + "/";
  if (!pages[path + "App.jsx"]) return {
    slug, name, kind, summary, id: "3d-" + slug, type: "Templates",
    premium: true, studio: true, locked: true, reference: url, ref: theme,
    number: String(index + 12), cover: previews[path + "cover.webp"],
  };
  const files = project(slug, name, summary, path);
  const pkg = JSON.parse(files["package.json"]);
  pkg.dependencies["@fontsource-variable/geist"] = "^5.3.1";
  files["package.json"] = JSON.stringify(pkg, null, 2);
  files["src/main.jsx"] =
    'import "@fontsource-variable/geist"\n' + files["src/main.jsx"];
  files["src/base.css"] += "\n" + studioCSS;
  files["Reference.md"] = [
    "# " + theme + " · ThemeForest",
    "Public listing (" + price + " USD, " + sales + " when consulted)",
    url,
    "Official preview",
    preview,
    "The WordPress theme is a reference for this design study. This ZIP contains independent React and Three.js code by UI Forge. It includes no commercial theme files, images or license. Prices and sales figures can change.",
  ].join("\n\n");
  if (studioPrompts?.briefs?.[slug]) {
    files["Prompt.txt"] =
      studioPrompts.prefix +
      name +
      " (" +
      kind +
      "). " +
      studioPrompts.briefs[slug] +
      studioPrompts.suffix;
  }
  const images = {
    ["src/" + slug + "/poster.webp"]: fallbacks[path + "poster.webp"],
    "Preview.webp": previews[path + "cover.webp"],
  };
  for (const [filename, url] of Object.entries(sharedPhotos)) {
    if (
      files["src/" + slug + "/App.jsx"].includes(filename.slice(1) + "?inline")
    )
      images[filename.slice(2)] = url;
  }
  if (slug === "frame")
    files["README.md"] +=
      "\nThe six sample photos are provided by Unsplash. See https://unsplash.com/license for terms.\n";
  return {
    images,
    slug,
    name,
    kind,
    summary,
    id: "3d-" + slug,
    type: "Templates",
    premium: true,
    studio: true,
    reference: url,
    ref: theme,
    number: String(index + 12),
    Page: pages[path + "App.jsx"],
    cover: previews[path + "cover.webp"],
    poster: fallbacks[path + "poster.webp"],
    css: files["src/base.css"] + "\n" + styles[path + "styles.css"],
    files,
  };
});
export const templates = [firstSnow, ...collectionOne, ...studio];

export async function download(items) {
  if (!(await authorizeExport(items))) return;
  const assets = {};
  const files = {};
  for (const t of items) {
    const dir = t.slug + "/";
    for (const [filename, code] of Object.entries(t.files))
      files[dir + filename] = strToU8(code);
    const images = t.images || { ["src/" + t.slug + "/poster.webp"]: t.poster };
    for (const [path, url] of Object.entries(images)) {
      assets[dir + path] = url;
    }
  }
  if (!(await includeAssets(files, assets))) return;
  const url = URL.createObjectURL(
    new Blob([zipSync(files, { level: 5 })], { type: "application/zip" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download =
    "UI-Forge-" +
    (items.length === 1
      ? items[0].slug
      : items.every((t) => t.web)
        ? "Web-" + items.length
        : items.every((t) => t.studio)
          ? "Studio-15"
          : "3D-Collection") +
    ".zip";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
