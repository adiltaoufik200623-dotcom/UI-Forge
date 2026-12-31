import React, { useState } from "react";
const rows = ["A", "B", "C", "D", "E"],
  taken = ["B3", "B4", "C6", "D1", "D2", "E7"];
export default function Seats() {
  const [selected, set] = useState(["C3", "C4"]),
    [summary, review] = useState(false);
  return (
    <section className="uf-seats">
      <style>{`.uf-seats {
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

  width: min(435px, 100%);
  padding: clamp(14px, 4vw, 25px);
  background: #0d1222;
  color: white;
  border: 1px solid #ffffff26;
  box-shadow: 0 18px 38px #070a1655;
  border-radius: 22px;
  & h2 {
    font-size: 22px;
  }
  & span {
    font-size: 12px;
    color: #cad1e2;
  }
  & .screen {
    margin: 24px auto 13px;
    width: 80%;
    border-top: 3px solid #77e8e4;
    padding: 10px;
    text-align: center;
    letter-spacing: 0.24em;
    font-size: 10px;
    background: linear-gradient(#6cdbe32e, transparent);
  }
  & .seats {
    display: grid;
    grid-template-columns: repeat(4, 1fr) 0.38fr repeat(4, 1fr);
    gap: 4px;
    margin: 6px 0;
  }
  & .seats button {
    font-size: 11px;
    background: #344361;
    border-radius: 7px 7px 4px 4px;
    height: 30px;
  }
  & .seats button:nth-child(5) {
    grid-column: 6;
  }
  & .seats button:disabled {
    background: #25293b;
    color: #a5acc0;
    text-decoration: line-through;
  }
  & .seats button[aria-pressed="true"],
  & .cta {
    background: #74ebe1;
    color: #0c2325;
  }
  & .legend {
    display: flex;
    gap: 16px;
    justify-content: center;
    margin: 18px 0 22px;
  }
  & .legend span:before {
    content: "";
    display: inline-block;
    background: #45577c;
    width: 9px;
    height: 9px;
    margin-right: 5px;
    border-radius: 3px;
  }
  & .legend span:nth-child(2):before {
    background: #292e45;
  }
  & .legend span:last-child:before {
    background: #74ebe1;
  }
  & .summary {
    padding: 40px 0;
    line-height: 2;
    overflow-wrap: anywhere;
  }
}
`}</style>
      <div className="line">
        <h2>Choose seats</h2>
        <span>65 DH each</span>
      </div>
      {summary ? (
        <div className="summary">
          <b>Screen 2 · 20:30</b>
          <p>{selected.join(", ")}</p>
          <p>Demo only · No booking made</p>
        </div>
      ) : (
        <>
          <p className="screen">SCREEN</p>
          {rows.map((row) => (
            <div className="seats" key={row}>
              {Array.from({ length: 8 }, (_, i) => {
                const id = row + (i + 1),
                  active = selected.includes(id);
                return (
                  <button
                    key={id}
                    aria-pressed={active}
                    disabled={taken.includes(id)}
                    onClick={() =>
                      set(
                        active
                          ? selected.filter((s) => s !== id)
                          : [...selected, id].sort(),
                      )
                    }
                  >
                    {id}
                  </button>
                );
              })}
            </div>
          ))}
          <div className="legend">
            <span>Free</span>
            <span>Taken</span>
            <span>Selected</span>
          </div>
        </>
      )}
      <div className="line">
        <b>
          {selected.length} seats · {selected.length * 65} DH
        </b>
        <button
          className="cta"
          disabled={!selected.length}
          onClick={() => review(!summary)}
        >
          {summary ? "Edit" : "Review"}
        </button>
      </div>
    </section>
  );
}
