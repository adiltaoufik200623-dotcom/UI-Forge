import React, { useState } from "react";
import { Activity } from "lucide-react";
const weeks = [
  [2800, 4200, 3350, 4900, 5860, 3450, 2510],
  [1700, 2750, 3200, 2700, 3940, 2870, 1000],
];
const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export default function Traffic() {
  const [week, choose] = useState(0),
    [day, set] = useState(4),
    [metric, toggle] = useState(0);
  const values = weeks[week].map((v, i) =>
    metric ? Math.round(v * (1.2 + i / 15)) : v,
  );
  const format = (n) => n.toLocaleString("en-US");
  return (
    <section className="uf-pulse">
      <style>{`.uf-pulse {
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

  width: min(454px, 100%);
  padding: 25px;
  background: #fff;
  box-shadow: 0 14px 30px #0b25441c;
  border-radius: 23px;
  color: #172535;
  & b {
    display: flex;
    align-items: center;
    gap: 9px;
    font-size: 18px;
  }
  & select {
    padding: 7px;
    border-radius: 9px;
    background: white;
    border: 1px solid #ddd;
    font-size: 13px;
  }
  & .figures {
    margin: 23px 0 15px;
  }
  & h2 {
    font-size: 39px;
  }
  & span {
    font-size: 13px;
    background: #e1eff9;
    padding: 7px 10px;
    border-radius: 30px;
  }
  & .chart {
    display: flex;
    gap: 3%;
    height: 154px;
  }
  & .chart button {
    flex: 1;
    flex-direction: column;
    justify-content: flex-end;
    gap: 10px;
    color: #5f7384;
    font-size: 12px;
    min-width: 0;
  }
  & i {
    width: 100%;
    background: #d6e6f6;
    border-radius: 6px;
    transition: height 0.28s;
  }
  & [aria-pressed="true"] i {
    background: linear-gradient(#57a5fa, #3466e4);
  }
  & .metric {
    display: flex;
    margin-top: 20px;
    gap: 4px;
    background: #edf1f6;
    padding: 4px;
    border-radius: 10px;
  }
  & .metric button {
    flex: 1;
    padding: 8px;
    border-radius: 8px;
    font-size: 13px;
  }
  & .metric [aria-pressed="true"] {
    background: white;
    box-shadow: 0 1px 4px #1242;
  }
}
`}</style>
      <div className="line">
        <b>
          <Activity size={18} /> Site traffic
        </b>
        <select
          aria-label="Period"
          value={week}
          onChange={(e) => choose(+e.target.value)}
        >
          <option value={0}>This week</option>
          <option value={1}>Last week</option>
        </select>
      </div>
      <div className="line figures">
        <h2>{format(values.reduce((a, b) => a + b, 0))}</h2>
        <span aria-live="polite">
          {days[day]} · {format(values[day])}
        </span>
      </div>
      <div className="chart">
        {values.map((v, i) => (
          <button
            key={i}
            aria-label={days[i] + " " + v}
            aria-pressed={day === i}
            onMouseEnter={() => set(i)}
            onFocus={() => set(i)}
            onClick={() => set(i)}
          >
            <i style={{ height: (v / Math.max(...values)) * 83 + "%" }} />
            {days[i]}
          </button>
        ))}
      </div>
      <div className="metric">
        {["Visitors", "Visits"].map((s, i) => (
          <button key={s} aria-pressed={metric === i} onClick={() => toggle(i)}>
            {s}
          </button>
        ))}
      </div>
    </section>
  );
}
