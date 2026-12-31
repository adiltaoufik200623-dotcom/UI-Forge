import React, { useState } from "react";
import { Compass, Bookmark, Map, Camera } from "lucide-react";
import lake from "./assets/lake.webp?inline";
import paris from "./assets/paris.webp?inline";
import tokyo from "./assets/tokyo.webp?inline";
const destinations = [
  ["Lago di Braies", lake],
  ["Paris", paris],
  ["Tokyo", tokyo],
];
export default function Dock() {
  const [tab, set] = useState(0),
    [saved, save] = useState([]);
  const [title, src] = destinations[tab] || ["Saved places", lake];
  return (
    <section
      className="uf-dock"
      style={{
        backgroundImage:
          "linear-gradient(#060b1770,transparent,#060b17ba),url(" + src + ")",
      }}
    >
      <style>{`.uf-dock {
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

  width: min(440px, 100%);
  height: 390px;
  display: flex;
  flex-direction: column;
  padding: 20px;
  border-radius: 28px;
  background: center/cover;
  color: white;
  box-shadow: 0 18px 38px #0004;
  & .round,
  & .list,
  & nav {
    backdrop-filter: blur(15px);
    background: #0c132491;
    border: 1px solid #ffffff3b;
  }
  & nav {
    margin: auto auto 0;
    display: flex;
    border-radius: 40px;
    padding: 6px;
  }
  & nav button {
    border-radius: 30px;
    padding: 14px;
    font-size: 13px;
  }
  & nav [aria-pressed="true"] {
    background: white;
    color: #18191d;
  }
  & .list {
    display: grid;
    padding: 18px;
    gap: 12px;
    border-radius: 16px;
    margin-top: 14px;
  }
  @media (max-width: 370px) {
    & nav button {
      padding: 11px;
    }
  }
}
`}</style>
      <div className="line">
        <h2>{title}</h2>
        {tab < 3 && (
          <button
            className="round"
            aria-label="Bookmark place"
            aria-pressed={saved.includes(tab)}
            onClick={() =>
              save(
                saved.includes(tab)
                  ? saved.filter((i) => i !== tab)
                  : [...saved, tab],
              )
            }
          >
            <Bookmark fill={saved.includes(tab) ? "white" : "none"} size={19} />
          </button>
        )}
      </div>
      {tab === 3 && (
        <div className="list">
          {saved.length
            ? saved.map((i) => (
                <button key={i} onClick={() => set(i)}>
                  {destinations[i][0]} →
                </button>
              ))
            : "No saved places."}
        </div>
      )}
      <nav>
        {[Compass, Map, Camera, Bookmark].map((Icon, i) => {
          const label = ["Lake", "Paris", "Tokyo", "Saved"][i];
          return (
            <button
              key={label}
              aria-label={label}
              aria-pressed={tab === i}
              onClick={() => set(i)}
            >
              <Icon size={19} />
              {tab === i && label}
            </button>
          );
        })}
      </nav>
    </section>
  );
}
