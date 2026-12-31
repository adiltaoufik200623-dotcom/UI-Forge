import React, { useState } from "react";
import * as RadioGroup from "@radix-ui/react-radio-group";
import { ShoppingBag, Check } from "lucide-react";
import photo from "./assets/sneaker.webp?inline";
export default function Stride() {
  const [size, select] = useState("41"),
    [bag, update] = useState([]);
  const added = bag.includes(size);
  return (
    <section className="uf-stride">
      <style>{`.uf-stride {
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

  width: min(370px, 100%);
  border-radius: 23px;
  overflow: hidden;
  background: #fff;
  box-shadow: 0 15px 36px #600d101a;
  & img {
    display: block;
    width: 100%;
    height: 194px;
    object-fit: cover;
  }
  & .details {
    padding: 19px;
  }
  & .line + .line {
    margin-top: 6px;
    font-size: 12px;
  }
  & .sizes {
    display: grid;
    grid-template-columns: repeat(6, 1fr);
    gap: 5px;
    margin: 16px 0;
  }
  & .sizes button {
    border: 1px solid #ddd;
    border-radius: 10px;
    height: 38px;
    font-size: 14px;
  }
  & .sizes button:disabled {
    text-decoration: line-through;
  }
  & .sizes button[data-state="checked"] {
    border-color: #ea272c;
    color: #be0c0c;
    background: #fff0f1;
  }
  & .cta {
    width: 100%;
  }
}
`}</style>
      <img alt="Red running shoe" src={photo} />
      <div className="details">
        <div className="line">
          <h2>Red Runner</h2>
          <b>790 DH</b>
        </div>
        <div className="line">
          <span className="dim">Running shoes · EU {size}</span>
          <span aria-live="polite">Bag ({bag.length})</span>
        </div>
        <RadioGroup.Root
          value={size}
          onValueChange={select}
          aria-label="EU size"
          className="sizes"
        >
          {["39", "40", "41", "42", "43", "44"].map((n) => (
            <RadioGroup.Item key={n} disabled={n === "40"} value={n}>
              {n}
            </RadioGroup.Item>
          ))}
        </RadioGroup.Root>
        <button
          className="cta"
          onClick={() =>
            update(added ? bag.filter((x) => x !== size) : [...bag, size])
          }
        >
          {added ? (
            <>
              <Check size={18} />
              Remove EU {size} from bag
            </>
          ) : (
            <>
              <ShoppingBag size={18} />
              Add to bag
            </>
          )}
        </button>
      </div>
    </section>
  );
}
