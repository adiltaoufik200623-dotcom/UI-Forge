import React, { useState } from "react";
import Stage from "../Stage";
import poster from "./poster.webp?inline";

const series = [
  [
    "Torsion",
    "01",
    "Signal Records",
    "Identity in motion",
    "A shifting stack of polished aluminium fins marks the rhythm of a record label.",
    "#ff5229",
  ],
  [
    "Continuum",
    "02",
    "Space Editions",
    "Exhibition design",
    "An endless curve folds in and out of view for a gallery installation about repetition.",
    "#c5b4ff",
  ],
  [
    "Phase",
    "03",
    "Bureau 17",
    "Digital sculpture",
    "Interlocking steel hoops create a moving aperture for a festival of experimental film.",
    "#bce253",
  ],
];
function sculpture({ T, root, box, group, mesh, mat, ring }) {
  const steel = mat("#e8e9f0", 1, 0.16);
  const plates = group(root),
    loops = group(root);
  const knot = mesh(
    root,
    new T.TorusKnotGeometry(1.54, 0.47, 240, 28, 2, 3),
    steel,
  );
  for (let i = 0; i < 28; i++) {
    box(plates, steel, 3.83, 0.119, 1.62, 0, (i - 13.5) * 0.151, 0, 0.059);
    const arc = ring(loops, steel, 2.11, 0.073, 0, 0, 0);
    arc.rotation.y = i * 0.112;
  }
  return (t, { i, speed }) => {
    plates.visible = i === 0;
    knot.visible = i === 1;
    loops.visible = i === 2;
    plates.children.forEach(
      (o, j) =>
        (o.rotation.y = 0.112 * j + Math.sin(j * 0.11 + t * 0.8) * 0.32),
    );
    loops.children.forEach(
      (o, j) => (o.rotation.x = Math.sin(j * 0.3 + t) * 0.71),
    );
    root.rotation.y = t * speed * 0.24;
    root.rotation.z = 0.36;
  };
}
export default function App() {
  const [i, set] = useState(0),
    [speed, change] = useState(1);
  const [title, num, client, category, summary, color] = series[i];
  return (
    <div className="gallery" style={{ backgroundColor: color }}>
      <div className="wrap">
        <header>
          <b className="brand">Forma®</b>
          <nav>
            <a href="#index">Work index</a>
            <a href="#studio">Studio ↓</a>
          </nav>
        </header>
        <main>
          <div className="type">
            <small>Study {num} / 03</small>
            <h1 style={{ fontSize: i === 1 ? "8.7vw" : undefined }}>{title}</h1>
          </div>
          <Stage
            make={sculpture}
            params={{ i, speed }}
            poster={poster}
            pitch={0.21}
            span={6.83}
            description="Kinetic chrome sculpture"
          />
          <div className="info">
            <b>{client}</b>
            <p>{category}</p>
          </div>
          <div className="pager">
            <button onClick={() => set((i + 2) % 3)} aria-label="Previous work">
              ←
            </button>
            <button onClick={() => set((i + 1) % 3)} aria-label="Next work">
              →
            </button>
          </div>
        </main>
        <section id="index">
          <h2>Selected work</h2>
          {series.map(([n, no, cl, cat], j) => (
            <button
              key={n}
              onClick={() => {
                set(j);
                window.scrollTo(0, 0);
              }}
              aria-pressed={i === j}
            >
              <small>{no}</small>
              <b>{n}</b>
              <span>{cl}</span>
              <span>{cat}</span>→
            </button>
          ))}
          <p>{summary}</p>
          <label>
            Rotation speed · {speed}×{" "}
            <input
              type="range"
              min="0"
              max="3"
              step=".25"
              value={speed}
              onChange={(e) => change(+e.target.value)}
            />
          </label>
        </section>
        <section id="studio">
          <h2>Studio Forma</h2>
          <p>
            We create moving identities and installations for artists, festivals
            and cultural spaces.
          </p>
          <a href="mailto:hello@example.com">hello@example.com →</a>
        </section>
        <footer>
          Forma® <small>Independent practice · Lisbon</small>
        </footer>
      </div>
    </div>
  );
}
