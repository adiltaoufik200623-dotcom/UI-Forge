import React, { useState } from "react";
import photo0 from "../photos/app.webp?inline";
import photo1 from "../photos/code.webp?inline";
import photo2 from "../photos/desk.webp?inline";
const title = "Stackbase";
const images = [photo0, photo1, photo2];
const items = [
  ["Basic", 29],
  ["Pro", 69],
  ["Company", 119],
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
          Compare plans ↗
        </a>
      </header>
      <section className="hero">
        <div className="copy">
          <small>Workflows for distributed teams</small>
          <h1>Ship on time.</h1>
          <p>
            Collect feedback and organise release notes with your whole team in
            one place.
          </p>
          <div className="row">
            <a className="cta" href="#action">
              Compare plans ↘
            </a>
            <a href="#about">About</a>
          </div>
        </div>
        <div className="phone">
          <small>{title}</small>
          <h3>Workspace</h3>
          <img alt="" src={images[0]} />
          {items.map(([name]) => (
            <p key={name}>
              {name} <span>●</span>
            </p>
          ))}
          <a className="chip" href="#action">
            Compare plans ↗
          </a>
        </div>
      </section>
      <div className="numbers">
        {items.slice(0, 3).map(([name]) => (
          <span key={name}>{name}</span>
        ))}
      </div>
      <section className="action" id="action">
        <small>01 / Stackbase</small>
        <h2>Compare plans</h2>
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
            Collect feedback and organise release notes with your whole team in
            one place.
          </p>
          <a href="#action">Compare plans ↗</a>
        </div>
      </section>
      <footer>
        <a className="logo" href="#top">
          {title}
        </a>
        <a href="#action">Compare plans</a>
        <a href="#top">Back to top ↑</a>
      </footer>
    </main>
  );
}
