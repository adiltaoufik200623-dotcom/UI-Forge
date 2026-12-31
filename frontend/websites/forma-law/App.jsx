import React, { useState } from "react";
import photo0 from "../photos/law.webp?inline";
import photo1 from "../photos/bridge.webp?inline";
import photo2 from "../photos/meeting.webp?inline";
const title = "Bennani & Co.";
const images = [photo0, photo1, photo2];
const items = [
  ["Contracts", "Bring the current draft and any relevant correspondence."],
  ["Business formation", "Prepare a list of founders and proposed activities."],
  [
    "Commercial leases",
    "Bring the proposed lease and the property description.",
  ],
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

export default function App() {
  const [selected, set] = useState(0);
  return (
    <main id="top">
      <header>
        <a className="logo" href="#top">
          {title}
        </a>
        <nav>
          <a href="#top">Home</a>
          <a href="#about">About</a>
          <a href="#action">Business</a>
        </nav>
        <a className="pill" href="#action">
          Prepare a meeting ↗
        </a>
      </header>
      <section className="hero">
        <div className="copy">
          <small>Independent legal practice</small>
          <h1>Clear next steps.</h1>
          <p>
            Explore our services and prepare a list of documents for your first
            meeting.
          </p>
          <div className="row">
            <a className="cta" href="#action">
              Prepare a meeting ↘
            </a>
            <a href="#about">About</a>
          </div>
        </div>
        <figure className="visual">
          <img src={images[0]} alt="Contracts" />
        </figure>
      </section>
      <div className="numbers">
        {items.slice(0, 3).map(([name]) => (
          <span key={name}>{name}</span>
        ))}
      </div>
      <section className="action" id="action">
        <small>01 / Bennani & Co.</small>
        <h2>Prepare a meeting</h2>
        <div className="feature">
          <img alt="" src={images[selected]} />
          <div>
            {items.map(([name, body], i) => (
              <div key={name} className="question">
                <button aria-expanded={selected === i} onClick={() => set(i)}>
                  {name} {selected === i ? "↓" : "→"}
                </button>
                {selected === i && <p>{body}</p>}
              </div>
            ))}
            <button
              className="cta"
              onClick={() => save("Documents", items[selected])}
            >
              Download checklist ↓
            </button>
          </div>
        </div>
        <p>General preparation guide only. No personalised legal advice.</p>
      </section>
      <section className="about" id="about">
        <img alt="" loading="lazy" src={images[1]} />
        <div>
          <small>Business / 02</small>
          <h2>Prepare for your visit.</h2>
          <p>
            Explore our services and prepare a list of documents for your first
            meeting.
          </p>
          <a href="#action">Prepare a meeting ↗</a>
        </div>
      </section>
      <footer>
        <a className="logo" href="#top">
          {title}
        </a>
        <a href="#action">Prepare a meeting</a>
        <a href="#top">Back to top ↑</a>
      </footer>
    </main>
  );
}
