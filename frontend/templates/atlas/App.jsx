import React, { useState } from "react";
import Stage from "../Stage";
import poster from "./poster.webp?inline";

const worlds = [
  [
    "Saturn",
    "VI",
    "116,460",
    "29.45",
    "9.58",
    "The ice rings stretch hundreds of thousands of kilometres across, yet most of the main disk is only tens of metres thick.",
    ["#ab7856", "#f6dba3", "#b98059", "#f3c58c", "#e8c192"],
  ],
  [
    "Jupiter",
    "V",
    "139,820",
    "11.86",
    "5.20",
    "The Great Red Spot is a giant storm. Astronomers have followed this weather system for more than a century.",
    ["#bd8569", "#ddc3aa", "#8f4a32", "#f0e3d5", "#cf7c45"],
  ],
  [
    "Neptune",
    "VIII",
    "49,244",
    "164.8",
    "30.07",
    "In the outer reaches of the solar system, supersonic winds race through a cold atmosphere rich in hydrogen and helium.",
    ["#3453af", "#336cb9", "#4f91de", "#1744ae", "#4683c2"],
  ],
];
function planets({ root, group, mesh, mat, T, texture }) {
  const globes = worlds.map((planet, i) => {
    const map = texture(1024, 512, (ctx, w, h) => {
      const pal = planet[6];
      for (let v = 0; v < h; v++) {
        const row = v + 7 * Math.sin(v * 0.049);
        ctx.fillStyle = pal[Math.floor(row / (i === 1 ? 23 : 13)) % 5];
        ctx.globalAlpha = 1;
        ctx.fillRect(0, v, w, 1);
        ctx.fillStyle = "#fff2d5";
        ctx.globalAlpha = 0.18 + 0.16 * Math.sin(v * 0.45);
        ctx.fillRect(0, v, w, 1);
      }
      if (i === 1) {
        ctx.globalAlpha = 1;
        ctx.fillStyle = "#bd5733";
        ctx.beginPath();
        ctx.ellipse(731, 312, 41, 20, 0.08, 0, Math.PI * 2);
        ctx.fill();
      }
      const original = ctx.getImageData(0, 0, w, h).data,
        out = ctx.createImageData(w, h);
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          const d = 4 * (y * w + x);
          const swirl =
            Math.sin((x * Math.PI) / 64 + Math.cos(y * 0.07)) * 2 +
            Math.sin((x * Math.PI) / 128 + y * 0.125) * 3;
          const sy = Math.min(
            h - 1,
            Math.max(0, Math.round(y + swirl + Math.sin(x * 0.22) * 0.6)),
          );
          for (let c = 0; c < 3; c++)
            out.data[d + c] =
              original[4 * (sy * w + x) + c] + (Math.random() - 0.5) * 9;
          out.data[d + 3] = 255;
        }
      ctx.putImageData(out, 0, 0);
    });
    return mesh(
      root,
      new T.SphereGeometry([1.64, 2.15, 1.91][i], 80, 60),
      new T.MeshLambertMaterial({ map }),
      0,
      0,
      0,
    );
  });
  const rings = group(root);
  rings.rotation.x = 1.3;
  for (let j = 0; j < 78; j++) {
    if (j > 45 && j < 51) continue;
    const r = 1.93 + j * 0.021;
    mesh(
      rings,
      new T.RingGeometry(r, r + 0.021, 128),
      new T.MeshBasicMaterial({
        color: j < 20 ? "#a39887" : "#f0d6a9",
        side: T.DoubleSide,
        opacity: 0.43 + 0.19 * Math.sin(j * 6.7) + 0.13 * Math.cos(j * 3),
        transparent: true,
      }),
    );
  }
  root.rotation.z = 0.42;
  return (t, s) => {
    globes.forEach((o, i) => {
      o.visible = s.id === i;
      o.rotation.y = t * 0.095;
    });
    rings.visible = s.id === 0;
    rings.rotation.x = 1.29 + 0.08 * Math.sin(t * 0.32);
  };
}
export default function App() {
  const [id, set] = useState(0),
    [km, unit] = useState(true);
  const [name, num, diam, period, distance, description] = worlds[id];
  return (
    <div className="sky">
      <div className="wrap">
        <header>
          <b className="brand">✧ &nbsp; KEPLER</b>
          <small className="wide">Field atlas / Outer planets</small>
          <a href="#facts">Data sheet ↓</a>
        </header>
        <main>
          <div className="heading">
            <small>Planet {num} · Solar system</small>
            <h1>{name}</h1>
          </div>
          <Stage
            make={planets}
            params={{ id }}
            poster={poster}
            span={6.8}
            light={0.73}
            description="Model of the selected planet"
          />
          <nav>
            {worlds.map(([n], i) => (
              <button key={n} onClick={() => set(i)} aria-pressed={i === id}>
                <small>
                  0{i + 1} &nbsp; {n}
                </small>
              </button>
            ))}
          </nav>
          <div className="control">
            <button onClick={() => set((id + 2) % 3)}>←</button>
            <button onClick={() => set((id + 1) % 3)}>→</button>
          </div>
        </main>
        <section id="facts">
          <small>Observation log / {num}</small>
          <h2>{name}</h2>
          <p>{description}</p>
          <div className="readings">
            <article>
              <small>Mean diameter</small>
              <b>
                {km
                  ? diam
                  : Math.round(
                      Number(diam.replace(",", "")) * 0.621371,
                    ).toLocaleString("en-US")}{" "}
                {km ? "km" : "mi"}
              </b>
              <button onClick={() => unit(!km)}>
                Switch to {km ? "miles" : "kilometres"} →
              </button>
            </article>
            <article>
              <small>Orbital period</small>
              <b>{period} years</b>
            </article>
            <article>
              <small>Mean distance to Sun</small>
              <b>{distance} AU</b>
            </article>
          </div>
        </section>
        <footer>
          Kepler / Field guide <small>Illustrative models · Not to scale</small>
        </footer>
      </div>
    </div>
  );
}
