import React, { useState } from "react";
import Stage from "../Stage";
import poster from "./poster.webp?inline";

const themes = [
  ["Acid", "#c9fb43", "#393944", "#1d1d20"],
  ["Cloud", "#8dacf9", "#e5e3de", "#a6acb8"],
  ["Candy", "#ffa2ac", "#503950", "#291e34"],
];
function keyboard({ root, box, group, label, mat, shadow, T }) {
  const accent = mat("#fff"),
    base = mat("#fff"),
    frame = mat("#fff", 0.38, 0.26);
  box(root, frame, 8.19, 0.59, 3.34, 0, -0.31, 0, 0.17);
  box(root, "#19171c", 7.96, 0.08, 3.16, 0, -0.018, 0, 0.08);
  shadow(root, 10, 5.8, -0.61);
  const keys = [];
  [
    "ESC 1 2 3 4 5 6 7 8 9 0 - + DEL",
    "TAB Q W E R T Y U I O P [ ]",
    "CAPS A S D F G H J K L : ENTER",
    "SHIFT Z X C V B N M , . ↑ FN",
    "CTRL OPT CMD SPACE ALT ← ↓ →",
  ].forEach((line, j) => {
    let start = -3.87;
    const row = line.split(" ");
    row.forEach((ch, i) => {
      const wide = ch.length > 1;
      const width =
        0.55 +
        (14 - row.length) *
          0.55 *
          (ch === "SPACE" || (i === row.length - 1 && !row.includes("SPACE"))
            ? 1
            : 0);
      const x = start + width / 2,
        z = j * 0.607 - 1.214;
      const key = group(root, x, 0.18, z);
      const special = ["ESC", "ENTER", "SPACE", "↑", "←", "↓", "→"].includes(
        ch,
      );
      box(
        key,
        special ? accent : base,
        width - 0.04,
        0.35,
        0.543,
        0,
        0,
        0,
        0.075,
      );
      box(root, "#f28742", 0.23, 0.29, 0.23, x, 0.1, z, 0.02);
      const glyph = label(key, 0.45, 0.29, 0, 0.179, 0, (ctx, w, h) => {
        ctx.font = "bold " + (wide ? 168 : 235) + "px Arial";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = special ? "#17151f" : "#fff";
        ctx.fillText(ch === "SPACE" ? "—" : ch, w / 2, h / 2);
      });
      glyph.rotation.x = -Math.PI / 2;
      keys.push({ key, glyph, special });
      start += width;
    });
  });
  return (t, { theme, explode }) => {
    const [, hot, cap, chassis] = themes[theme];
    accent.color.set(hot);
    base.color.set(cap);
    frame.color.set(chassis);
    keys.forEach(({ key, glyph, special }, j) => {
      const wave = (t * 8) % keys.length;
      key.position.y =
        0.18 + (explode ? 1.02 : 0) - 0.105 * Math.exp(-((wave - j) ** 2));
      if (!special) glyph.material.color.set(theme === 1 ? "#222" : "#fff");
    });
    root.rotation.z = Math.sin(t * 0.62) * 0.035;
  };
}
export default function App() {
  const [theme, apply] = useState(0),
    [explode, lift] = useState(false),
    [type, pick] = useState("Linear");
  const amount = 129 + theme * 5 + (type === "Tactile" ? 12 : 0);
  const build = themes[theme][0] + " / " + type + " switches / $" + amount;
  return (
    <div className="wrap" style={{ "--accent": themes[theme][1] }}>
      <header>
        <b className="brand">/// SHIFT</b>
        <small className="wide">Mechanical Works · Configurator</small>
        <a href="#kit">Build sheet ↓</a>
      </header>
      <main>
        <div className="visual">
          <h1>K–60</h1>
          <Stage
            make={keyboard}
            span={8.96}
            pitch={0.95}
            yaw={-0.34}
            poster={poster}
            description="Custom mechanical keyboard"
            params={{ theme, explode }}
          />
          <button className="toggle" onClick={() => lift(!explode)}>
            {explode ? "− Assemble keys" : "+ Explode keys"}
          </button>
        </div>
        <section>
          <small>01 / Compact series</small>
          <h2>K–60 Core</h2>
          <p>60 keys. A compact aluminium case with hot-swappable switches.</p>
          <h3>
            Finish <span>{themes[theme][0]}</span>
          </h3>
          <div className="row">
            {themes.map(([n, c], j) => (
              <button
                key={n}
                aria-label={n}
                aria-pressed={theme === j}
                className="dot"
                style={{ background: c }}
                onClick={() => apply(j)}
              />
            ))}
          </div>
          <h3>Switch feel</h3>
          <div className="row">
            {["Linear", "Tactile"].map((n) => (
              <button
                key={n}
                className="switch"
                aria-pressed={type === n}
                onClick={() => pick(n)}
              >
                {n}
              </button>
            ))}
          </div>
          <a href="#kit" className="btn">
            Review build <span>${amount} ↓</span>
          </a>
        </section>
      </main>
      <section id="kit">
        <small>Build sheet / K–60</small>
        <h2>{build}</h2>
        <p>
          {type === "Linear"
            ? "Smooth travel without a tactile bump."
            : "A defined bump at the actuation point."}{" "}
          Includes a USB-C cable, keycap puller and five spare switches.
        </p>
        <a
          download="shift-build.txt"
          href={
            "data:text/plain;charset=utf-8," +
            encodeURIComponent("SHIFT K–60\n" + build)
          }
        >
          ↓ Save configuration
        </a>
      </section>
      <footer>
        SHIFT <small>Modular peripherals</small>
      </footer>
    </div>
  );
}
