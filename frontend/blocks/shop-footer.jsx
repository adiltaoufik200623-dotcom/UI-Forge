import React, { useState } from "react";
import { Globe, Plus } from "lucide-react";
const info = [
  ["Shipping", "Orders leave our atelier within two business days."],
  ["Returns", "Return unused items in their packaging within 30 days."],
  ["Care", "Hand wash in cool water. Dry flat in the shade."],
];
export default function StoreFooter() {
  const [country, set] = useState("Morocco");
  return (
    <footer className="uf-shop-footer">
      <style>{`.uf-shop-footer {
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
  & .line {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
  }
  & h2 {
    font-size: 26px;
    letter-spacing: -0.047em;
    line-height: 1.12;
    font-weight: 620;
  }

  width: min(760px, 100%);
  background: #fffaf3;
  color: #382919;
  padding: 30px;
  border-radius: 15px;
  box-shadow: 0 13px 32px #653d1a15;
  & h2 {
    font:
      36px Georgia,
      serif;
    letter-spacing: -0.06em;
  }
  & .line {
    flex-wrap: wrap;
    margin-bottom: 20px;
  }
  & .line:last-child {
    margin: 13px 0 0;
    font-size: 13px;
  }
  & details {
    border-top: 1px solid #e3d6c7;
    padding: 15px 0;
  }
  & summary {
    display: flex;
    justify-content: space-between;
    cursor: pointer;
    font-weight: 550;
  }
  & [open] summary svg {
    transform: rotate(45deg);
  }
  & p {
    color: #72604e;
    font-size: 14px;
    margin-top: 10px;
  }
  & select {
    border: 1px solid #d6c9bb;
    border-radius: 30px;
    background: none;
    padding: 8px 11px;
  }
}
`}</style>
      <div className="line">
        <h2>Maison Lune</h2>
        <Globe size={21} />
      </div>
      {info.map(([label, text], i) => (
        <details key={label} open={i === 0}>
          <summary>
            {label}
            <Plus size={16} />
          </summary>
          <p>{text}</p>
        </details>
      ))}
      <div className="line">
        <select
          aria-label="Country"
          value={country}
          onChange={(e) => set(e.target.value)}
        >
          <option>Morocco</option>
          <option>France</option>
          <option>UK</option>
        </select>
        <span>
          Free shipping from{" "}
          {{ Morocco: "450 DH", France: "€90", UK: "£85" }[country]}
        </span>
      </div>
    </footer>
  );
}
