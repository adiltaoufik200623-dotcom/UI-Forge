import React, { useState, useEffect, useRef } from "react";
import Stage from "../Stage";
import poster from "./poster.webp?inline";

function turntable({ root, box, cyl, rod, mat, ring, group, label, shadow }) {
  const alloy = mat("#d5d2cb", 0.81, 0.26),
    black = "#14151a";
  shadow(root, 8.6, 7, -0.53);
  box(root, "#161615", 6.55, 0.65, 4.86, 0, -0.09, 0, 0.17);
  box(root, "#a19f96", 6.52, 0.13, 4.83, 0, 0.23, 0, 0.11);
  box(root, "#32322f", 6.42, 0.08, 4.73, 0, 0.3, 0, 0.07);
  const platter = group(root, -0.62, 0.35, -0.02);
  cyl(platter, alloy, 2.25, 0.2, 0, 0.09, 0);
  cyl(platter, black, 2.2, 0.07, 0, 0.21, 0);
  for (let i = 0; i < 32; i++)
    ring(
      platter,
      mat(i % 3 ? "#373634" : "#131315", 0.65, 0.36),
      0.78 + i * 0.044,
      0.014,
      0,
      0.252,
      0,
    ).rotation.x = -Math.PI / 2;
  const badge = mat("#ff4b19");
  cyl(platter, badge, 0.73, 0.024, 0, 0.259, 0);
  label(platter, 1.25, 0.29, 0, 0.277, 0, (ctx) => {
    ctx.font = "bold 124px Arial";
    ctx.textAlign = "center";
    ctx.fillText("MONO", 384, 115);
  }).rotation.x = -Math.PI / 2;
  cyl(platter, alloy, 0.059, 0.2, 0, 0.34, 0);
  const arm = group(root, 2.36, 0.69, -1.46);
  cyl(arm, black, 0.42, 0.49, 0, -0.13, 0);
  cyl(arm, alloy, 0.31, 0.23, 0, 0.14, 0);
  rod(arm, alloy, 0.06, [0, 0.25, 0], [0, 0.25, 2.65]);
  rod(arm, alloy, 0.065, [0, 0.25, 2.65], [-0.39, 0.12, 3.05]);
  box(arm, black, 0.32, 0.27, 0.64, -0.47, 0.12, 3.19, 0.05).rotation.y = -0.53;
  box(arm, "#ff652b", 0.18, 0.07, 0.36, -0.51, -0.045, 3.19);
  for (let j = 0; j < 2; j++)
    cyl(root, j ? alloy : "#ff5423", 0.205, 0.13, 2 + j * 0.62, 0.42, 1.85);
  box(root, "#111", 0.06, 0.02, 1.4, 2.83, 0.36, 0.3);
  box(root, alloy, 0.27, 0.11, 0.17, 2.83, 0.42, 0.56, 0.02);
  return (t, s, dt) => {
    if (s.play) platter.rotation.y -= (dt * s.rpm * Math.PI) / 30;
    arm.rotation.y = s.play ? -0.49 : -0.035;
    badge.color.set(s.color);
  };
}
const tracks = [
  [
    "Underpass",
    "Lena Park",
    "#ff5825",
    [196, 293, 392, 440, 349, 293, 261, 220],
  ],
  ["Blue Room", "Ori Sun", "#8abafb", [174, 220, 261, 329, 440, 329, 261, 220]],
  [
    "After Hours",
    "Yuri T.",
    "#ff8db1",
    [146, 220, 293, 349, 370, 293, 246, 220],
  ],
];
export default function App() {
  const [i, select] = useState(0),
    [play, toggle] = useState(false),
    [rpm, speed] = useState(33);
  const [title, artist, color, notes] = tracks[i];
  const context = useRef();
  function start() {
    if (!context.current) context.current = new AudioContext();
    context.current.resume();
    toggle(!play);
  }
  useEffect(() => {
    if (!play) return;
    const ctx = context.current;
    let count = 0;
    function next() {
      const voice = ctx.createOscillator(),
        gain = ctx.createGain(),
        now = ctx.currentTime;
      voice.frequency.value = notes[count++ % notes.length] * (rpm / 33);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.11, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.86);
      voice.connect(gain).connect(ctx.destination);
      voice.start();
      voice.stop(now + 0.9);
    }
    next();
    const id = setInterval(next, (410 * 33) / rpm);
    return () => clearInterval(id);
  }, [play, i, rpm]);
  useEffect(() => () => context.current?.close(), []);
  return (
    <div className="wrap mono" style={{ "--hot": color }}>
      <header>
        <b className="brand">◉ MONO</b>
        <span className="tag wide">Independent sound archive</span>
        <a href="#tracks">Tracklist ↓</a>
      </header>
      <main>
        <section>
          <div className="tag">
            <i />
            Side A • 0{i + 1} / 03
          </div>
          <h1>{title}</h1>
          <p>by {artist}</p>
          <div className="row controls">
            <button onClick={() => select((i + 2) % 3)} aria-label="Previous">
              ←
            </button>
            <button className="play" onClick={start}>
              {play ? "II" : "►︎"} {play ? "Pause" : "Play"}
            </button>
            <button onClick={() => select((i + 1) % 3)} aria-label="Next">
              →
            </button>
          </div>
          <button
            className="tag speed"
            onClick={() => speed(rpm === 33 ? 45 : 33)}
          >
            RPM · {rpm}
          </button>
        </section>
        <Stage
          make={turntable}
          poster={poster}
          span={7.75}
          pitch={0.915}
          yaw={-0.23}
          params={{ play, rpm, color }}
          description="Vinyl turntable with tonearm"
        />
      </main>
      <section id="tracks">
        <h2>Session 01</h2>
        {tracks.map(([t, a], j) => (
          <button key={t} aria-pressed={i === j} onClick={() => select(j)}>
            <small>0{j + 1}</small>
            <b>{t}</b>
            <span>{a}</span>
            <small>{i === j ? "Selected" : "Select →"}</small>
          </button>
        ))}
      </section>
      <footer>
        <span className="tag">Mono / Synth sessions</span>Original eight-note
        loops · Web Audio
      </footer>
    </div>
  );
}
