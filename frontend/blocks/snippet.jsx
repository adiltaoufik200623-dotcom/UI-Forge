import React, { useState } from "react";
import { Link2 } from "lucide-react";

export default function Snippet() {
  const [url, set] = useState("https://example.com/shop"),
    [source, from] = useState("newsletter"),
    [name, type] = useState("summer sale"),
    [notice, show] = useState("");
  let result = "";
  try {
    const u = new URL(url);
    if (
      u.protocol === "https:" &&
      !u.username &&
      !u.password &&
      source.trim() &&
      name.trim()
    ) {
      u.searchParams.set("utm_source", source.trim());
      u.searchParams.set("utm_campaign", name.trim());
      result = u.href;
    }
  } catch {}
  async function copy() {
    try {
      await navigator.clipboard.writeText(result);
      show("Copied");
    } catch {
      show("Select the URL to copy it");
    }
  }

  return (
    <section className="uf-snippet">
      <style>{`.uf-snippet {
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
  color: #0e2c44;
  --fg: #0e2c44;
  --accent: #1862d1;
  --soft: #e9f3ff;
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
  & .stack {
    display: grid;
    gap: 10px;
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
    background: #ffffff;
    accent-color: var(--accent);
  }
  & input[type="range"] {
    padding: 0;
  }
  & input[type="checkbox"] {
    width: 18px;
    height: 18px;
    margin: 0;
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
  & .card {
    font: 13px/1.45 monospace;
    overflow-wrap: anywhere;
    user-select: all;
  }
}
`}</style>
      <header>
        <i>
          <Link2 size={21} />
        </i>
        <h2>Campaign URL</h2>
      </header>

      <div className="stack">
        {[
          ["Destination", url, set],
          ["Source", source, from],
          ["Campaign", name, type],
        ].map(([label, value, change]) => (
          <label key={label}>
            {label}
            <input
              maxLength={250}
              value={value}
              onChange={(e) => {
                change(e.target.value);
                show("");
              }}
            />
          </label>
        ))}
      </div>
      <div className="card">
        {result || "Use a valid HTTPS URL, source and campaign."}
      </div>
      <button disabled={!result} className="primary" onClick={copy}>
        {notice || "Copy link"}
      </button>
    </section>
  );
}
