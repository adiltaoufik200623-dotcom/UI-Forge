import React, { useRef, useState, useEffect } from "react";
import { Files, Trash2, CloudUpload } from "lucide-react";
export default function Upload() {
  const [file, set] = useState(null),
    [error, fail] = useState(""),
    [over, hover] = useState(false);
  const input = useRef();
  useEffect(
    () => () => {
      if (file) URL.revokeObjectURL(file.url);
    },
    [file],
  );
  function accept(f) {
    if (!f) return;
    if (
      !["image/png", "image/jpeg", "image/webp"].includes(f.type) ||
      f.size > 5 * 1024 * 1024
    ) {
      fail("Choose a PNG, JPEG or WebP up to 5 MB.");
      return;
    }
    set({
      url: URL.createObjectURL(f),
      name: f.name,
      kb: Math.ceil(f.size / 1024),
    });
    fail("");
  }
  return (
    <section className="uf-upload">
      <style>{`.uf-upload {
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

  width: min(430px, 100%);
  padding: 24px;
  background: white;
  border-radius: 22px;
  box-shadow: 0 15px 30px #1729481c;
  & .dim {
    margin-top: 6px;
  }
  & .drop {
    width: 100%;
    background: #f6f9ff;
    flex-direction: column;
    padding: 30px 8px;
    gap: 8px;
    border-radius: 16px;
    border: 2px dashed #bacbee;
    margin: 20px 0 0;
  }
  & .drop > * {
    pointer-events: none;
  }
  & .drop:hover,
  & .drop[data-over="true"] {
    background: #e5efff;
    border-color: #276df3;
  }
  & .drop > svg {
    color: #3475f5;
    transform: rotate(-10deg);
    margin-bottom: 9px;
  }
  & span {
    font-size: 13px;
    color: #565f77;
    overflow-wrap: anywhere;
  }
  & b {
    display: flex;
    align-items: center;
    gap: 7px;
    font-size: 14px;
    margin-top: 12px;
    font-weight: 530;
    background: #2762db;
    color: white;
    border-radius: 10px;
    padding: 10px 17px;
  }
  & img {
    height: 56px;
    width: 56px;
    border-radius: 10px;
    object-fit: cover;
  }
  & .line,
  & p[role] {
    margin-top: 15px;
  }
  & p[role] {
    color: #a01430;
  }
}
`}</style>
      <h2>Attach an image</h2>
      <p className="dim">Local preview only · No upload</p>
      <input
        ref={input}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        hidden
        onChange={(e) => {
          accept(e.target.files[0]);
          e.target.value = "";
        }}
      />
      <button
        className="drop"
        data-over={over}
        onClick={() => input.current.click()}
        onDragOver={(e) => {
          e.preventDefault();
          hover(true);
        }}
        onDragLeave={() => hover(false)}
        onDrop={(e) => {
          e.preventDefault();
          hover(false);
          accept(e.dataTransfer.files[0]);
        }}
      >
        <Files size={54} strokeWidth={1.35} />
        <strong>Drop an image here</strong>
        <span>PNG, JPG or WebP · Up to 5 MB</span>
        <b>
          <CloudUpload size={17} /> Browse files
        </b>
      </button>
      {error && <p role="alert">{error}</p>}
      {file && (
        <div className="line">
          <img
            src={file.url}
            alt="Selected"
            onError={() => {
              set(null);
              fail("Unable to display this image.");
            }}
          />
          <span>
            {file.name}
            <br />
            {file.kb} KB
          </span>
          <button
            aria-label="Remove file"
            onClick={() => {
              set(null);
              fail("");
            }}
          >
            <Trash2 size={18} />
          </button>
        </div>
      )}
    </section>
  );
}
