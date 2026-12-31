import React, { useState } from "react";
import { PanelLeft, Star, Folder, Clock, Files, FileText } from "lucide-react";
const files = [
  "Design kit.fig",
  "Project brief.pdf",
  "Landing.jsx",
  "Palette.css",
];
export default function Rail() {
  const [collapsed, toggle] = useState(false),
    [page, set] = useState(0),
    [stars, mark] = useState([0, 2]);
  const tabs = ["Files", "Recent", "Starred"];
  return (
    <section className="uf-rail" data-collapsed={collapsed}>
      <style>{`.uf-rail {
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

  width: min(800px, 100%);
  display: flex;
  min-height: 332px;
  box-shadow: 0 12px 30px #13213426;
  overflow: hidden;
  border-radius: 16px;
  background: white;
  container-type: inline-size;
  & nav {
    flex: none;
    padding: 13px;
    background: #192634;
    color: #c0cbd3;
  }
  & nav button {
    padding: 12px;
    gap: 13px;
    justify-content: start;
    width: 100%;
    display: flex;
    font-size: 14px;
    margin-bottom: 5px;
    border-radius: 8px;
  }
  & nav button:first-child {
    margin-bottom: 25px;
    color: white;
    font-size: 19px;
  }
  & nav [aria-pressed="true"] {
    background: #394855;
    color: white;
  }
  &[data-collapsed="true"] nav :is(strong, span) {
    display: none;
  }
  & .docs {
    padding: 26px;
    flex: 1;
    min-width: 0;
  }
  & h2 {
    margin: 12px 0 22px;
  }
  & small {
    color: #717b87;
  }
  & .line {
    padding: 13px 0;
    border-top: 1px solid #eee;
    font-size: 14px;
    overflow-wrap: anywhere;
  }
  & .line span {
    margin-right: auto;
  }
  @container (max-width:445px) {
    & .docs {
      padding: 15px;
    }
    & nav {
      padding: 5px;
    }
    & nav button {
      padding: 10px;
      gap: 6px;
      font-size: 12px;
    }
    & .line {
      gap: 5px;
      font-size: 12px;
    }
  }
}
`}</style>
      <nav>
        <button
          aria-label="Toggle sidebar"
          aria-expanded={!collapsed}
          onClick={() => toggle(!collapsed)}
        >
          <PanelLeft size={20} />
          <strong>Draft</strong>
        </button>
        {[Files, Clock, Star].map((Icon, i) => (
          <button
            key={i}
            aria-label={tabs[i]}
            aria-pressed={page === i}
            onClick={() => set(i)}
          >
            <Icon size={18} />
            <span>{tabs[i]}</span>
          </button>
        ))}
      </nav>
      <div className="docs">
        <small>Workspace / Studio</small>
        <h2>{tabs[page]}</h2>
        {files.map((f, i) =>
          (page === 1 && i > 1) || (page === 2 && !stars.includes(i)) ? null : (
            <div className="line" key={i}>
              {i === 0 ? (
                <Folder color="#d39230" size={19} />
              ) : (
                <FileText size={19} />
              )}
              <span>{f}</span>
              <button
                aria-label={"Star " + f}
                aria-pressed={stars.includes(i)}
                onClick={() =>
                  mark(
                    stars.includes(i)
                      ? stars.filter((x) => i !== x)
                      : [...stars, i],
                  )
                }
              >
                <Star fill={stars.includes(i) ? "#ffbb33" : "none"} size={17} />
              </button>
            </div>
          ),
        )}
        {page === 2 && !stars.length && <p>No starred files</p>}
      </div>
    </section>
  );
}
