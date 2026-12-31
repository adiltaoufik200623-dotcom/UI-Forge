import React, { useState } from "react";
import photo0 from "../photos/wedding.webp?inline";
import photo1 from "../photos/flower.webp?inline";
import photo2 from "../photos/dinner.webp?inline";
const title = "Mille";
const images = [photo0, photo1, photo2];
const items = [
  ["Ceremony", "16h30"],
  ["Dinner", "19h30"],
  ["Dancing", "22h00"],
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
  const [guest, set] = useState(""),
    [reply, choose] = useState("Attending");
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
          Prepare RSVP ↗
        </a>
      </header>
      <section className="hero">
        <div className="copy">
          <small>Marrakech · 12 June 2028</small>
          <h1>Leila & Adam</h1>
          <p>
            We are getting married. Join us for a garden ceremony, dinner and a
            night under the stars.
          </p>
          <div className="row">
            <a className="cta" href="#action">
              Prepare RSVP ↘
            </a>
            <a href="#about">About</a>
          </div>
        </div>
        <figure className="visual">
          <img src={images[0]} alt="Ceremony" />
        </figure>
      </section>
      <div className="numbers">
        {items.slice(0, 3).map(([name]) => (
          <span key={name}>{name}</span>
        ))}
      </div>
      <section className="action" id="action">
        <small>01 / Mille</small>
        <h2>Prepare RSVP</h2>
        <div className="cards">
          {items.map(([name, time]) => (
            <div key={name} className="choice">
              <span>{name}</span>
              {time}
            </div>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            save("RSVP", [guest, reply, "12 June 2028"]);
          }}
        >
          <div className="fields">
            <label>
              Your name
              <input
                required
                maxLength={80}
                value={guest}
                onChange={(e) => set(e.target.value)}
              />
            </label>
            <label>
              Response
              <select onChange={(e) => choose(e.target.value)}>
                <option>Attending</option>
                <option>Attending with a guest</option>
                <option>Unable to attend</option>
              </select>
            </label>
            <button className="cta" disabled={!guest.trim()}>
              Download response ↓
            </button>
          </div>
        </form>
        <p>
          The reply stays on this device. Share it with the hosts separately.
        </p>
      </section>
      <section className="about" id="about">
        <img alt="" loading="lazy" src={images[1]} />
        <div>
          <small>Events / 02</small>
          <h2>Join us in June.</h2>
          <p>
            We are getting married. Join us for a garden ceremony, dinner and a
            night under the stars.
          </p>
          <a href="#action">Prepare RSVP ↗</a>
        </div>
      </section>
      <footer>
        <a className="logo" href="#top">
          {title}
        </a>
        <a href="#action">Prepare RSVP</a>
        <a href="#top">Back to top ↑</a>
      </footer>
    </main>
  );
}
