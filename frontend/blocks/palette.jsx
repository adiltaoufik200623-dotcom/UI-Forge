import React, { useState } from "react";
import { Command } from "cmdk";
import {
  Search,
  Calendar,
  Shuffle,
  Moon,
  Rows3,
  CornerDownLeft,
} from "lucide-react";
export default function Palette() {
  const [query, type] = useState(""),
    [dark, toggle] = useState(true),
    [compact, shrink] = useState(false),
    [result, show] = useState("↑ ↓ Navigate     ↵ Run command"),
    [color, set] = useState("#8eaefc");
  const groups = [
    [
      "Quick actions",
      [
        [
          Calendar,
          "Show today’s date",
          () =>
            show(new Date().toLocaleDateString("en-GB", { dateStyle: "full" })),
        ],
        [
          Shuffle,
          "Generate accent color",
          () => {
            const next = "hsl(" + Math.floor(Math.random() * 360) + " 76% 65%)";
            set(next);
            show(next);
          },
        ],
      ],
    ],
    [
      "Appearance",
      [
        [
          Moon,
          dark ? "Use light mode" : "Use dark mode",
          () => {
            toggle(!dark);
            show(dark ? "Light mode" : "Dark mode");
          },
        ],
        [
          Rows3,
          compact ? "Expand rows" : "Compact rows",
          () => {
            shrink(!compact);
            show(compact ? "Expanded" : "Compact");
          },
        ],
      ],
    ],
  ];
  return (
    <div
      className="uf-palette"
      data-dark={dark}
      data-compact={compact}
      style={{ "--accent": color }}
    >
      <style>{`.uf-palette {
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

  width: min(440px, 100%);
  background: white;
  box-shadow: 0 18px 34px #03041046;
  border: 1px solid #ffffff24;
  border-radius: 19px;
  overflow: hidden;
  &[data-dark="true"] {
    color: #f5f5f7;
    background: #111217;
  }
  & label,
  & [cmdk-item] {
    display: flex;
    align-items: center;
    gap: 13px;
  }
  & label {
    padding: 19px;
    border-bottom: 1px solid #898b942b;
  }
  & input {
    border: 0;
    outline: none;
    background: none;
    min-width: 0;
    width: 100%;
  }
  & label:focus-within {
    box-shadow: inset 0 -2px var(--accent);
  }
  & [cmdk-list] {
    padding: 5px 10px 14px;
  }
  & [cmdk-group-heading] {
    padding: 12px;
    font-size: 12px;
    opacity: 0.65;
  }
  & [cmdk-item],
  & [cmdk-empty] {
    padding: 12px;
    font-size: 14px;
    border-radius: 9px;
    cursor: pointer;
  }
  &[data-compact="true"] [cmdk-item] {
    padding: 6px 12px;
  }
  & [cmdk-item] svg:first-child {
    color: var(--accent);
  }
  & [cmdk-item] svg:last-child {
    margin-left: auto;
    opacity: 0;
  }
  & [aria-selected="true"] {
    background: #9298bb30;
  }
  & [aria-selected="true"] svg:last-child {
    opacity: 1;
  }
  & p {
    padding: 13px 20px;
    background: #80839119;
    white-space: pre-wrap;
    font-size: 13px;
  }
}
`}</style>
      <Command label="Commands" loop>
        <label>
          <Search size={20} />
          <Command.Input
            value={query}
            onValueChange={type}
            placeholder="Search commands…"
          />
        </label>
        <Command.List>
          <Command.Empty>No matching command</Command.Empty>
          {groups.map(([name, items]) => (
            <Command.Group heading={name} key={name}>
              {items.map(([Icon, label, run]) => (
                <Command.Item
                  key={label}
                  value={label}
                  onSelect={() => {
                    run();
                    type("");
                  }}
                >
                  <Icon size={18} />
                  {label}
                  <CornerDownLeft size={15} />
                </Command.Item>
              ))}
            </Command.Group>
          ))}
        </Command.List>
      </Command>
      <p role="status">{result}</p>
    </div>
  );
}
