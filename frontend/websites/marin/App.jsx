import React, { useState } from "react";
import photo0 from "../photos/hotel.webp?inline";
import photo1 from "../photos/pool.webp?inline";
import photo2 from "../photos/room.webp?inline";
const title = "Marin House";
const images = [photo0, photo1, photo2];
const items = [
  ["Garden room", 940],
  ["Pool suite", 1420],
  ["Private villa", 2450],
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
          <a href="#action">Hospitality</a>
        </nav>
        <a className="pill" href="#action">
          Estimate a stay ↗
        </a>
      </header>
      <section className="hero">
        <div className="copy">
          <small>Essaouira · Morocco</small>
          <h1>By the water.</h1>
          <p>
            Wake up to breakfast on the terrace. Stay for the long afternoons by
            the pool.
          </p>
          <div className="row">
            <a className="cta" href="#action">
              Estimate a stay ↘
            </a>
            <a href="#about">About</a>
          </div>
        </div>
        <figure className="visual">
          <img src={images[0]} alt="Garden room" />
        </figure>
      </section>
      <div className="numbers">
        {items.slice(0, 3).map(([name]) => (
          <span key={name}>{name}</span>
        ))}
      </div>
      <section className="action" id="action">
        <small>01 / Marin House</small>
        <h2>Estimate a stay</h2>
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
          <small>Hospitality / 02</small>
          <h2>Choose your own pace.</h2>
          <p>
            Wake up to breakfast on the terrace. Stay for the long afternoons by
            the pool.
          </p>
          <a href="#action">Estimate a stay ↗</a>
        </div>
      </section>
      <footer>
        <a className="logo" href="#top">
          {title}
        </a>
        <a href="#action">Estimate a stay</a>
        <a href="#top">Back to top ↑</a>
      </footer>
    </main>
  );
}
