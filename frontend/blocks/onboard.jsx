import React, { useState } from "react";
import { ListChecks } from "lucide-react";

export default function Onboard() {
  const steps = [
    ["Brand", "Upload a logo and choose your colours."],
    ["Domain", "Connect your website address."],
    ["Preview", "Test the site at phone and laptop widths."],
    ["Publish", "Check your content before launch."],
  ];
  const [n, set] = useState(0);

  return (
    <section className="uf-onboard">
      <style>{`.uf-onboard {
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
  background: #ffffff;
  color: #16362d;
  --fg: #16362d;
  --accent: #0b7262;
  --soft: #ecf6f2;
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
    color: #ffffff;
  }
  & .primary {
    width: 100%;
    min-height: 45px;
    margin-top: 17px;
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
    background: #ffffff;
    accent-color: var(--accent);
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
          <ListChecks size={21} />
        </i>
        <h2>Launch checklist</h2>
      </header>

      <div className="row">
        <small>{n}/4 steps</small>
        <strong>{n * 25}%</strong>
      </div>
      <progress aria-label="Setup progress" max="4" value={n} />
      {steps.map(([name, desc], i) => (
        <div key={i} className={n === i ? "card" : "row"}>
          <b>
            {i < n ? "✓" : i + 1 + "."} {name}
          </b>
          {n === i && <p>{desc}</p>}
        </div>
      ))}
      <button className="primary" onClick={() => set((n + 1) % 5)}>
        {n === 4 ? "Reset checklist" : "Mark as done"}
      </button>
    </section>
  );
}
