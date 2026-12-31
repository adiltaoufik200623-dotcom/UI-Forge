import React, { useState } from "react";
import photo0 from "../photos/bridge.webp?inline";
import photo1 from "../photos/desk.webp?inline";
import photo2 from "../photos/office.webp?inline";
const title = "Ratio";
const images = [photo0, photo1, photo2];
const items = [
  ["Personal", 6],
  ["Auto", 5],
  ["Housing", 4],
];

const money = (n) =>
  n.toLocaleString("en-US", { maximumFractionDigits: 2 }) + " DH";

export default function App() {
  const [sum, set] = useState(150000),
    [years, length] = useState(5),
    [type, choose] = useState(0);
  const rate = items[type][1] / 1200;
  const monthly = (sum * rate) / (1 - (1 + rate) ** (-12 * years));
  return (
    <main id="top">
      <header>
        <a className="logo" href="#top">
          {title}
        </a>
        <nav>
          <a href="#top">Home</a>
          <a href="#about">About</a>
          <a href="#action">Finance</a>
        </nav>
        <a className="pill" href="#action">
          Calculate payment ↗
        </a>
      </header>
      <section className="hero">
        <div className="copy">
          <small>Finance tools / Personal</small>
          <h1>Know your numbers.</h1>
          <p>
            Estimate your monthly loan payment, total cost and interest before
            comparing offers.
          </p>
          <div className="row">
            <a className="cta" href="#action">
              Calculate payment ↘
            </a>
            <a href="#about">About</a>
          </div>
        </div>
        <div className="mock">
          <header>
            <b>{title}</b>
            <span>JAN — DEC</span>
          </header>
          <strong>28,400 DH</strong>
          <figure>
            {[23, 54, 49, 67, 40, 58, 85, 65, 92, 72, 84, 98].map((h, i) => (
              <i key={i} style={{ height: h + "%" }} />
            ))}
          </figure>
          {items.map(([k, v]) => (
            <p key={k}>
              {k} <b>{v}%</b>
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
        <small>01 / Ratio</small>
        <h2>Calculate payment</h2>
        <div className="fields">
          {items.map(([name, apr], i) => (
            <button
              key={name}
              className="chip"
              aria-pressed={type === i}
              onClick={() => choose(i)}
            >
              {name} · {apr}%
            </button>
          ))}
        </div>
        <div className="fields">
          <label>
            Amount · {money(sum)}
            <input
              type="range"
              min="10000"
              max="1500000"
              step="5000"
              value={sum}
              onChange={(e) => set(+e.target.value)}
            />
          </label>
          <label>
            Years · {years}
            <input
              type="range"
              min="1"
              max="25"
              value={years}
              onChange={(e) => length(+e.target.value)}
            />
          </label>
        </div>
        <div className="bill">
          <strong>{money(monthly)} / month</strong>
          <strong>{money(monthly * 12 * years - sum)} interest</strong>
        </div>
        <p>Fixed rate simulation. Fees and insurance excluded.</p>
      </section>
      <section className="about" id="about">
        <img alt="" loading="lazy" src={images[1]} />
        <div>
          <small>Finance / 02</small>
          <h2>See the full cost.</h2>
          <p>
            Estimate your monthly loan payment, total cost and interest before
            comparing offers.
          </p>
          <a href="#action">Calculate payment ↗</a>
        </div>
      </section>
      <footer>
        <a className="logo" href="#top">
          {title}
        </a>
        <a href="#action">Calculate payment</a>
        <a href="#top">Back to top ↑</a>
      </footer>
    </main>
  );
}
