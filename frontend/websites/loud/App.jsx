import React, { useState } from "react";
import photo0 from "../photos/editor.webp?inline";
import photo1 from "../photos/working.webp?inline";
import photo2 from "../photos/gallery.webp?inline";
const title = "Loudly®";
const images = [photo0, photo1, photo2];
const items = [
  ["Identity system", 8900],
  ["Launch campaign", 5400],
  ["Brand workshop", 3200],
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
          <a href="#action">Agency</a>
        </nav>
        <a className="pill" href="#action">
          Build a brief ↗
        </a>
      </header>
      <section className="hero">
        <div className="copy">
          <small>Brand strategy / Rabat</small>
          <h1>Get noticed.</h1>
          <p>
            Identity, strategy and campaigns for brands that want to be
            remembered.
          </p>
          <div className="row">
            <a className="cta" href="#action">
              Build a brief ↘
            </a>
            <a href="#about">About</a>
          </div>
        </div>
        <figure className="visual">
          <img src={images[0]} alt="Identity system" />
        </figure>
      </section>
      <div className="numbers">
        {items.slice(0, 3).map(([name]) => (
          <span key={name}>{name}</span>
        ))}
      </div>
      <section className="action" id="action">
        <small>01 / Loudly®</small>
        <h2>Build a brief</h2>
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
          <small>Agency / 02</small>
          <h2>Set the scope.</h2>
          <p>
            Identity, strategy and campaigns for brands that want to be
            remembered.
          </p>
          <a href="#action">Build a brief ↗</a>
        </div>
      </section>
      <footer>
        <a className="logo" href="#top">
          {title}
        </a>
        <a href="#action">Build a brief</a>
        <a href="#top">Back to top ↑</a>
      </footer>
    </main>
  );
}
