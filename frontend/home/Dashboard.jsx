import React, { useState } from "react";

const holdings = [
  ["Bitcoin", "BTC", "₿", "#f39c36", 67240, 0.18, 4.72],
  ["Ethereum", "ETH", "♦", "#8281fe", 3520, 2.12, 2.08],
  ["Solana", "SOL", "≋", "#47c8a3", 164.5, 16, -1.84],
];
const ranges = ["1D", "1W", "1M", "1Y"];
const money = (number) =>
  number.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
  });

export default function Dashboard() {
  const [range, setRange] = useState(3);
  const [asset, setAsset] = useState(-1);
  const items = asset < 0 ? holdings : [holdings[asset]];
  const balance = items.reduce((sum, item) => sum + item[4] * item[5], 0);
  const change = [1.83, 4.62, 10.24, 47.32][range] * (1 - asset * 0.13);
  const points = Array.from({ length: 66 }, (_, i) => {
    const h = i * 0.69 + range * 2.48 + asset * 3;
    const y =
      155 -
      i * 1.83 +
      8 * Math.sin(h) +
      10 * Math.sin(0.34 * h) +
      4 * Math.cos(3.2 * h) +
      7 * Math.sin(i * 14.73);
    return [i * 10, y].join(",");
  }).join(" ");

  return (
    <section className="pulse-panel" aria-label="Sample portfolio dashboard">
      <div className="pulse-bar">
        <b>◫ &nbsp; Portfolio</b>
        <span>Sample data</span>
      </div>
      <div className="pulse-layout">
        <section className="pulse-graph">
          <div className="pulse-bar">
            <div>{asset < 0 ? "Total balance" : holdings[asset][0]}</div>
            <div>
              {ranges.map((time, index) => (
                <button
                  key={time}
                  aria-pressed={range === index}
                  onClick={() => setRange(index)}
                >
                  {time}
                </button>
              ))}
            </div>
          </div>
          <strong>{money(balance)}</strong> <small>+{change.toFixed(2)}%</small>
          <svg
            viewBox="0 0 650 200"
            role="img"
            aria-label={"Illustrative performance, " + ranges[range]}
          >
            <defs>
              <linearGradient id="pulse-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#b2bbbe" stopOpacity=".32" />
                <stop offset="100%" stopColor="#b2bbbe" stopOpacity="0" />
              </linearGradient>
            </defs>
            <polygon
              points={"0,200 " + points + " 650,200"}
              fill="url(#pulse-fill)"
            />
            <polyline
              points={points}
              stroke="#b8c6c6"
              strokeWidth="1.5"
              fill="none"
            />
          </svg>
        </section>
        <section className="pulse-assets">
          <div className="pulse-bar">
            <b>Assets</b>
            <button onClick={() => setAsset(-1)} aria-pressed={asset < 0}>
              All
            </button>
          </div>
          {holdings.map(([name, symbol, icon, color, price, qty, move], i) => (
            <button
              key={name}
              className="pulse-asset"
              onClick={() => setAsset(i)}
              aria-pressed={asset === i}
            >
              <i style={{ background: color }}>{icon}</i>
              <span>
                {name}
                <em>
                  {qty} {symbol}
                </em>
              </span>
              <span>
                {money(price * qty)}
                <em style={{ color: move > 0 ? "#69d8b3" : "#fc8f95" }}>
                  {move > 0 ? "+" : ""}
                  {move}%
                </em>
              </span>
            </button>
          ))}
        </section>
      </div>
    </section>
  );
}
