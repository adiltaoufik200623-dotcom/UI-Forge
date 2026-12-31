import React, { useState } from "react";
import { Shuffle, Copy } from "lucide-react";
const random = () =>
  "#" +
  Math.floor(Math.random() * 16777216)
    .toString(16)
    .padStart(6, "0");
export default function Gradient() {
  const [colors, set] = useState(["#5324f8", "#ff815c"]),
    [angle, turn] = useState(125),
    [copied, show] = useState("");
  const background =
    "linear-gradient(" + angle + "deg, " + colors.join(", ") + ")";
  const css = "background: " + background + ";";
  async function copy() {
    try {
      await navigator.clipboard.writeText(css);
      show(css);
    } catch {
      show("manual");
    }
  }
  return (
    <section className="uf-gradient">
      <style>{`.uf-gradient {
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
  & .round {
    height: 38px;
    width: 38px;
    border-radius: 50%;
  }
  & .cta {
    padding: 12px 16px;
    color: #fff;
    background: #1c1c1d;
    border-radius: 12px;
    font-weight: 530;
  }
  & .cta:hover {
    filter: brightness(1.2);
  }

  width: min(420px, 100%);
  background: #272630;
  color: white;
  border-radius: 22px;
  border: 1px solid #ffffff21;
  overflow: hidden;
  box-shadow: 0 15px 34px #0004;
  & .swatch {
    height: 164px;
    padding: 15px;
    text-align: right;
  }
  & .round {
    background: #13092785;
  }
  & .settings {
    padding: 20px;
  }
  & label {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 14px;
  }
  & .line label {
    border: 1px solid #ffffff30;
    padding: 7px;
    flex: 1;
    color: #eee;
    border-radius: 11px;
    font-family: monospace;
  }
  & input[type="color"] {
    border: 0;
    background: transparent;
    width: 34px;
    height: 33px;
    cursor: pointer;
    padding: 0;
  }
  & input[type="range"] {
    accent-color: #bf9dff;
    flex: 1;
    min-width: 0;
    margin: 21px 5px;
  }
  & code {
    font-size: 12px;
    color: #ded9ea;
    user-select: all;
  }
  & .cta {
    background: white;
    color: #282334;
    width: 100%;
    margin-top: 14px;
  }
}
`}</style>
      <div className="swatch" style={{ background }}>
        <button
          className="round"
          aria-label="Shuffle colors"
          onClick={() => set([random(), random()])}
        >
          <Shuffle size={17} />
        </button>
      </div>
      <div className="settings">
        <div className="line">
          {colors.map((value, i) => (
            <label key={i}>
              <input
                aria-label={"Color " + (i + 1)}
                type="color"
                value={value}
                onChange={(e) =>
                  set(colors.map((c, j) => (i === j ? e.target.value : c)))
                }
              />
              {value.toUpperCase()}
            </label>
          ))}
        </div>
        <label>
          Angle{" "}
          <input
            type="range"
            min="0"
            max="360"
            value={angle}
            onChange={(e) => turn(e.target.value)}
          />
          {angle}°
        </label>
        <code>{css}</code>
        <button className="cta" onClick={copy}>
          <Copy size={16} />
          {copied === css
            ? "Copied"
            : copied === "manual"
              ? "Select CSS above to copy"
              : "Copy CSS"}
        </button>
      </div>
    </section>
  );
}
