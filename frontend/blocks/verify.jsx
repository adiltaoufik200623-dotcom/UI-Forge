import React, { useState } from "react";
import { OTPInput, REGEXP_ONLY_DIGITS } from "input-otp";
import { ShieldCheck, KeyRound } from "lucide-react";
export default function Verify() {
  const [pin, enter] = useState(""),
    [code, issue] = useState("247593"),
    [error, warn] = useState(false);
  const success = pin === code;
  function reset() {
    issue(String((Number(code) + 137913) % 1000000).padStart(6, "0"));
    enter("");
    warn(false);
  }
  return (
    <section className="uf-verify">
      <style>{`.uf-verify {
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

  width: min(406px, 100%);
  background: white;
  text-align: center;
  border-radius: 24px;
  padding: 29px 20px;
  box-shadow: 0 16px 26px #2a3a6614;
  & .mark {
    display: grid;
    place-items: center;
    background: #eeedff;
    color: #5145cb;
    border-radius: 18px;
    width: 54px;
    height: 54px;
    margin: 0 auto 20px;
  }
  & .dim {
    margin: 9px;
  }
  & .digits {
    display: flex;
    align-items: center;
    gap: 6px;
    margin: 24px 0 10px;
  }
  & .digits > div:not(:has(input)) {
    flex: 1;
    min-width: 0;
    display: grid;
    place-items: center;
    height: 56px;
    border-radius: 11px;
    border: 1px solid #d5d6e3;
    font-size: 24px;
  }
  & .digits .active {
    box-shadow: 0 0 0 2px #7367cf;
  }
  & p[role] {
    font-size: 13px;
    color: #58516b;
  }
  & .cta {
    background: #5246ce;
    margin-top: 18px;
    width: 100%;
  }
}
`}</style>
      <div className="mark">
        {success ? <ShieldCheck size={28} /> : <KeyRound size={25} />}
      </div>
      <h2>{success ? "Code accepted" : "Verify your email"}</h2>
      <p className="dim">
        Local demo · Use <b>{code}</b>
      </p>
      <OTPInput
        aria-label="Verification code"
        maxLength={6}
        pattern={REGEXP_ONLY_DIGITS}
        value={pin}
        onChange={(v) => {
          enter(v);
          warn(v.length === 6 && v !== code);
        }}
        containerClassName="digits"
        render={({ slots }) => (
          <>
            {slots.map((slot, i) => (
              <React.Fragment key={i}>
                {i === 3 && <span>–</span>}
                <div className={slot.isActive ? "active" : ""}>{slot.char}</div>
              </React.Fragment>
            ))}
          </>
        )}
      />
      <p role="status">
        {error
          ? "Incorrect code. Try again."
          : success
            ? "Verified locally."
            : "Enter all six digits."}
      </p>
      <button className="cta" onClick={reset}>
        Generate new code
      </button>
    </section>
  );
}
