import React, { useState } from "react";
import photo0 from "../photos/lady.webp?inline";
import photo1 from "../photos/editor.webp?inline";
import photo2 from "../photos/garden.webp?inline";
const title = "Selma Editions";
const images = [photo0, photo1, photo2];
const items = [
  ["Violet", "A studio portrait in blue light"],
  ["Gold", "Portraits in late afternoon sun"],
  ["Canopy", "A series on living landscapes"],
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
          Photo index ↗
        </a>
      </header>
      <section className="hero">
        <div className="copy">
          <small>Photography / Selected work</small>
          <h1>Still life.</h1>
          <p>
            A visual diary of the people, colours and objects that shape a city.
          </p>
          <div className="row">
            <a className="cta" href="#action">
              Photo index ↘
            </a>
            <a href="#about">About</a>
          </div>
        </div>
        <figure className="visual">
          <img src={images[0]} alt="Violet" />
        </figure>
      </section>
      <div className="numbers">
        {items.slice(0, 3).map(([name]) => (
          <span key={name}>{name}</span>
        ))}
      </div>
      <section className="action" id="action">
        <small>01 / Selma Editions</small>
        <h2>Photo index</h2>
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
            A visual diary of the people, colours and objects that shape a city.
          </p>
          <a href="#action">Photo index ↗</a>
        </div>
      </section>
      <footer>
        <a className="logo" href="#top">
          {title}
        </a>
        <a href="#action">Photo index</a>
        <a href="#top">Back to top ↑</a>
      </footer>
    </main>
  );
}
