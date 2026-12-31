import React, { useState } from "react";
import { RotateCcw } from "lucide-react";
import pic from "./assets/sneaker.webp?inline";
export default function Returns() {
  const [reason, set] = useState("Wrong size"),
    [method, pick] = useState("Store credit"),
    [review, show] = useState(false);

  return (
    <section className="uf-returns">
      <style>{`.uf-returns {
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
  background: #fffafd;
  color: #441d31;
  --fg: #441d31;
  --accent: #a33262;
  --soft: #faecf1;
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
    color: #fffafd;
  }
  & .primary {
    width: 100%;
    min-height: 45px;
    margin-top: 17px;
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
    background: #fffafd;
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
          <RotateCcw size={21} />
        </i>
        <h2>Start a return</h2>
      </header>

      <div className="row">
        <img src={pic} width="90" height="66" alt="Shoe" />
        <div>
          Red Runner
          <br />
          <b>790 DH</b>
        </div>
      </div>
      <hr />
      {review ? (
        <div className="card">
          <small>Preview only</small>
          <h2>{method}</h2>
          <p>{reason} · 790 DH</p>
        </div>
      ) : (
        <>
          <label>
            Reason
            <select value={reason} onChange={(e) => set(e.target.value)}>
              <option>Wrong size</option>
              <option>Damaged item</option>
              <option>Changed mind</option>
            </select>
          </label>
          <div className="row">
            {["Store credit", "Original card"].map((m) => (
              <button
                aria-pressed={method === m}
                key={m}
                onClick={() => pick(m)}
              >
                {m}
              </button>
            ))}
          </div>
        </>
      )}
      <button className="primary" onClick={() => show(!review)}>
        {review ? "Edit request" : "Review return"}
      </button>
    </section>
  );
}
