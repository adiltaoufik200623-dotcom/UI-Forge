import React, { useState } from "react";
import { DayPicker } from "react-day-picker";
function dayNumber(date) {
  return (
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000
  );
}
export default function Dates() {
  const today = new Date();
  const [range, set] = useState();
  const nights = range?.to ? dayNumber(range.to) - dayNumber(range.from) : 0;
  return (
    <section className="uf-dates">
      <style>{`.uf-dates {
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

  width: min(355px, 100%);
  padding: 18px;
  background: white;
  border-radius: 21px;
  box-shadow: 0 16px 30px #63360a15;
  & .rdp-months {
    position: relative;
  }
  & .rdp-month_caption {
    font-size: 20px;
    letter-spacing: -0.04em;
    font-weight: 620;
    height: 42px;
    display: flex;
    align-items: center;
  }
  & nav {
    position: absolute;
    top: 4px;
    right: 0;
    display: flex;
    gap: 4px;
  }
  & nav button {
    background: #f7f5ee;
    width: 33px;
    height: 33px;
    border-radius: 40px;
  }
  & svg {
    width: 16px;
    height: 16px;
  }
  & table {
    width: 100%;
    table-layout: fixed;
    border-collapse: collapse;
    text-align: center;
  }
  & th {
    color: #696654;
    font-size: 12px;
    font-weight: 540;
    height: 39px;
  }
  & td {
    padding: 0;
    height: 38px;
    font-size: 14px;
  }
  & td button {
    border-radius: 50%;
    height: 35px;
    width: min(35px, 100%);
  }
  & td button:hover,
  & .rdp-range_middle {
    background: #f8e9ca;
  }
  & .rdp-today {
    color: #bd410a;
    font-weight: 700;
  }
  & .rdp-selected:not(.rdp-range_middle) button {
    color: white;
    background: #c44911;
  }
  & .result {
    margin-top: 14px;
    border-top: 1px solid #eee;
    padding: 15px 0 0;
    font-size: 14px;
  }
  & .result button {
    color: #9b3402;
  }
}
`}</style>
      <DayPicker
        mode="range"
        min={1}
        weekStartsOn={1}
        startMonth={today}
        selected={range}
        disabled={{ before: today }}
        onSelect={set}
      />
      <div className="line result">
        <b aria-live="polite">
          {nights
            ? nights +
              (nights === 1 ? " night" : " nights") +
              " · " +
              nights * 680 +
              " DH"
            : range?.from
              ? "Select checkout"
              : "680 DH / night"}
        </b>
        <button onClick={() => set(undefined)} disabled={!range}>
          Clear
        </button>
      </div>
    </section>
  );
}
