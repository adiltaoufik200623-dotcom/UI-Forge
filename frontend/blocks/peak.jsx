import React, { useState } from "react";
import { Mountain, Menu, X, ArrowRight } from "lucide-react";
import a from "./assets/alps.webp?inline";
import b from "./assets/night.webp?inline";
import c from "./assets/green.webp?inline";
const places = [
  ["Lakes", "Quiet waters", "Northern Italy", a],
  ["Stars", "After dark", "Italian Alps", b],
  ["Forest", "Deep green", "Central Europe", c],
];
export default function Peak() {
  const [index, set] = useState(0),
    [open, toggle] = useState(false);
  const [, title, place, img] = places[index];
  function go(i) {
    set(i);
    toggle(false);
  }
  return (
    <section
      className="uf-peak"
      style={{
        backgroundImage:
          "linear-gradient(#08152b66,transparent 40%,#071528ce),url(" +
          img +
          ")",
      }}
    >
      <style>{`.uf-peak {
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

  width: min(990px, 100%);
  height: clamp(350px, 56vh, 630px);
  border-radius: 20px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  color: white;
  background: center/cover;
  padding: 24px;
  box-shadow: 0 15px 30px #12213422;
  & strong,
  & nav {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  & header {
    position: relative;
  }
  & strong {
    font-size: 22px;
    letter-spacing: -0.05em;
  }
  & button {
    padding: 9px 15px;
    border-radius: 32px;
  }
  & nav {
    padding: 4px;
    background: #10132266;
    border-radius: 30px;
    backdrop-filter: blur(12px);
  }
  & [aria-pressed="true"],
  & .round {
    background: white;
    color: #182332;
  }
  & .round {
    width: 48px;
    height: 48px;
  }
  & .menu {
    display: none;
  }
  & h2 {
    font-size: clamp(32px, 7vw, 94px);
    font-weight: 470;
  }
  & small {
    text-transform: uppercase;
    letter-spacing: 0.12em;
  }
  @media (max-width: 510px) {
    & .menu {
      display: flex;
      background: #12121288;
    }
    & nav {
      display: none;
      position: absolute;
      top: 55px;
      right: 0;
      border-radius: 18px;
      background: #18222d;
    }
    & nav[data-open="true"] {
      display: grid;
    }
  }
}
`}</style>
      <header className="line">
        <strong>
          <Mountain />
          Summit
        </strong>
        <nav data-open={open}>
          {places.map(([name], i) => (
            <button key={name} aria-pressed={index === i} onClick={() => go(i)}>
              {name}
            </button>
          ))}
        </nav>
        <button
          className="menu"
          aria-label="Toggle menu"
          aria-expanded={open}
          onClick={() => toggle(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </header>
      <div className="line">
        <div>
          <small>
            {place} · 0{index + 1}
          </small>
          <h2>{title}</h2>
        </div>
        <button
          className="round"
          aria-label="Next destination"
          onClick={() => go((index + 1) % 3)}
        >
          <ArrowRight />
        </button>
      </div>
    </section>
  );
}
