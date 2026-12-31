import React, { useState } from "react";
import Stage from "../Stage";
import poster from "./poster.webp?inline";

const perfumes = [
  [
    "Rosée",
    "Tea rose · Pink pepper · Musk",
    "#ef9983",
    "#f6ded3",
    "Rose petals opening in the cool air of a courtyard at dawn.",
  ],
  [
    "Néroli",
    "Orange flower · Bergamot · Vetiver",
    "#e6b552",
    "#f3e5bf",
    "Citrus blossom and green leaves, with dry vetiver at the base.",
  ],
  [
    "Brume",
    "Iris · Fig leaf · Cedar",
    "#a0abbf",
    "#dfe3ef",
    "A soft veil of iris over crushed fig leaves and cedarwood.",
  ],
];
function perfume({ root, mat, box, cyl, ring, label, shadow, mesh, T }) {
  shadow(root, 5.4, 3, -2.36);
  const gold = mat("#c19557", 0.92, 0.19);
  const glass = mat("#ffc3b1", 0.28, 0.14, {
    transparent: true,
    opacity: 0.36,
    side: T.DoubleSide,
    depthWrite: false,
  });
  box(root, glass, 3.02, 3.63, 1.66, 0, -0.53, 0, 0.38);
  const essence = mat("#f39c85", 0.22, 0.21);
  box(root, essence, 2.82, 3.17, 1.42, 0, -0.52, 0, 0.32);
  box(root, gold, 2.52, 0.055, 1.14, 0, -2.21, 0, 0.026);
  cyl(root, gold, 0.544, 0.42, 0, 1.41, 0);
  cyl(root, "#422e23", 0.59, 0.64, 0, 1.96, 0);
  for (let j = 0; j < 7; j++)
    cyl(root, gold, 0.615, 0.045, 0, 1.67 + j * 0.1, 0);
  cyl(root, gold, 0.65, 0.085, 0, 2.34, 0);
  const decals = perfumes.map(([name]) =>
    label(root, 2.14, 1.91, 0, -0.48, 0.841, (ctx, w, h) => {
      ctx.fillStyle = "#fff9e9";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#9d713f";
      ctx.lineWidth = 3;
      ctx.strokeRect(18, 18, w - 36, h - 36);
      ctx.fillStyle = "#38211e";
      ctx.textAlign = "center";
      ctx.font = "108px Georgia";
      ctx.fillText("A U B E", 384, 200);
      ctx.font = "italic 94px Georgia";
      ctx.fillText(name, 384, 402);
      ctx.font = "29px Arial";
      ctx.fillText("E A U   D E   P A R F U M", 384, 570);
    }),
  );
  for (let j = 0; j < 8; j++) {
    const petal = mesh(
      root,
      new T.SphereGeometry(0.25, 16, 10),
      essence,
      Math.cos(j * 2.4) * 2.33,
      j * 0.57 - 2,
      Math.sin(j) * 0.39,
    );
    petal.scale.set(0.64, 1, 0.17);
    petal.rotation.z = j * 1.7;
  }
  return (t, { index }) => {
    essence.color.set(perfumes[index][2]);
    glass.color.copy(essence.color);
    decals.forEach((d, k) => (d.visible = k === index));
    root.rotation.y = Math.sin(t * 0.67) * 0.11;
    root.children.slice(-8).forEach((p, i) => {
      p.rotation.x = t * 0.6 + i;
      p.position.y = i * 0.57 - 2 + Math.sin(t + i) * 0.19;
    });
  };
}
export default function App() {
  const [i, change] = useState(0),
    [size, choose] = useState(50),
    [bag, update] = useState({}),
    [open, show] = useState(false);
  const [name, notes, color, paper, desc] = perfumes[i];
  const items = Object.entries(bag).filter(([, q]) => q);
  const price = (n) => (+n === 50 ? 94 : 142);
  function add(k, q) {
    update((prev) => ({ ...prev, [k]: (prev[k] || 0) + q }));
    show(true);
  }
  return (
    <div style={{ background: paper }} className="shop">
      <div className="wrap">
        <header>
          <a href="#notes">Fragrances ↓</a>
          <b className="brand">AUBE</b>
          <button onClick={() => show(!open)}>
            Bag ({items.reduce((sum, [, q]) => sum + q, 0)})
          </button>
        </header>
        <main>
          <Stage
            make={perfume}
            poster={poster}
            params={{ index: i }}
            span={6.2}
            pitch={0.12}
            yaw={-0.23}
            description="Fluted perfume cap and glass bottle"
          />
          <section>
            <small>Collection I &nbsp; / &nbsp; Paris</small>
            <h1>{name}</h1>
            <em>{notes}</em>
            <p>{desc}</p>
            <div className="row">
              {perfumes.map(([n, , c], j) => (
                <button
                  key={n}
                  title={n}
                  aria-label={n}
                  aria-pressed={i === j}
                  onClick={() => change(j)}
                  style={{ background: c }}
                  className="swatch"
                />
              ))}
            </div>
            <div className="row">
              {[50, 100].map((n) => (
                <button
                  key={n}
                  aria-pressed={size === n}
                  className="size"
                  onClick={() => choose(n)}
                >
                  {n} ml
                </button>
              ))}
            </div>
            <button className="btn" onClick={() => add(name + " " + size, 1)}>
              Add to bag <span>€{price(size)}</span>
            </button>
          </section>
        </main>
        <section id="notes">
          <h2>The scent collection</h2>
          {perfumes.map(([n, ns], j) => (
            <button
              key={n}
              onClick={() => {
                change(j);
                window.scrollTo(0, 0);
              }}
            >
              <em>{n}</em>
              <span>{ns}</span>→
            </button>
          ))}
        </section>
        <footer>
          AUBE Maison de parfum <span>Paris, France</span>
        </footer>
        {open && (
          <aside>
            <button onClick={() => show(false)}>Close ×</button>
            <h2>Your bag</h2>
            {!items.length && <p>Your bag is empty.</p>}
            {items.map(([k, q]) => (
              <div className="item" key={k}>
                <span>{k} ml</span>
                <button aria-label="Remove one" onClick={() => add(k, -1)}>
                  −
                </button>
                {q}
                <button aria-label="Add one" onClick={() => add(k, 1)}>
                  +
                </button>
              </div>
            ))}
            <b>
              Subtotal €
              {items.reduce(
                (sum, [k, q]) => sum + q * price(k.split(" ")[1]),
                0,
              )}
            </b>
            <p>Sample storefront · No payment is collected.</p>
          </aside>
        )}
      </div>
    </div>
  );
}
