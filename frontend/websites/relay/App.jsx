import React, { useState } from "react";
import photo0 from "../photos/team.webp?inline";
import photo1 from "../photos/office.webp?inline";
import photo2 from "../photos/working.webp?inline";
const title = "Relay HQ";
const images = [photo0, photo1, photo2];
const items = [
  ["Start", 0],
  ["Studio", 79],
  ["Scale", 149],
];
function save(filename, lines, ext = "txt") {
  const a = document.createElement("a");
  const file = new Blob([lines.join("\r\n")], {
    type:
      ext === "ics"
        ? "text/calendar;charset=utf-8"
        : "text/plain;charset=utf-8",
  });
  a.href = URL.createObjectURL(file);
  a.download = filename + "." + ext;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
const money = (n) =>
  n.toLocaleString("en-US", { maximumFractionDigits: 2 }) + " DH";

export default function App() {
  const [annual, set] = useState(false),
    [seats, team] = useState(5),
    [index, pick] = useState(1);
  const rate = annual ? 0.8 : 1;
  const amount = items[index][1] * rate * seats * (annual ? 12 : 1);
  return (
    <main id="top">
      <header>
        <a className="logo" href="#top">
          {title}
        </a>
        <nav>
          <a href="#top">Home</a>
          <a href="#about">About</a>
          <a href="#action">SaaS</a>
        </nav>
        <a className="pill" href="#action">
          Plan calculator ↗
        </a>
      </header>
      <section className="hero">
        <div className="copy">
          <small>The operating system for client work</small>
          <h1>Projects in sync.</h1>
          <p>
            Give every client a shared view of milestones, decisions and
            progress. Start with a team of any size.
          </p>
          <div className="row">
            <a className="cta" href="#action">
              Plan calculator ↘
            </a>
            <a href="#about">About</a>
          </div>
        </div>
        <div className="mock">
          <header>
            <b>{title}</b>
            <span>JAN — DEC</span>
          </header>
          <strong>84 tasks closed</strong>
          <figure>
            {[23, 54, 49, 67, 40, 58, 85, 65, 92, 72, 84, 98].map((h, i) => (
              <i key={i} style={{ height: h + "%" }} />
            ))}
          </figure>
          {items.map(([k, v]) => (
            <p key={k}>
              {k} <b>{v} DH</b>
            </p>
          ))}
        </div>
      </section>
      <div className="numbers">
        {items.slice(0, 3).map(([name]) => (
          <span key={name}>{name}</span>
        ))}
      </div>
      <section className="action" id="action">
        <small>01 / Relay HQ</small>
        <h2>Plan calculator</h2>
        <div className="fields">
          <label>
            Team size · {seats}
            <input
              aria-label="Team size"
              type="range"
              min="1"
              max="60"
              value={seats}
              onChange={(e) => team(+e.target.value)}
            />
          </label>
          <button
            className="chip"
            aria-pressed={annual}
            onClick={() => set(!annual)}
          >
            Yearly · Save 20%
          </button>
        </div>
        <div className="cards">
          {items.map(([name, price], i) => (
            <button
              key={name}
              className="choice"
              aria-pressed={index === i}
              onClick={() => pick(i)}
            >
              <span>{name}</span>
              <b>{money(price * rate)}</b> / user per month
            </button>
          ))}
        </div>
        <div className="bill">
          <strong>
            {items[index][0]} · {money(amount)} / {annual ? "year" : "month"}
          </strong>
          <button
            className="cta"
            onClick={() =>
              save("Plan", [
                items[index][0],
                seats + " seats",
                money(amount) + (annual ? " per year" : " per month"),
              ])
            }
          >
            Save plan ↓
          </button>
        </div>
      </section>
      <section className="about" id="about">
        <img alt="" loading="lazy" src={images[1]} />
        <div>
          <small>SaaS / 02</small>
          <h2>A plan for every team.</h2>
          <p>
            Give every client a shared view of milestones, decisions and
            progress. Start with a team of any size.
          </p>
          <a href="#action">Plan calculator ↗</a>
        </div>
      </section>
      <footer>
        <a className="logo" href="#top">
          {title}
        </a>
        <a href="#action">Plan calculator</a>
        <a href="#top">Back to top ↑</a>
      </footer>
    </main>
  );
}
