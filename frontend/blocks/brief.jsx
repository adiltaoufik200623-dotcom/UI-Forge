import React, { useState } from "react";
import { ClipboardList } from "lucide-react";

export default function Brief() {
  const [step, next] = useState(0),
    [values, set] = useState(["Store", "15,000 DH", "4 weeks"]);
  const questions = [
    ["What are you building?", ["Store", "SaaS", "Portfolio"]],
    ["What is the budget?", ["5,000 DH", "15,000 DH", "30,000 DH"]],
    ["Target launch", ["2 weeks", "4 weeks", "8 weeks"]],
  ];

  return (
    <section className="uf-brief">
      <style>{`.uf-brief {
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
  width: min(438px, 100%);
  padding: clamp(18px, 4.7vw, 28px);
  background: #ffffff;
  color: #241b37;
  --fg: #241b37;
  --accent: #6b42c7;
  --soft: #f2effc;
  --line: color-mix(in srgb, var(--fg) 15%, transparent);
  border-radius: 22px;
  box-shadow: 0 16px 44px #16223216;
  border: 1px solid #ffffff21;

  & header {
    display: flex;
    gap: 13px;
    align-items: center;
    margin-bottom: 21px;
  }
  & header i {
    width: 42px;
    height: 42px;
    background: var(--soft);
    color: var(--accent);
    display: grid;
    place-items: center;
    border-radius: 14px;
    flex: none;
  }
  & header h2 {
    font-size: 23px;
    letter-spacing: -0.05em;
  }
  & p {
    line-height: 1.55;
  }
  & small {
    opacity: 0.77;
  }
  & .row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    flex-wrap: wrap;
    margin-top: 14px;
  }
  & .card {
    padding: 14px;
    border-radius: 13px;
    background: var(--soft);
    margin: 12px 0;
  }
  & button {
    padding: 10px 14px;
    background: var(--soft);
    border-radius: 11px;
    font-weight: 520;
    font-size: 14px;
  }
  & button:hover {
    box-shadow: inset 0 0 0 1px var(--accent);
  }
  & button[aria-pressed="true"],
  & .primary {
    background: var(--accent);
    color: #ffffff;
  }
  & :is(input, select, textarea) {
    display: block;
    min-width: 0;
    width: 100%;
    margin-top: 6px;
    padding: 11px;
    border: 1px solid var(--line);
    border-radius: 9px;
    color: inherit;
    font: inherit;
    background: #ffffff;
    accent-color: var(--accent);
  }
  & label {
    font-size: 14px;
  }
  & hr {
    border: 0;
    border-top: 1px solid var(--line);
    margin: 18px 0;
  }
  & strong {
    color: var(--accent);
  }
  & img {
    object-fit: cover;
    border-radius: 13px;
  }
  & progress {
    width: 100%;
    accent-color: var(--accent);
  }
  & [role="status"] {
    margin-top: 13px;
    font-size: 14px;
  }
}
`}</style>
      <header>
        <i>
          <ClipboardList size={21} />
        </i>
        <h2>Start a project</h2>
      </header>

      <progress aria-label="Steps" max="3" value={step} />
      <div className="card">
        {step === 3 ? (
          <>
            <small>Brief summary</small>
            <h2>{values.join(" · ")}</h2>
          </>
        ) : (
          <>
            <small>Step {step + 1} / 3</small>
            <p>{questions[step][0]}</p>
          </>
        )}
      </div>
      {step < 3 && (
        <div className="row">
          {questions[step][1].map((v) => (
            <button
              key={v}
              aria-pressed={values[step] === v}
              onClick={() => set(values.map((x, i) => (i === step ? v : x)))}
            >
              {v}
            </button>
          ))}
        </div>
      )}
      <div className="row">
        <button disabled={!step} onClick={() => next(step - 1)}>
          Back
        </button>
        <button onClick={() => next((step + 1) % 4)}>
          {step === 3 ? "Edit brief" : "Continue →"}
        </button>
      </div>
    </section>
  );
}
