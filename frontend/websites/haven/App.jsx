import React, { useState } from "react";
import photo0 from "../photos/yoga.webp?inline";
import photo1 from "../photos/stones.webp?inline";
import photo2 from "../photos/outdoor.webp?inline";
const title = "Haven";
const images = [photo0, photo1, photo2];
const items = [
  ["Sunrise flow", 125],
  ["Evening reset", 95],
  ["Private practice", 300],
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
  const [index, pick] = useState(0),
    [date, day] = useState(""),
    [time, hour] = useState("10:00");
  const today = new Date().toLocaleDateString("sv-SE");
  function reminder(e) {
    e.preventDefault();
    const start = date.replaceAll("-", "") + "T" + time.replace(":", "") + "00";
    const stamp =
      new Date()
        .toISOString()
        .replaceAll("-", "")
        .replaceAll(":", "")
        .slice(0, 15) + "Z";
    save(
      "Reminder",
      [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//UI Forge//Planner//EN",
        "BEGIN:VEVENT",
        "UID:" + Date.now() + "@uiforge.local",
        "DTSTAMP:" + stamp,
        "DTSTART:" + start,
        "DURATION:PT1H",
        "SUMMARY:" + title + " - " + items[index][0] + " (reminder)",
        "END:VEVENT",
        "END:VCALENDAR",
        "",
      ],
      "ics",
    );
  }
  return (
    <main id="top">
      <header>
        <a className="logo" href="#top">
          {title}
        </a>
        <nav>
          <a href="#top">Home</a>
          <a href="#about">About</a>
          <a href="#action">Wellness</a>
        </nav>
        <a className="pill" href="#action">
          Build a routine ↗
        </a>
      </header>
      <section className="hero">
        <div className="copy">
          <small>Movement studio</small>
          <h1>Restore.</h1>
          <p>Find a class, slow your breath and stretch into a new week.</p>
          <div className="row">
            <a className="cta" href="#action">
              Build a routine ↘
            </a>
            <a href="#about">About</a>
          </div>
        </div>
        <figure className="visual">
          <img src={images[0]} alt="Sunrise flow" />
        </figure>
      </section>
      <div className="numbers">
        {items.slice(0, 3).map(([name]) => (
          <span key={name}>{name}</span>
        ))}
      </div>
      <section className="action" id="action">
        <small>01 / Haven</small>
        <h2>Build a routine</h2>
        <form onSubmit={reminder}>
          <div className="cards">
            {items.map(([name, price], i) => (
              <button
                className="choice"
                key={name}
                type="button"
                aria-pressed={index === i}
                onClick={() => pick(i)}
              >
                <img alt="" src={images[i]} />
                <span>{name}</span>
                <b>{money(price)}</b>
              </button>
            ))}
          </div>
          <div className="fields">
            <label>
              Day
              <input
                type="date"
                value={date}
                min={today}
                onChange={(e) => day(e.target.value)}
                required
              />
            </label>
            <label>
              Local time
              <select value={time} onChange={(e) => hour(e.target.value)}>
                {["09:00", "10:00", "14:00", "16:00", "18:00"].map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
            <button className="cta">Add to calendar ↓</button>
          </div>
          <p>Personal reminder only. No appointment is booked.</p>
        </form>
      </section>
      <section className="about" id="about">
        <img alt="" loading="lazy" src={images[1]} />
        <div>
          <small>Wellness / 02</small>
          <h2>Plan your next visit.</h2>
          <p>Find a class, slow your breath and stretch into a new week.</p>
          <a href="#action">Build a routine ↗</a>
        </div>
      </section>
      <footer>
        <a className="logo" href="#top">
          {title}
        </a>
        <a href="#action">Build a routine</a>
        <a href="#top">Back to top ↑</a>
      </footer>
    </main>
  );
}
