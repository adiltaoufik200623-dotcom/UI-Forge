import React, { useState } from "react";
import avatar from "./assets/woman.webp?inline";
import dev from "./assets/guy.webp?inline";
const projects = [
  [
    "Store redesign",
    avatar,
    "Lina",
    ["Interview shoppers", "Map checkout", "Review visuals", "Test on mobile"],
  ],
  [
    "Launch app",
    dev,
    "Sam",
    ["Connect API", "Publish beta", "Collect feedback"],
  ],
];
export default function Sprint() {
  const [active, choose] = useState(0),
    [done, set] = useState(["0-0", "0-1", "1-0"]);
  const [title, face, owner, tasks] = projects[active];
  const count = tasks.filter((_, i) => done.includes(active + "-" + i)).length;
  const progress = Math.round((count * 100) / tasks.length);
  return (
    <section className="uf-sprint">
      <style>{`.uf-sprint {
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

  width: min(620px, 100%);
  padding: 21px;
  background: white;
  box-shadow: 0 14px 30px #24134620;
  border-radius: 20px;
  & select {
    background: white;
    padding: 9px;
    border-radius: 9px;
    font-size: 13px;
    border: 1px solid #ddd;
  }
  & .line {
    flex-wrap: wrap;
  }
  & .banner {
    background: linear-gradient(135deg, #6054dc, #a862e2);
    color: white;
    margin: 17px 0;
    padding: 20px;
    border-radius: 15px;
  }
  & strong {
    font-size: clamp(19px, 4vw, 30px);
    letter-spacing: -0.05em;
  }
  & p {
    display: flex;
    align-items: center;
    gap: 9px;
    margin-top: 8px;
    font-size: 14px;
  }
  & img {
    width: 28px;
    height: 28px;
    object-fit: cover;
    border-radius: 50%;
  }
  & .ring {
    display: grid;
    place-items: center;
    border-radius: 50%;
    width: 78px;
    height: 78px;
  }
  & .ring b {
    background: #8d5dda;
    display: grid;
    place-items: center;
    border-radius: 50%;
    width: 66px;
    height: 66px;
  }
  & label {
    display: flex;
    align-items: center;
    gap: 12px;
    border-bottom: 1px solid #eeeeef;
    padding: 9px 0;
    font-size: 14px;
    cursor: pointer;
  }
  & input {
    width: 17px;
    height: 17px;
    accent-color: #7158da;
  }
  & label:has(:checked) {
    text-decoration: line-through;
    color: #76707b;
  }
}
`}</style>
      <div className="line">
        <h2>Projects</h2>
        <select
          value={active}
          aria-label="Project"
          onChange={(e) => choose(+e.target.value)}
        >
          {projects.map(([name], i) => (
            <option key={i} value={i}>
              {name}
            </option>
          ))}
        </select>
      </div>
      <div className="line banner">
        <div>
          <strong>{title}</strong>
          <p>
            <img src={face} alt="" />
            {owner} · Project lead
          </p>
        </div>
        <div
          className="ring"
          style={{
            background: "conic-gradient(white " + progress + "%, #ffffff36 0)",
          }}
        >
          <b>{progress}%</b>
        </div>
      </div>
      <div className="line">
        <b>Tasks</b>
        <small>
          {count} / {tasks.length} complete
        </small>
      </div>
      {tasks.map((name, i) => {
        const id = active + "-" + i;
        return (
          <label key={id}>
            <input
              type="checkbox"
              checked={done.includes(id)}
              onChange={() =>
                set(
                  done.includes(id)
                    ? done.filter((x) => x !== id)
                    : [...done, id],
                )
              }
            />
            {name}
          </label>
        );
      })}
    </section>
  );
}
