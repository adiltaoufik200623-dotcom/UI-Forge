import React, { useState } from "react";
import photo0 from "../photos/outdoor.webp?inline";
import photo1 from "../photos/maroc.webp?inline";
import photo2 from "../photos/sand.webp?inline";
const title = "Slow Atlas";
const images = [photo0, photo1, photo2];
const items = [
  ["Mountain lodge", 540],
  ["Medina riad", 750],
  ["Desert camp", 950],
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
  const [index, set] = useState(0),
    [nights, change] = useState(3),
    [rooms, count] = useState(1);
  const [name, rate] = items[index],
    cost = nights * rate * rooms;
  return (
    <main id="top">
      <header>
        <a className="logo" href="#top">
          {title}
        </a>
        <nav>
          <a href="#top">Home</a>
          <a href="#about">About</a>
          <a href="#action">Travel</a>
        </nav>
        <a className="pill" href="#action">
          Plan your trip ↗
        </a>
      </header>
      <section className="hero">
        <div className="copy">
          <small>Small group travel</small>
          <h1>Past the peaks.</h1>
          <p>
            Choose a base in Morocco and budget for the next chapter of your
            trip.
          </p>
          <div className="row">
            <a className="cta" href="#action">
              Plan your trip ↘
            </a>
            <a href="#about">About</a>
          </div>
        </div>
        <figure className="visual">
          <img src={images[0]} alt="Mountain lodge" />
        </figure>
      </section>
      <div className="numbers">
        {items.slice(0, 3).map(([name]) => (
          <span key={name}>{name}</span>
        ))}
      </div>
      <section className="action" id="action">
        <small>01 / Slow Atlas</small>
        <h2>Plan your trip</h2>
        <div className="cards">
          {items.map(([title, amount], i) => (
            <button
              key={title}
              className="choice"
              onClick={() => set(i)}
              aria-pressed={i === index}
            >
              <img src={images[i]} alt="" />
              <span>{title}</span>
              <b>{money(amount)}</b> / night
            </button>
          ))}
        </div>
        <div className="fields">
          <label>
            Nights · {nights}
            <input
              type="range"
              min="1"
              max="21"
              value={nights}
              onChange={(e) => change(+e.target.value)}
            />
          </label>
          <label>
            Rooms
            <select value={rooms} onChange={(e) => count(+e.target.value)}>
              {[1, 2, 3, 4].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="bill">
          <strong>Estimated stay · {money(cost)}</strong>
          <button
            className="cta"
            onClick={() =>
              save("Stay", [
                name,
                nights + " nights",
                rooms + " rooms",
                money(cost),
              ])
            }
          >
            Save itinerary ↓
          </button>
        </div>
      </section>
      <section className="about" id="about">
        <img alt="" loading="lazy" src={images[1]} />
        <div>
          <small>Travel / 02</small>
          <h2>Choose your own pace.</h2>
          <p>
            Choose a base in Morocco and budget for the next chapter of your
            trip.
          </p>
          <a href="#action">Plan your trip ↗</a>
        </div>
      </section>
      <footer>
        <a className="logo" href="#top">
          {title}
        </a>
        <a href="#action">Plan your trip</a>
        <a href="#top">Back to top ↑</a>
      </footer>
    </main>
  );
}
