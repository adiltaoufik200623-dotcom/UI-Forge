import React, { useState } from "react";
import photo0 from "../photos/shoes.webp?inline";
import photo1 from "../photos/clothes.webp?inline";
import photo2 from "../photos/bag.webp?inline";
const title = "Drop 08";
const images = [photo0, photo1, photo2];
const items = [
  ["Sprint runner", 890],
  ["Club tee", 290],
  ["City carry", 740],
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
          <a href="#action">E-commerce</a>
        </nav>
        <a className="pill" href="#action">
          Shop the edit ↗
        </a>
      </header>
      <section className="hero">
        <div className="copy">
          <small>Studio sportswear</small>
          <h1>Fresh out.</h1>
          <p>
            Independent street essentials, selected for life between the track
            and the city.
          </p>
          <div className="row">
            <a className="cta" href="#action">
              Shop the edit ↘
            </a>
            <a href="#about">About</a>
          </div>
        </div>
        <figure className="visual">
          {images.map((src, i) => (
            <img src={src} key={src} alt={items[i][0]} />
          ))}
        </figure>
      </section>
      <div className="numbers">
        {items.slice(0, 3).map(([name]) => (
          <span key={name}>{name}</span>
        ))}
      </div>
      <section className="action" id="action">
        <small>01 / Drop 08</small>
        <h2>Shop the edit</h2>
        <div className="cards">
          {items.map(([name, price], i) => (
            <div className="choice" key={name}>
              <img src={images[i]} alt={name} />
              <span>{name}</span>
              <b>{money(price)}</b>
              <div className="stepper">
                <button
                  aria-label={"Remove " + name}
                  disabled={!bag[i]}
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
        </div>
        <div className="bill">
          <strong>Bag · {money(total)}</strong>
          <button
            className="cta"
            disabled={!total}
            onClick={() =>
              save(
                "Shopping-list",
                items
                  .map(
                    ([n, p], i) => bag[i] + " × " + n + " " + money(p * bag[i]),
                  )
                  .concat("Total " + money(total)),
              )
            }
          >
            Save bag ↓
          </button>
        </div>
      </section>
      <section className="about" id="about">
        <img alt="" loading="lazy" src={images[1]} />
        <div>
          <small>E-commerce / 02</small>
          <h2>Choose your favourites.</h2>
          <p>
            Independent street essentials, selected for life between the track
            and the city.
          </p>
          <a href="#action">Shop the edit ↗</a>
        </div>
      </section>
      <footer>
        <a className="logo" href="#top">
          {title}
        </a>
        <a href="#action">Shop the edit</a>
        <a href="#top">Back to top ↑</a>
      </footer>
    </main>
  );
}
