import React, { useState, useEffect } from "react";
import { Copy, ArrowUpRight } from "lucide-react";
const offices = [
  ["Casa", "Africa/Casablanca"],
  ["Paris", "Europe/Paris"],
  ["NYC", "America/New_York"],
];
export default function AgencyFooter() {
  const [city, set] = useState(0),
    [now, tick] = useState(new Date()),
    [copied, show] = useState("");
  useEffect(() => {
    const t = setInterval(() => tick(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  const [office, zone] = offices[city],
    email = office.toLowerCase() + "@example.com";
  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      show("Copied");
    } catch {
      show("Select address to copy");
    }
  }
  return (
    <footer className="uf-agency-footer">
      <style>{`.uf-agency-footer {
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

  width: min(1100px, 100%);
  padding: clamp(20px, 5vw, 48px);
  border-radius: 12px;
  background: #20201f;
  color: #f2efdc;
  box-shadow: 0 18px 42px #2222;
  & a {
    display: flex;
    align-items: center;
    gap: 5px;
    color: inherit;
  }
  & small {
    font: 11px monospace;
  }
  & h2 {
    font-size: clamp(55px, 18vw, 219px);
    margin: 30px 0 20px;
    letter-spacing: -0.08em;
    font-weight: 490;
  }
  & h2 span {
    font-size: 0.34em;
    color: #e4fd72;
    vertical-align: top;
  }
  & .cities {
    display: flex;
    gap: 13px;
    margin-bottom: 6px;
  }
  & button {
    font-size: 14px;
    color: #bcbab5;
  }
  & [aria-pressed="true"] {
    color: #e4fd72;
  }
  & .line {
    flex-wrap: wrap;
  }
  & .line:last-child {
    border-top: 1px solid #ffffff33;
    padding-top: 18px;
  }
  & time {
    font-variant-numeric: tabular-nums;
  }
  & p {
    user-select: all;
    margin-bottom: 6px;
  }
}
`}</style>
      <div className="line">
        <small>INDEPENDENT DESIGN STUDIO</small>
        <a href={"mailto:" + email}>
          Contact <ArrowUpRight size={15} />
        </a>
      </div>
      <h2>
        Parallel<span>®</span>
      </h2>
      <div className="line">
        <div>
          <div className="cities">
            {offices.map(([name], i) => (
              <button
                key={i}
                aria-pressed={city === i}
                onClick={() => {
                  set(i);
                  show("");
                }}
              >
                {name}
              </button>
            ))}
          </div>
          <time>{now.toLocaleTimeString("en-GB", { timeZone: zone })}</time>
        </div>
        <div>
          <p>{email}</p>
          <button onClick={copy}>
            <Copy size={15} />
            {copied || "Copy email"}
          </button>
        </div>
      </div>
    </footer>
  );
}
