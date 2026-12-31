import React, { useState } from "react";
import Stage from "../Stage";
import poster from "./poster.webp?inline";

const palettes = [
  ["Peony", "#fd797f", "#ffb1c8", "#fff6ce"],
  ["Citrus", "#ff8917", "#ffd53e", "#fffde1"],
  ["Lilac", "#af76ec", "#ebbbf8", "#fff2b1"],
];
function flowers({ root, mat, group, rod, ball, cyl, ring, shadow }) {
  const materials = [mat("#fff"), mat("#fff"), mat("#fff")];
  const blooms = [];
  shadow(root, 4.4, 3, -2.43);
  cyl(root, "#e6b574", 0.32, 1.47, 0, -1.38, 0, 1.05, 9);
  cyl(root, "#f5d693", 0.99, 0.19, 0, -0.63, 0, 1.13, 9);
  for (let i = 0; i < 12; i++) {
    const a = i * 2.4,
      r = Math.sqrt(i / 11) * 1.72;
    const x = Math.cos(a) * r,
      z = Math.sin(a) * r,
      y = 1.94 - r * 0.61;
    rod(root, "#365639", 0.04, [0, -2.38, 0], [x, y, z]);
    const leaf = ball(
      root,
      i % 2 ? "#6d953f" : "#3f713a",
      0.47,
      x * 0.94,
      y - 0.61,
      z * 0.96,
      0.43,
      1.45,
      0.28,
    );
    leaf.rotation.z = -x * 0.66;
    const head = group(root, x, y, z);
    blooms.push(head);
    for (let j = 0; j < 8; j++) {
      const angle = (j * Math.PI) / 4;
      const p = ball(
        head,
        materials[i % 3],
        0.219,
        Math.cos(angle) * 0.326,
        Math.sin(angle) * 0.326,
        0,
        0.7,
        1.24,
        0.5,
      );
      p.rotation.z = angle - Math.PI / 2;
    }
    ball(head, "#ffb714", 0.218, 0, 0, 0.11, 1, 1, 0.7);
    head.rotation.y = a * 0.14;
    head.rotation.x = -0.25;
  }
  for (let j = 0; j < 2; j++) {
    const d = j ? 1 : -1;
    ring(root, "#e24e35", 0.23, 0.055, d * 0.2, -1.65, 0.62).scale.y = 0.55;
    rod(root, "#e24e35", 0.057, [0, -1.7, 0.6], [0.24 * d, -2.25, 0.61]);
  }
  return (t, s) => {
    materials.forEach((m, i) => m.color.set(palettes[s.p][i + 1]));
    blooms.forEach((h, i) => (h.rotation.z = 0.15 * Math.sin(i + t * 0.72)));
    root.rotation.y = Math.sin(t * 0.48) * 0.19;
  };
}
export default function App() {
  const [p, set] = useState(0),
    [name, to] = useState("Noor"),
    [message, write] = useState("A little sunshine for your day."),
    [signed, from] = useState("Lina");
  function save() {
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1440;
    const c = canvas.getContext("2d"),
      image = document.querySelector("figure canvas,figure img");
    c.fillStyle = "#fff1db";
    c.fillRect(0, 0, 1080, 1440);
    c.fillStyle = "#28442c";
    c.font = "italic 76px Georgia";
    c.textAlign = "center";
    c.fillText("Dear " + name + ",", 540, 142, 953);
    const w = image.naturalWidth || image.width,
      h = image.naturalHeight || image.height,
      ratio = Math.min(1080 / w, 800 / h);
    c.drawImage(image, (1080 - w * ratio) / 2, 172, w * ratio, h * ratio);
    c.font = "44px Georgia";
    const lines = message.match(/.{1,34}(?:\s|$)|.{1,34}/gu) || [];
    lines.forEach((line, i) => c.fillText(line, 540, 1030 + 55 * i, 930));
    c.font = "italic 56px Georgia";
    c.fillText("— " + signed, 540, 1350, 940);
    const link = document.createElement("a");
    link.download = "flori.png";
    link.href = canvas.toDataURL();
    link.click();
  }
  return (
    <div className="wrap">
      <header>
        <b className="brand">✿ flori</b>
        <a href="#card">Write a card ↓</a>
      </header>
      <main>
        <div className="copy">
          <h1>
            Send a little
            <br />
            <em>bloom.</em>
          </h1>
          <p>
            Choose a bouquet, write a note and keep a digital postcard to share.
          </p>
          <div className="row">
            {palettes.map(([n, c], j) => (
              <button key={n} aria-pressed={p === j} onClick={() => set(j)}>
                <i style={{ background: c }} />
                {n}
              </button>
            ))}
          </div>
          <a href="#card" className="btn">
            Make a postcard ↓
          </a>
        </div>
        <Stage
          make={flowers}
          span={6.1}
          pitch={0.16}
          poster={poster}
          params={{ p, exportable: true }}
          description="Bouquet of twelve flowers in kraft paper"
        />
      </main>
      <section id="card">
        <h2>A note for someone</h2>
        <div className="stationery">
          <div>
            <label>
              To
              <input
                maxLength={28}
                value={name}
                onChange={(e) => to(e.target.value)}
              />
            </label>
            <label>
              Your note
              <input
                maxLength={100}
                value={message}
                onChange={(e) => write(e.target.value)}
              />
            </label>
            <label>
              From
              <input
                maxLength={28}
                value={signed}
                onChange={(e) => from(e.target.value)}
              />
            </label>
            <button className="btn" onClick={save}>
              Download PNG ↓
            </button>
          </div>
          <article style={{ background: palettes[p][2] }}>
            <b>Dear {name},</b>
            <p>{message}</p>
            <em>— {signed}</em>
          </article>
        </div>
      </section>
      <footer>
        flori ✿ <small>Digital flower shop</small>
      </footer>
    </div>
  );
}
