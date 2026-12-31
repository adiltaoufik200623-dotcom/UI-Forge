import React, { useState } from "react";
import { MapPinned } from "lucide-react";

export default function Address() {
  const [data, set] = useState({ street: "", city: "Rabat", zip: "" }),
    [show, review] = useState(false);

  return (
    <section className="uf-address">
      <style>{`.uf-address {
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
  color: #16362d;
  --fg: #16362d;
  --accent: #0b7262;
  --soft: #ecf6f2;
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
    overflow-wrap: anywhere;
  }
}
`}</style>
      <header>
        <i>
          <MapPinned size={21} />
        </i>
        <h2>Delivery address</h2>
      </header>

      {show ? (
        <div className="card">
          <b>{data.street}</b>
          <p>
            {data.zip} {data.city}, Morocco
          </p>
          <button onClick={() => review(false)}>Edit</button>
        </div>
      ) : (
        <form
          className="stack"
          onSubmit={(e) => {
            e.preventDefault();
            review(true);
          }}
        >
          <label>
            Street address
            <input
              autoComplete="street-address"
              value={data.street}
              required
              maxLength={100}
              placeholder="Street and number"
              onChange={(e) => set({ ...data, street: e.target.value })}
            />
          </label>
          <label>
            City
            <input
              autoComplete="address-level2"
              required
              maxLength={50}
              value={data.city}
              onChange={(e) => set({ ...data, city: e.target.value })}
            />
          </label>
          <label>
            Postal code
            <input
              autoComplete="postal-code"
              required
              inputMode="numeric"
              pattern="[0-9]{5}"
              placeholder="10000"
              value={data.zip}
              onChange={(e) => set({ ...data, zip: e.target.value })}
            />
          </label>
          <button
            className="primary"
            disabled={!data.street.trim() || !data.city.trim()}
          >
            Review address
          </button>
        </form>
      )}
    </section>
  );
}
