import React, { useState } from "react";
import { Contrast } from "lucide-react";

export default function ContrastWidget() {
  const [fg, text] = useState("#ffffff"),
    [bg, fill] = useState("#4e3fa8");
  function lum(hex) {
    const values = hex
      .slice(1)
      .match(/../g)
      .map((h) => parseInt(h, 16) / 255)
      .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * values[0] + 0.7152 * values[1] + 0.0722 * values[2];
  }
  const a = lum(fg),
    b = lum(bg),
    ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

  return (
    <section className="uf-contrast">
      <style>{`.uf-contrast {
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
  & .round {
    height: 38px;
    width: 38px;
    border-radius: 50%;
  }
  width: min(438px, 100%);
  padding: clamp(18px, 4.7vw, 28px);
  background: #ffffff;
  color: #241b37;
  --fg: #241b37;
  --accent: #6b42c7;
  --soft: #f2effc;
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
  & input[type="color"] {
    height: 42px;
    width: 74px;
    padding: 3px;
    cursor: pointer;
  }
}
`}</style>
      <header>
        <i>
          <Contrast size={21} />
        </i>
        <h2>Colour contrast</h2>
      </header>

      <div className="card" style={{ background: bg, color: fg }}>
        <div className="hero">Aa 123</div>
        <p>Normal text sample</p>
      </div>
      <div className="row">
        <label>
          Text
          <input
            type="color"
            value={fg}
            onChange={(e) => text(e.target.value)}
          />
        </label>
        <button
          onClick={() => {
            text(bg);
            fill(fg);
          }}
        >
          Swap
        </button>
        <label>
          Background
          <input
            type="color"
            value={bg}
            onChange={(e) => fill(e.target.value)}
          />
        </label>
      </div>
      <hr />
      <div className="row">
        <h2>{ratio.toFixed(2)} : 1</h2>
        <b>{ratio >= 7 ? "AAA pass" : ratio >= 4.5 ? "AA pass" : "AA fail"}</b>
      </div>
    </section>
  );
}
