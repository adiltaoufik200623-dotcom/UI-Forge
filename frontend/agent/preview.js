import { parse } from "@babel/parser";
import { parseFragment } from "parse5";

// Only literal elements reach an opaque, scriptless iframe. No JSX eval, DOMParser or browser resource resolution.
const tags = new Set(
  "main article section header footer nav div span p b i small strong em a ul ol li input label textarea button select option form h1 h2 h3 h4 h5 h6 table thead tbody th td tr br hr details summary aside figure figcaption pre code blockquote fieldset legend progress".split(
    " ",
  ),
);
const escape = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const css = (s) =>
  String(s)
    .replace(/<\/?style[^>]*>|@import[^;]*;?|url\s*\([^)]*\)/gi, "")
    .replaceAll("<", "");
function element(tag, attrs, children, images) {
  if (tag === "img") {
    const path = attrs.find(([name]) => name === "src")?.[1];
    if (
      !path ||
      !Object.hasOwn(images, path) ||
      !/^assets\/[a-z0-9_-]+\.webp$/i.test(path)
    )
      return "";
    const alt = attrs.find(([name]) => name === "alt")?.[1] || "";
    return (
      '<img style="max-width:100%" alt="' +
      escape(alt) +
      '" src="data:image/webp;base64,' +
      escape(images[path]) +
      '">'
    );
  }
  if (!tags.has(tag)) return children;
  const safe = attrs.filter(
    ([k, v]) =>
      [
        "class",
        "id",
        "style",
        "placeholder",
        "value",
        "aria-label",
        "title",
        "for",
        "type",
      ].includes(k) &&
      typeof v === "string" &&
      (k !== "type" ||
        [
          "text",
          "radio",
          "checkbox",
          "button",
          "range",
          "date",
          "number",
        ].includes(v)),
  );
  const props = safe
    .map(([k, v]) => k + '="' + escape(k === "style" ? css(v) : v) + '"')
    .join(" ");
  return (
    "<" +
    (tag === "form" ? "section" : tag) +
    " " +
    props +
    ">" +
    children +
    "</" +
    (tag === "form" ? "section" : tag) +
    ">"
  );
}
function html(n, styles, images) {
  if (n.nodeName === "#text") return escape(n.value);
  if (n.tagName === "style") {
    styles.push(n.childNodes[0]?.value || "");
    return "";
  }
  if (
    ["script", "svg", "object", "iframe", "template", "noscript"].includes(
      n.tagName,
    )
  )
    return "";
  return element(
    n.tagName,
    (n.attrs || []).map((x) => [x.name, x.value]),
    (n.childNodes || []).map((c) => html(c, styles, images)).join(""),
    images,
  );
}
function literal(n) {
  if (["StringLiteral", "NumericLiteral"].includes(n?.type))
    return String(n.value);
  if (n?.type === "ObjectExpression")
    return n.properties
      .filter((p) => p.key?.name)
      .map(
        (p) =>
          p.key.name.replace(/[A-Z]/g, (l) => "-" + l.toLowerCase()) +
          ":" +
          literal(p.value) +
          (p.value.type === "NumericLiteral" &&
          !["opacity", "flex", "fontWeight", "lineHeight"].includes(p.key.name)
            ? "px"
            : ""),
      )
      .join(";");
  return "";
}
function jsx(n, images) {
  if (n.type === "JSXText") return escape(n.value);
  if (n.type === "JSXExpressionContainer") return escape(literal(n.expression));
  const tag = n.openingElement?.name?.name;
  const attrs = (n.openingElement?.attributes || []).map((a) => [
    a.name?.name === "className" ? "class" : a.name?.name,
    literal(a.value?.expression || a.value),
  ]);
  return element(
    tag,
    attrs,
    (n.children || []).map((x) => jsx(x, images)).join(""),
    images,
  );
}
function react(code, images) {
  const tree = parse(code, {
    sourceType: "module",
    plugins: ["jsx", "typescript"],
  });
  const roots = [];
  function walk(x) {
    if (!x || typeof x !== "object") return;
    if (["JSXElement", "JSXFragment"].includes(x.type)) {
      roots.push(x);
      return;
    }
    Object.values(x).forEach(walk);
  }
  walk(tree.program);
  const root = roots.sort((a, b) => b.end - b.start - (a.end - a.start))[0];
  return root ? jsx(root, images) : "";
}
export function widgets(src) {
  const rows = JSON.parse(src);
  if (!Array.isArray(rows) || rows.length > 40) throw Error();
  return rows
    .map((row) => {
      if (
        !["text", "heading", "toggle", "button", "card", "input"].includes(
          row.type,
        ) ||
        typeof row.text !== "string" ||
        row.text.length > 400
      )
        throw Error();
      const color = /^#[0-9A-Fa-f]{6}$/.test(row.color) ? row.color : "#202020";
      const label = escape(row.text);
      if (row.type === "input") return '<input placeholder="' + label + '">';
      if (row.type === "toggle")
        return "<label><input type=checkbox> " + label + "</label>";
      const t = { heading: "h2", text: "p", button: "button", card: "article" }[
        row.type
      ];
      return (
        "<" +
        t +
        ' style="' +
        (t === "button" ? "background:" : "color:") +
        color +
        '">' +
        label +
        "</" +
        t +
        ">"
      );
    })
    .join("");
}
export function preview(files, framework, images = {}) {
  let styles = [
    "*{box-sizing:border-box}body{font:16px system-ui;margin:0}button,input,article,label{padding:12px;border-radius:12px;border:1px solid #ddd}button{color:white;background:#222;cursor:pointer}",
  ];
  let body = "";
  try {
    const find = (ext) => Object.keys(files).find((k) => ext.test(k));
    const entry = files["App.jsx"] || files[find(/\.[jt]sx?$/)];
    const markup = files["index.html"] || files[find(/\.html$/)];
    if (
      framework === "Flutter" ||
      (!markup && !entry && files["preview.json"])
    ) {
      styles.push("body{display:grid;gap:16px;padding:28px}");
      body = widgets(files["preview.json"]);
    } else {
      if (entry && framework !== "HTML") body = react(entry, images);
      if (!body && markup) body = html(parseFragment(markup), styles, images);
      for (const [k, v] of Object.entries(files))
        if (k.endsWith(".css")) styles.push(v);
    }
  } catch {
    body = "";
  }
  return (
    "<!doctype html><meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; img-src data:; style-src 'unsafe-inline'; form-action 'none'; base-uri 'none'; connect-src 'none'\"><meta name=\"viewport\" content=\"width=device-width\"><style>" +
    styles.map(css).join("\n") +
    "</style>" +
    (body ||
      '<p style="padding:24px">No supported layout yet. Check Code or add preview.json.</p>')
  );
}
