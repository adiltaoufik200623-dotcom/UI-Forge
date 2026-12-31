import React, { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import Markdown from "react-markdown";
import gfm from "remark-gfm";
import Prism from "prismjs";
import "prismjs/components/prism-jsx";
import "prismjs/components/prism-typescript";
import "prismjs/components/prism-dart";
import "prismjs/themes/prism-tomorrow.css";
import "@fontsource-variable/geist";
import {
  PanelLeft,
  SquarePen,
  Search,
  Folder,
  Bookmark,
  Settings,
  Sun,
  Moon,
  Plus,
  ArrowUp,
  Square,
  Copy,
  RotateCcw,
  ThumbsUp,
  ThumbsDown,
  Pencil,
  ArrowUpRight,
  Ellipsis,
  Pin,
  Archive,
  X,
  Files,
  ChevronDown,
  Trash2,
  LayoutTemplate,
  Layers,
  Image,
  Code2,
  PanelsTopLeft,
  Wrench,
  SwatchBook,
  MessageCircle,
  Check,
  Monitor,
  Paperclip,
  FolderOpen,
  BookOpen,
} from "lucide-react";
import { Workspace } from "./workspace";
import { api, Btn, targets, wrap } from "./shared";
import "./style.css";
const params = new URLSearchParams(location.search);
const small = () => innerWidth < 900;
const uid = () => crypto.randomUUID();
const url = (f) => "/api/studio/file?id=" + f.id;
const logo = (
  <svg viewBox="0 0 36 36" className="logo" aria-hidden="true">
    <path
      fill="currentColor"
      d="M1 12 11 2h24L25 12ZM1 24l9.5-9.5H28L18.5 24ZM1 26.5h7L1 33.5Z"
    />
  </svg>
);
const prompts = [
  [Layers, "Create a component", "Create a responsive component for "],
  [
    Image,
    "Screenshot to code",
    "Recreate the attached interface with responsive code. ",
  ],
  [PanelsTopLeft, "Build a landing page", "Build a landing page for "],
  [Code2, "React to Flutter", "Convert my React interface to Flutter. "],
  [
    SwatchBook,
    "Improve my design",
    "Improve accessibility and visual hierarchy. ",
  ],
  [Wrench, "Fix my code", "Find and correct errors in "],
  [LayoutTemplate, "Find a template", ""],
];
function Rich({ text, sources = [] }) {
  return (
    <Markdown
      remarkPlugins={[gfm]}
      skipHtml
      components={{
        img: () => null,
        a: ({ href, children }) =>
          sources.some((s) => s.url === href) ? (
            <a href={href}>{children}</a>
          ) : (
            <span>{children}</span>
          ),
        code: ({ className, children }) => {
          const lang = (className || "").replace("language-", ""),
            code = String(children);
          if (
            !lang ||
            !/^[a-z0-9]+$/i.test(lang) ||
            !Object.hasOwn(Prism.languages, lang) ||
            typeof Prism.languages[lang] !== "object"
          )
            return <code>{code}</code>;
          return (
            <>
              <button onClick={() => navigator.clipboard.writeText(code)}>
                <Copy />
                {lang}
              </button>
              <code
                dangerouslySetInnerHTML={{
                  __html: Prism.highlight(
                    code,
                    Prism.languages[lang] || Prism.languages.plaintext,
                    lang,
                  ),
                }}
              />
            </>
          );
        },
      }}
    >
      {text}
    </Markdown>
  );
}
function Attachment({ f, remove }) {
  return (
    <span className="attachment">
      <a target="_blank" rel="noreferrer" href={url(f)}>
        {f.mime.startsWith("image") ? (
          <img src={url(f)} alt="" />
        ) : (
          <Paperclip />
        )}
        {f.name}
      </a>
      {remove && <Btn icon={X} title="Remove attachment" onClick={remove} />}
    </span>
  );
}
function Studio() {
  const [upgrade, offer] = useState(false);
  const [data, set] = useState(null),
    [left, toggle] = useState(!small()),
    [dark, theme] = useState(localStorage.getItem("studio-theme") === "dark"),
    [panel, show] = useState(params.has("projects") ? "My Projects" : ""),
    [query, filter] = useState(""),
    [archive, arch] = useState(false),
    [menu, more] = useState(""),
    [note, notify] = useState(""),
    [settings, prefs] = useState({}),
    [resource, select] = useState(params.get("resource") || ""),
    [target, aim] = useState("React"),
    [mode, choose] = useState("Build"),
    [text, write] = useState(""),
    [chat, open] = useState(null),
    [messages, list] = useState([]),
    [results, found] = useState(null),
    [doc, update] = useState(null),
    [attachments, attach] = useState([]),
    [pending, wait] = useState(""),
    [live, stream] = useState(""),
    [drag, hover] = useState(false),
    [width, resize] = useState(48),
    [loading, load] = useState(false),
    [linked, links] = useState([]);
  const input = useRef(),
    picker = useRef(),
    feed = useRef(),
    abort = useRef(),
    follow = useRef(true),
    counter = useRef(0);
  const run = wrap(notify);
  async function refresh(
    q = query,
    archived = archive,
    offset = 0,
    projects = 0,
  ) {
    const n = ++counter.current;
    const d = await api(
      "state?q=" +
        encodeURIComponent(q) +
        "&archive=" +
        Number(archived) +
        "&offset=" +
        offset +
        "&projects=" +
        projects,
    );
    if (n === counter.current)
      set((old) => ({
        ...d,
        chats: offset ? [...old.chats, ...d.chats] : d.chats,
        projects: projects ? [...old.projects, ...d.projects] : d.projects,
      }));
    return d;
  }
  useEffect(() => {
    run(async () => {
      const d = await refresh();
      aim(d.preferences.framework || "React");
      prefs(d.preferences);
      if (resource && !d.catalog.some((x) => x.id === resource)) {
        select("");
        notify("This resource is unavailable.");
      }
    })();
    const check = () => {
      if (!document.hidden) run(() => api("status"))();
    };
    document.addEventListener("visibilitychange", check);
    const interval = setInterval(check, 60000);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", check);
    };
  }, []);
  useEffect(() => {
    if (!data) return;
    const t = setTimeout(
      run(() => refresh()),
      240,
    );
    return () => clearTimeout(t);
  }, [query, archive]);
  useEffect(() => {
    if (!note) return;
    const t = setTimeout(() => notify(""), 5400);
    return () => clearTimeout(t);
  }, [note]);
  useEffect(() => {
    if (feed.current && follow.current)
      feed.current.scrollTop = feed.current.scrollHeight;
  }, [messages, pending, live]);
  useEffect(() => {
    if (input.current) {
      input.current.style.height = "auto";
      input.current.style.height =
        Math.min(180, input.current.scrollHeight) + "px";
    }
  }, [text]);
  useEffect(() => {
    const warn = (e) => {
      if (doc?.dirty) {
        e.preventDefault();
        e.returnValue = true;
      }
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [doc?.dirty]);
  function leave() {
    if (doc?.dirty && !confirm("Discard the unsaved draft?")) return false;
    update(null);
    return true;
  }
  function hide() {
    show("");
    more("");
    if (small()) toggle(false);
  }
  function reset() {
    if (pending || !leave()) return;
    open(null);
    list([]);
    links([]);
    write("");
    attach([]);
    select("");
    found(null);
    hide();
  }
  function draft(p) {
    update(p);
    aim(p.framework);
    hide();
    if (innerWidth < 1250) toggle(false);
  }
  async function resume(id, older = false, keep = false) {
    if (!keep && !older && (pending || !leave())) return;
    const d = await api(
      "messages?id=" + id + (older ? "&before=" + messages[0].id : ""),
    );
    const y = feed.current?.scrollHeight || 0;
    follow.current = !older;
    open(d.chat);
    list(older ? [...d.messages, ...messages] : d.messages);
    links(d.projects);
    if (older) {
      requestAnimationFrame(() => {
        feed.current.scrollTop = feed.current.scrollHeight - y;
      });
      return;
    }
    if (!keep) {
      update(null);
      hide();
      found(null);
      attach([]);
      write("");
      const last = d.messages.findLast((m) => m.role === "user")?.meta;
      select(last?.resource || "");
      aim(last?.framework || target);
    }
  }
  async function action(c, action) {
    let payload = { id: c.id, action };
    if (action === "rename") {
      const title = prompt("Chat name", c.title);
      if (!title) return;
      payload.title = title;
    }
    if (action === "delete") {
      if (
        !confirm(
          "Delete this conversation and its attachments? Saved projects will remain.",
        )
      )
        return;
      payload.confirm = true;
    }
    if (["pinned", "archived"].includes(action)) payload.value = !c[action];
    const result = await api("chat", payload);
    more("");
    if (c.id === chat?.id) {
      if (action === "delete") {
        open(null);
        list([]);
        links([]);
      } else open(result);
    }
    await refresh();
  }
  async function upload(files) {
    if (loading || pending) return;
    if (files.length + attachments.length > 4) throw Error("Up to four files.");
    load(true);
    try {
      for (const f of files) {
        if (f.size > 5242880) throw Error("5 MB per file.");
        const base = await new Promise((ok, no) => {
          const reader = new FileReader();
          reader.onload = () => ok(reader.result.split(",")[1]);
          reader.onerror = no;
          reader.readAsDataURL(f);
        });
        const file = await api("upload", {
          name: f.name || "screenshot.png",
          data: base,
        });
        attach((old) => [...old, file]);
        if (file.mime === "text/plain" && !doc && files.length === 1) {
          const content = await (await fetch(url(file))).text();
          const fw = /\.dart$/.test(file.name)
            ? "Flutter"
            : /\.html$/.test(file.name)
              ? "HTML"
              : target;
          draft({
            files: { [file.name]: content },
            title: file.name,
            framework: fw,
            dirty: true,
          });
        }
      }
    } finally {
      load(false);
    }
  }
  async function project(p) {
    if (!leave()) return;
    const d = await api("project?id=" + p.id);
    if (d.chat && chat?.id !== d.chat) await resume(d.chat, false, true);
    else if (!d.chat) {
      open(null);
      list([]);
    }
    draft(d);
  }
  async function favorite(id, add) {
    if (!confirm((add ? "Add to" : "Remove from") + " Favorites?")) return;
    await api("favorite", { id, add, confirm: true });
    await refresh();
    notify("Favorites updated.");
  }
  async function send(message = text, original = null) {
    const q = message.trim();
    if (!q || pending || loading) return;
    follow.current = true;
    notify("");
    found(null);
    if (!original && mode === "Catalog") {
      wait("Searching your library…");
      try {
        found((await api("search", { query: q })).results);
      } finally {
        wait("");
      }
      return;
    }
    const current = await refresh();
    if (current.quota.messages === 0) {
      offer(true);
      return;
    }
    if (!current.ready) {
      notify("UI Forge Agent is unavailable. Try the catalog.");
      return;
    }
    let c = chat;
    wait("Preparing your request…");
    stream("");
    try {
      if (!c) {
        c = await api("chat", {
          action: "create",
          requestId: uid(),
          title: q.slice(0, 85),
        });
        open(c);
      }
      abort.current = new AbortController();
      const r = await api(
        "send",
        {
          requestId: uid(),
          chat: c.id,
          text: q,
          framework: original?.meta?.framework || target,
          build: original?.meta?.code ?? mode === "Build",
          platform: "React",
          locale: navigator.language,
          resource: original?.meta?.resource ?? resource,
          retryMessage: original?.id,
          project: doc?.id || "",
          files: doc?.files,
          assets: doc?.assets,
          attachments: original ? [] : attachments.map((f) => f.id),
        },
        abort.current.signal,
      );
      list((old) => [...old, { role: "user", body: q, attachments }]);
      if (!original) {
        write("");
        attach([]);
      }
      const reader = r.body.pipeThrough(new TextDecoderStream()).getReader();
      let buffer = "";
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += value;
        const lines = buffer.split("\n");
        buffer = lines.pop();
        for (const line of lines) {
          const e = JSON.parse(line);
          if (e.error) throw Error(e.error);
          if (e.delta) stream((s) => s + e.delta);
          if (e.status) wait(e.status);
          if (e.meta?.draft)
            draft({
              ...doc,
              ...e.meta.draft,
              previous: doc ? { ...doc, previous: undefined } : null,
              undo: doc ? [...(doc.undo || []), doc.files] : [],
              dirty: true,
              redo: [],
            });
        }
      }
    } catch (e) {
      if (e.upgrade) offer(true);
      else throw e;
    } finally {
      abort.current = null;
      wait("");
      stream("");
      if (c) await resume(c.id, false, true);
      await refresh();
    }
  }
  function pick(id) {
    select(id);
    hide();
    choose("Build");
    write("");
    found(null);
    input.current?.focus();
  }
  function cards(rows) {
    return (
      <div className="cards">
        {rows.map((r) => (
          <div key={r.id}>
            <button onClick={() => pick(r.id)}>
              <span className="thumb">
                {r.thumbnail ? (
                  <img loading="lazy" src={r.thumbnail} alt="" />
                ) : r.kind === "component" ? (
                  <Layers />
                ) : r.kind === "guide" ? (
                  <BookOpen />
                ) : (
                  <PanelsTopLeft />
                )}
              </span>
              <span>
                {r.title}
                <small>
                  {r.framework} · {r.category}
                </small>
              </span>
            </button>
            <i />
            {r.kind !== "guide" && (
              <Btn
                icon={Bookmark}
                title="Favorite"
                className={data.favorites.includes(r.id) ? "on" : ""}
                onClick={run(() =>
                  favorite(r.id, !data.favorites.includes(r.id)),
                )}
              />
            )}
            <a aria-label="Open resource" href={r.url}>
              <ArrowUpRight />
            </a>
          </div>
        ))}
        {!rows.length && <p>No matching resources.</p>}
      </div>
    );
  }
  if (!data)
    return (
      <div className="splash">
        {logo}
        {note || "Opening Studio…"}
      </div>
    );
  const active = data.catalog.find((r) => r.id === resource);
  const bucket = (c) =>
    c.pinned
      ? "Pinned"
      : Date.now() - Date.parse(c.updated_at.replace(" ", "T") + "Z") < 86400000
        ? "Recent"
        : Date.now() - Date.parse(c.updated_at.replace(" ", "T") + "Z") <
            604800000
          ? "This week"
          : "Older";
  const { quota } = data;
  const groups = ["Pinned", "Recent", "This week", "Older"];
  const start = !chat && !messages.length && !pending;
  const composer = (
    <>
      <div
        className={"composer " + (drag ? "drag" : "")}
        onDragOver={(e) => {
          e.preventDefault();
          hover(true);
        }}
        onDragLeave={() => hover(false)}
        onDrop={run((e) => {
          e.preventDefault();
          hover(false);
          return upload([...e.dataTransfer.files]);
        })}
      >
        <div className="attached">
          {active && (
            <button onClick={() => select("")}>
              {active.title}
              <X />
            </button>
          )}
          {doc && (
            <button onClick={leave}>
              <Files />
              {doc.title}
              <X />
            </button>
          )}
          {attachments.map((f) => (
            <Attachment
              key={f.id}
              f={f}
              remove={run(async () => {
                await api("detach", { id: f.id });
                attach(attachments.filter((x) => x !== f));
              })}
            />
          ))}
        </div>
        <textarea
          ref={input}
          dir="auto"
          aria-label="Message"
          placeholder={
            mode === "Catalog"
              ? "Search your catalog locally…"
              : "Describe a design, paste code or drop a screenshot…"
          }
          rows={2}
          value={text}
          onChange={(e) => write(e.target.value)}
          onPaste={(e) => {
            if (e.clipboardData.files.length) {
              e.preventDefault();
              run(upload)([...e.clipboardData.files]);
            }
          }}
          onKeyDown={(e) => {
            if (
              e.key === "Enter" &&
              !e.shiftKey &&
              !e.nativeEvent.isComposing
            ) {
              e.preventDefault();
              run(() => send())();
            }
          }}
        />
        <div className="rail">
          <input
            hidden
            ref={picker}
            type="file"
            multiple
            accept=".jpg,.jpeg,.webp,.png,.html,.css,.js,.jsx,.ts,.tsx,.dart,.json,.txt"
            onChange={run((e) => {
              const fs = [...e.target.files];
              e.target.value = "";
              return upload(fs);
            })}
          />
          <Btn
            className="round"
            icon={Plus}
            title="Attach files"
            disabled={loading || !!pending}
            onClick={() => picker.current.click()}
          />
          <Btn
            icon={Layers}
            title="Select a resource"
            onClick={() => show("Resources")}
          />
          <i />
          <select
            aria-label="Mode"
            value={mode}
            onChange={(e) => choose(e.target.value)}
          >
            {["Build", "Chat", "Catalog"].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
          {mode === "Build" && (
            <select
              aria-label="Target"
              value={target}
              onChange={(e) => aim(e.target.value)}
            >
              {targets.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          )}
          {pending ? (
            <Btn
              icon={Square}
              className="solid round"
              title="Stop generation"
              onClick={() => abort.current?.abort()}
            />
          ) : (
            <Btn
              className="solid round"
              icon={ArrowUp}
              title="Send"
              disabled={!text.trim() || loading}
              onClick={run(() => send())}
            />
          )}
        </div>
      </div>
      <div className="notice">
        {loading ? (
          "Uploading…"
        ) : mode === "Catalog" ? (
          <>
            Catalog · No messages used{" "}
            <button onClick={() => choose("Chat")}>Switch to Chat</button>
          </>
        ) : (
          <>
            {quota.messages != null && (
              <strong>
                {quota.messages} free message{quota.messages === 1 ? "" : "s"}{" "}
                left ·{" "}
              </strong>
            )}
            {data.ready ? "UI Forge Agent" : "UI Forge Agent unavailable"} ·{" "}
            <a style={{ display: "inline", padding: 0 }} href="/privacy">
              Privacy
            </a>
          </>
        )}
      </div>
    </>
  );
  return (
    <div
      className={
        "studio " +
        (dark ? "dark " : "") +
        (doc ? "split " : "") +
        (left ? "opened" : "")
      }
      style={{ "--split": width + "%" }}
    >
      {left && (
        <>
          <div className="shade" onClick={() => toggle(false)} />
          <aside>
            <div className="rail brand">
              <a href="/">{logo}UI Forge</a>
              <i />
              <Btn
                icon={PanelLeft}
                title="Collapse sidebar"
                onClick={() => toggle(false)}
              />
            </div>
            <button className="solid new" disabled={!!pending} onClick={reset}>
              <SquarePen />
              New Chat
            </button>
            <label>
              <Search />
              <input
                aria-label="Search Chats"
                placeholder="Search Chats"
                value={query}
                onChange={(e) => filter(e.target.value)}
              />
            </label>
            <button onClick={() => show("My Projects")}>
              <Folder />
              My Projects
            </button>
            <button onClick={() => show("Favorites")}>
              <Bookmark />
              Favorites
            </button>
            <div className="history">
              {groups.map((g) => {
                const rows = data.chats.filter((c) => bucket(c) === g);
                return rows.length ? (
                  <section key={g}>
                    <small>{g}</small>
                    {rows.map((c) => (
                      <div key={c.id}>
                        <div
                          className={"rail " + (chat?.id === c.id ? "on" : "")}
                        >
                          <button
                            className="title"
                            disabled={!!pending}
                            onClick={run(() => resume(c.id))}
                          >
                            {c.title}
                          </button>
                          <Btn
                            icon={Ellipsis}
                            title="Chat options"
                            onClick={() => more(menu === c.id ? "" : c.id)}
                          />
                        </div>
                        {menu === c.id && (
                          <div className="options">
                            {[
                              ["rename", Pencil],
                              ["pinned", Pin],
                              ["archived", Archive],
                              ["delete", Trash2],
                            ].map(([a, I]) => (
                              <button
                                disabled={!!pending}
                                key={a}
                                onClick={run(() => action(c, a))}
                              >
                                <I />
                                {a === "pinned"
                                  ? c.pinned
                                    ? "Unpin"
                                    : "Pin"
                                  : a === "archived"
                                    ? c.archived
                                      ? "Unarchive"
                                      : "Archive"
                                    : a}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </section>
                ) : null;
              })}
              {data.chats.length > 0 && data.chats.length % 30 === 0 && (
                <button
                  onClick={run(() =>
                    refresh(query, archive, data.chats.length),
                  )}
                >
                  Load more
                </button>
              )}
            </div>
            <button onClick={() => arch(!archive)}>
              <Archive />
              {archive ? "Active chats" : "Archived"}
            </button>
            <button
              onClick={() => {
                prefs(data.preferences);
                show("Settings");
              }}
            >
              <Settings />
              Settings
            </button>
            <a className="person" href="/?view=account">
              <b>{data.name[0]}</b>
              {data.name}
              <i />
              <ArrowUpRight />
            </a>
          </aside>
        </>
      )}
      <main>
        <header className="rail">
          {!left && (
            <Btn
              title="Show sidebar"
              icon={PanelLeft}
              onClick={() => toggle(true)}
            />
          )}
          <strong>UI Forge Agent</strong>
          <i />

          <Btn
            title="Toggle theme"
            icon={dark ? Sun : Moon}
            onClick={() => {
              theme(!dark);
              localStorage.setItem("studio-theme", dark ? "light" : "dark");
            }}
          />
          <Btn
            icon={FolderOpen}
            title="Workspace"
            onClick={() => show("My Projects")}
          />
        </header>
        <div
          className={"feed " + (start ? "start" : "")}
          ref={feed}
          onScroll={(e) => {
            const el = e.target;
            follow.current =
              el.scrollHeight - el.scrollTop - el.clientHeight < 90;
          }}
        >
          <div className="inner">
            {start ? (
              <>
                <div className="mark">{logo}</div>
                <h1>What will you build today?</h1>
                {composer}
                {results ? (
                  cards(results)
                ) : (
                  <div className="prompts">
                    {prompts.map(([I, t, v], i) => (
                      <button
                        key={t}
                        onClick={() => {
                          choose(
                            i === 6
                              ? data.ready
                                ? "Chat"
                                : "Catalog"
                              : "Build",
                          );
                          write(
                            i === 6 && data.ready
                              ? "Find a template in the UI Forge catalog for "
                              : v,
                          );
                          if (i === 1) picker.current.click();
                          if (i === 3) aim("Flutter");
                          input.current?.focus();
                        }}
                      >
                        <I />
                        {t}
                      </button>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <>
                {messages.length && messages.length % 24 === 0 ? (
                  <button onClick={run(() => resume(chat.id, true))}>
                    Earlier messages
                  </button>
                ) : null}
                {linked.map((p) => (
                  <button key={p.id} onClick={run(() => project(p))}>
                    <Folder />
                    {p.title}
                  </button>
                ))}
                {messages.map((m, i) => (
                  <article key={m.id || i} className={m.role}>
                    {m.role === "assistant" && (
                      <div className="by">{logo} UI Forge Agent</div>
                    )}
                    {m.attachments?.map((f) => (
                      <Attachment f={f} key={f.id} />
                    ))}
                    <div dir="auto" className="body">
                      {m.role === "user" ? (
                        m.body
                      ) : (
                        <Rich text={m.body} sources={m.meta?.sources} />
                      )}
                    </div>
                    {m.meta?.sources?.length > 0 && (
                      <details>
                        <summary>Sources · {m.meta.sources.length}</summary>
                        {cards(m.meta.sources)}
                      </details>
                    )}
                    {m.meta?.draft && (
                      <button
                        className="solid"
                        onClick={() => {
                          if (leave()) draft({ ...m.meta.draft, dirty: true });
                        }}
                      >
                        Review & save · {m.meta.draft.title}
                      </button>
                    )}
                    {m.meta?.favorite && (
                      <button
                        onClick={run(() =>
                          favorite(m.meta.favorite.id, m.meta.favorite.add),
                        )}
                      >
                        {m.meta.favorite.add ? "Add to" : "Remove from"}{" "}
                        Favorites · {m.meta.favorite.title}
                      </button>
                    )}
                    <div className="rail actions">
                      <Btn
                        title="Copy"
                        icon={Copy}
                        onClick={run(() =>
                          navigator.clipboard.writeText(m.body),
                        )}
                      />
                      {m.role === "user" ? (
                        <Btn
                          title="Edit message"
                          icon={Pencil}
                          onClick={() => {
                            write(m.body);
                            input.current.focus();
                          }}
                        />
                      ) : (
                        <>
                          <Btn
                            icon={RotateCcw}
                            title="Regenerate"
                            disabled={
                              !!pending || messages[i - 1]?.role !== "user"
                            }
                            onClick={run(() =>
                              send(
                                messages[i - 1]?.body || "",
                                messages[i - 1],
                              ),
                            )}
                          />
                          {[1, -1].map((v) => (
                            <Btn
                              key={v}
                              title={v === 1 ? "Helpful" : "Unhelpful"}
                              className={m.feedback === v ? "on" : ""}
                              icon={v === 1 ? ThumbsUp : ThumbsDown}
                              onClick={run(async () => {
                                await api("feedback", {
                                  id: m.id,
                                  value: m.feedback === v ? 0 : v,
                                });
                                await resume(chat.id, false, true);
                              })}
                            />
                          ))}
                        </>
                      )}
                    </div>
                  </article>
                ))}
                {pending && (
                  <article className="assistant">
                    {live ? (
                      <div dir="auto">
                        <Rich text={live} />
                      </div>
                    ) : (
                      <small>{pending}</small>
                    )}
                  </article>
                )}
                {results && cards(results)}
              </>
            )}
          </div>
        </div>
        {!start && <div className="inner dock">{composer}</div>}
      </main>
      {doc && (
        <>
          <div
            className="handle"
            onPointerDown={(e) =>
              e.currentTarget.setPointerCapture(e.pointerId)
            }
            onPointerMove={(e) => {
              if (e.currentTarget.hasPointerCapture(e.pointerId))
                resize(
                  Math.max(
                    32,
                    Math.min(65, 100 - (e.clientX / innerWidth) * 100),
                  ),
                );
            }}
          />
          <Workspace
            doc={doc}
            setDoc={update}
            close={leave}
            chat={chat?.id}
            onSave={() => refresh()}
            notify={notify}
          />
        </>
      )}
      {upgrade && (
        <div
          className="overlay"
          onKeyDown={(e) => {
            if (e.key === "Escape") offer(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-label="Premium"
            className="modal premiumOffer"
          >
            <div className="mark">{logo}</div>
            <h2>Unlock the full power of UI Forge</h2>
            <p>
              You’ve used your 3 free AI messages. Upgrade to Premium to
              continue creating.
            </p>
            {[
              "Continue chatting with UI Forge Agent",
              "Generate and edit code",
              "Analyze images and screenshots",
              "Build custom components",
              "Access Premium web resources",
            ].map((t) => (
              <div className="rail" key={t}>
                <Check />
                {t}
              </div>
            ))}
            <h3>200 MAD / 30 days</h3>
            <small>{data.payment}</small>
            <a className="solid" href="/?view=checkout">
              Upgrade to Premium
            </a>
            <button autoFocus onClick={() => offer(false)}>
              Maybe later
            </button>
          </section>
        </div>
      )}
      {panel && (
        <div
          className="overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) show("");
          }}
        >
          <section className="modal" role="dialog" aria-label={panel}>
            <div className="rail">
              <h2>{panel}</h2>
              <i />
              <Btn title="Close" icon={X} onClick={() => show("")} />
            </div>
            {panel === "My Projects" ? (
              <div className="stack">
                <button
                  className="solid"
                  onClick={() => {
                    if (leave())
                      draft({
                        title: "Untitled design",
                        framework: "HTML",
                        files: { "index.html": "", "style.css": "" },
                      });
                  }}
                >
                  <Plus />
                  New draft
                </button>
                {data.projects.map((p) => (
                  <button key={p.id} onClick={run(() => project(p))}>
                    {p.desktop ? <Monitor /> : <Files />}
                    {p.title}
                    <i />
                    <small>{p.updated_at.slice(0, 10)}</small>
                  </button>
                ))}
                {data.projects.length > 0 &&
                  data.projects.length % 40 === 0 && (
                    <button
                      onClick={run(() =>
                        refresh(query, archive, 0, data.projects.length),
                      )}
                    >
                      More projects
                    </button>
                  )}
              </div>
            ) : panel === "Settings" ? (
              <div className="stack">
                <small>
                  {quota.messages == null
                    ? "Full access"
                    : quota.messages + " free messages left"}
                </small>
                <select
                  aria-label="Preferred framework"
                  value={settings.framework || "React"}
                  onChange={(e) =>
                    prefs({ ...settings, framework: e.target.value })
                  }
                >
                  {targets.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
                <input
                  placeholder="Palette"
                  value={settings.palette || ""}
                  onChange={(e) =>
                    prefs({ ...settings, palette: e.target.value })
                  }
                />
                <textarea
                  rows={5}
                  maxLength={700}
                  placeholder="Design preferences and constraints"
                  value={settings.instructions || ""}
                  onChange={(e) =>
                    prefs({ ...settings, instructions: e.target.value })
                  }
                />
                <small>
                  Never send confidential data. Review our privacy policy before
                  uploading files.
                </small>
                <button
                  onClick={() =>
                    prefs({ framework: "React", instructions: "", palette: "" })
                  }
                >
                  Clear preferences
                </button>
                <button
                  className="solid"
                  onClick={run(async () => {
                    const p = await api("preferences", settings);
                    aim(p.framework);
                    hide();
                    await refresh();
                  })}
                >
                  Save preferences
                </button>
              </div>
            ) : (
              cards(
                data.catalog.filter(
                  (r) => panel === "Resources" || data.favorites.includes(r.id),
                ),
              )
            )}
          </section>
        </div>
      )}
      {note && (
        <div role="alert" className="toast" onClick={() => notify("")}>
          {note}
        </div>
      )}
    </div>
  );
}
createRoot(document.getElementById("root")).render(<Studio />);
