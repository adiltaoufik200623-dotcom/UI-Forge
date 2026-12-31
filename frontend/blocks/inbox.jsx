import React, { useState } from "react";
import * as Tabs from "@radix-ui/react-tabs";
import { CheckCheck, Bell } from "lucide-react";
import a from "./assets/woman.webp?inline";
import b from "./assets/guy.webp?inline";
import c from "./assets/girl.webp?inline";
const activity = [
  [a, "Mia Chen", "mentioned you in", "Brand system", "2m"],
  [b, "Omar Ali", "sent a file", "Lookbook.pdf", "15m"],
  [c, "Lina Park", "joined", "Studio North", "1h"],
];
export default function Inbox() {
  const [unread, set] = useState([0, 1]);
  return (
    <section className="uf-inbox">
      <style>{`.uf-inbox {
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

  width: min(458px, 100%);
  background: white;
  padding: 24px;
  border-radius: 22px;
  box-shadow: 0 14px 40px #2e39571a;
  & .all {
    color: #4e54cf;
    font-weight: 550;
    font-size: 13px;
  }
  & [role="tablist"] {
    display: flex;
    gap: 24px;
    margin: 20px 0 8px;
    border-bottom: 1px solid #edeff2;
  }
  & [role="tab"] {
    font-size: 14px;
    padding-bottom: 11px;
    color: #727686;
    border-bottom: 2px solid transparent;
    border-radius: 0;
  }
  & [data-state="active"][role="tab"] {
    color: #5251cf;
    border-color: currentColor;
  }
  & b {
    font-size: 12px;
    background: #edecff;
    border-radius: 6px;
    padding: 1px 6px;
  }
  & .message {
    width: 100%;
    padding: 15px 0;
    text-align: left;
    font-size: 14px;
    color: #747583;
    gap: 12px;
  }
  & .message:hover {
    background: #f8f8ff;
  }
  & strong {
    color: #282833;
    font-weight: 560;
  }
  & img {
    border-radius: 50%;
    width: 44px;
    height: 44px;
    object-fit: cover;
  }
  & small {
    margin-left: auto;
  }
  & i {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    flex: none;
  }
  & [aria-pressed="true"] i {
    background: #605bf6;
  }
  & p {
    padding: 30px 0;
    display: flex;
    justify-content: center;
    gap: 10px;
  }
}
`}</style>
      <div className="line">
        <h2>Inbox</h2>
        <button
          className="all"
          disabled={!unread.length}
          onClick={() => set([])}
        >
          <CheckCheck size={17} /> Mark all as read
        </button>
      </div>
      <Tabs.Root defaultValue="All">
        <Tabs.List aria-label="Inbox filters">
          {["All", "Unread"].map((t) => (
            <Tabs.Trigger key={t} value={t}>
              {t} <b>{t === "All" ? activity.length : unread.length}</b>
            </Tabs.Trigger>
          ))}
        </Tabs.List>
        {["All", "Unread"].map((t) => (
          <Tabs.Content key={t} value={t}>
            {activity.map(([src, who, what, file, age], i) => {
              const fresh = unread.includes(i);
              return t === "Unread" && !fresh ? null : (
                <button
                  key={who}
                  className="message"
                  aria-pressed={fresh}
                  aria-label={(fresh ? "Mark read " : "Mark unread ") + who}
                  onClick={() =>
                    set(fresh ? unread.filter((n) => n !== i) : [...unread, i])
                  }
                >
                  <img src={src} alt="" />
                  <span>
                    <strong>{who}</strong> {what}
                    <br />
                    <strong>{file}</strong>
                  </span>
                  <small>{age}</small>
                  <i />
                </button>
              );
            })}
            {t === "Unread" && !unread.length && (
              <p>
                <Bell /> You’re all caught up.
              </p>
            )}
          </Tabs.Content>
        ))}
      </Tabs.Root>
    </section>
  );
}
