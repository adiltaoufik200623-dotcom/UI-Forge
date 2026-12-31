import React, { useState } from "react";
import {
  Layers,
  ChartNoAxesColumn,
  Cloud,
  Code,
  ChevronDown,
  Book,
  LifeBuoy,
} from "lucide-react";
const menus = {
  Products: [
    [Layers, "Workspace", "Plan a sprint with your team."],
    [ChartNoAxesColumn, "Analytics", "Track visits and conversion."],
    [Cloud, "Storage", "Find your shared assets."],
    [Code, "API", "Connect an external service."],
  ],
  Resources: [
    [Book, "Guides", "Start with the quick tour."],
    [LifeBuoy, "Support", "Learn how to get help."],
  ],
};
export default function Mega() {
  const [menu, set] = useState("Products"),
    [current, choose] = useState(menus.Products[0]);
  return (
    <section
      className="uf-orbit-nav"
      onKeyDown={(e) => {
        if (e.key === "Escape") set("");
      }}
    >
      <style>{`.uf-orbit-nav {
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

  width: min(830px, 100%);
  background: #fff;
  padding: 22px;
  border-radius: 19px;
  box-shadow: 0 18px 44px #1c0f6a20;
  & header {
    padding-bottom: 18px;
    border-bottom: 1px solid #eee;
    flex-wrap: wrap;
  }
  & b {
    font-size: 24px;
    color: #482bb4;
    letter-spacing: -0.06em;
  }
  & nav {
    display: flex;
    gap: 14px;
  }
  & nav button {
    font-size: 14px;
  }
  & button[aria-expanded="true"] {
    color: #673dea;
  }
  & .surface {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(204px, 100%), 1fr));
    padding-top: 14px;
    gap: 8px;
  }
  & .surface button {
    padding: 13px;
    justify-content: start;
    gap: 12px;
    text-align: left;
    border-radius: 12px;
    font-size: 13px;
    color: #666579;
  }
  & .surface button:hover {
    background: #f1edff;
  }
  & .surface svg {
    background: #eeeaff;
    color: #704ade;
    padding: 10px;
    height: 41px;
    width: 41px;
    border-radius: 12px;
  }
  & strong {
    display: block;
    color: #171825;
    margin-bottom: 3px;
    font-size: 16px;
  }
  & .page {
    padding: 26px;
    background: #f5f2ff;
    margin-top: 10px;
    border-radius: 12px;
  }
  & h2 {
    margin: 15px 0;
  }
}
`}</style>
      <header className="line">
        <b>◩ Orbit</b>
        <nav>
          {Object.keys(menus).map((k) => (
            <button
              key={k}
              aria-expanded={menu === k}
              onClick={() => set(menu === k ? "" : k)}
            >
              {k}
              <ChevronDown size={14} />
            </button>
          ))}
        </nav>
      </header>
      {menu ? (
        <div className="surface">
          {menus[menu].map((item) => {
            const [Icon, title, desc] = item;
            return (
              <button
                key={title}
                onClick={() => {
                  choose(item);
                  set("");
                }}
              >
                <Icon />
                <span>
                  <strong>{title}</strong>
                  {desc}
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="page">
          <small>Orbit / {current[1]}</small>
          <h2>{current[1]}</h2>
          <p>{current[2]}</p>
        </div>
      )}
    </section>
  );
}
