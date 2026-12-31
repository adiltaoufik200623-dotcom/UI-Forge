import React, { useState } from "react";
import photo0 from "../photos/man.webp?inline";
import photo1 from "../photos/art.webp?inline";
import photo2 from "../photos/style.webp?inline";
const title = "Raw Type";
const images = [photo0, photo1, photo2];
const items = [
  ["In person", "A portrait series for emerging talent"],
  ["Chroma", "Exhibition identity and print design"],
  ["Sidewalk", "Editorial direction for a streetwear collection"],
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
          <a href="#action">Portfolio</a>
        </nav>
        <a className="pill" href="#action">
          Explore projects ↗
        </a>
      </header>
      <section className="hero">
        <div className="copy">
          <small>Independent art direction</small>
          <h1>Sami Noor</h1>
          <p>
            Selected identities and campaigns by a multidisciplinary designer
            based in Rabat.
          </p>
          <div className="row">
            <a className="cta" href="#action">
              Explore projects ↘
            </a>
            <a href="#about">About</a>
          </div>
        </div>
        <figure className="visual">
          <img src={images[0]} alt="In person" />
        </figure>
      </section>
      <div className="numbers">
        {items.slice(0, 3).map(([name]) => (
          <span key={name}>{name}</span>
        ))}
      </div>
      <section className="action" id="action">
        <small>01 / Raw Type</small>
        <h2>Explore projects</h2>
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
          <small>Portfolio / 02</small>
          <h2>From the archive.</h2>
          <p>
            Selected identities and campaigns by a multidisciplinary designer
            based in Rabat.
          </p>
          <a href="#action">Explore projects ↗</a>
        </div>
      </section>
      <footer>
        <a className="logo" href="#top">
          {title}
        </a>
        <a href="#action">Explore projects</a>
        <a href="#top">Back to top ↑</a>
      </footer>
    </main>
  );
}
