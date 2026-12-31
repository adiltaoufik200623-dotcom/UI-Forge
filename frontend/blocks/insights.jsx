import React, { useState, useId } from "react";
import { ChartSpline } from "lucide-react";
const history = [
  1450, 983, 1180, 1200, 1630, 1680, 1290, 1800, 1650, 2280, 1980, 2560, 2300,
  2980,
];
const money = (n) => n.toLocaleString("en-US") + " DH";
export default function Insights() {
  const [range, set] = useState(7),
    [index, point] = useState(6),
    uid = useId();
  const series = history.slice(-range),
    total = series.reduce((a, b) => a + b);
  const dots = series.map((v, i) => [(i * 480) / (range - 1), 148 - v / 23]);
  const line = dots.map((p) => p.join(",")).join(" ");
  return (
    <section className="uf-insights">
      <style>{`.uf-insights {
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

  width: min(740px, 100%);
  padding: clamp(18px, 4vw, 32px);
  background: #0d141e;
  border-radius: 21px;
  border: 1px solid #ffffff27;
  color: white;
  & strong {
    font-size: 18px;
    display: flex;
    gap: 10px;
    align-items: center;
  }
  & strong svg {
    color: #67ecc3;
  }
  & select {
    background: #1d2531;
    border: 1px solid #ffffff22;
    border-radius: 9px;
    padding: 8px;
    font-size: 13px;
  }
  & .line {
    flex-wrap: wrap;
  }
  & .figures {
    margin-top: 22px;
  }
  & h2 {
    font-size: clamp(30px, 6vw, 50px);
  }
  & span {
    color: #74f4c6;
    font-size: 13px;
  }
  & .chart {
    position: relative;
    height: 146px;
    margin: 7px 12px 43px;
    background: repeating-linear-gradient(
      #ffffff13 0 1px,
      transparent 1px 35px
    );
  }
  & .chart svg {
    overflow: visible;
  }
  & .chart button {
    position: absolute;
    top: 0;
    bottom: -20px;
    transform: translateX(-50%) !important;
    align-items: end;
    font-size: 11px;
    color: #afc4dd;
  }
  & .line:last-child {
    padding-top: 18px;
    border-top: 1px solid #ffffff29;
    justify-content: flex-start;
    gap: 10%;
  }
  & small {
    color: #a7b9d1;
  }
  & b {
    display: block;
    font-size: 19px;
  }
}
`}</style>
      <div className="line">
        <strong>
          <ChartSpline size={20} />
          Revenue
        </strong>
        <select
          aria-label="Period"
          value={range}
          onChange={(e) => {
            set(+e.target.value);
            point(+e.target.value - 1);
          }}
        >
          <option value={7}>7 days</option>
          <option value={14}>14 days</option>
        </select>
      </div>
      <div className="line figures">
        <h2>{money(total)}</h2>
        <span role="status">
          Day {index + 1} · {money(series[index])}
        </span>
      </div>
      <div className="chart">
        <svg
          viewBox="0 0 480 150"
          preserveAspectRatio="none"
          width="100%"
          height="100%"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={uid} x2="0" y2="1">
              <stop stopColor="#60edbc" stopOpacity=".34" />
              <stop offset="1" stopColor="#60edbc" stopOpacity="0" />
            </linearGradient>
          </defs>
          <polygon
            fill={"url(#" + uid + ")"}
            points={"0,150 " + line + " 480,150"}
          />
          <polyline
            fill="none"
            stroke="#65f3c6"
            strokeWidth="3"
            points={line}
          />
          <circle cx={dots[index][0]} cy={dots[index][1]} r="5" fill="white" />
        </svg>
        {series.map((v, i) => (
          <button
            key={i}
            style={{
              left: (100 * i) / (range - 1) + "%",
              width: 90 / range + "%",
            }}
            aria-label={"Day " + (i + 1)}
            onFocus={() => point(i)}
            onMouseEnter={() => point(i)}
            onClick={() => point(i)}
          >
            {i + 1}
          </button>
        ))}
      </div>
      <div className="line">
        <div>
          <small>Daily average</small>
          <b>{money(Math.round(total / range))}</b>
        </div>
        <div>
          <small>Best day</small>
          <b>{money(Math.max(...series))}</b>
        </div>
      </div>
    </section>
  );
}
