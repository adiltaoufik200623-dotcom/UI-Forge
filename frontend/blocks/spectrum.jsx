import React, { useState, useEffect, useRef } from "react";
import * as Slider from "@radix-ui/react-slider";
import {
  SkipBack,
  SkipForward,
  Play,
  Pause,
  Volume2,
  VolumeX,
  AudioLines,
} from "lucide-react";
import night from "./assets/night.webp?inline";
import tokyo from "./assets/tokyo.webp?inline";
import concert from "./assets/concert.webp?inline";
const songs = [
  ["Midnight Air", night, [57, 60, 64, 67, 60, 64, 55, 62]],
  ["Neon District", tokyo, [64, 67, 71, 72, 67, 62, 64, 59]],
  ["Afterglow", concert, [53, 60, 62, 64, 55, 60, 64, 69]],
];
const duration = 24;
// Synthesize a short stereo-like echo using two decaying tones per step.
function compose(context, notes) {
  const rate = context.sampleRate;
  const buffer = context.createBuffer(1, rate * duration, rate);
  const data = buffer.getChannelData(0);
  for (let n = 0; n < 64; n++) {
    const frequency =
      440 * 2 ** ((notes[n % 8] - 69 + (n % 16 > 7 ? -5 : 0)) / 12);
    for (let i = 0; i < rate * 1.1; i++) {
      const t = i / rate,
        angle = 2 * Math.PI * frequency * t;
      const offset = Math.round(n * rate * 0.375) + i;
      if (offset >= data.length) break;
      data[offset] +=
        0.21 *
        Math.min(t * 80, 1) *
        Math.exp(-4 * t) *
        (Math.sin(angle) +
          0.44 * Math.sin(angle * 2.005) +
          (n % 2 === 0 ? 0.75 * Math.sin(angle / 2) : 0));
    }
  }
  return buffer;
}
export default function Spectrum() {
  const [index, track] = useState(0),
    [playing, play] = useState(false),
    [time, set] = useState(0),
    [muted, mute] = useState(false);
  const engine = useRef(null),
    [name, cover, notes] = songs[index];
  useEffect(
    () => () => {
      engine.current?.context.close();
    },
    [],
  );
  function start() {
    if (!engine.current) {
      const context = new AudioContext(),
        gain = context.createGain();
      gain.connect(context.destination);
      engine.current = { context, gain };
    }
    engine.current.context.resume();
    play(true);
  }
  useEffect(() => {
    if (engine.current) engine.current.gain.gain.value = muted ? 0 : 1;
  }, [muted, playing]);
  const [jump, seek] = useState(0);
  useEffect(() => {
    if (!playing) return;
    const { context, gain } = engine.current;
    const source = context.createBufferSource();
    source.buffer = compose(context, notes);
    source.connect(gain);
    const offset = time >= duration ? 0 : time;
    const origin = context.currentTime - offset;
    source.start(0, offset);
    const tick = setInterval(
      () => set(Math.min(duration, context.currentTime - origin)),
      90,
    );
    source.onended = () => {
      play(false);
      set(0);
    };
    return () => {
      source.onended = null;
      source.stop();
      clearInterval(tick);
    };
    // The time display changes on every tick. Only rebuild the source on a seek or track change.
  }, [playing, index, jump]);
  function skip(by) {
    set(0);
    track((index + by + songs.length) % songs.length);
  }
  return (
    <section className="uf-spectrum">
      <style>{`.uf-spectrum {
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

  width: min(410px, 100%);
  border-radius: 32px;
  padding: 27px;
  background: linear-gradient(125deg, #292332ee, #171321f8);
  color: white;
  border: 1px solid #ffffff32;
  box-shadow: 0 22px 56px #03031761;
  & .line {
    font-size: 11px;
    letter-spacing: 0.1em;
    color: #e3d9ef;
  }
  & .song,
  .controls {
    display: flex;
    align-items: center;
    gap: 20px;
  }
  & .song {
    margin: 27px 0 12px;
  }
  & img {
    border-radius: 17px;
    width: 32%;
    aspect-ratio: 1;
    object-fit: cover;
  }
  & p {
    margin-top: 7px;
    color: #cfc5d8;
    font-size: 14px;
  }
  & .controls {
    justify-content: center;
    gap: 31px;
    margin-top: 6px;
  }
  & button.round {
    background: #ffd3ae;
    color: #211122;
    width: 62px;
    height: 62px;
  }
  & .seek {
    position: relative;
    display: flex;
    align-items: center;
    height: 28px;
    touch-action: none;
    cursor: pointer;
  }
  & .rail,
  .fill {
    position: relative;
    height: 5px;
    background: #ffffff36;
    flex: 1;
    border-radius: 5px;
  }
  & .fill {
    position: absolute;
    background: #ffbc96;
  }
  & .thumb {
    display: block;
    background: white;
    width: 13px;
    height: 13px;
    border-radius: 50%;
  }
}
`}</style>
      <div className="line">
        <AudioLines color="#ffb989" />
        NOW PLAYING
        <button
          aria-label="Mute audio"
          aria-pressed={muted}
          onClick={() => mute(!muted)}
        >
          {muted ? <VolumeX /> : <Volume2 />}
        </button>
      </div>
      <div className="song">
        <img src={cover} alt="" />
        <div>
          <h2>{name}</h2>
          <p>Forge Audio · Vol. 0{index + 1}</p>
        </div>
      </div>
      <Slider.Root
        className="seek"
        max={duration}
        step={0.1}
        value={[time]}
        onValueChange={([value]) => {
          set(value);
          seek((k) => k + 1);
        }}
      >
        <Slider.Track className="rail">
          <Slider.Range className="fill" />
        </Slider.Track>
        <Slider.Thumb className="thumb" aria-label="Seek" />
      </Slider.Root>
      <div className="line">
        <span>0:{String(Math.floor(time)).padStart(2, "0")}</span>
        <span>0:24</span>
      </div>
      <div className="controls">
        <button aria-label="Previous track" onClick={() => skip(-1)}>
          <SkipBack fill="currentColor" />
        </button>
        <button
          className="round"
          aria-label={playing ? "Pause" : "Play"}
          onClick={() => (playing ? play(false) : start())}
        >
          {playing ? (
            <Pause fill="currentColor" />
          ) : (
            <Play fill="currentColor" />
          )}
        </button>
        <button aria-label="Next track" onClick={() => skip(1)}>
          <SkipForward fill="currentColor" />
        </button>
      </div>
    </section>
  );
}
