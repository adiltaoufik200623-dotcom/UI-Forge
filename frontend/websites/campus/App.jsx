import React, { useState } from "react";
import photo0 from "../photos/student.webp?inline";
import photo1 from "../photos/laptop.webp?inline";
import photo2 from "../photos/team.webp?inline";
const title = "Campus Club";
const images = [photo0, photo1, photo2];
const items = [
  [
    "Semantic HTML",
    "Use landmarks and meaningful headings to describe the page.",
  ],
  [
    "Responsive CSS",
    "Build from the smallest size and expand the grid when space allows.",
  ],
  [
    "React state",
    "Use a state hook for information that changes when a user takes an action.",
  ],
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
          Try the course ↗
        </a>
      </header>
      <section className="hero">
        <div className="copy">
          <small>Evening school · Web development</small>
          <h1>Build it.</h1>
          <p>
            Start your first web project with three short lessons on markup,
            styling and React.
          </p>
          <div className="row">
            <a className="cta" href="#action">
              Try the course ↘
            </a>
            <a href="#about">About</a>
          </div>
        </div>
        <figure className="visual">
          <img src={images[0]} alt="Semantic HTML" />
        </figure>
      </section>
      <div className="numbers">
        {items.slice(0, 3).map(([name]) => (
          <span key={name}>{name}</span>
        ))}
      </div>
      <section className="action" id="action">
        <small>01 / Campus Club</small>
        <h2>Try the course</h2>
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
            Start your first web project with three short lessons on markup,
            styling and React.
          </p>
          <a href="#action">Try the course ↗</a>
        </div>
      </section>
      <footer>
        <a className="logo" href="#top">
          {title}
        </a>
        <a href="#action">Try the course</a>
        <a href="#top">Back to top ↑</a>
      </footer>
    </main>
  );
}
