import React, { useState } from "react";
import { Users } from "lucide-react";

export default function Paginator() {
  const [page, go] = useState(0),
    [size, set] = useState(3),
    [desc, toggle] = useState(false);
  const names = [
    "Adam",
    "Anas",
    "Hana",
    "Imane",
    "Karim",
    "Lina",
    "Mona",
    "Omar",
    "Samir",
    "Zak",
  ];
  if (desc) names.reverse();
  const total = Math.ceil(names.length / size);

  return (
    <section className="uf-paginator">
      <style>{`.uf-paginator {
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
  color: #0e2c44;
  --fg: #0e2c44;
  --accent: #1862d1;
  --soft: #e9f3ff;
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
    color: #ffffff;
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
  & .person {
    border-bottom: 1px solid var(--line);
    padding-bottom: 12px;
  }
  & label {
    display: flex;
    gap: 8px;
    align-items: center;
  }
  & select {
    margin: 0;
    padding: 6px;
  }
}
`}</style>
      <header>
        <i>
          <Users size={21} />
        </i>
        <h2>Client directory</h2>
      </header>

      <div className="row">
        <button
          onClick={() => {
            toggle(!desc);
            go(0);
          }}
        >
          {desc ? "Z → A" : "A → Z"}
        </button>
        <label>
          Rows
          <select
            aria-label="Rows"
            value={size}
            onChange={(e) => {
              set(+e.target.value);
              go(0);
            }}
          >
            <option>3</option>
            <option>5</option>
          </select>
        </label>
      </div>
      {names.slice(page * size, (page + 1) * size).map((n) => (
        <div className="row person" key={n}>
          <b>{n}</b>
          <small>{n.toLowerCase()}@example.com</small>
        </div>
      ))}
      <div className="row">
        <button disabled={!page} onClick={() => go(page - 1)}>
          Prev
        </button>
        <b>
          {page + 1}/{total}
        </b>
        <button disabled={page + 1 >= total} onClick={() => go(page + 1)}>
          Next
        </button>
      </div>
    </section>
  );
}
