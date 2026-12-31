import React, { useState } from "react";
import Stage from "../Stage";
import poster from "./poster.webp?inline";

const teams = [
  ["Rosso", "#f33121"],
  ["Corsa", "#2c60ef"],
  ["Alba", "#ffb416"],
];
function racecar({
  T,
  root,
  mat,
  group,
  mesh,
  box,
  cyl,
  ring,
  ball,
  rod,
  label,
  shadow,
}) {
  const paint = mat("#fc2a1a", 0.36, 0.22),
    black = mat("#171819", 0.2, 0.54),
    metal = mat("#c2c4ce", 0.83, 0.26),
    white = "#f7f1df";
  shadow(root, 10, 5, -0.89);
  box(root, black, 5.68, 0.15, 2.08, 0.01, -0.44, 0, 0.08);
  box(root, paint, 4.3, 0.92, 1.32, 0.58, 0.035, 0, 0.35);
  box(root, paint, 2.91, 0.39, 0.69, -2.06, 0.006, 0, 0.18).rotation.z = 0.105;
  box(root, white, 2.84, 0.014, 0.13, -2.06, 0.205, 0).rotation.z = 0.105;
  ball(root, black, 0.77, -0.42, 0.45, 0, 1.12, 0.57, 0.81);
  ball(root, paint, 0.6, 0.48, 0.59, 0, 0.48, 0.94, 0.85);
  box(root, black, 1.1, 0.16, 3.25, -3.43, -0.61, 0, 0.045);
  box(root, paint, 0.5, 0.127, 3.1, -3.47, -0.45, 0, 0.04).rotation.z = 0.21;
  const wing = group(root, 3.16, 0.87, 0);
  box(wing, black, 0.9, 0.19, 3.04, 0, 0, 0, 0.05);
  box(wing, paint, 0.33, 0.1, 3.03, 0.23, 0.15, 0);
  const wheels = [];
  for (const s of [-1, 1]) {
    box(root, paint, 2.24, 0.59, 0.77, 0.63, -0.064, s * 0.84, 0.17);
    box(root, black, 0.17, 0.43, 0.55, -0.5, -0.034, s * 0.84, 0.08);
    box(root, white, 1.81, 0.083, 0.027, 0.66, -0.135, s * 1.225);
    const number = label(
      root,
      0.68,
      0.36,
      0.67,
      0.038,
      s * 1.233,
      (c, w, h) => {
        c.fillStyle = "white";
        c.font = "italic bold 410px Arial";
        c.textAlign = "center";
        c.fillText("27", w / 2, h * 0.8);
      },
    );
    if (s < 0) number.rotation.y = Math.PI;
    box(root, paint, 0.92, 0.69, 0.075, 3.16, 0.795, s * 1.52, 0.04);
    box(root, paint, 1.15, 0.47, 0.068, -3.44, -0.485, s * 1.61, 0.04);
    box(root, black, 0.22, 1.17, 0.125, 3.05, 0.26, s * 0.43);
    for (const x of [-2.21, 2.28]) {
      const r = x < 0 ? 0.66 : 0.76;
      const wheel = group(root, x, r - 0.86, s * 1.38);
      wheels.push(wheel);
      const width = x > 0 ? 0.85 : 0.68;
      cyl(wheel, black, r, width, 0, 0, 0).rotation.x = Math.PI / 2;
      for (const dir of [-1, 1]) {
        const z = dir * width * 0.504;
        ring(wheel, "#ffd06d", r * 0.813, 0.015, 0, 0, z);
        ring(wheel, metal, r * 0.566, 0.052, 0, 0, z);
        cyl(wheel, metal, 0.14, 0.1, 0, 0, z).rotation.x = Math.PI / 2;
        for (let j = 0; j < 7; j++) {
          const a = (j * 2 * Math.PI) / 7;
          rod(
            wheel,
            metal,
            0.038,
            [0, 0, z],
            [Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55, z],
          );
        }
      }
      for (const f of [-1, 1])
        rod(root, black, 0.062, [x + f * 0.65, 0.1, 0], [x, -0.2, s * 1.3]);
    }
  }
  return (t, s, dt) => {
    paint.color.set(teams[s.team][1]);
    wing.rotation.z = s.angle * 0.01745;
    for (const wheel of wheels) wheel.rotation.z += (dt * s.speed) / 23;
    root.rotation.y = 0.13 * Math.sin(t * 0.64);
  };
}
export default function App() {
  const [team, set] = useState(0),
    [angle, tilt] = useState(14),
    [speed, run] = useState(100);
  const [name, color] = teams[team];
  return (
    <div className="wrap" style={{ "--paint": color }}>
      <header>
        <b className="brand">/// VELOCE</b>
        <nav>
          <small className="wide">Race engineering</small>
          <a href="#setup">Aero setup ↓</a>
        </nav>
      </header>
      <main>
        <h1>V–27</h1>
        <Stage
          make={racecar}
          span={9.55}
          pitch={0.38}
          yaw={0.52}
          poster={poster}
          params={{ team, angle, speed }}
          description="Open wheel racing car"
        />
        <div className="livery">
          <small>Paint / {name}</small>
          <div className="row">
            {teams.map(([n, c], j) => (
              <button
                key={n}
                aria-label={n}
                aria-pressed={j === team}
                style={{ background: c }}
                onClick={() => set(j)}
              />
            ))}
          </div>
        </div>
        <div className="data">
          <b>{speed}</b> km/h
          <br />
          <small>Simulation</small>
        </div>
      </main>
      <section id="setup">
        <div>
          <small>Garage / setup 01</small>
          <h2>Aero setup</h2>
          <p>
            Change the pitch of the rear wing and the wheel speed, then rotate
            the car to inspect your setup.
          </p>
        </div>
        <div className="sliders">
          <label>
            Rear wing · {angle}°
            <input
              type="range"
              min="-5"
              max="28"
              value={angle}
              onChange={(e) => tilt(+e.target.value)}
            />
          </label>
          <label>
            Speed · {speed} km/h
            <input
              type="range"
              max="300"
              step="10"
              value={speed}
              onChange={(e) => run(+e.target.value)}
            />
          </label>
          <button
            onClick={() => {
              tilt(14);
              run(100);
              set(0);
            }}
          >
            ↺ Factory setup
          </button>
        </div>
      </section>
      <footer>
        Veloce Racing <small>Concept car / visual simulator</small>
      </footer>
    </div>
  );
}
