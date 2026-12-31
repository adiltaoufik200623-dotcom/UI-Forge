import { websites } from "../websites";
import React, { useState, useEffect, useRef } from "react";
import {
  ArrowUpRight,
  ArrowUp,
  ChevronRight,
  Menu,
  X,
  Pause,
  Play,
  CodeXml,
  MousePointer2,
  Download,
  Layers3,
  Bookmark,
} from "lucide-react";
import { Sculpture, Halo } from "./Artwork";
import { templates, download } from "../collection";
import { catalog, dashboard } from "../catalog";

import nike from "./brands/Logo_NIKE.svg?inline";
import google from "./brands/Google_2015_logo.svg?inline";
import prada from "./brands/Prada-Logo.svg?inline";
import sony from "./brands/Sony_logo.svg?inline";
import disney from "./brands/Disney_wordmark.svg?inline";
import appleMusic from "./brands/Apple_Music_logo.svg?inline";

const marks = [
  ["Letter E", nike],
  ["Letter C", google],
  ["Letter D", prada],
  ["Letter F", sony],
  ["Letter B", disney],
  ["Letter A", appleMusic],
];

const library = "?view=library";
const gallery = "?view=templates";
const components = "?view=components";
const source = "?view=code";
const links = [
  ["Web templates", "?view=web"],
  ["3D Templates", gallery],
  ["Features", "#features"],
  ["Components", components],
  ["Pricing", "#pricing"],
  ["Studio", "/studio"],
];
const planDetails = [
  [
    "Free",
    0,
    "For your first React project.",
    [
      "UI components and page snippets",
      "Live template previews",
      "Save favorites on this device",
    ],
    "Start for free",
  ],
  [
    "Premium",
    200,
    "For complete 3D projects.",
    [
      "Everything in Free",
      "All " + templates.length + " React and Three.js templates",
      "Complete source files and ZIP exports",
    ],
    "Choose Premium",
  ],
];

export function Brand({ href = "#top" }) {
  return (
    <a href={href} className="forge-brand">
      <svg viewBox="0 0 36 34" fill="currentColor" aria-hidden="true">
        <path d="M1 12 11 2h24L25 12ZM1 24l9.5-9.5H28L18.5 24ZM1 26.5h7L1 33.5Z" />
      </svg>
      UI Forge
    </a>
  );
}
function Action({
  href,
  children = "Get Access",
  dark = false,
  secondary = false,
  onClick,
}) {
  const Tag = href ? "a" : "button";
  return (
    <Tag
      href={href}
      onClick={onClick}
      className={
        "forge-action" + (dark ? " black" : "") + (secondary ? " glass" : "")
      }
    >
      {children}
      {!secondary && (
        <i>
          <ChevronRight strokeWidth={2.7} />
        </i>
      )}
    </Tag>
  );
}
function Navigation({ user }) {
  const [open, setOpen] = useState(false);
  const head = useRef(null);
  useEffect(() => {
    const panels = document.querySelectorAll(".paper");
    const update = () => {
      const light = Array.from(panels).some((panel) => {
        const { top, bottom } = panel.getBoundingClientRect();
        return top < 50 && bottom > 50;
      });
      head.current.classList.toggle("ink", light);
      head.current.classList.toggle("solid", window.scrollY > 64);
    };
    const close = (e) => {
      if (
        e.key === "Escape" ||
        (e.type === "pointerdown" && !head.current.contains(e.target))
      )
        setOpen(false);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    document.addEventListener("keydown", close);
    document.addEventListener("pointerdown", close);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      document.removeEventListener("keydown", close);
      document.removeEventListener("pointerdown", close);
    };
  }, []);
  return (
    <header
      className="forge-nav"
      ref={head}
      onClick={(e) => {
        if (e.target.closest("a")) setOpen(false);
      }}
    >
      <Brand />
      <nav aria-label="Main" className={open ? "expanded" : ""}>
        <div className="link-list" id="home-menu">
          {links.map(([text, url]) => (
            <a key={url} href={url}>
              {text}
            </a>
          ))}
        </div>
        <Action dark href={user ? "?view=account" : "?view=login"}>
          {user ? "My account" : "Log in"}
        </Action>
        <button
          aria-controls="home-menu"
          aria-expanded={open}
          aria-label={open ? "Close menu" : "Menu"}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </nav>
    </header>
  );
}

function Hero({ paused, toggle, live }) {
  return (
    <section className="hero">
      <div className="hero-title">
        <h1>
          Build faster
          <br />
          with our UI
          <br />
          component
          <br />
          library.
        </h1>
        <a className="teasers" href={gallery}>
          <span aria-hidden="true">
            {[templates[0], templates[2], templates[10], templates[1]].map(
              (t) => (
                <img key={t.id} alt="" src={t.poster || t.cover} />
              ),
            )}
          </span>
          {templates.length} 3D templates <ArrowUpRight />
        </a>
      </div>
      <div className="hero-aside">
        <p>
          React components, websites and 3D templates. Preview them live and get
          the full source code.
        </p>
        <div className="forge-buttons">
          <Action href={library} />
          <Action href={source} secondary>
            Browse Code
          </Action>
        </div>
      </div>
      {live && (
        <button
          className="motion"
          aria-label={paused ? "Play animation" : "Pause animation"}
          onClick={toggle}
        >
          {paused ? <Play /> : <Pause />}
        </button>
      )}
    </section>
  );
}
function Showcase({ show }) {
  return (
    <>
      <section className="showcase" id="templates">
        <div className="caption">Templates</div>
        <div className="duet">
          <div>
            <h2>Forge stunning web interfaces.</h2>
            <div className="forge-buttons">
              <Action href={gallery}>View Library</Action>
              <Action secondary onClick={() => show(dashboard)}>
                Dashboard Code
              </Action>
            </div>
          </div>
          <p>
            Try the portfolio dashboard below. Switch between assets, compare
            time periods and copy the React code into your project.
          </p>
        </div>
        <dashboard.Component />
      </section>
      <section
        id="brands"
        className="studies"
        aria-labelledby="inspiration-title"
      >
        <div className="caption">Design inspiration</div>
        <h2 id="inspiration-title">A collection of letterforms.</h2>
        <ul className="wordmarks">
          {marks.map(([name, image]) => (
            <li key={name}>
              <img src={image} alt={name} />
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
const features = [
  [
    CodeXml,
    "Clean source code.",
    "Open a template to inspect its React components, styles and 3D scene file by file.",
    "Browse code",
    source,
  ],
  [
    MousePointer2,
    "Ready-to-use components.",
    "Start with a login form, a navigation bar or a dashboard. Copy the JSX with its styles included.",
    "View components",
    components,
  ],
  [
    Download,
    "Take the project with you.",
    "Download a single template or the full collection. Each project includes setup instructions and a static preview for devices without WebGL.",
    "Download ZIP",
  ],
];
function Features() {
  const [active, select] = useState(0);
  const [Icon, title, copy, action, url] = features[active];
  return (
    <section className="features paper" id="features">
      <div className="centered">
        <div className="caption">Features</div>
        <h2>From preview to project.</h2>
      </div>
      <div className="feature-panels">
        {features.map(([Mark, name], i) => (
          <button
            key={name}
            aria-pressed={active === i}
            onClick={() => select(i)}
          >
            <div className={"diagram diagram-" + i}>
              <div />
              <div />
              <div />
              <Mark strokeWidth={1.2} />
            </div>
            <b>{["Source Code", "Live Preview", "Fast Exports"][i]}</b>
          </button>
        ))}
      </div>
      <div className="feature-detail" aria-live="polite" key={title}>
        <div>
          <div className="caption">Feature 0{active + 1}</div>
          <h2>{title}</h2>
          <p>{copy}</p>
          <Action
            dark
            href={url}
            onClick={url ? undefined : () => download(templates)}
          >
            {action}
          </Action>
        </div>
        <div className="feature-art">
          {active === 0 ? (
            <pre>
              <span>import</span> React <span>from</span> "react";{"\n\n"}
              <span>export default function</span> Card() {"{"}
              {"\n"}
              {"  "}
              <span>return</span> ({"\n"}
              {"    "}&lt;section&gt;{"\n"}
              {"      "}&lt;h2&gt;UI Forge&lt;/h2&gt;{"\n"}
              {"    "}&lt;/section&gt;{"\n"}
              {"  "});{"\n"}
              {"}"}
            </pre>
          ) : active === 1 ? (
            <img src={templates[0].cover} alt="First Snow pavilion" />
          ) : (
            <Icon strokeWidth={0.75} />
          )}
        </div>
      </div>
    </section>
  );
}
function Benefits({ show }) {
  return (
    <section className="benefits">
      <div className="halo-window">
        <Halo />
      </div>
      <div className="benefit-grid">
        <div>
          <div className="caption">Solutions</div>
          <h2>Designed for devs and designers.</h2>
        </div>
        <div className="benefit-items">
          <button onClick={() => show(templates[0])}>
            <Layers3 />
            <h3>
              First Snow <ArrowUpRight />
            </h3>
            <p>
              Explore our premium pavilion in five camera views. Lift the floors
              apart or inspect the timber frame.
            </p>
          </button>
          <a href="?view=saved">
            <Bookmark />
            <h3>
              Saved designs <ArrowUpRight />
            </h3>
            <p>
              Bookmark your favorite templates and components to find them again
              on this device.
            </p>
          </a>
        </div>
        <div>
          <div className="caption">Library</div>
          <h2>
            What’s inside
            <br />
            UI Forge.
          </h2>
        </div>
        <div className="benefit-items figures">
          <a href={gallery}>
            <strong>{templates.length}</strong>Interactive 3D templates
          </a>
          <a href={components}>
            <strong>{String(catalog.length).padStart(2, "0")}</strong>Components
            and page snippets
          </a>
          <a href="?view=web">
            <strong>{websites.length}</strong>Website templates
          </a>
        </div>
      </div>
    </section>
  );
}
function Plans({ user,amount }) {
  return (
    <section id="pricing" className="plans paper">
      <div className="centered">
        <div className="caption">Pricing</div>
        <h2>Pricing for developers</h2>
        <p>
          Start for free or unlock the full library for 30 days. Renew manually.
        </p>
      </div>
      <div className="tiers">
        {planDetails.map(([tier, price, description, list, label], i) => (
          <div key={tier}>
            <h3>{tier}</h3>
            <p>{description}</p>
            <strong>
              {i===1?amount:price} DH<small>{i === 1 ? " / month" : ""}</small>
            </strong>
            <ul>
              {list.map((text) => (
                <li key={text}>{text}</li>
              ))}
            </ul>
            <Action
              href={i && user ? "/?view=checkout" : `/?view=${user ? "account" : "signup"}&plan=${tier.toLowerCase()}`}
              dark={i !== 1}
            >
              {label}
            </Action>
          </div>
        ))}
      </div>
    </section>
  );
}

function Footer({settings}) {
  return (
    <footer className="forge-footer">
      <Halo figure />
      <div>
        <h2>
          Build with UI Forge.
          <br />
          Start today.
        </h2>
        <div className="forge-buttons">
          <Action href={library} />
          <Action secondary href="#features">
            Learn More
          </Action>
        </div>
      </div>
      <div className="footer-base">
        <div>
          <Brand />
          <p>© {settings.name||"UI Forge"} · Adil Tawfik</p>
          {settings.contact&&<a href="/contact">{settings.contact}</a>}
          {settings.social&&<a href={settings.social} rel="noreferrer">Social ↗</a>}
          <nav className="policy">{["about","contact","faq","privacy","terms","refunds","cookies"].map(p=><a key={p} href={"/"+p}>{p==="faq"?"FAQ":p}</a>)}</nav>
        </div>
        <div>
          {links.map(([text, url]) => (
            <a key={url} href={url}>
              {text}
            </a>
          ))}
        </div>
        <div>
          <a href="?view=login">My account</a>
          <a href="?view=saved">Saved</a>
          <a href={source}>Browse Code</a>
          <a href="#top">
            Back to top <ArrowUp />
          </a>
        </div>
      </div>
    </footer>
  );
}

export default function Home({ show, user }) {
  const [site,setSite]=useState({});
  useEffect(()=>{if(location.protocol!=="file:")fetch("/api/site").then(r=>r.json()).then(setSite).catch(()=>{})},[]);
  // Direct links can arrive before React has placed the target section in the page.
  useEffect(() => {
    const hash = location.hash;
    if (!["#brands", "#features", "#pricing", "#templates"].includes(hash))
      return;
    const target = document.getElementById(hash.slice(1));
    let active = true;
    document.fonts.ready.then(() => {
      if (active && location.hash === hash)
        target?.scrollIntoView({ behavior: "instant" });
    });
    return () => {
      active = false;
    };
  }, []);
  const [live, enable] = useState(false);
  const [paused, setPaused] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  return (
    <div className={"forge-home" + (paused ? " is-paused" : "")}>
      <Navigation user={user} />
      <main>
        <div className="night">
          <Sculpture paused={paused} enable={enable} />
          <Hero live={live} paused={paused} toggle={() => setPaused(!paused)} />
          <Showcase show={show} />
        </div>
        <Features />
        <Benefits show={show} />
        <Plans user={user} amount={site.amount||200} />
      </main>
      <Footer settings={site.settings||{}} />
    </div>
  );
}
