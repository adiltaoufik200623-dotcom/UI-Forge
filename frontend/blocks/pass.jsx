import React, { useState, useRef } from "react";
import { Rotate3D, AudioLines } from "lucide-react";
import art from "./assets/concert.webp?inline";
export default function Pass() {
  const [back, flip] = useState(false),
    card = useRef();
  function tilt(e) {
    if (
      e.pointerType === "touch" ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5,
      y = (e.clientY - rect.top) / rect.height - 0.5;
    card.current.style.transform =
      "rotateX(" + -18 * y + "deg) rotateY(" + x * 21 + "deg)";
  }
  return (
    <section className="uf-pass">
      <style>{`.uf-pass {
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

  width: min(280px, 100%);
  color: white;
  & button {
    width: 100%;
    perspective: 850px;
    text-align: left;
  }
  & .tilt,
  & .flip {
    width: 100%;
    display: block;
    transform-style: preserve-3d;
    transition: transform 0.18s ease-out;
  }
  & .flip {
    position: relative;
    height: 345px;
    transition: transform 0.72s cubic-bezier(0.24, 0.74, 0.18, 1);
  }
  & .face {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    backface-visibility: hidden;
    border: 1px solid #ffffff69;
    padding: 23px;
    border-radius: 24px;
    background: center/cover;
    box-shadow: 0 24px 42px #10092266;
  }
  & .front {
    transform: translateZ(1px);
  }
  & .reverse {
    transform: rotateY(180deg);
    background: linear-gradient(145deg, #e0d2ff, #9582ff);
    color: #211546;
  }
  & strong {
    letter-spacing: -0.072em;
    line-height: 0.92;
    font-size: clamp(44px, 9vw, 56px);
    font-weight: 850;
  }
  & .line {
    font: 13px monospace;
    letter-spacing: 0.08em;
  }
  & p {
    display: flex;
    align-items: center;
    gap: 9px;
    justify-content: center;
    margin-top: 26px;
    color: #e9dfff;
    font-size: 13px;
  }
  @media (prefers-reduced-motion: reduce) {
    & .flip {
      transition: none;
    }
  }
}
`}</style>
      <button
        aria-label="Flip pass"
        aria-pressed={back}
        onClick={() => flip(!back)}
        onPointerMove={tilt}
        onPointerLeave={() => (card.current.style.transform = "")}
      >
        <span ref={card} className="tilt">
          <span
            className="flip"
            style={{ transform: back ? "rotateY(180deg)" : "none" }}
          >
            <span
              className="front face"
              aria-hidden={back}
              style={{
                backgroundImage:
                  "linear-gradient(#17132bc7,transparent 50%,#0c0b1b),url(" +
                  art +
                  ")",
              }}
            >
              <span className="line">
                <AudioLines /> STAGE 02
              </span>
              <strong>
                WAVE
                <br />
                NIGHTS.
              </strong>
              <span className="line">
                <b>CASABLANCA</b>18 JUL
              </span>
            </span>
            <span className="reverse face" aria-hidden={!back}>
              <span className="line">
                <AudioLines /> ACCESS INFO
              </span>
              <strong>Gate 04</strong>
              <span>
                Doors open at 19:30
                <br />
                Show starts at 21:00
              </span>
              <span>DEMO PASS · 0018</span>
            </span>
          </span>
        </span>
      </button>
      <p>
        <Rotate3D size={18} />
        Tap to flip
      </p>
    </section>
  );
}
