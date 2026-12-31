import React, { useState } from "react";
import Stage from "../Stage";
import poster from "./poster.webp?inline";

const lights = [
  [
    "Yū",
    "Table lamp",
    "H 42 × Ø 34 cm",
    "A round shade for a soft pool of light on a bedside table.",
  ],
  [
    "Sora",
    "Floor lamp",
    "H 124 × Ø 43 cm",
    "A long oval shade that spreads light vertically beside a reading chair.",
  ],
  [
    "Kumo",
    "Pendant",
    "H 26 × Ø 66 cm",
    "A broad canopy for the centre of a dining table.",
  ],
];
function lamp({ T, root, group, cyl, rod, mat, mesh, ring, shadow, ball }) {
  const ink = mat("#241815", 0.53, 0.35);
  const paper = mat("#ffe8be", 0, 0.9, { emissive: 0xffb450 });
  const objects = lights.map((_, i) => {
    const g = group(root);
    const w = [1.65, 1.21, 2.16][i],
      h = [1.62, 2.14, 1.03][i],
      offset = [0.42, 0.18, 0][i];
    const profile = [];
    for (let k = 0; k <= 36; k++) {
      const a = (k / 36) * Math.PI * 0.86 + 0.07 * Math.PI;
      const r = w * Math.sin(a) ** 0.87;
      const y = -Math.cos(a) * h + offset;
      profile.push(new T.Vector2(r, y));
      ring(
        g,
        k % 36 === 0 ? ink : "#ac7847",
        r,
        k % 36 === 0 ? 0.045 : 0.008,
        0,
        y,
        0,
      ).rotation.x = -Math.PI / 2;
    }
    mesh(g, new T.LatheGeometry(profile, 72), paper);
    if (i === 2) {
      cyl(g, ink, 0.027, 2, 0, 1.88, 0);
      cyl(g, ink, 0.19, 0.22, 0, 1.07, 0);
    } else {
      const y = -h * 0.976 + offset;
      for (let k = 0; k < 3; k++) {
        const a = (k * Math.PI * 2) / 3 + 0.45;
        rod(
          g,
          ink,
          0.029,
          [0, y + 0.16, 0],
          [Math.cos(a) * w * 0.64, -2.25, Math.sin(a) * w * 0.64],
        );
      }
      shadow(g, 4, 3, -2.27);
    }
    return g;
  });
  return (t, s) => {
    objects.forEach((o, j) => (o.visible = j === s.i));
    paper.emissiveIntensity = s.level * 0.009;
    root.rotation.y = t * 0.1;
  };
}
export default function App() {
  const [i, set] = useState(0),
    [level, dim] = useState(74);
  const [title, category, sz, copy] = lights[i];
  return (
    <div className={"house " + (level < 40 ? "day" : "evening")}>
      <div className="wrap">
        <header>
          <b className="brand">ORIN &nbsp; ○</b>
          <a href="#pieces">Lighting collection ↓</a>
        </header>
        <main>
          <div className="details">
            <small>Shade N° 0{i + 1}</small>
            <h1>{title}</h1>
            <p>{category}</p>
            <p>{sz}</p>
          </div>
          <div className="render" style={{ "--glow": level / 165 }}>
            <Stage
              make={lamp}
              description="Paper lantern with bamboo ribs"
              pitch={0.13}
              span={5.9}
              light={0.56}
              poster={poster}
              params={{ level, i }}
            />
          </div>
          <div className="settings">
            <small>Dimmer / {level}%</small>
            <input
              aria-label="Brightness"
              type="range"
              min="0"
              max="100"
              value={level}
              onChange={(e) => dim(+e.target.value)}
            />
            <p>{copy}</p>
          </div>
        </main>
        <nav>
          {lights.map(([n], j) => (
            <button key={n} aria-pressed={i === j} onClick={() => set(j)}>
              0{j + 1} / {n}
            </button>
          ))}
        </nav>
        <section id="pieces">
          <h2>Paper, steel and light.</h2>
          {lights.map(([n, c, s, d]) => (
            <details key={n}>
              <summary>
                {n} — {c}
              </summary>
              <p>{d}</p>
              <small>{s} · Dimmable LED</small>
            </details>
          ))}
        </section>
        <footer>
          Orin Lighting{" "}
          <a
            href={
              "mailto:studio@example.com?subject=" +
              encodeURIComponent(title + " enquiry")
            }
          >
            Enquire about {title} →
          </a>
        </footer>
      </div>
    </div>
  );
}
