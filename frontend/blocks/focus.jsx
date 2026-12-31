import React, { useState, useEffect } from "react";
import { Play, Pause, RotateCcw } from "lucide-react";
export default function Focus() {
  const [duration, choose] = useState(1500),
    [left, set] = useState(1500),
    [until, run] = useState(0);
  function reset(n) {
    run(0);
    choose(n);
    set(n);
  }
  useEffect(() => {
    if (!until) return;
    const id = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((until - Date.now()) / 1000));
      set(remaining);
      if (!remaining) run(0);
    }, 200);
    return () => clearInterval(id);
  }, [until]);
  return (
    <section className="uf-focus">
      <style>{`.uf-focus {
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

  width: min(340px, 100%);
  padding: 26px;
  background: #fff8ef;
  color: #3a261b;
  border-radius: 30px;
  box-shadow: 0 17px 44px #65361626;
  & .modes,
  & .controls {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 9px;
  }
  & .modes button {
    font-size: 14px;
    border-radius: 22px;
    padding: 9px 14px;
  }
  & .modes [aria-pressed="true"] {
    background: #f7ddc9;
  }
  & .dial {
    width: 213px;
    aspect-ratio: 1;
    margin: 24px auto;
    border-radius: 50%;
    padding: 8px;
  }
  & .dial div {
    background: #fff8ef;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-direction: column;
    height: 100%;
    border-radius: 50%;
  }
  & strong {
    font-size: 52px;
    letter-spacing: -0.06em;
    font-weight: 530;
    font-variant-numeric: tabular-nums;
  }
  & small {
    letter-spacing: 0.16em;
    text-transform: uppercase;
  }
  & .cta {
    border-radius: 33px;
    min-width: 120px;
    background: #432c24;
  }
  & .round {
    background: #f3e6d9;
    width: 46px;
    height: 46px;
  }
}
`}</style>
      <div className="modes">
        {[1500, 300].map((n) => (
          <button
            key={n}
            aria-pressed={duration === n}
            onClick={() => reset(n)}
          >
            {n === 300 ? "Short break" : "Focus"}
          </button>
        ))}
      </div>
      <div
        className="dial"
        style={{
          background:
            "conic-gradient(#ee694c " +
            (left / duration) * 100 +
            "%, #e8ddd5 0)",
        }}
      >
        <div>
          <strong role="timer">
            {String(Math.floor(left / 60)).padStart(2, "0")}:
            {String(left % 60).padStart(2, "0")}
          </strong>
          <small>
            {!left
              ? "Complete"
              : until
                ? "Running"
                : left === duration
                  ? "Ready"
                  : "Paused"}
          </small>
        </div>
      </div>
      <div className="controls">
        <button
          className="cta"
          onClick={() => {
            if (!left) set(duration);
            run(until ? 0 : Date.now() + (left || duration) * 1000);
          }}
        >
          {until ? <Pause size={18} /> : <Play size={18} />}
          {until
            ? "Pause"
            : left === duration
              ? "Start"
              : left
                ? "Resume"
                : "Restart"}
        </button>
        <button
          className="round"
          aria-label="Reset timer"
          onClick={() => reset(duration)}
        >
          <RotateCcw size={19} />
        </button>
      </div>
    </section>
  );
}
