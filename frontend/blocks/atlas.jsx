import React, { useState } from "react";
import * as Menu from "@radix-ui/react-dropdown-menu";
import { ChevronDown, Mountain, Bookmark, Check } from "lucide-react";
import desert from "./assets/dunes.webp?inline";
import forest from "./assets/green.webp?inline";
import mountain from "./assets/mount.webp?inline";
const routes = [
  ["Monument Valley", "Arizona", desert],
  ["Black Forest", "Germany", forest],
  ["Southern Alps", "New Zealand", mountain],
];
export default function Atlas() {
  const [index, select] = useState(0),
    [saved, save] = useState({});
  const [name, region, cover] = routes[index];
  return (
    <section
      className="uf-atlas"
      style={{
        backgroundImage:
          "linear-gradient(#0016,transparent 46%,#140900b8),url(" + cover + ")",
      }}
    >
      <style>{`.uf-atlas {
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
  & .round {
    height: 38px;
    width: 38px;
    border-radius: 50%;
  }

  width: min(700px, 100%);
  height: 355px;
  padding: 18px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  color: white;
  background: center/cover;
  border-radius: 23px;
  box-shadow: 0 13px 40px #121c1621;
  & nav.line {
    background: #1824295c;
    border: 1px solid #ffffff44;
    backdrop-filter: blur(18px);
    border-radius: 36px;
    padding: 8px 15px;
  }
  & b {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-right: auto;
    font-size: 20px;
    letter-spacing: -0.05em;
  }
  & button {
    font-size: 14px;
    height: 33px;
  }
  & .menu {
    background: white;
    color: #242018;
    padding: 6px;
    border-radius: 13px;
    box-shadow: 0 9px 26px #0002;
    min-width: 190px;
  }
  & [role="menuitem"] {
    display: flex;
    justify-content: space-between;
    padding: 10px;
    border-radius: 8px;
    font-size: 14px;
    cursor: pointer;
  }
  & [data-highlighted] {
    background: #e7ede6;
    outline: none;
  }
  & h2 {
    font-size: clamp(34px, 7vw, 58px);
    font-weight: 490;
    margin-top: 5px;
  }
  & [aria-live] {
    padding: 6px;
  }
  & small {
    text-transform: uppercase;
    letter-spacing: 0.13em;
    font-size: 11px;
  }
}
`}</style>
      <nav className="line">
        <b>
          <Mountain size={22} />
          Atlas
        </b>
        <Menu.Root>
          <Menu.Trigger>
            Explore <ChevronDown size={16} />
          </Menu.Trigger>
          <Menu.Content align="end" sideOffset={8} className="menu">
            {routes.map(([name], i) => (
              <Menu.Item key={name} onSelect={() => select(i)}>
                {name}
                {index === i && <Check size={15} />}
              </Menu.Item>
            ))}
          </Menu.Content>
        </Menu.Root>
        <button
          aria-label="Save destination"
          aria-pressed={!!saved[index]}
          onClick={() => save({ ...saved, [index]: !saved[index] })}
        >
          <Bookmark size={19} fill={saved[index] ? "currentColor" : "none"} />
        </button>
      </nav>
      <div aria-live="polite">
        <small>
          0{index + 1} / 03 &nbsp; — &nbsp; {region}
        </small>
        <h2>{name}</h2>
      </div>
    </section>
  );
}
