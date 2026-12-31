import React, { useState } from "react";
import photo0 from "../photos/office.webp?inline";
import photo1 from "../photos/team.webp?inline";
import photo2 from "../photos/working.webp?inline";
const title = "Dossier";
const images = [photo0, photo1, photo2];
const items = [
  ["Product designer", "Rabat"],
  ["Front-end developer", "Remote"],
  ["Project manager", "Casablanca"],
  ["UX researcher", "Remote"],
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
  const [q, search] = useState(""),
    [saved, toggle] = useState([]);
  const rows = items.filter((row) =>
    row.join(" ").toLowerCase().includes(q.toLowerCase()),
  );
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
          Browse roles ↗
        </a>
      </header>
      <section className="hero">
        <div className="copy">
          <small>Careers · Morocco</small>
          <h1>Find your team.</h1>
          <p>
            Search a selection of open roles across product, design and
            engineering. Save your shortlist.
          </p>
          <div className="row">
            <a className="cta" href="#action">
              Browse roles ↘
            </a>
            <a href="#about">About</a>
          </div>
        </div>
        <figure className="visual">
          <img src={images[0]} alt="Product designer" />
        </figure>
      </section>
      <div className="numbers">
        {items.slice(0, 3).map(([name]) => (
          <span key={name}>{name}</span>
        ))}
      </div>
      <section className="action" id="action">
        <small>01 / Dossier</small>
        <h2>Browse roles</h2>
        <label>
          Title or city
          <input
            type="search"
            value={q}
            onChange={(e) => search(e.target.value)}
            placeholder="Try Remote"
          />
        </label>
        {rows.map(([name, place]) => (
          <div className="bill" key={name}>
            <div>
              <strong>{name}</strong>
              <p>{place}</p>
            </div>
            <button
              className="chip"
              aria-pressed={saved.includes(name)}
              onClick={() =>
                toggle(
                  saved.includes(name)
                    ? saved.filter((x) => x !== name)
                    : [...saved, name],
                )
              }
            >
              {saved.includes(name) ? "Saved ✓" : "Save"}
            </button>
          </div>
        ))}
        {!rows.length && <p>No matching positions</p>}
        <button
          className="cta"
          disabled={!saved.length}
          onClick={() => save("Jobs", saved)}
        >
          Download shortlist ({saved.length})
        </button>
      </section>
      <section className="about" id="about">
        <img alt="" loading="lazy" src={images[1]} />
        <div>
          <small>Business / 02</small>
          <h2>What’s next?</h2>
          <p>
            Search a selection of open roles across product, design and
            engineering. Save your shortlist.
          </p>
          <a href="#action">Browse roles ↗</a>
        </div>
      </section>
      <footer>
        <a className="logo" href="#top">
          {title}
        </a>
        <a href="#action">Browse roles</a>
        <a href="#top">Back to top ↑</a>
      </footer>
    </main>
  );
}
