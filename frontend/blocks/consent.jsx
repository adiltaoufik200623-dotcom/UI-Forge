import React, { useState } from "react";
import { Cookie } from "lucide-react";

export default function Consent() {
  const [choices, set] = useState(() => {
    try {
      const a = JSON.parse(localStorage.getItem("forgePrivacy") || "null");
      return [a?.[0] === true, a?.[1] === true];
    } catch {
      return [false, false];
    }
  });
  const [note, show] = useState("");
  function save(next) {
    set(next);
    try {
      localStorage.setItem("forgePrivacy", JSON.stringify(next));
      show("Preferences saved.");
    } catch {
      show("Storage unavailable. Session only.");
    }
  }

  return (
    <section className="uf-consent">
      <style>{`.uf-consent {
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
  background: #131d38;
  color: #f2f6ff;
  --fg: #f2f6ff;
  --accent: #a9bbff;
  --soft: #222f50;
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
    color: #131d38;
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
    background: #131d38;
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
          <Cookie size={21} />
        </i>
        <h2>Privacy choices</h2>
      </header>

      <p>Manage optional cookies on this device.</p>
      <div className="row">
        <b>Essential</b>
        <small>Always on</small>
      </div>
      {["Analytics", "Marketing"].map((k, i) => (
        <label className="row" key={k}>
          {k}
          <input
            type="checkbox"
            checked={choices[i]}
            onChange={() => {
              set(choices.map((v, j) => (j === i ? !v : v)));
              show("");
            }}
          />
        </label>
      ))}
      <div className="row">
        <button onClick={() => save([false, false])}>Reject all</button>
        <button onClick={() => save([true, true])}>Accept all</button>
      </div>
      <button className="primary" onClick={() => save(choices)}>
        Save choices
      </button>
      <p role="status">{note}</p>
    </section>
  );
}
