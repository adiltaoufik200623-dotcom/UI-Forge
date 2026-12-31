import React, { useState } from "react";
import { Search, ShoppingBag, Plus, X } from "lucide-react";
import a from "./assets/orange.webp?inline";
import b from "./assets/sneaker.webp?inline";
import c from "./assets/speaker.webp?inline";
const items = [
  ["Studio 02", 469, a],
  ["Runner", 720, b],
  ["Bass mini", 345, c],
];
export default function Market() {
  const [q, type] = useState(""),
    [bag, set] = useState([]),
    [open, toggle] = useState(false);
  const visible = items.filter((x) =>
    x[0].toLowerCase().includes(q.toLowerCase()),
  );
  return (
    <section className="uf-market">
      <style>{`.uf-market {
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

  width: min(940px, 100%);
  padding: 21px;
  border-radius: 20px;
  background: #fff;
  box-shadow: 0 18px 40px #59240816;
  & header {
    border-bottom: 1px solid #eee;
    padding-bottom: 16px;
    margin-bottom: 24px;
  }
  & header b {
    font-size: 25px;
    letter-spacing: -0.065em;
  }
  & label {
    display: flex;
    gap: 8px;
    align-items: center;
    min-width: 0;
    padding: 10px;
    background: #f6f5f3;
    border-radius: 12px;
  }
  & input {
    border: none;
    background: none;
    min-width: 0;
    width: min(28vw, 320px);
    font-size: 14px;
  }
  & header button {
    background: #18181a;
    color: white;
    padding: 10px 13px;
    border-radius: 11px;
  }
  & .cards {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 13px;
    margin-top: 18px;
  }
  & .cards img {
    width: 100%;
    aspect-ratio: 1.15;
    object-fit: cover;
    border-radius: 11px;
    margin-bottom: 6px;
  }
  & .cards b {
    font-size: 14px;
  }
  & .entry,
  & p {
    padding: 16px 0;
    border-bottom: 1px solid #eee;
  }
  @media (max-width: 480px) {
    & .cards {
      grid-template-columns: 1fr 1fr;
    }
    & header b {
      font-size: 18px;
    }
    & .cards .line {
      flex-wrap: wrap;
    }
  }
}
`}</style>
      <header className="line">
        <b>Ware®</b>
        <label>
          <Search size={17} />
          <input
            type="search"
            value={q}
            onChange={(e) => {
              type(e.target.value);
              toggle(false);
            }}
            aria-label="Find products"
            placeholder="Find products"
          />
        </label>
        <button
          aria-label="View bag"
          onClick={() => toggle(!open)}
          aria-expanded={open}
        >
          <ShoppingBag size={18} />
          {bag.length}
        </button>
      </header>
      {open ? (
        <div>
          <div className="line">
            <h2>Your bag</h2>
            <button aria-label="Close bag" onClick={() => toggle(false)}>
              <X />
            </button>
          </div>
          {bag.map((item, i) => (
            <div key={i} className="line entry">
              {item[0]} · {item[1]} DH
              <button onClick={() => set(bag.filter((_, j) => j !== i))}>
                Remove
              </button>
            </div>
          ))}
          <p>Total · {bag.reduce((n, x) => n + x[1], 0)} DH</p>
        </div>
      ) : (
        <>
          <h2>{q ? "Search results" : "New arrivals"}</h2>
          <div className="cards">
            {visible.map((item) => (
              <div key={item[0]}>
                <img src={item[2]} alt="" />
                <div className="line">
                  <b>{item[0]}</b>
                  <button
                    aria-label={"Add " + item[0]}
                    onClick={() => set([...bag, item])}
                  >
                    <Plus size={18} />
                  </button>
                </div>
                <span className="dim">{item[1]} DH</span>
              </div>
            ))}
          </div>
          {!visible.length && <p>No products found.</p>}
        </>
      )}
    </section>
  );
}
