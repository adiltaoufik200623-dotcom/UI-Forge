import React, { useState } from "react";
import { X, Plus } from "lucide-react";
export default function Tasks() {
  const [items, set] = useState([
      { id: 1, text: "Wireframe the homepage", done: true },
      { id: 2, text: "Connect the PHP API" },
      { id: 3, text: "Test on mobile" },
    ]),
    [filter, toggle] = useState(false);
  const count = items.filter((t) => t.done).length;
  const visible = items.filter((t) => !filter || !t.done);
  function add(e) {
    e.preventDefault();
    const text = e.target.elements.task.value.trim();
    if (!text) return;
    set([...items, { text, id: Date.now() }]);
    e.target.reset();
  }
  return (
    <section className="uf-tasks">
      <style>{`.uf-tasks {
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

  width: min(425px, 100%);
  padding: 25px;
  border-radius: 21px;
  background: #fff;
  box-shadow: 0 14px 24px #20345517;
  & button {
    color: #6157cc;
    font-size: 13px;
    font-weight: 550;
  }
  & .progress {
    margin: 22px 0 15px;
    font-size: 13px;
  }
  & progress {
    flex: 1;
    height: 10px;
    accent-color: #6d5fea;
    min-width: 0;
  }
  & .todo {
    border-bottom: 1px solid #eee;
    padding: 15px 0;
  }
  & label {
    display: flex;
    gap: 10px;
    align-items: center;
    overflow-wrap: anywhere;
    min-width: 0;
    cursor: pointer;
  }
  & input[type="checkbox"] {
    accent-color: #6959f2;
    width: 19px;
    height: 19px;
    flex: none;
  }
  & input:checked + span {
    color: #837e93;
    text-decoration: line-through;
  }
  & form {
    padding: 6px 6px 6px 13px;
    background: #f5f4fa;
    border-radius: 14px;
    margin-top: 22px;
  }
  & form input {
    background: transparent;
    border: none;
    min-width: 0;
    flex: 1;
  }
  & .round {
    background: #6558d8;
    color: white;
    border-radius: 11px;
  }
}
`}</style>
      <div className="line">
        <h2>Sprint 03</h2>
        <button aria-pressed={filter} onClick={() => toggle(!filter)}>
          {filter ? "Show all" : "Hide done"}
        </button>
      </div>
      <div className="line progress">
        <progress value={count} max={items.length || 1} />
        {count} / {items.length}
      </div>
      {visible.map(({ id, text, done }) => (
        <div className="line todo" key={id}>
          <label>
            <input
              type="checkbox"
              checked={!!done}
              onChange={() =>
                set(items.map((t) => (id === t.id ? { ...t, done: !done } : t)))
              }
            />
            <span>{text}</span>
          </label>
          <button
            aria-label={"Delete " + text}
            onClick={() => set(items.filter((t) => t.id !== id))}
          >
            <X size={16} />
          </button>
        </div>
      ))}
      {!visible.length && <p>No tasks to show.</p>}
      <form className="line" onSubmit={add}>
        <input
          name="task"
          maxLength={90}
          required
          aria-label="Task"
          placeholder="Add a task…"
        />
        <button className="round" aria-label="Add task">
          <Plus size={19} />
        </button>
      </form>
    </section>
  );
}
