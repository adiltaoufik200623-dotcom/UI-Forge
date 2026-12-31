import React, { useState } from "react";
import photo0 from "../photos/house.webp?inline";
import photo1 from "../photos/home.webp?inline";
import photo2 from "../photos/wall.webp?inline";
const title = "Harbor Homes";
const images = [photo0, photo1, photo2];
const items = [
  ["Villa Palm", 3450000],
  ["Atlas house", 2150000],
  ["Park apartment", 1380000],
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
  const [budget, limit] = useState(3600000),
    [saved, toggle] = useState([]);
  return (
    <main id="top">
      <header>
        <a className="logo" href="#top">
          {title}
        </a>
        <nav>
          <a href="#top">Home</a>
          <a href="#about">About</a>
          <a href="#action">Real estate</a>
        </nav>
        <a className="pill" href="#action">
          Available homes ↗
        </a>
      </header>
      <section className="hero">
        <div className="copy">
          <small>Casablanca · Residences</small>
          <h1>Room to grow.</h1>
          <p>
            Explore homes with sunlit rooms and outdoor space. See what fits
            your budget.
          </p>
          <div className="row">
            <a className="cta" href="#action">
              Available homes ↘
            </a>
            <a href="#about">About</a>
          </div>
        </div>
        <figure className="visual">
          <img src={images[0]} alt="Villa Palm" />
        </figure>
      </section>
      <div className="numbers">
        {items.slice(0, 3).map(([name]) => (
          <span key={name}>{name}</span>
        ))}
      </div>
      <section className="action" id="action">
        <small>01 / Harbor Homes</small>
        <h2>Available homes</h2>
        <label>
          Maximum price · {money(budget)}
          <input
            type="range"
            value={budget}
            min="1300000"
            max="3600000"
            step="50000"
            onChange={(e) => limit(+e.target.value)}
          />
        </label>
        <div className="cards">
          {items.map(([name, price], i) =>
            price > budget ? null : (
              <button
                className="choice"
                aria-pressed={saved.includes(i)}
                onClick={() =>
                  toggle(
                    saved.includes(i)
                      ? saved.filter((x) => x !== i)
                      : [...saved, i],
                  )
                }
                key={name}
              >
                <img src={images[i]} alt="" />
                <span>{name}</span>
                <b>{money(price)}</b>
                <p>{saved.includes(i) ? "Saved ✓" : "+ Shortlist"}</p>
              </button>
            ),
          )}
        </div>
        {!items.some(([, p]) => p <= budget) && <p>No homes within budget.</p>}
        <div className="bill">
          <strong>{saved.length} shortlisted</strong>
          <button
            className="cta"
            disabled={!saved.length}
            onClick={() =>
              save(
                "Shortlist",
                saved.map((i) => items[i][0] + " " + money(items[i][1])),
              )
            }
          >
            Export ↓
          </button>
        </div>
      </section>
      <section className="about" id="about">
        <img alt="" loading="lazy" src={images[1]} />
        <div>
          <small>Real estate / 02</small>
          <h2>Make your shortlist.</h2>
          <p>
            Explore homes with sunlit rooms and outdoor space. See what fits
            your budget.
          </p>
          <a href="#action">Available homes ↗</a>
        </div>
      </section>
      <footer>
        <a className="logo" href="#top">
          {title}
        </a>
        <a href="#action">Available homes</a>
        <a href="#top">Back to top ↑</a>
      </footer>
    </main>
  );
}
