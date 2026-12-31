import React, { useEffect, useRef } from "react";
import { startStatue } from "./statue";
import knotPoster from "../auth/knot.webp?inline";
import portrait from "./bust.webp?inline";

// The hero and the dashboard share one sticky WebGL surface.
export function Sculpture({ paused, enable, knot = false }) {
  const canvas = useRef(null);
  const viewport = useRef(null);
  const motion = useRef({ x: 0, y: 0, progress: 0, visible: true, paused });
  const instance = useRef(null);
  useEffect(() => {
    motion.current.paused = paused;
    instance.current?.update();
  }, [paused]);
  useEffect(() => {
    const el = canvas.current,
      view = viewport.current,
      state = motion.current;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const update = () => {
      const top = view.parentElement.getBoundingClientRect().top;
      const height = view.parentElement.offsetHeight;
      state.progress =
        knot || (reduced && state.paused)
          ? 0
          : Math.min(
              1,
              Math.max(0, -top / Math.max(1, height - view.clientHeight)),
            );
      state.visible =
        !document.hidden && top > -height && top < view.clientHeight;
      view.style.setProperty("--travel", state.progress);
      instance.current?.update();
    };
    const track = (e) => {
      if (e.pointerType !== "mouse") return;
      state.x = (e.clientX / window.innerWidth) * 2 - 1;
      state.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    const fallback = () => {
      enable(false);
      instance.current?.dispose();
      instance.current = null;
      delete el.dataset.ready;
    };
    update();
    if (
      el.getContext("webgl2", { alpha: true, powerPreference: "low-power" })
    ) {
      try {
        instance.current = startStatue(el, state, knot);
        enable(true);
      } catch (error) {
        console.warn("Using the static portrait", error);
      }
    }
    el.addEventListener("webglcontextlost", fallback);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    window.addEventListener("pointermove", track);
    document.addEventListener("visibilitychange", update);
    return () => {
      el.removeEventListener("webglcontextlost", fallback);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      window.removeEventListener("pointermove", track);
      document.removeEventListener("visibilitychange", update);
      instance.current?.dispose();
    };
  }, [enable, knot]);
  return (
    <div className="sculpture" ref={viewport} aria-hidden="true">
      <div className="portrait">
        <img src={knot ? knotPoster : portrait} alt="" />
        <canvas ref={canvas} />
      </div>
      <div className="film" />
    </div>
  );
}

const random = (i) => Math.abs(Math.sin(1573.13 * i) * 7123.53) % 1;
function makeHalo() {
  const bars = [];
  for (let i = 0; i < 355; i++) {
    const x = i / 177 - 1;
    const h = Math.sqrt(Math.max(0, 1 - x * x)) * 212;
    const j = random(i);
    const width = 1.4 + random(i + 47) * 1.8;
    for (const sign of [1, -1]) {
      const y = 250 + h * sign;
      const length = 11 + 26 * random(i + 91) + 74 * j ** 4;
      bars.push(
        <rect
          key={i * sign + (sign > 0 ? 1 : 0)}
          x={250 + x * 212}
          y={y - 2 - 6 * j}
          width={width}
          height={length}
          fill={j > 0.72 ? "#ffe890" : "#ffab32"}
          opacity={0.25 + 0.75 * j}
        />,
      );
    }
  }
  return bars;
}
const streaks = makeHalo();
export function Halo({ figure = false }) {
  return (
    <div className="halo" aria-hidden="true">
      <svg viewBox="0 0 500 580">
        <g>{streaks}</g>
        <circle
          cx="250"
          cy="250"
          r="212"
          fill="none"
          stroke="#fff6ad"
          strokeWidth="4"
        />
      </svg>
      {figure && <img src={portrait} alt="" />}
    </div>
  );
}
