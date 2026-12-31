import React, { useState } from "react";
import { FileDown } from "lucide-react";

export default function ExportTable() {
  const products = [
    ["Runner", 9, 790],
    ["City bag", 3, 580],
    ["Club cap", 14, 120],
  ];
  const [picked, set] = useState([0, 1]);
  const rows = products.filter((_, i) => picked.includes(i));
  function download() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob(
        [
          [["Product", "Units", "Price DH"], ...rows]
            .map((r) => r.join(","))
            .join("\r\n"),
        ],
        { type: "text/csv" },
      ),
    );
    a.download = "inventory.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }

  return (
    <section className="uf-export-table">
      <style>{`.uf-export-table {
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
  & label.row {
    padding: 9px 0;
  }
  & label b {
    margin-right: auto;
  }
}
`}</style>
      <header>
        <i>
          <FileDown size={21} />
        </i>
        <h2>Inventory</h2>
      </header>

      <button onClick={() => set(picked.length === 3 ? [] : [0, 1, 2])}>
        {picked.length === 3 ? "Clear" : "Select all"}
      </button>
      {products.map(([name, n], i) => (
        <label key={name} className="row">
          <input
            type="checkbox"
            checked={picked.includes(i)}
            onChange={() =>
              set(
                picked.includes(i)
                  ? picked.filter((x) => x !== i)
                  : [...picked, i],
              )
            }
          />
          <b>{name}</b>
          <small>{n} units</small>
        </label>
      ))}
      <hr />
      <div className="row">
        <span>Selected value</span>
        <strong>{rows.reduce((s, [, n, price]) => s + n * price, 0)} DH</strong>
      </div>
      <button className="primary" disabled={!picked.length} onClick={download}>
        Export {picked.length} rows
      </button>
    </section>
  );
}
