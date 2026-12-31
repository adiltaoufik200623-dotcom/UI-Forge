import React, { useState } from "react";
import photo0 from "../photos/room.webp?inline";
import photo1 from "../photos/interior.webp?inline";
import photo2 from "../photos/loft.webp?inline";
const title = "Ligne Atelier";
const images = [photo0, photo1, photo2];
const items = [
  ["Anfa residence", "White oak and natural plaster"],
  ["Horizon loft", "A reading room with an open view"],
  ["Patio house", "A courtyard for family meals"],
];

export default function App() {
  const [index, set] = useState(0),
    modal = React.useRef();
  const [name, caption] = items[index];
  return (
    <main id="top">
      <header>
        <a className="logo" href="#top">
          {title}
        </a>
        <nav>
          <a href="#top">Home</a>
          <a href="#about">About</a>
          <a href="#action">Architecture</a>
        </nav>
        <a className="pill" href="#action">
          Selected spaces ↗
        </a>
      </header>
      <section className="hero">
        <div className="copy">
          <small>Architecture / Interiors</small>
          <h1>Atelier.</h1>
          <p>
            We restore houses and design warm, open interiors for the way people
            live today.
          </p>
          <div className="row">
            <a className="cta" href="#action">
              Selected spaces ↘
            </a>
            <a href="#about">About</a>
          </div>
        </div>
        <figure className="visual">
          <img src={images[0]} alt="Anfa residence" />
        </figure>
      </section>
      <div className="numbers">
        {items.slice(0, 3).map(([name]) => (
          <span key={name}>{name}</span>
        ))}
      </div>
      <section className="action" id="action">
        <small>01 / Ligne Atelier</small>
        <h2>Selected spaces</h2>
        <div className="cards">
          {items.map(([name, caption], i) => (
            <button
              key={name}
              className="choice"
              onClick={() => {
                set(i);
                modal.current.showModal();
              }}
            >
              <img alt="" src={images[i]} />
              <span>{name} ↗</span>
              {caption}
            </button>
          ))}
        </div>
        <dialog ref={modal}>
          <button className="chip" onClick={() => modal.current.close()}>
            Close ✕
          </button>
          <img src={images[index]} alt={name} />
          <div className="bill">
            <div>
              <strong>{name}</strong>
              <p>{caption}</p>
            </div>
            <button
              className="cta"
              onClick={() => set((index + 1) % items.length)}
            >
              Next →
            </button>
          </div>
        </dialog>
      </section>
      <section className="about" id="about">
        <img alt="" loading="lazy" src={images[1]} />
        <div>
          <small>Architecture / 02</small>
          <h2>From the archive.</h2>
          <p>
            We restore houses and design warm, open interiors for the way people
            live today.
          </p>
          <a href="#action">Selected spaces ↗</a>
        </div>
      </section>
      <footer>
        <a className="logo" href="#top">
          {title}
        </a>
        <a href="#action">Selected spaces</a>
        <a href="#top">Back to top ↑</a>
      </footer>
    </main>
  );
}
