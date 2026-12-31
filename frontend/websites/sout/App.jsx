import React, { useState } from "react";
import photo0 from "../photos/event.webp?inline";
import photo1 from "../photos/music.webp?inline";
import photo2 from "../photos/podcast.webp?inline";
const title = "Sout FM";
const images = [photo0, photo1, photo2];
const items = [
  ["Echo Stage", "18h30"],
  ["Live Room", "20h00"],
  ["Midnight Talk", "22h30"],
];

export default function App() {
  const [saved, set] = useState([]),
    [mine, toggle] = useState(false);
  return (
    <main id="top">
      <header>
        <a className="logo" href="#top">
          {title}
        </a>
        <nav>
          <a href="#top">Home</a>
          <a href="#about">About</a>
          <a href="#action">Events</a>
        </nav>
        <a className="pill" href="#action">
          Your programme ↗
        </a>
      </header>
      <section className="hero">
        <div className="copy">
          <small>Independent music festival</small>
          <h1>All night radio.</h1>
          <p>
            Three stages of live sets and conversations in Casablanca. Save a
            programme for the night.
          </p>
          <div className="row">
            <a className="cta" href="#action">
              Your programme ↘
            </a>
            <a href="#about">About</a>
          </div>
        </div>
        <figure className="visual">
          <img src={images[0]} alt="Echo Stage" />
        </figure>
      </section>
      <div className="numbers">
        {items.slice(0, 3).map(([name]) => (
          <span key={name}>{name}</span>
        ))}
      </div>
      <section className="action" id="action">
        <small>01 / Sout FM</small>
        <h2>Your programme</h2>
        <button
          className="chip"
          aria-pressed={mine}
          onClick={() => toggle(!mine)}
        >
          {mine ? "All sets" : "My schedule"} ({saved.length})
        </button>
        {items.map(([name, time], i) =>
          mine && !saved.includes(i) ? null : (
            <div key={name} className="dish">
              <img src={images[i]} alt="" />
              <div>
                <strong>{name}</strong>
                <p>{time}</p>
              </div>
              <button
                className="chip"
                aria-pressed={saved.includes(i)}
                onClick={() =>
                  set(
                    saved.includes(i)
                      ? saved.filter((x) => x !== i)
                      : [...saved, i],
                  )
                }
              >
                {saved.includes(i) ? "Remove" : "Add"}
              </button>
            </div>
          ),
        )}
        {mine && !saved.length && (
          <p>Switch to all sets to build your schedule.</p>
        )}
      </section>
      <section className="about" id="about">
        <img alt="" loading="lazy" src={images[1]} />
        <div>
          <small>Events / 02</small>
          <h2>Choose your sound.</h2>
          <p>
            Three stages of live sets and conversations in Casablanca. Save a
            programme for the night.
          </p>
          <a href="#action">Your programme ↗</a>
        </div>
      </section>
      <footer>
        <a className="logo" href="#top">
          {title}
        </a>
        <a href="#action">Your programme</a>
        <a href="#top">Back to top ↑</a>
      </footer>
    </main>
  );
}
