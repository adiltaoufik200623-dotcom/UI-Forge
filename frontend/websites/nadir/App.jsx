import React, { useState } from "react";
import photo0 from "../photos/portrait.webp?inline";
import photo1 from "../photos/desk.webp?inline";
import photo2 from "../photos/code.webp?inline";
const title = "Nadir Studio";
const images = [photo0, photo1, photo2];
const items = [
  ["Visual hierarchy", "Use size and space to guide attention."],
  ["Grid systems", "Align the page on a responsive twelve column grid."],
  ["Usability testing", "Observe a real task before refining your prototype."],
];

export default function App() {
  const [steps, set] = useState([]);
  const count = steps.length;
  return (
    <main id="top">
      <header>
        <a className="logo" href="#top">
          {title}
        </a>
        <nav>
          <a href="#top">Home</a>
          <a href="#about">About</a>
          <a href="#action">Education</a>
        </nav>
        <a className="pill" href="#action">
          Course outline ↗
        </a>
      </header>
      <section className="hero">
        <div className="copy">
          <small>Live cohort / Design school</small>
          <h1>Interfaces that work.</h1>
          <p>
            Learn UI design by rebuilding a product from the first sketch to the
            final prototype.
          </p>
          <div className="row">
            <a className="cta" href="#action">
              Course outline ↘
            </a>
            <a href="#about">About</a>
          </div>
        </div>
        <figure className="visual">
          <img src={images[0]} alt="Visual hierarchy" />
        </figure>
      </section>
      <div className="numbers">
        {items.slice(0, 3).map(([name]) => (
          <span key={name}>{name}</span>
        ))}
      </div>
      <section className="action" id="action">
        <small>01 / Nadir Studio</small>
        <h2>Course outline</h2>
        <div className="bill">
          <strong>
            {count} of {items.length} lessons
          </strong>
          <progress
            aria-label="Course progress"
            max={items.length}
            value={count}
          />
        </div>
        {items.map(([lesson, body], i) => (
          <details key={lesson} open={i === 0}>
            <summary>
              0{i + 1} / {lesson}
            </summary>
            <p>{body}</p>
            <button
              className="chip"
              aria-pressed={steps.includes(i)}
              onClick={() =>
                set(
                  steps.includes(i)
                    ? steps.filter((x) => x !== i)
                    : [...steps, i],
                )
              }
            >
              {steps.includes(i) ? "Completed ✓" : "Mark complete"}
            </button>
          </details>
        ))}
      </section>
      <section className="about" id="about">
        <img alt="" loading="lazy" src={images[1]} />
        <div>
          <small>Education / 02</small>
          <h2>Learn one lesson at a time.</h2>
          <p>
            Learn UI design by rebuilding a product from the first sketch to the
            final prototype.
          </p>
          <a href="#action">Course outline ↗</a>
        </div>
      </section>
      <footer>
        <a className="logo" href="#top">
          {title}
        </a>
        <a href="#action">Course outline</a>
        <a href="#top">Back to top ↑</a>
      </footer>
    </main>
  );
}
