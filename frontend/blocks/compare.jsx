import React, { useState } from "react";
import { ChevronsLeftRight, RotateCcw } from "lucide-react";
import city from "./assets/paris.webp?inline";
export default function Compare() {
  const [x, set] = useState(50);
  return (
    <section className="uf-compare">
      <style>{`.uf-compare {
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

  width: min(580px, 100%);
  border-radius: 20px;
  padding: 9px;
  background: white;
  box-shadow: 0 12px 35px #33271120;
  & .scene {
    position: relative;
    aspect-ratio: 1.6;
    overflow: hidden;
    border-radius: 13px;
  }
  & img,
  & input {
    position: absolute;
    inset: 0;
    object-fit: cover;
    height: 100%;
    width: 100%;
    margin: 0;
  }
  & input {
    opacity: 0;
    cursor: ew-resize;
  }
  & .scene:focus-within {
    outline: 3px solid #724eff;
  }
  & .scene .line {
    position: relative;
    padding: 14px;
  }
  & .bar {
    position: absolute;
    display: grid;
    justify-items: center;
    align-items: center;
    width: 2px;
    background: white;
    top: 0;
    bottom: 0;
  }
  & .bar svg {
    background: #fff;
    border-radius: 50%;
    padding: 7px;
    position: absolute;
    box-shadow: 0 2px 10px #0003;
  }
  & b {
    font-size: 12px;
    padding: 5px 10px;
    background: #211c2b8c;
    color: white;
    border-radius: 22px;
  }
  & .caption {
    padding: 16px 11px 7px;
    font-size: 14px;
  }
}
`}</style>
      <div className="scene">
        <img src={city} alt="Paris skyline" />
        <img
          alt=""
          src={city}
          style={{
            filter: "grayscale(1)",
            clipPath: "inset(0 " + (100 - x) + "% 0 0)",
          }}
        />
        <div className="line">
          <b>Before</b>
          <b>After</b>
        </div>
        <div className="bar" style={{ left: x + "%" }}>
          <ChevronsLeftRight size={38} />
        </div>
        <input
          type="range"
          aria-label="Comparison position"
          min="0"
          max="100"
          value={x}
          onChange={(e) => set(+e.target.value)}
        />
      </div>
      <div className="line caption">
        <strong>Paris at dusk · {x}%</strong>
        <button onClick={() => set(50)}>
          <RotateCcw size={15} /> Reset
        </button>
      </div>
    </section>
  );
}
