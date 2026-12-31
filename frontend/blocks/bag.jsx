import React, { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Plus, Minus, X, ShoppingBag } from "lucide-react";
import cover from "./assets/orange.webp?inline";
export default function Bag() {
  const [qty, set] = useState(0),
    [open, show] = useState(false);
  return (
    <div className="uf-bag">
      <style>{`.uf-bag {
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

  width: min(398px, 100%);
  background: white;
  border-radius: 24px;
  box-shadow: 0 15px 32px #523c0d24;
  & .hero {
    position: relative;
  }
  & .hero img {
    width: 100%;
    display: block;
    border-radius: 24px 24px 0 0;
  }
  & .bag {
    position: absolute;
    right: 15px;
    top: 15px;
    background: #fff;
    padding: 10px 15px;
    border-radius: 22px;
  }
  & .info {
    padding: 20px;
  }
  & .info p {
    margin-top: 6px;
  }
  & .shade {
    position: fixed;
    inset: 0;
    background: #24170366;
  }
  & .drawer {
    position: fixed;
    inset: 0 0 0 auto;
    padding: 24px;
    background: white;
    width: min(100%, 390px);
    overflow: auto;
    animation: bagEnter 0.25s ease-out;
  }
  & .drawer p {
    margin: 20px 0;
  }
  & .item {
    padding: 14px 0;
    border-block: 1px solid #eee;
    margin-bottom: 24px;
    font-size: 14px;
  }
  & .item img {
    width: 24%;
    border-radius: 12px;
  }
  & .drawer .cta {
    width: 100%;
    margin-top: 26px;
  }
}
@keyframes bagEnter {
  from {
    transform: translateX(100%);
  }
}
`}</style>
      <Dialog.Root open={open} onOpenChange={show}>
        <div className="hero">
          <img alt="Black over-ear headphones" src={cover} />
          <Dialog.Trigger className="bag" aria-label="Open bag">
            <ShoppingBag size={17} />
            {qty}
          </Dialog.Trigger>
        </div>
        <div className="line info">
          <div>
            <h2>Wave 01</h2>
            <p>490 DH</p>
          </div>
          <button
            className="cta"
            onClick={() => {
              set(qty + 1);
              show(true);
            }}
          >
            <Plus size={16} /> Add
          </button>
        </div>
        <Dialog.Overlay className="shade" />
        <Dialog.Content className="drawer">
          <div className="line">
            <Dialog.Title>Your bag</Dialog.Title>
            <Dialog.Close className="round" aria-label="Close bag">
              <X size={20} />
            </Dialog.Close>
          </div>
          <Dialog.Description>
            {qty ? qty + " × Wave 01" : "Your bag is empty."}
          </Dialog.Description>
          {qty > 0 && (
            <div className="line item">
              <img src={cover} alt="" />
              <button aria-label="Remove one" onClick={() => set(qty - 1)}>
                <Minus size={16} />
              </button>
              {qty}
              <button aria-label="Add one" onClick={() => set(qty + 1)}>
                <Plus size={16} />
              </button>
              <button onClick={() => set(0)}>Remove</button>
            </div>
          )}
          <div className="line">
            <b>Subtotal</b>
            <strong>{qty * 490} DH</strong>
          </div>
          <Dialog.Close className="cta">Continue shopping</Dialog.Close>
        </Dialog.Content>
      </Dialog.Root>
    </div>
  );
}
