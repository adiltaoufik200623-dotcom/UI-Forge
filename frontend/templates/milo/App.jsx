import React, { useState, useEffect } from "react";
import Stage from "../Stage";
import poster from "./poster.webp?inline";

function robot({ root, group, box, ball, rod, ring, mat, shadow }) {
  const white = mat("#fcf9ff", 0.18, 0.31),
    purple = "#7950e5",
    dark = mat("#161430", 0.27, 0.23);
  const glow = mat("#72fbff", 0, 0.2, {
    emissive: "#32bdf7",
    emissiveIntensity: 1.1,
  });
  const head = group(root, 0, 0.72, 0);
  box(head, white, 3, 2.02, 1.96, 0, 0, 0, 0.81);
  box(head, dark, 2.61, 1.51, 0.82, 0, -0.01, 0.63, 0.4);
  const eyes = [-1, 1].map((s) =>
    ball(head, glow, 0.16, s * 0.53, 0.03, 1.054, 0.76, 1.75, 0.51),
  );
  rod(head, purple, 0.064, [0, 0.99, 0], [0, 1.47, 0]);
  ball(head, "#ff9743", 0.234, 0, 1.47, 0);
  box(root, white, 1.93, 1.6, 1.47, 0, -1.14, 0, 0.65);
  ball(root, purple, 0.38, 0, -1.07, 0.72, 1, 1, 0.27);
  ball(root, glow, 0.18, 0, -1.07, 0.81, 1, 1, 0.29);
  const hands = [];
  for (const d of [1, -1]) {
    ball(head, purple, 0.43, 1.43 * d, 0, 0.05, 0.63, 1, 1);
    const arm = group(root, 1.07 * d, -0.76, 0);
    ball(arm, white, 0.42, 0, -0.32, 0, 0.85, 1.6, 0.91);
    hands.push(arm);
  }
  const spot = shadow(root, 4, 2.2, -2.42);
  return (t, { done }) => {
    root.position.y = 0.115 * Math.sin(t * 1.73);
    head.rotation.z = 0.076 * Math.sin(t * 0.93);
    hands[0].rotation.z = done ? 2.23 + 0.32 * Math.sin(t * 7) : 0.4;
    hands[1].rotation.z = -0.4;
    eyes.forEach((o) => (o.scale.y = t % 3.9 > 3.72 ? 0.15 : 1.75));
    glow.color.set(done ? "#76ff7d" : "#72fbff");
    glow.emissive.set(done ? "#14ef86" : "#32bdf7");
    spot.position.y = -2.42 - root.position.y;
  };
}
function read() {
  try {
    return JSON.parse(localStorage.getItem("milo-tasks")) || [];
  } catch {
    return [];
  }
}
export default function App() {
  const [items, save] = useState(read),
    [task, edit] = useState(""),
    [filter, show] = useState("All");
  const count = items.filter((x) => x.done).length;
  const done = count > 0 && count === items.length;
  useEffect(() => {
    try {
      localStorage.setItem("milo-tasks", JSON.stringify(items));
    } catch {}
  }, [items]);
  function add(e) {
    e.preventDefault();
    if (!task.trim()) return;
    save([...items, { id: Date.now(), text: task.trim(), done: false }]);
    edit("");
    show("All");
  }
  return (
    <div className="board">
      <aside>
        <b className="brand">✳ milo.</b>
        <Stage
          make={robot}
          params={{ done }}
          span={6.3}
          pitch={0.09}
          yaw={-0.29}
          poster={poster}
          description="Floating personal robot assistant"
        />
        <h1>{done ? "All done!" : "One thing at a time."}</h1>
        <p>
          {done
            ? "Take a well-earned break."
            : "Give me a wave by finishing your list."}
        </p>
      </aside>
      <main>
        <small>Personal workspace</small>
        <h2>My day</h2>
        <div className="row">
          <progress max={items.length || 1} value={count} />
          <b>
            {count} / {items.length}
          </b>
        </div>
        <form onSubmit={add}>
          <input
            aria-label="Task"
            maxLength={100}
            placeholder="Add a task..."
            value={task}
            onChange={(e) => edit(e.target.value)}
          />
          <button disabled={!task.trim()} aria-label="Add task">
            +
          </button>
        </form>
        <nav>
          {["All", "Open", "Done"].map((n) => (
            <button key={n} aria-pressed={filter === n} onClick={() => show(n)}>
              {n}
            </button>
          ))}
        </nav>
        {!items.length && <p>Start with one small task.</p>}
        {items
          .filter((x) => filter === "All" || x.done === (filter === "Done"))
          .map((x) => (
            <article key={x.id}>
              <label>
                <input
                  type="checkbox"
                  checked={x.done}
                  onChange={() =>
                    save(
                      items.map((y) => (y === x ? { ...y, done: !y.done } : y)),
                    )
                  }
                />
                <span>{x.text}</span>
              </label>
              <button
                aria-label="Delete task"
                onClick={() => save(items.filter((y) => y !== x))}
              >
                ×
              </button>
            </article>
          ))}
        <footer>
          <span>Local to this browser</span>
          <button
            disabled={!count}
            onClick={() => save(items.filter((y) => !y.done))}
          >
            Clear done
          </button>
        </footer>
      </main>
    </div>
  );
}
