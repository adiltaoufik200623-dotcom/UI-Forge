import React, { useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight, Heart, MapPin } from "lucide-react";
import alps from "./assets/alps.webp?inline";
import lake from "./assets/lake.webp?inline";
import cabin from "./assets/cabin.webp?inline";
const stays = [
  [alps, "Lago di Braies", "South Tyrol, Italy", 890],
  [cabin, "Forest hideaway", "Lapland, Finland", 1280],
  [lake, "Lake crossing", "Dolomites, Italy", 620],
];
export default function Escapes() {
  const [ref, api] = useEmblaCarousel({ loop: true });
  const [index, set] = useState(0),
    [liked, like] = useState({});
  useEffect(() => {
    if (!api) return;
    const update = () => set(api.selectedScrollSnap());
    api.on("select", update);
    return () => {
      api.off("select", update);
    };
  }, [api]);
  const [, title, place, price] = stays[index];
  return (
    <section className="uf-escapes" aria-label="Stays">
      <style>{`.uf-escapes {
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
  & .round {
    height: 38px;
    width: 38px;
    border-radius: 50%;
  }

  width: min(420px, 100%);
  border-radius: 27px;
  padding: 9px;
  background: white;
  box-shadow: 0 17px 40px #1d342322;
  & .photo {
    position: relative;
    overflow: hidden;
    border-radius: 20px;
  }
  & .track {
    display: flex;
    touch-action: pan-y pinch-zoom;
  }
  & img {
    object-fit: cover;
    aspect-ratio: 1.63;
    flex: 0 0 100%;
    min-width: 0;
    width: 100%;
  }
  & .dots {
    display: flex;
    position: absolute;
    bottom: 9px;
    left: 50%;
    transform: translateX(-50%);
  }
  & .dots button {
    width: 23px;
    height: 25px;
  }
  & .dots button:before {
    content: "";
    background: #fffa;
    width: 7px;
    height: 7px;
    border-radius: 6px;
    box-shadow: 0 1px 5px #1115;
  }
  & .dots .on:before {
    width: 18px;
    background: white;
  }
  & .line.details {
    padding: 19px 13px 14px;
    align-items: flex-end;
    flex-wrap: wrap;
  }
  & p {
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 13px;
    color: #667568;
  }
  & h2 {
    margin: 4px 0 10px;
  }
  & button.round {
    border: 1px solid #ddd;
  }
  & .save {
    position: absolute;
    top: 15px;
    right: 15px;
    background: #fffd;
  }
  & .next {
    background: #172923;
    color: white;
  }
}
`}</style>
      <div className="photo" ref={ref}>
        <div className="track">
          {stays.map(([src, name]) => (
            <img key={name} src={src} alt={name} />
          ))}
        </div>
        <div className="dots">
          {stays.map((s, i) => (
            <button
              key={i}
              aria-label={"View " + s[1]}
              className={i === index ? "on" : ""}
              onClick={() => api?.scrollTo(i)}
            />
          ))}
        </div>
        <button
          className="round save"
          aria-label="Favorite stay"
          aria-pressed={!!liked[index]}
          onClick={() => like({ ...liked, [index]: !liked[index] })}
        >
          <Heart fill={liked[index] ? "#e75354" : "none"} size={20} />
        </button>
      </div>
      <div className="line details">
        <div aria-live="polite">
          <p>
            <MapPin size={14} />
            {place}
          </p>
          <h2>{title}</h2>
          <b>{price} DH</b> <span className="dim">/ night</span>
        </div>
        <div className="line">
          <button
            className="round"
            aria-label="Previous stay"
            onClick={() => api?.scrollPrev()}
          >
            <ChevronLeft size={18} />
          </button>
          <button
            className="round next"
            aria-label="Next stay"
            onClick={() => api?.scrollNext()}
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
    </section>
  );
}
