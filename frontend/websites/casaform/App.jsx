import React, { useState } from "react";
import photo0 from "../photos/loft.webp?inline";
import photo1 from "../photos/room.webp?inline";
import photo2 from "../photos/studio.webp?inline";
const title = "Casaform";
const images = [photo0, photo1, photo2];
const items = [
  ["Layout consultation", 1200],
  ["Materials board", 1900],
  ["Lighting plan", 2400],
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
  const [chosen, set] = useState([0]);
  const services = items.filter((_, i) => chosen.includes(i));
  const total = services.reduce((s, [, price]) => s + price, 0);

  return (
    <main id="top">
      <header>
        <a className="logo" href="#top">
          {title}
        </a>
        <nav>
          <a href="#top">Home</a>
          <a href="#about">About</a>
          <a href="#action">Architecture</a>
        </nav>
        <a className="pill" href="#action">
          Build an estimate ↗
        </a>
      </header>
      <section className="hero">
        <div className="copy">
          <small>Interior design practice</small>
          <h1>Only the essentials.</h1>
          <p>
            We design quiet places with tactile materials, from the first floor
            plan to furniture and lighting.
          </p>
          <div className="row">
            <a className="cta" href="#action">
              Build an estimate ↘
            </a>
            <a href="#about">About</a>
          </div>
        </div>
        <figure className="visual">
          <img src={images[0]} alt="Layout consultation" />
        </figure>
      </section>
      <div className="numbers">
        {items.slice(0, 3).map(([name]) => (
          <span key={name}>{name}</span>
        ))}
      </div>
      <section className="action" id="action">
        <small>01 / Casaform</small>
        <h2>Build an estimate</h2>
        <div className="cards">
          {items.map(([title, cost], i) => (
            <button
              className="choice"
              key={title}
              onClick={() =>
                set(
                  chosen.includes(i)
                    ? chosen.filter((x) => x !== i)
                    : [...chosen, i],
                )
              }
              aria-pressed={chosen.includes(i)}
            >
              <img src={images[i]} alt="" />
              <span>
                {chosen.includes(i) ? "✓" : "＋"} {title}
              </span>
              <b>{money(cost)}</b>
            </button>
          ))}
        </div>
        <div className="bill">
          <strong>Total · {money(total)}</strong>
          <button
            className="cta"
            disabled={!chosen.length}
            onClick={() =>
              save(
                title + " estimate",
                services
                  .map((x) => x[0] + " " + money(x[1]))
                  .concat("Total " + money(total)),
              )
            }
          >
            Download estimate ↓
          </button>
        </div>
      </section>
      <section className="about" id="about">
        <img alt="" loading="lazy" src={images[1]} />
        <div>
          <small>Architecture / 02</small>
          <h2>Set the scope.</h2>
          <p>
            We design quiet places with tactile materials, from the first floor
            plan to furniture and lighting.
          </p>
          <a href="#action">Build an estimate ↗</a>
        </div>
      </section>
      <footer>
        <a className="logo" href="#top">
          {title}
        </a>
        <a href="#action">Build an estimate</a>
        <a href="#top">Back to top ↑</a>
      </footer>
    </main>
  );
}
