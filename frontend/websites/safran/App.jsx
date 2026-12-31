import React, { useState } from "react";
import photo0 from "../photos/pasta.webp?inline";
import photo1 from "../photos/bowl.webp?inline";
import photo2 from "../photos/bread.webp?inline";
const title = "Safran";
const images = [photo0, photo1, photo2];
const items = [
  ["Basil pasta", 95],
  ["Market greens", 65],
  ["Focaccia", 38],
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
  const [bag, set] = useState([0, 0, 0]);
  function change(i, d) {
    set(bag.map((v, j) => (j === i ? Math.max(0, v + d) : v)));
  }
  const total = bag.reduce((s, n, i) => s + n * items[i][1], 0);

  return (
    <main id="top">
      <header>
        <a className="logo" href="#top">
          {title}
        </a>
        <nav>
          <a href="#top">Home</a>
          <a href="#about">About</a>
          <a href="#action">Restaurant</a>
        </nav>
        <a className="pill" href="#action">
          Create an order ↗
        </a>
      </header>
      <section className="hero">
        <div className="copy">
          <small>Contemporary table · Casa</small>
          <h1>At our table.</h1>
          <p>
            Order a small plate or plan a shared dinner. Each dish follows the
            seasons.
          </p>
          <div className="row">
            <a className="cta" href="#action">
              Create an order ↘
            </a>
            <a href="#about">About</a>
          </div>
        </div>
        <figure className="visual">
          <img src={images[0]} alt="Basil pasta" />
        </figure>
      </section>
      <div className="numbers">
        {items.slice(0, 3).map(([name]) => (
          <span key={name}>{name}</span>
        ))}
      </div>
      <section className="action" id="action">
        <small>01 / Safran</small>
        <h2>Create an order</h2>
        {items.map(([name, price], i) => (
          <div className="dish" key={name}>
            <img alt="" src={images[i]} />
            <div>
              <strong>{name}</strong>
              <p>{money(price)}</p>
            </div>
            <div className="stepper">
              <button
                disabled={!bag[i]}
                aria-label={"Remove " + name}
                onClick={() => change(i, -1)}
              >
                −
              </button>
              {bag[i]}
              <button aria-label={"Add " + name} onClick={() => change(i, 1)}>
                +
              </button>
            </div>
          </div>
        ))}
        <div className="bill">
          <strong>Total · {money(total)}</strong>
          <button
            className="cta"
            disabled={!total}
            onClick={() =>
              save(
                "Menu",
                items
                  .map(
                    ([n, p], i) => bag[i] + " × " + n + " " + money(p * bag[i]),
                  )
                  .concat("Total " + money(total)),
              )
            }
          >
            Save order ↓
          </button>
        </div>
        <p>Demo only · No order submitted</p>
      </section>
      <section className="about" id="about">
        <img alt="" loading="lazy" src={images[1]} />
        <div>
          <small>Restaurant / 02</small>
          <h2>Your order, your way.</h2>
          <p>
            Order a small plate or plan a shared dinner. Each dish follows the
            seasons.
          </p>
          <a href="#action">Create an order ↗</a>
        </div>
      </section>
      <footer>
        <a className="logo" href="#top">
          {title}
        </a>
        <a href="#action">Create an order</a>
        <a href="#top">Back to top ↑</a>
      </footer>
    </main>
  );
}
