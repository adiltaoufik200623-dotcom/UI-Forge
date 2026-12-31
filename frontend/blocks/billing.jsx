import React, { useState } from "react";
import * as Switch from "@radix-ui/react-switch";
import { Check, ArrowUpRight, Layers } from "lucide-react";
export default function Billing() {
  const [yearly, set] = useState(false),
    [review, show] = useState(false);
  const monthly = yearly ? 160 : 200,
    total = yearly ? monthly * 12 : monthly;
  return (
    <section className="uf-billing">
      <style>{`.uf-billing {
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
  & .dim {
    font-size: 13px;
    opacity: 0.73;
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

  width: min(350px, 100%);
  padding: 25px;
  border-radius: 26px;
  background: linear-gradient(140deg, #304831, #132119 48%);
  color: #fff;
  box-shadow: 0 18px 38px #152b1b36;
  & .line > svg,
  .features svg {
    color: #c3ff7a;
  }
  & label,
  .features span {
    display: flex;
    align-items: center;
    gap: 11px;
    font-size: 14px;
  }
  & [role="switch"] {
    background: #fff4;
    border-radius: 22px;
    padding: 4px;
    width: 46px;
    justify-content: start;
  }
  & [role="switch"] span {
    height: 18px;
    width: 18px;
    border-radius: 50%;
    background: #fff;
    transition: transform 0.3s;
  }
  & [data-state="checked"][role="switch"] {
    background: #69953a;
  }
  & [data-state="checked"] span {
    transform: translateX(20px);
  }
  & h2 {
    margin: 19px 0 6px;
    font-size: 19px;
  }
  & strong {
    font-size: 42px;
    font-weight: 530;
    letter-spacing: -0.06em;
  }
  & .features {
    display: grid;
    gap: 9px;
    border-top: 1px solid #ffffff24;
    margin: 18px 0;
    padding-top: 17px;
    min-height: 95px;
  }
  & .cta {
    width: 100%;
    background: #ccff80;
    color: #1b3019;
    justify-content: space-between;
  }
}
`}</style>
      <div className="line">
        <Layers size={32} />
        <label>
          Yearly{" "}
          <Switch.Root
            aria-label="Annual billing"
            checked={yearly}
            onCheckedChange={set}
          >
            <Switch.Thumb />
          </Switch.Root>
        </label>
      </div>
      <h2>Premium</h2>
      <p aria-live="polite">
        <strong>{monthly} DH</strong> / month
      </p>
      <div className="dim">
        {yearly
          ? "1,920 DH per year · Save 20%"
          : "Save 20% with yearly billing"}
      </div>
      <div className="features">
        {review ? (
          <div role="status">
            Premium · {yearly ? "12 months" : "1 month"}
            <br />
            Total <b>{total} DH</b>
            <br />
            Preview only. No charge.
          </div>
        ) : (
          ["Full source code", "All 3D templates", "Commercial projects"].map(
            (s) => (
              <span key={s}>
                <Check size={16} />
                {s}
              </span>
            ),
          )
        )}
      </div>
      <button className="cta" onClick={() => show(!review)}>
        {review ? "Back to benefits" : "Review plan"}
        <ArrowUpRight size={19} />
      </button>
    </section>
  );
}
