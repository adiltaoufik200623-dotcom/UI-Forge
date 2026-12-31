import React, { useState } from "react";
import photo0 from "../photos/outdoor.webp?inline";
import photo1 from "../photos/travel.webp?inline";
import photo2 from "../photos/print.webp?inline";
const title = "Field Notes";
const images = [photo0, photo1, photo2];
const items = [
  [
    "Beyond the ridge",
    "Start at dawn when the air is clear. The last climb opens onto a long sweep of ridges. Pack a second layer for the way down.",
  ],
  [
    "Lake crossing",
    "The first boat leaves as the fog lifts. Keep the rhythm slow and listen for the birds along the far shore.",
  ],
  [
    "The long road",
    "Stop where the canyon widens and step away from the car. At sunset the shadows trace every fold of rock.",
  ],
];

export default function App() {
  const [index, set] = useState(0);
  return (
    <main id="top">
      <header>
        <a className="logo" href="#top">
          {title}
        </a>
        <nav>
          <a href="#top">Home</a>
          <a href="#about">About</a>
          <a href="#action">Editorial</a>
        </nav>
        <a className="pill" href="#action">
          Read stories ↗
        </a>
      </header>
      <section className="hero">
        <div className="copy">
          <small>Independent journal · Vol 04</small>
          <h1>Outside.</h1>
          <p>
            A collection of slow journeys through high passes, green valleys and
            open roads.
          </p>
          <div className="row">
            <a className="cta" href="#action">
              Read stories ↘
            </a>
            <a href="#about">About</a>
          </div>
        </div>
        <figure className="visual">
          <img src={images[0]} alt="Beyond the ridge" />
        </figure>
      </section>
      <div className="numbers">
        {items.slice(0, 3).map(([name]) => (
          <span key={name}>{name}</span>
        ))}
      </div>
      <section className="action" id="action">
        <small>01 / Field Notes</small>
        <h2>Read stories</h2>
        <div className="fields">
          {items.map(([name], i) => (
            <button
              className="chip"
              aria-pressed={index === i}
              onClick={() => set(i)}
              key={i}
            >
              {name}
            </button>
          ))}
        </div>
        <article className="feature">
          <img src={images[index]} alt="" />
          <div>
            <h3>{items[index][0]}</h3>
            <p>{items[index][1]}</p>
            <button className="chip" onClick={() => set((index + 1) % 3)}>
              Next story →
            </button>
          </div>
        </article>
      </section>
      <section className="about" id="about">
        <img alt="" loading="lazy" src={images[1]} />
        <div>
          <small>Editorial / 02</small>
          <h2>Another perspective.</h2>
          <p>
            A collection of slow journeys through high passes, green valleys and
            open roads.
          </p>
          <a href="#action">Read stories ↗</a>
        </div>
      </section>
      <footer>
        <a className="logo" href="#top">
          {title}
        </a>
        <a href="#action">Read stories</a>
        <a href="#top">Back to top ↑</a>
      </footer>
    </main>
  );
}
