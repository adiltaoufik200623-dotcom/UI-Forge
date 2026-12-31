import React from "react";
import * as Accordion from "@radix-ui/react-accordion";
import { Plus } from "lucide-react";
const questions = [
  [
    "What are the materials?",
    "Our woven blankets are made in small batches using locally sourced wool. Each piece is finished by hand in the Atlas Mountains.",
  ],
  [
    "When will my order arrive?",
    "Allow 2–4 business days for delivery in Morocco and 7–12 days for international shipping.",
  ],
  [
    "Can I return an item?",
    "Unused pieces can be returned in their original packaging within 30 days of delivery.",
  ],
  [
    "How do I care for my piece?",
    "Hand wash with cold water and a mild detergent, then dry flat in the shade.",
  ],
];
export default function FAQ() {
  return (
    <section className="uf-faq">
      <style>{`.uf-faq {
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

  width: min(490px, 100%);
  padding: 28px;
  background: #faf8f0;
  color: #392f24;
  border-radius: 6px;
  box-shadow: 0 20px 55px #42270e14;
  & h2 {
    font:
      normal clamp(30px, 7.3vw, 45px) / 1 Georgia,
      serif;
    letter-spacing: -0.055em;
  }
  & .line {
    border-bottom: 1px solid #544639;
    padding-bottom: 20px;
  }
  & small,
  & span {
    color: #9d4d2b;
    font: 12px monospace;
  }
  & h3 {
    font-size: 16px;
    font-weight: 540;
  }
  & h3 button {
    width: 100%;
    text-align: left;
    justify-content: start;
    gap: 14px;
    padding: 17px 0;
  }
  & svg {
    margin-left: auto;
    transition: transform 0.3s;
  }
  & button[data-state="open"] svg {
    transform: rotate(45deg);
  }
  & p {
    font-size: 14px;
    line-height: 1.55;
    padding: 0 24px 18px 28px;
    color: #695949;
  }
  & [data-orientation="vertical"] > div {
    border-bottom: 1px solid #cfc7ba;
  }
}
`}</style>
      <div className="line">
        <h2>Good to know.</h2>
        <small>ATLAS / FAQ</small>
      </div>
      <Accordion.Root defaultValue="0" type="single" collapsible>
        {questions.map(([q, a], i) => (
          <Accordion.Item key={q} value={String(i)}>
            <Accordion.Header>
              <Accordion.Trigger>
                <span>0{i + 1}</span>
                {q}
                <Plus size={18} />
              </Accordion.Trigger>
            </Accordion.Header>
            <Accordion.Content>
              <p>{a}</p>
            </Accordion.Content>
          </Accordion.Item>
        ))}
      </Accordion.Root>
    </section>
  );
}
