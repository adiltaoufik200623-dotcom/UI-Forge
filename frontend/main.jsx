import {useSearch} from './search';
import consoleCSS from './console.css?inline';
import intelligenceCSS from './intelligence.css?inline';
import Mobile from "./Mobile";
import Admin from "./Admin";
import {pages,Portal,Managed} from "./Portal";
import platformCSS from "./platform.css?inline";
import Checkout from "./Checkout";
import {LockKeyhole, ShieldCheck} from "lucide-react";
import {requested,destination} from "./membership";
import membershipCSS from "./membership.css?inline";
import React, { useState, useRef, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowUpRight,
  Bookmark,
  Search,
  X,
  Copy,
  Download,
  Code2,
  Monitor,
  Smartphone,
  Box,
  Check,
} from "lucide-react";
import "@fontsource-variable/geist";
import siteCSS from "./style.css?inline";
import homeCSS from "./home/home.css?inline";
import dashboardCSS from "./home/dashboard.css?inline";
import galleryCSS from "./gallery.css?inline";
import { highlight } from "./blocks/source";
import { blocks, downloadBlocks } from "./blocks";
import { websites } from "./websites";
import { catalog } from "./catalog";
import { templates, studio, download } from "./collection";
import Home from "./home/Home";
import Auth, { AdminLogin, adminDestination } from "./auth/Auth";
import { useSession } from "./auth/session";
import authCSS from "./auth/auth.css?inline";

if (location.pathname === "/api/premium") {
  window.addEventListener("pageshow", e => { if (e.persisted) location.reload(); });
}
const view = new URLSearchParams(location.search).get("view") || location.pathname.slice(1);
const groups = new Map([
  ["web", "Web templates"],
  ["templates", "Templates"],
  ["library", "All"],
  ["components", "Components"],
  ["smart","Components"],
  ["code", "All"],
  ["saved", "Saved"],
]);
const studioView = view === "studio";
groups.set("studio", "Templates");
const direct = groups.has(view);
const authView = ["login", "signup", "account"].includes(view);
const bundled = [...templates, ...websites, ...catalog];

function useCatalog() {
  const [items, setItems] = useState(bundled);
  useEffect(() => {
    if (location.protocol === "file:") return;
    const controller = new AbortController();
    async function load() {
      const response = await fetch("/api/catalog", {
        signal: controller.signal,
        credentials: "same-origin",
      });
      if (!response.ok || !response.headers.get("content-type")?.includes("application/json")) return;
      const { items } = await response.json();
      if (!Array.isArray(items)) return;
      const metadata = new Map(items.map((row) => [row.id, row]));
      const rank=new Map(items.map((row,i)=>[row.id,i]));
      // Only text from the API. Keep typed IDs, JSX, previews and ZIP assets from Vite.
      setItems(bundled.filter(x=>metadata.has(String(x.id))).map((item) => {
        const row = metadata.get(String(item.id));
        if (!row) return item;
        return {
          ...item,
          name: row.name, tags: row.tags,
          summary: row.summary ?? item.summary,
          premium: Boolean(Number(row.premium)),
          ...(item.slug ? { kind: row.category } : { type: row.category }),
        };
      }).concat(items.filter(x=>x.managed).map(x=>({...x, premium:Boolean(Number(x.premium)),web:x.format==="2d",kind:x.category,type:x.format==="component"?"Components":x.format==="2d"?"Web templates":"Templates"}))).sort((a,b)=>{
        const first=metadata.get(String(a.id)),second=metadata.get(String(b.id));
        return Number(second.featured===true)-Number(first.featured===true) || second.position-first.position || (a.managed&&b.managed?rank.get(a.id)-rank.get(b.id):0);
      }));
    }
    load().catch(() => {}); // Standalone builds and offline demos keep the bundled catalog.
    return () => controller.abort();
  }, []);
  return items;
}

function demoUrl(item) {
  const url = new URL(location.href);
  url.search = "";
  url.hash = "";
  url.searchParams.set(
    item.block ? "component" : "demo",
    item.block || item.slug,
  );
  return url.href;
}
function Snippet({ item, live = false }) {
  if (item.Component) {
    return (
      <div
        className={"panel-preview" + (live ? " interactive" : "")}
        inert={!live}
      >
        <item.Component />
      </div>
    );
  }
  // Only original examples shipped with this build are rendered as HTML.
  return (
    <div
      className={"preview p" + item.id}
      inert={true}
      dangerouslySetInnerHTML={{ __html: item.html }}
    />
  );
}
function Copier({ code }) {
  const [status, set] = useState("");
  async function copy(e) {
    try {
      await navigator.clipboard.writeText(code);
      set("Copied");
    } catch {
      const pre =
        e.currentTarget?.closest("dialog")?.querySelector("pre") ||
        document.querySelector("dialog[open] pre");
      if (pre) window.getSelection().selectAllChildren(pre);
      set("Press ⌘C / Ctrl+C");
    }
  }
  return (
    <button className="primary" onClick={copy}>
      {status === "Copied" ? <Check /> : <Copy />}
      {status || "Copy"}
    </button>
  );
}
function isPremiumLocked(item, session) {
  return Boolean(item && (item.locked || (item.premium && !session?.subscription)));
}
function PurchaseModal({ item, session, reason = "source", close }) {
  const quote = session?.quote;
  const offline = location.protocol === "file:";
  const label = {
    source: "source code",
    prompt: "associated prompt",
    download: "downloadable files",
  }[reason] || "source files";
  const target = item?.id || "";
  const checkoutUrl = destination(target, session?.user, false);
  const signupUrl = "/?view=signup&plan=premium&item=" + encodeURIComponent(target);
  return (
    <div className="order-card">
      <button type="button" className="purchase-close" aria-label="Close" onClick={close}>
        <X size={18} />
      </button>
      <aside>
        <small>UI FORGE &nbsp; / &nbsp; MEMBERSHIP</small>
        <h1>Premium<span>.</span></h1>
        {item && <p className="chosen"><LockKeyhole size={18} /> {item.name}</p>}
        <p>Preview freely. Unlock to access the {label}.</p>
        {[
          "Complete React & Three.js source code",
          "Associated build prompts",
          "Individual & collection ZIP exports",
          "All new Premium releases for 30 days",
        ].map((text) => (
          <div key={text}><Check size={17} />{text}</div>
        ))}
        <strong>{quote?.rate ? Math.round(Number(quote.amount) * Number(quote.rate)) : 200} DH <small>/ 30 days</small></strong>
      </aside>
      <article>
        <small><ShieldCheck size={16} /> SECURE CHECKOUT</small>
        <h2>Unlock {item?.name || "Premium"}</h2>
        <p>
          Visual previews stay free for everyone. One payment unlocks source code, prompts, and ZIP downloads for 30 days with manual renewal.
        </p>
        {quote && (
          <div className="total">
            Total ({quote.mode === "sandbox" ? "Sandbox" : "Live"}) <b>€{quote.amount}</b>
          </div>
        )}
        {offline ? (
          <p role="status">Open UI Forge online to sign in and unlock Premium.</p>
        ) : session?.user ? (
          <div className="purchase-actions">
            <a className="secure" href={checkoutUrl}>
              <LockKeyhole size={17} /> Continue to checkout
            </a>
          </div>
        ) : (
          <div className="purchase-actions">
            <a className="secure" href={checkoutUrl}>
              Log in to unlock
            </a>
            <a className="secure-secondary" href={signupUrl}>
              Create a free account
            </a>
          </div>
        )}
      </article>
    </div>
  );
}
function PreviewOnly({ item, close, requestUnlock }) {
  const [mobile, toggle] = useState(false);
  return (
    <>
      <header className="tools">
        <div className="row">
          <button className="close" onClick={close} aria-label="Close">
            <X />
          </button>
          <b>{item.name}</b>
          <small>{item.kind || item.category || item.type}</small>
        </div>
        <div className="switcher">
          <button aria-pressed={true}>Preview</button>
          <button aria-pressed={false} onClick={() => requestUnlock("source")}>
            <Code2 /> Source code
          </button>
          {(item.studio || item.managed) && (
            <button aria-pressed={false} onClick={() => requestUnlock("prompt")}>
              Prompt
            </button>
          )}
        </div>
        <div className="row">
          <button
            className="device"
            aria-label={mobile ? "Desktop view" : "Mobile view"}
            onClick={() => toggle(!mobile)}
          >
            {mobile ? <Monitor /> : <Smartphone />}
          </button>
          {item.slug && (
            <a
              href={demoUrl(item)}
              target="_blank"
              rel="noopener"
              aria-label="Open full page"
            >
              <ArrowUpRight />
            </a>
          )}
          <button className="primary" onClick={() => requestUnlock("download")}>
            <Download />
            <span>Download</span> ZIP
          </button>
        </div>
      </header>
      <div className={"preview-stage " + (mobile ? "narrow" : "")}>
        <div className="preview-card">
          {item.cover ? (
            <img src={item.cover} alt={item.name + " preview"} />
          ) : (
            <div className="preview-placeholder">{item.name}</div>
          )}
          <div className="preview-caption">
            <div>
              <b>{item.name} · Premium Preview</b>
              {item.summary && <p>{item.summary}</p>}
            </div>
            <div className="preview-actions">
              {item.reference && (
                <a href={item.reference} target="_blank" rel="noopener">
                  {item.ref || "Reference"} ↗
                </a>
              )}
              <button className="primary" onClick={() => requestUnlock("source")}>
                <LockKeyhole size={15} /> Unlock source &amp; ZIP
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
function Workshop({ item, codeFirst, close }) {
  const [code, setCode] = useState(codeFirst),
    [mobile, toggle] = useState(false);
  const [file, select] = useState(Object.keys(item.files)[0]);
  const [preview, load] = useState(!codeFirst);
  const marked = React.useMemo(
    () =>
      (item.block || item.studio || item.web) && code
        ? highlight(file, item.files[file])
        : null,
    [file, item, code],
  );
  return (
    <>
      <header className="tools">
        <div className="row">
          <button className="close" onClick={close} aria-label="Close">
            <X />
          </button>
          <b>{item.name}</b>
          <small>{item.kind}</small>
          <a href={"/studio?resource="+encodeURIComponent("web:"+item.id)} style={{color:"inherit"}}>Studio ↗</a>
        </div>
        <div className="switcher">
          <button
            aria-pressed={!code}
            onClick={() => {
              load(true);
              setCode(false);
            }}
          >
            Preview
          </button>
          <button
            aria-pressed={code && file !== "Prompt.txt"}
            onClick={() => {
              if (file === "Prompt.txt") select(Object.keys(item.files)[0]);
              setCode(true);
            }}
          >
            <Code2 /> Source code
          </button>
          {(item.block || item.studio || item.web) && (
            <button
              aria-pressed={code && file === "Prompt.txt"}
              onClick={() => {
                select("Prompt.txt");
                setCode(true);
              }}
            >
              Prompt
            </button>
          )}
        </div>
        <div className="row">
          {!code && (
            <button
              className="device"
              aria-label={mobile ? "Desktop view" : "Mobile view"}
              onClick={() => toggle(!mobile)}
            >
              {mobile ? <Monitor /> : <Smartphone />}
            </button>
          )}
          <a
            href={demoUrl(item)}
            target="_blank"
            rel="noopener"
            aria-label="Open full page"
          >
            <ArrowUpRight />
          </a>
          <button
            className="primary"
            onClick={() =>
              item.block ? downloadBlocks([item]) : download([item])
            }
          >
            <Download />
            <span>Download</span> ZIP
          </button>
        </div>
      </header>
      {preview && (
        <div className={"frame " + (mobile ? "narrow" : "")} hidden={code}>
          <iframe title={item.name + " live preview"} src={demoUrl(item)} />
        </div>
      )}
      {code && (
        <div className="workspace">
          <aside>
            <h3>Project files</h3>
            {Object.keys(item.files).map((f) => (
              <button
                key={f}
                aria-pressed={file === f}
                onClick={() => select(f)}
              >
                {f.split("/").at(-1)}
              </button>
            ))}
            {item.block ? (
              <p>
                Run <b>npm install</b> and <b>npm run dev</b> in the extracted
                folder. The ZIP includes a screenshot and any local assets.
              </p>
            ) : (
              <p>
                Run <b>npm install</b> and <b>npm run dev</b> in the extracted
                folder.{" "}
                {item.web
                  ? "Local photos and a preview are included."
                  : "The ZIP includes the WebGL fallback image."}
              </p>
            )}
          </aside>
          <section>
            <div className="row">
              <span>{file}</span>
              {item.reference && (
                <a
                  className="source-link"
                  href={item.reference}
                  target="_blank"
                  rel="noopener"
                >
                  {item.studio ? item.ref : "shadcn/ui"} ↗
                </a>
              )}
              <Copier code={item.files[file]} key={file} />
            </div>
            <pre
              className={
                file === "Prompt.txt" || file.endsWith(".md") ? "prose" : ""
              }
              tabIndex={0}
              key={file}
            >
              {marked ? (
                <code dangerouslySetInnerHTML={{ __html: marked }} />
              ) : (
                item.files[file]
              )}
            </pre>
          </section>
        </div>
      )}
    </>
  );
}
function App() {
  const session = useSession();
  const collection = useCatalog();
  const adminRoute = location.pathname === "/admin";
  const adminLoginRoute = location.pathname === "/admin/login";
  useEffect(() => {
    if (adminRoute && !session.loading && !session.user && !session.error) {
      location.replace(adminDestination(true));
    }
  }, [adminRoute, session.loading, session.user, session.error]);
  useEffect(() => {
    if (adminLoginRoute && !session.loading && session.admin && !session.error) {
      location.replace(adminDestination());
    }
  }, [adminLoginRoute, session.loading, session.admin, session.error]);
  const categories = [...new Set(collection.filter((x) => x.web).map((x) => x.kind))].sort();
  const [selectedCategory, setCategory] = useState(
    () => new URLSearchParams(location.search).get("category"),
  );
  const category = categories.includes(selectedCategory) ? selectedCategory : "";
  const [onlyStudio, pickStudio] = useState(studioView);
  const initialBatch = Number(
    new URLSearchParams(location.search).get("batch"),
  );
  const [batch, filterBatch] = useState(
    view === "components" && blocks.some((b) => b.batch === initialBatch)
      ? initialBatch
      : 0,
  );
  useEffect(()=>{
    if (adminRoute||adminLoginRoute||authView)return;
    const shortcut=e=>{
      if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="k"){
        e.preventDefault();
        const input=document.querySelector('input[aria-label="Search library"]');
        if(input)input.focus();else location.assign("/?view=components&search=1");
      }
    };
    window.addEventListener("keydown",shortcut);
    return()=>window.removeEventListener("keydown",shortcut);
  },[]);
  const [group, choose] = useState(groups.get(view) || "All"),
    [query, search] = useState(""),
    [active, open] = useState(null);
  const [guestSaved, save] = useState(() => {
    try {
      const ids = JSON.parse(localStorage.forge || "[]");
      return Array.isArray(ids) ? ids : [];
    } catch {
      return [];
    }
  });
  const saved = session.user ? session.favorites || [] : guestSaved;
  const [pending, pendingSave] = useState(false);
  const [saveError, report] = useState("");
  const dialog = useRef(),
    library = useRef();
  function go(type) {
    choose(type);
    filterBatch(0);
    pickStudio(false);
    search("");
    library.current.scrollIntoView();
  }
  function show(item, code = false, reason = "source") {
    if (!item) return;
    if (item.locked && session.subscription) {
      if (location.protocol !== "file:") {
        location.assign(destination(item.id, session.user, session.subscription));
        return;
      }
    }
    if (isPremiumLocked(item, session)) {
      open(code ? { item, purchase: true, reason } : { item, previewOnly: true });
      dialog.current.showModal();
      return;
    }
    open({ item, code });
    dialog.current.showModal();
  }
  function requestUnlock(item, reason = "source") {
    open({ item, purchase: true, reason });
    if (!dialog.current.open) dialog.current.showModal();
  }
  function guardedDownload(items) {
    const lockedItem = items.find((x) => isPremiumLocked(x, session));
    if (lockedItem) {
      requestUnlock(lockedItem, "download");
      return;
    }
    if (items.length === 1 && items[0].block) return downloadBlocks(items);
    if (items.every((x) => x.block)) return downloadBlocks(items);
    return download(items);
  }
  const openedResource = useRef(false);
  useEffect(()=>{
    if(openedResource.current || location.pathname!=="/api/premium" || !direct || !requested || !session.subscription)return;
    const target=collection.find(item=>item.id===requested);
    if(target && !target.locked){
      openedResource.current=true;
      show(target);
    }
  },[collection,session.subscription]);
  function close() {
    dialog.current.close();
  }
  async function toggle(id) {
    if (session.loading || pending) return;
    report("");
    if (session.user) {
      pendingSave(true);
      try {
        await session.submit("favorite", {
          item: id,
          saved: !saved.includes(id),
        });
      } catch (error) {
        report(error.message);
      } finally {
        pendingSave(false);
      }
      return;
    }
    const next = saved.includes(id)
      ? saved.filter((n) => n !== id)
      : [...saved, id];
    save(next);
    try {
      localStorage.forge = JSON.stringify(next);
    } catch {}
  }
  const focusedId=new URLSearchParams(location.search).get('focus');
  const {pending:searching,rank}=useSearch(query,collection,group==="Components"||group==="All",session);
  const results = rank(collection.filter(
    (x) =>
      (!focusedId || String(x.id)===focusedId) &&
      (group !== "Web templates" || !category || x.kind === category) &&
      (!onlyStudio || group !== "Templates" || x.studio) &&
      (!batch || group !== "Components" || batch === x.batch) &&
      (group === "All" ||
        group === x.type ||
        (group === "Saved" && saved.includes(x.id)) ||
        (group === "Components" && !x.slug && !x.managed))
  ));
  const isWeb = group === "Web templates";
  const item = active?.item;
  return (
    <>
      <div id="top" />
      {adminLoginRoute ? <AdminLogin session={session}/> : adminRoute ? (
        session.loading ? <main className="ops"><div className="work"><p>Loading…</p></div></main> :
        !session.user ? <main className="ops"><div className="work"><p>{session.error || "Redirecting to login…"}</p></div></main> :
        !session.admin ? <main className="ops"><div className="work"><h1>Administrator access required</h1><p>Sign in with an administrator account to continue.</p><a href="/admin/login">Administrator login</a></div></main> :
        <Admin session={session}/>
      ) : Object.hasOwn(pages,view) ? <Portal session={session} view={view}/> : view==="checkout" ? <Checkout session={session}/> : authView ? (
        <Auth view={view} session={session} />
      ) : !direct ? (
        <Home show={show} user={session.user} />
      ) : (
        <main className="wrap">
          <section
            className={"library" + (isWeb ? " webGallery" : "")}
            ref={library}
          >
            <div className="libraryTop">
              <button onClick={() => location.assign(location.pathname)}>
                ← UI Forge home
              </button>
              <a
                className="account-link"
                href={session.user ? "/?view=account" : "/?view=login"}
              >
                {session.user ? "My account" : "Log in"}
              </a>
              <a className="account-link" href="/studio">Studio</a>
              <button onClick={() => go("Saved")}>
                <Bookmark />
                Saved ({saved.length})
              </button>
            </div>
            {session.user && session.profile?.verified_at && <a className="account-link" href="/studio?projects=1">Studio projects · Desktop ↗</a>}
            {focusedId?<a href="/?view=library">All resources ↗</a>:null}
            {session.user && session.profile?.verified_at && (
              <details className="mobileShelf" key={session.csrf+group} open={group==="Saved" || new URLSearchParams(location.search).has("mobile")}>
                <summary>Mobile · Favorites, collections & desktop designs</summary>
                <Mobile session={session} saved={group==="Saved"} query={query}/>
              </details>
            )}
            {saveError && <p role="alert">{saveError}</p>}
            <div className="galleryHead">
              <div>
                <div className="edition">
                  <span /> UI Forge &nbsp; / &nbsp;{" "}
                  {group === "Templates" && onlyStudio
                    ? "Studio 02"
                    : "Library"}
                </div>
                <h2>
                  {group === "All"
                    ? view === "code"
                      ? "Source code"
                      : "Library"
                    : group === "Templates"
                      ? "3D Templates"
                      : group}{" "}
                  <sup>{String(results.length).padStart(2, "0")}</sup>
                </h2>
              </div>
              <div className="find">
                <div className="search">
                  <Search />
                  <input
                    aria-label="Search library" maxLength={500} aria-busy={searching} autoFocus={new URLSearchParams(location.search).has("search")}
                    placeholder="Search library..."
                    type="search"
                    value={query}
                    onChange={(e) => search(e.target.value)}
                  />
                </div>
                {isWeb && (
                  <button
                    className="batch"
                    disabled={!results.some(x=>!x.managed)}
                    onClick={() => guardedDownload(results.filter(x=>!x.managed))}
                  >
                    <Download />
                    {results.filter(x=>!x.managed).length} websites · ZIP
                  </button>
                )}
                {group === "Components" && (
                  <button
                    className="batch"
                    onClick={() =>
                      guardedDownload(
                        blocks.filter((b) => !batch || b.batch === batch),
                      )
                    }
                  >
                    <Download />
                    {batch
                      ? "Batch 0" + batch
                      : "All " + blocks.length + " new components"}{" "}
                    · ZIP
                  </button>
                )}
                {(group === "Templates" || group === "All") && (
                  <button
                    className="batch"
                    onClick={() =>
                      guardedDownload(
                        onlyStudio && group === "Templates"
                          ? studio
                          : templates,
                      )
                    }
                  >
                    <Download />
                    All{" "}
                    {onlyStudio && group === "Templates"
                      ? studio.length
                      : templates.length}{" "}
                    3D templates · ZIP
                  </button>
                )}
              </div>
            </div>
            <div className="filters">
              {[
                "All",
                "Web templates",
                "Templates",
                "Components",
                "Buttons",
                "Cards",
                "Headers",
                "Footers",
                "Navigation",
                "Dashboards",
                "Forms",
                "Media",
                "Commerce",
                "Tools",
                "Saved",
              ].map((g) => (
                <button
                  key={g}
                  aria-pressed={g === group}
                  onClick={() => {
                    choose(g);
                    setCategory("");
                    search("");
                    filterBatch(0);
                    pickStudio(false);
                  }}
                >
                  {g === "Templates" ? "3D Templates" : g}
                </button>
              ))}
            </div>
            {isWeb && (
              <div className="lot webCats">
                <label>
                  Category{" "}
                  <select
                    value={category}
                    aria-label="Website category"
                    onChange={(e) => {
                      setCategory(e.target.value);
                      search("");
                    }}
                  >
                    <option value="">All categories</option>
                    {categories.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </label>
                {[
                  "E-commerce",
                  "SaaS",
                  "Agency",
                  "Portfolio",
                  "Architecture",
                  "Real estate",
                ].filter((c) => categories.includes(c)).map((c) => (
                  <button
                    key={c}
                    aria-pressed={category === c}
                    onClick={() => {
                      setCategory(c === category ? "" : c);
                      search("");
                    }}
                  >
                    {c}
                  </button>
                ))}
              </div>
            )}
            {group === "Templates" && (
              <div className="lot">
                <button
                  aria-pressed={!onlyStudio}
                  onClick={() => pickStudio(false)}
                >
                  All templates
                </button>
                <button
                  aria-pressed={onlyStudio}
                  onClick={() => pickStudio(true)}
                >
                  Studio 02 · 15 new
                </button>
              </div>
            )}
            {group === "Components" && (
              <div className="lot" role="group" aria-label="Batches">
                {[0, ...new Set(blocks.map((x) => x.batch))].map((n) => (
                  <button
                    key={n}
                    aria-pressed={n === batch}
                    onClick={() => filterBatch(n)}
                  >
                    {n ? "Batch 0" + n : "All batches"}
                  </button>
                ))}
              </div>
            )}
            <div className="grid">
              {results.map((entry) => (
                <article
                  key={entry.id}
                  className={
                    entry.web
                      ? "web-card"
                      : entry.slug
                        ? "template"
                        : entry.block
                          ? "block-card"
                          : ""
                  }
                >
                  {entry.managed || entry.slug || entry.block ? (
                    <div className="shot" onClick={()=>show(entry, view === "code")}>
                      {entry.cover?<img src={entry.cover} loading="lazy" alt="" />:<strong>{entry.category}</strong>}
                      {entry.premium && <b className="premium">Premium</b>}
                      <span>
                        {view === "code" ? (
                          <>
                            <Code2 /> Source code
                          </>
                        ) : (
                          <>
                            <Box /> Live preview ↗
                          </>
                        )}
                      </span>
                    </div>
                  ) : (
                    <Snippet item={entry} />
                  )}
                  <div className="row cardInfo">
                    <div>
                      <button
                        className="title"
                        onClick={() => show(entry, view === "code")}
                      >
                        {entry.name}
                        <ArrowUpRight />
                      </button>
                      <small>
                        {entry.slug
                          ? entry.number + "  /  " + entry.kind
                          : entry.block
                            ? entry.type + "  /  Batch 0" + entry.batch
                            : entry.type}
                      </small>
                    </div>
                    <div className="icons">
                      {(entry.slug || entry.block) && (
                        <button
                          title="Source code"
                          aria-label={"Source code for " + entry.name}
                          onClick={() => show(entry, true)}
                        >
                          <Code2 />
                        </button>
                      )}
                      {(entry.slug || entry.block) && (
                        <button
                          title="Download ZIP"
                          aria-label={"Download " + entry.name}
                          onClick={() => guardedDownload([entry])}
                        >
                          <Download />
                        </button>
                      )}
                      <button
                        className="pin"
                        disabled={pending || session.loading}
                        aria-label={"Save " + entry.name}
                        aria-pressed={saved.includes(entry.id)}
                        onClick={() => toggle(entry.id)}
                      >
                        <Bookmark />
                      </button>
                    </div>
                  </div>
                  {(isPremiumLocked(entry, session) || (entry.locked && session.subscription)) && <button className="lock-cta" onClick={()=>show(entry,!session.subscription,"source")}><LockKeyhole size={15}/>{session.subscription?"Open Premium":"Unlock Premium"}</button>}
                </article>
              ))}
            </div>
            {searching && <p role="status">Searching…</p>}
            {!searching && !results.length && (
              <p>
                {group === "Saved" && !saved.length
                  ? "Use the bookmark on any item to save it here."
                  : "No matches found."}{" "}
                <button onClick={() => go("All")}>Show all</button>
              </p>
            )}
            <button
              className="return"
              onClick={() => {
                const list = results.length ? results : collection;
                show(list[Math.floor(Math.random() * list.length)]);
              }}
            >
              Surprise me ↗
            </button>
          </section>
        </main>
      )}
      <dialog
        aria-label={item?.name}
        ref={dialog}
        className={active?.purchase ? "purchase-dialog" : (active?.previewOnly || item?.slug || item?.block) ? "workbench" : ""}
        onClose={() => open(null)}
      >
        {item &&
          (active?.purchase ? (
            <PurchaseModal item={item} session={session} reason={active.reason} close={close} />
          ) : active?.previewOnly ? (
            <PreviewOnly item={item} close={close} requestUnlock={(reason) => requestUnlock(item, reason)} />
          ) : item.managed ? <Managed item={item} close={close}/> : item.slug || item.block ? (
            <Workshop item={item} codeFirst={active.code} close={close} />
          ) : (
            <>
              <div className="row">
                <h2>{item.name}</h2>
                <button aria-label="Close" onClick={close}>
                  <X />
                </button>
              </div>
              <Snippet item={item} live />
              <div className="row">
                React · JSX
                <Copier code={item.code} />
              </div>
              <pre>{item.code}</pre>
            </>
          ))}
      </dialog>
    </>
  );
}
const demo =
  blocks.find(
    (x) => x.block === new URLSearchParams(location.search).get("component"),
  ) ||
  [...websites, ...templates].find(
    (t) => t.slug === new URLSearchParams(location.search).get("demo"),
  );
function LockedDemo({ item }) {
  const session = useSession();
  const [purchase, setPurchase] = useState(null);
  const dialog = useRef();
  useEffect(() => {
    if (!session.loading && session.subscription && location.protocol !== "file:") {
      location.replace(destination(item.id, session.user, session.subscription));
    }
  }, [session.loading, session.subscription, session.user, item.id]);
  function unlock(reason) {
    setPurchase(reason);
    dialog.current?.showModal();
  }
  return (
    <main className="locked-demo-page">
      <header className="tools">
        <div className="row">
          <a href="/?view=templates" style={{ color: "inherit", textDecoration: "none" }}>
            ← Library
          </a>
          <b>{item.name}</b>
          <small>{item.kind}</small>
        </div>
        <div className="row">
          <button onClick={() => unlock("source")}>
            <Code2 size={16} /> Source code
          </button>
          {item.studio && (
            <button onClick={() => unlock("prompt")}>Prompt</button>
          )}
          <button className="primary" onClick={() => unlock("download")}>
            <Download size={16} /> Download ZIP
          </button>
        </div>
      </header>
      <div className="preview-stage">
        <div className="preview-card">
          {item.cover ? (
            <img src={item.cover} alt={item.name + " preview"} />
          ) : (
            <div className="preview-placeholder">{item.name}</div>
          )}
          <div className="preview-caption">
            <div>
              <b>{item.name} · Premium Preview</b>
              {item.summary && <p>{item.summary}</p>}
            </div>
            <div className="preview-actions">
              {item.reference && (
                <a href={item.reference} target="_blank" rel="noopener">
                  {item.ref || "Reference"} ↗
                </a>
              )}
              <button className="primary" onClick={() => unlock("source")}>
                <LockKeyhole size={15} /> Unlock source &amp; ZIP
              </button>
            </div>
          </div>
        </div>
      </div>
      <dialog
        ref={dialog}
        className="purchase-dialog"
        aria-label={"Unlock " + item.name}
        onClose={() => setPurchase(null)}
      >
        {purchase && (
          <PurchaseModal
            item={item}
            session={session}
            reason={purchase}
            close={() => dialog.current?.close()}
          />
        )}
      </dialog>
    </main>
  );
}
if (demo) document.title = demo.name + " · UI Forge";
else if (authView)
  document.title =
    { login: "Log in", signup: "Sign up", account: "My account" }[view] +
    " · UI Forge";
else if (direct)
  document.title =
    {
      web: "Website templates",
      studio: "Studio 02",
      templates: "3D Templates",
      library: "Library",
      code: "Source Code",
      saved: "Saved",
      components: "Components",smart:"Components",
    }[view] + " · UI Forge";
createRoot(document.querySelector("#root")).render(
  demo?.locked ? (
    <>
      <style>{siteCSS + galleryCSS + membershipCSS + platformCSS}</style>
      <LockedDemo item={demo} />
    </>
  ) : demo ? (
    <>
      <style>{demo.css}</style>
      <demo.Page />
    </>
  ) : (
    <>
      <style>
        {siteCSS +
          galleryCSS +
          dashboardCSS +
          (direct ? "" : homeCSS) +
          authCSS + membershipCSS + platformCSS + (location.pathname === "/admin" ? intelligenceCSS + consoleCSS : "")}
      </style>
      <App />
    </>
  ),
);
