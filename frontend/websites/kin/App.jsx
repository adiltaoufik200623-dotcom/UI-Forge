import React, { useState } from "react";
import photo0 from "../photos/help.webp?inline";
import photo1 from "../photos/plant.webp?inline";
import photo2 from "../photos/community.webp?inline";
const title = "Kin Works";
const images = [photo0, photo1, photo2];
const items = [
  ["Lunch portions", 24],
  ["School kits", 85],
  ["Tree seedlings", 38],
];

const money = (n) =>
  n.toLocaleString("en-US", { maximumFractionDigits: 2 }) + " DH";

export default function App() {
  const [amount, set] = useState(500);
  return (
    <main id="top">
      <header>
        <a className="logo" href="#top">
          {title}
        </a>
        <nav>
          <a href="#top">Home</a>
          <a href="#about">About</a>
          <a href="#action">Nonprofit</a>
        </nav>
        <a className="pill" href="#action">
          Plan your support ↗
        </a>
      </header>
      <section className="hero">
        <div className="copy">
          <small>Community action</small>
          <h1>Grow together.</h1>
          <p>
            Explore the difference local support can make to schools, shared
            gardens and neighbourhood kitchens.
          </p>
          <div className="row">
            <a className="cta" href="#action">
              Plan your support ↘
            </a>
            <a href="#about">About</a>
          </div>
        </div>
        <figure className="visual">
          <img src={images[0]} alt="Lunch portions" />
        </figure>
      </section>
      <div className="numbers">
        {items.slice(0, 3).map(([name]) => (
          <span key={name}>{name}</span>
        ))}
      </div>
      <section className="action" id="action">
        <small>01 / Kin Works</small>
        <h2>Plan your support</h2>
        <label>
          Support budget · {money(amount)}
          <input
            type="range"
            min="100"
            max="5000"
            value={amount}
            step="50"
            onChange={(e) => set(+e.target.value)}
          />
        </label>
        <div className="cards">
          {items.map(([name, price], i) => (
            <div className="choice" key={name}>
              <img src={images[i]} alt="" />
              <span>
                {Math.floor(amount / price)} {name}
              </span>
              {money(price)} each
            </div>
          ))}
        </div>
        <p>
          Each option uses the full budget separately. Estimates only. No
          payment is collected.
        </p>
      </section>
      <section className="about" id="about">
        <img alt="" loading="lazy" src={images[1]} />
        <div>
          <small>Nonprofit / 02</small>
          <h2>See the difference.</h2>
          <p>
            Explore the difference local support can make to schools, shared
            gardens and neighbourhood kitchens.
          </p>
          <a href="#action">Plan your support ↗</a>
        </div>
      </section>
      <footer>
        <a className="logo" href="#top">
          {title}
        </a>
        <a href="#action">Plan your support</a>
        <a href="#top">Back to top ↑</a>
      </footer>
    </main>
  );
}
