import React, { useState } from "react";
import { Timer } from "lucide-react";

export default function Hours() {
  const [start, run] = useState(0),
    [elapsed, set] = useState(0),
    [rate, change] = useState(350);
  React.useEffect(() => {
    if (!start) return;
    const id = setInterval(() => set(Date.now() - start), 200);
    return () => clearInterval(id);
  }, [start]);
  const seconds = Math.floor(elapsed / 1000);
  const fmt = (v) => String(v).padStart(2, "0");

  return (
    <section className="uf-hours">
      <style>{`.uf-hours {
  font:
    15px/1.4 "Geist Variable",
    system-ui,
    sans-serif;
  color: #201f24;
  letter-spacing: -0.018em;
  box-sizing: border-box;
  & * {
    box-sizing: border-box;
  }
  & :is(h1, h2, h3, p, header, figure) {
    margin: 0;
  }
  & :is(button, input, select) {
    font: inherit;
    color: inherit;
    letter-spacing: inherit;
  }
  & button {
    cursor: pointer;
    border: 0;
    background: none;
    padding: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
    transition:
      background-color 0.2s,
      transform 0.2s;
  }
  & button:not(:disabled):active {
    transform: scale(0.97);
  }
  & button:disabled {
    opacity: 0.52;
    cursor: default;
  }
  & :focus-visible {
    outline: 3px solid #5488ff;
    outline-offset: 2px;
  }
  & svg {
    flex-shrink: 0;
  }
  & h2 {
    font-size: 26px;
    letter-spacing: -0.047em;
    line-height: 1.12;
    font-weight: 620;
  }
  width: min(438px, 100%);
  padding: clamp(18px, 4.7vw, 28px);
  background: #121315;
  color: #fafaf4;
  --fg: #fafaf4;
  --accent: #c6f973;
  --soft: #27282c;
  --line: color-mix(in srgb, var(--fg) 15%, transparent);
  border-radius: 22px;
  box-shadow: 0 16px 44px #16223216;
  border: 1px solid #ffffff21;

  & header {
    display: flex;
    gap: 13px;
    align-items: center;
    margin-bottom: 21px;
  }
  & header i {
    width: 42px;
    height: 42px;
    background: var(--soft);
    color: var(--accent);
    display: grid;
    place-items: center;
    border-radius: 14px;
    flex: none;
  }
  & header h2 {
    font-size: 23px;
    letter-spacing: -0.05em;
  }
  & p {
    line-height: 1.55;
  }
  & small {
    opacity: 0.77;
  }
  & .row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    flex-wrap: wrap;
    margin-top: 14px;
  }
  & .card {
    padding: 14px;
    border-radius: 13px;
    background: var(--soft);
    margin: 12px 0;
  }
  & .hero {
    font-weight: 560;
    font-size: 37px;
    letter-spacing: -0.054em;
    line-height: 1.1;
    margin: 9px 0;
  }
  & button {
    padding: 10px 14px;
    background: var(--soft);
    border-radius: 11px;
    font-weight: 520;
    font-size: 14px;
  }
  & button:hover {
    box-shadow: inset 0 0 0 1px var(--accent);
  }
  & button[aria-pressed="true"],
  & .primary {
    background: var(--accent);
    color: #121315;
  }
  & :is(input, select, textarea) {
    display: block;
    min-width: 0;
    width: 100%;
    margin-top: 6px;
    padding: 11px;
    border: 1px solid var(--line);
    border-radius: 9px;
    color: inherit;
    font: inherit;
    background: #121315;
    accent-color: var(--accent);
  }
  & input[type="range"] {
    padding: 0;
  }
  & input[type="checkbox"] {
    width: 18px;
    height: 18px;
    margin: 0;
  }
  & label {
    font-size: 14px;
  }
  & hr {
    border: 0;
    border-top: 1px solid var(--line);
    margin: 18px 0;
  }
  & strong {
    color: var(--accent);
  }
  & img {
    object-fit: cover;
    border-radius: 13px;
  }
  & progress {
    width: 100%;
    accent-color: var(--accent);
  }
  & [role="status"] {
    margin-top: 13px;
    font-size: 14px;
  }
}
`}</style>
      <header>
        <i>
          <Timer size={21} />
        </i>
        <h2>Studio timer</h2>
      </header>

      <div className="card">
        <small>Billable time</small>
        <div className="hero">
          {fmt(Math.floor(seconds / 3600))}:{fmt(Math.floor(seconds / 60) % 60)}
          :{fmt(seconds % 60)}
        </div>
        <strong>{((elapsed * rate) / 3600000).toFixed(2)} DH</strong>
      </div>
      <label>
        Hourly rate · {rate} DH
        <input
          type="range"
          min="50"
          max="900"
          step="10"
          value={rate}
          onChange={(e) => change(+e.target.value)}
        />
      </label>
      <div className="row">
        <button
          onClick={() => {
            run(0);
            set(0);
          }}
        >
          Reset
        </button>
        <button
          aria-pressed={!!start}
          onClick={() => {
            if (start) set(Date.now() - start);
            run(start ? 0 : Date.now() - elapsed);
          }}
        >
          {start ? "Pause" : "Start timer"}
        </button>
      </div>
    </section>
  );
}
