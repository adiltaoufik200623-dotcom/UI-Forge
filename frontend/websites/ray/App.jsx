import React, { useState } from "react";
import photo0 from "../photos/sun.webp?inline";
import photo1 from "../photos/home.webp?inline";
import photo2 from "../photos/wind.webp?inline";
const title = "Ray Solar";
const images = [photo0, photo1, photo2];
const items = [
  ["Compact", 18000],
  ["Family", 30000],
  ["Large", 44000],
];

const money = (n) =>
  n.toLocaleString("en-US", { maximumFractionDigits: 2 }) + " DH";

export default function App() {
  const [bill, set] = useState(900),
    [index, mode] = useState(1);
  const monthly = Math.min(bill * 0.78, [360, 680, 920][index]);
  return (
    <main id="top">
      <header>
        <a className="logo" href="#top">
          {title}
        </a>
        <nav>
          <a href="#top">Home</a>
          <a href="#about">About</a>
          <a href="#action">Energy</a>
        </nav>
        <a className="pill" href="#action">
          Estimate savings ↗
        </a>
      </header>
      <section className="hero">
        <div className="copy">
          <small>Home energy · Morocco</small>
          <h1>Put your roof to work.</h1>
          <p>
            See how a rooftop solar installation could change your monthly
            electricity bill.
          </p>
          <div className="row">
            <a className="cta" href="#action">
              Estimate savings ↘
            </a>
            <a href="#about">About</a>
          </div>
        </div>
        <figure className="visual">
          <img src={images[0]} alt="Compact" />
        </figure>
      </section>
      <div className="numbers">
        {items.slice(0, 3).map(([name]) => (
          <span key={name}>{name}</span>
        ))}
      </div>
      <section className="action" id="action">
        <small>01 / Ray Solar</small>
        <h2>Estimate savings</h2>
        <label>
          Monthly bill · {money(bill)}
          <input
            type="range"
            min="150"
            max="2500"
            step="50"
            value={bill}
            onChange={(e) => set(+e.target.value)}
          />
        </label>
        <div className="cards">
          {items.map(([name, price], i) => (
            <button
              className="choice"
              key={i}
              aria-pressed={index === i}
              onClick={() => mode(i)}
            >
              <span>{name}</span>
              {money(price)}
            </button>
          ))}
        </div>
        <div className="bill">
          <strong>{money(monthly * 12)} / year</strong>
          <strong>
            {(items[index][1] / monthly / 12).toFixed(1)} years to pay back
          </strong>
        </div>
        <p>
          Illustrative estimate. Savings are limited to 78% of the bill and
          capped at {money([360, 680, 920][index])} per month for this system.
        </p>
      </section>
      <section className="about" id="about">
        <img alt="" loading="lazy" src={images[1]} />
        <div>
          <small>Energy / 02</small>
          <h2>Explore your savings.</h2>
          <p>
            See how a rooftop solar installation could change your monthly
            electricity bill.
          </p>
          <a href="#action">Estimate savings ↗</a>
        </div>
      </section>
      <footer>
        <a className="logo" href="#top">
          {title}
        </a>
        <a href="#action">Estimate savings</a>
        <a href="#top">Back to top ↑</a>
      </footer>
    </main>
  );
}
