import React, { useState } from "react";
import Stage from "../Stage";
import poster from "./poster.webp?inline";
function retreat({ T, root, box, cyl, rod, mesh, ball, group, shadow }) {
  const white = "#fff9ed",
    timber = "#985636",
    dark = "#442f26";
  const snowy = [],
    meadow = [];
  shadow(root, 8, 7, -1.79);
  cyl(root, "#866d53", 2.59, 0.53, 0, -1.48, 0, 2.89, 16);
  snowy.push(cyl(root, white, 2.92, 0.15, 0, -1.18, 0, 2.87, 16));
  meadow.push(cyl(root, "#9db873", 2.92, 0.15, 0, -1.18, 0, 2.87, 16));
  for (const [x, z, h] of [
    [-1.94, 0.5, 2.17],
    [-2.16, -0.48, 2.5],
    [-1.22, -1.87, 2.66],
    [1.85, -1.22, 3.24],
    [2.18, 0.08, 2.53],
    [1.7, 1.25, 1.4],
    [-1.8, 1.42, 1.1],
  ]) {
    cyl(root, dark, 0.08, h, x, -1 + h * 0.46, z, 0.08, 8);
    for (let n = 0; n < 3; n++) {
      const radius = h * (0.21 - n * 0.035),
        y = -1 + h * (0.38 + n * 0.2);
      cyl(
        root,
        n === 1 ? "#25523e" : "#326552",
        radius,
        h * 0.52,
        x,
        y,
        z,
        0,
        9,
      );
      snowy.push(
        cyl(root, white, radius * 0.89, h * 0.45, x, y + h * 0.08, z, 0, 9),
      );
    }
  }
  for (let j = 0; j < 18; j++) {
    box(
      root,
      j % 2 ? timber : "#a9643d",
      2.52 - j * 0.13,
      0.159,
      2.39,
      0,
      -0.96 + j * 0.163,
      0,
    );
  }
  for (const s of [-1, 1]) {
    const roof = box(root, "#263535", 0.2, 3.69, 3.02, s * 0.75, 0.41, 0);
    roof.rotation.z = s * 0.446;
    const snow = box(root, white, 0.14, 3.68, 3.08, s * 0.85, 0.465, 0);
    snow.rotation.z = s * 0.446;
    snowy.push(snow);
    rod(root, dark, 0.069, [s * 1.54, -1.12, 1.56], [0, 2.05, 1.56]);
    box(root, "#f69740", 0.31, 0.71, 0.05, 0.6 * s, -0.56, 1.24);
    box(root, dark, 0.03, 0.72, 0.055, 0.6 * s, -0.56, 1.29);
  }
  box(root, dark, 0.61, 1.23, 0.1, 0, -0.45, 1.25);
  box(root, "#ffd888", 0.45, 0.44, 0.04, 0, -0.2, 1.32);
  ball(root, "#c98c47", 0.05, 0.21, -0.64, 1.34);
  cyl(root, "#313c38", 0.17, 1.3, 0.62, 1.35, -0.52);
  cyl(root, dark, 0.22, 0.12, 0.62, 2, -0.52);
  for (let i = 0; i < 5; i++)
    box(root, timber, 1.72, 0.13, 0.213, 0, -1.045, 1.32 + i * 0.226);
  for (let i = 0; i < 12; i++) {
    const angle = i * 2.4;
    mesh(
      root,
      new T.DodecahedronGeometry(0.18 + (i % 3) * 0.055),
      i % 2 ? "#808177" : "#a4a49b",
      Math.cos(angle) * 2.62,
      -1.09,
      Math.sin(angle) * 2.62,
    );
  }
  const smoke = Array.from({ length: 5 }, () =>
    ball(root, white, 0.125, 0.62, 2, -0.52),
  );
  return (t, s) => {
    snowy.forEach((n) => (n.visible = s.winter));
    meadow.forEach((n) => (n.visible = !s.winter));
    smoke.forEach((n, i) => {
      const a = (i * 0.2 + t * 0.21) % 1;
      n.position.x = 0.62 + a * 0.46;
      n.position.y = 2.16 + 0.96 * a;
      n.scale.setScalar(1 - a);
      n.visible = s.winter;
    });
    root.rotation.y = 0.1 * Math.sin(t * 0.42);
  };
}
const today = new Date().toISOString().slice(0, 10);
export default function App() {
  const [winter, season] = useState(true),
    [start, date] = useState(today),
    [nights, stay] = useState(2),
    [people, guests] = useState(2),
    [summary, plan] = useState("");
  const total = nights * ((winter ? 190 : 145) + Math.max(0, people - 2) * 22);
  return (
    <div className={winter ? "cold" : "warm"}>
      <div className="wrap">
        <header>
          <b className="brand">△ Cabane</b>
          <nav>
            <a className="wide" href="#inside">
              The cabin
            </a>
            <a className="btn" href="#stay">
              Plan your stay →
            </a>
          </nav>
        </header>
        <main>
          <div className="text">
            <small>Chamonix · French Alps</small>
            <h1>
              Room to
              <br />
              <em>breathe.</em>
            </h1>
            <p>
              A timber hideaway for four among the firs, a short walk from the
              trail.
            </p>
            <div className="row">
              {["Winter", "Summer"].map((n, i) => (
                <button
                  key={n}
                  aria-pressed={winter === !i}
                  onClick={() => {
                    season(!i);
                    plan("");
                  }}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
          <Stage
            make={retreat}
            poster={poster}
            params={{ winter }}
            yaw={-0.58}
            pitch={0.39}
            span={7.15}
            description="Alpine A-frame with fir trees"
          />
        </main>
        <form
          id="stay"
          onChange={() => plan("")}
          onSubmit={(e) => {
            e.preventDefault();
            plan(
              start +
                " · " +
                people +
                " guest(s) · " +
                nights +
                " night(s) · " +
                (winter ? "Winter" : "Summer") +
                " rate · €" +
                total,
            );
          }}
        >
          <label>
            Arrival
            <input
              type="date"
              required
              min={today}
              value={start}
              onChange={(e) => date(e.target.value)}
            />
          </label>
          <label>
            Nights
            <select value={nights} onChange={(e) => stay(+e.target.value)}>
              {Array.from({ length: 14 }, (_, i) => (
                <option key={i}>{i + 1}</option>
              ))}
            </select>
          </label>
          <label>
            Guests
            <select value={people} onChange={(e) => guests(+e.target.value)}>
              {[1, 2, 3, 4].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
          <button className="btn">Trip estimate · €{total}</button>
        </form>
        {summary && (
          <p role="status">
            {summary}
            <br />
            Estimate only. No reservation has been made.
          </p>
        )}
        <section id="inside">
          <h2>Inside the cabin</h2>
          <details>
            <summary>Sleeping arrangements</summary>
            <p>
              A double bed sits on the mezzanine. Two single beds share a room
              on the main floor.
            </p>
          </details>
          <details>
            <summary>What to bring</summary>
            <p>
              We provide towels, linens, firewood and a kitchen. Pack trail
              shoes, a warm layer and groceries.
            </p>
          </details>
          <details>
            <summary>Seasonal pricing</summary>
            <p>
              Select a season above to compare nightly rates. Two guests are
              included. Each additional guest costs €22 a night.
            </p>
          </details>
        </section>
        <footer>
          Cabane · Chamonix <a href="#stay">Plan a stay ↑</a>
        </footer>
      </div>
    </div>
  );
}
