import React, { useState } from "react";
import { Download, Search } from "lucide-react";
const entries = [
  ["#1704", "Amal J.", 1290, "Shipped"],
  ["#1703", "Adam T.", 465, "Pending"],
  ["#1702", "Salma K.", 1920, "Shipped"],
  ["#1701", "Karim B.", 840, "Pending"],
];
export default function Ledger() {
  const [q, search] = useState(""),
    [status, select] = useState("All");
  const rows = entries.filter(
    ([id, n, , s]) =>
      (status === "All" || s === status) &&
      (id + n).toLowerCase().includes(q.trim().toLowerCase()),
  );
  function download() {
    const data = [["Order", "Client", "Amount DH", "Status"], ...rows]
      .map((row) => row.join(","))
      .join("\r\n");
    const a = document.createElement("a");
    a.download = "orders.csv";
    a.href = URL.createObjectURL(new Blob([data], { type: "text/csv" }));
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  }
  return (
    <section className="uf-ledger">
      <style>{`.uf-ledger {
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

  width: min(880px, 100%);
  background: white;
  padding: 22px;
  border-radius: 18px;
  box-shadow: 0 12px 36px #04211d13;
  & .cta {
    font-size: 13px;
    padding: 10px 16px;
    background: #136352;
  }
  & .filters {
    margin: 20px 0 14px;
  }
  & label,
  & select {
    display: flex;
    align-items: center;
    gap: 7px;
    padding: 9px 11px;
    min-width: 0;
    border: 1px solid #dedede;
    border-radius: 9px;
    font-size: 14px;
    background: white;
  }
  & select {
    flex: none;
  }
  & input {
    border: 0;
    min-width: 0;
    width: 100%;
  }
  & .table {
    overflow: auto;
    margin-bottom: 13px;
  }
  & table {
    width: 100%;
    text-align: left;
    border-collapse: collapse;
    font-size: 14px;
    white-space: nowrap;
  }
  & td,
  & th {
    padding: 12px 9px;
    border-bottom: 1px solid #eee;
  }
  & th {
    font-size: 12px;
    background: #f6f7f6;
    color: #686b6c;
  }
  & span {
    border-radius: 20px;
    padding: 5px 8px;
    background: #fff4d9;
    color: #844d00;
    font-size: 12px;
  }
  & span[data-status="Shipped"] {
    color: #12644d;
    background: #dff6eb;
  }
}
`}</style>
      <header className="line">
        <h2>Orders</h2>
        <button className="cta" onClick={download} disabled={!rows.length}>
          <Download size={16} /> CSV
        </button>
      </header>
      <div className="line filters">
        <label>
          <Search size={16} />
          <input
            value={q}
            type="search"
            onChange={(e) => search(e.target.value)}
            aria-label="Search orders"
            placeholder="Search orders"
          />
        </label>
        <select
          aria-label="Status"
          value={status}
          onChange={(e) => select(e.target.value)}
        >
          <option>All</option>
          <option>Shipped</option>
          <option>Pending</option>
        </select>
      </div>
      <div className="table">
        <table>
          <thead>
            <tr>
              {["Order", "Customer", "Amount", "Status"].map((v) => (
                <th key={v}>{v}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([id, name, price, s]) => (
              <tr key={id}>
                <td>{id}</td>
                <td>{name}</td>
                <td>{price} DH</td>
                <td>
                  <span data-status={s}>{s}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="line">
        <small>
          {rows.length ? rows.length + " results" : "No orders found"}
        </small>
        <b>{rows.reduce((a, b) => a + b[2], 0)} DH</b>
      </div>
    </section>
  );
}
