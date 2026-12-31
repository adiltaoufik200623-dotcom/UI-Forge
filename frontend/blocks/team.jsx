import React, { useState } from "react";
import * as Popover from "@radix-ui/react-popover";
import { UserPlus, Trash2 } from "lucide-react";
import a from "./assets/man.webp?inline";
import b from "./assets/woman.webp?inline";
import c from "./assets/girl.webp?inline";
export default function Team() {
  const [members, set] = useState([
    ["Alex Green", "Owner", a],
    ["Hiba Ali", "Editor", b],
    ["Leila K.", "Viewer", c],
  ]);
  const [open, show] = useState(false),
    [error, fail] = useState("");
  function add(e) {
    e.preventDefault();
    const email = new FormData(e.currentTarget)
      .get("email")
      .trim()
      .toLowerCase();
    if (members.some((m) => m[0] === email)) {
      fail("Already on this team.");
      return;
    }
    set([...members, [email, "Viewer"]]);
    show(false);
  }
  return (
    <section className="uf-team">
      <style>{`.uf-team {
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
  & .dim {
    font-size: 13px;
    opacity: 0.73;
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

  width: min(455px, 100%);
  background: white;
  border-radius: 23px;
  padding: 22px;
  box-shadow: 0 15px 45px #2336421a;
  & .dim {
    margin: 8px 0 22px;
  }
  & .cta {
    background: #086659;
    font-size: 14px;
    padding: 10px 14px;
  }
  & .person {
    padding: 15px 0;
    border-top: 1px solid #eee;
    font-size: 14px;
  }
  & .person span {
    margin-right: auto;
    overflow-wrap: anywhere;
    min-width: 0;
  }
  & img,
  & b {
    display: grid;
    place-items: center;
    width: 39px;
    height: 39px;
    flex: none;
    border-radius: 50%;
    object-fit: cover;
    background: #d6f3e3;
  }
  & select,
  & small {
    border: 1px solid #ddd;
    background: white;
    padding: 6px;
    border-radius: 8px;
    font-size: 13px;
  }
  & .pop {
    background: white;
    width: min(280px, 90vw);
    box-shadow: 0 14px 44px #0a1d2940;
    border-radius: 16px;
    padding: 18px;
  }
  & input {
    display: block;
    margin: 9px 0;
    width: 100%;
    border: 1px solid #bbb;
    padding: 8px;
    border-radius: 7px;
  }
  & .pop p {
    font-size: 13px;
    color: #a41722;
    margin: 10px 0;
  }
}
`}</style>
      <div className="line">
        <h2>People ({members.length})</h2>
        <Popover.Root
          open={open}
          onOpenChange={(v) => {
            fail("");
            show(v);
          }}
        >
          <Popover.Trigger className="cta">
            <UserPlus size={16} />
            Add
          </Popover.Trigger>
          <Popover.Content
            align="end"
            sideOffset={7}
            collisionPadding={8}
            className="pop"
          >
            <form onSubmit={add}>
              <label>
                Email address
                <input type="email" name="email" required />
              </label>
              {error && <p role="alert">{error}</p>}
              <button className="cta">Add member</button>
            </form>
          </Popover.Content>
        </Popover.Root>
      </div>
      <p className="dim">Local workspace · No emails sent</p>
      {members.map(([name, role, src], i) => (
        <div className="line person" key={name}>
          {src ? <img alt="" src={src} /> : <b>{name[0].toUpperCase()}</b>}
          <span>{name}</span>
          {i === 0 ? (
            <small>Owner</small>
          ) : (
            <>
              <select
                value={role}
                aria-label={"Role for " + name}
                onChange={(e) =>
                  set(
                    members.map((m, j) =>
                      i === j ? [name, e.target.value, src] : m,
                    ),
                  )
                }
              >
                <option>Editor</option>
                <option>Viewer</option>
              </select>
              <button
                aria-label={"Remove " + name}
                onClick={() => set(members.filter((_, j) => j !== i))}
              >
                <Trash2 size={16} />
              </button>
            </>
          )}
        </div>
      ))}
    </section>
  );
}
