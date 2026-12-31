import Overview, { Rail, Desk } from "./Overview";
import Insights, { Records } from "./Insights";
import { Bell, ChartColumn, Download, Heart } from "lucide-react";
import Mobile from "./Mobile";
import { StaticPreview } from "./Portal";
import React, { useEffect, useState } from "react";
import {
  Wallet,
  Activity,
  Users,
  Layers,
  Boxes,
  Tags,
  CreditCard,
  Calendar,
  Receipt,
  Ticket,
  Inbox,
  Settings,
  History,
  Sun,
  Moon,
  ArrowUpRight,
  Search,
  Plus,
  ShieldCheck,
} from "lucide-react";
const sections = {
  overview: Activity,
  analytics: ChartColumn,
  logs: History,
  users: Users,
  templates: Layers,
  components: Boxes,
  mobile: Boxes,
  categories: Tags,
  favorites: Heart,
  downloads: Download,
  billing: Wallet,
  payments: CreditCard,
  subscriptions: Calendar,
  events: Receipt,
  coupons: Ticket,
  reports: ChartColumn,
  organization: Layers,
  teams: Users,
  academy: Inbox,
  help: Inbox,
  partners: Users,
  blog: Inbox,
  cases: Boxes,
  rules: Settings,
  notifications: Bell,
  messages: Inbox,
  integrations: ShieldCheck,
  settings: Settings,
};
const labels = {
  overview: "Dashboard",
  analytics: "Search analytics",
  reports: "Analytics",
  rules: "Review reminders",
  teams: "Access requests",
  academy: "Tutorial drafts",
  organization: "Site details",
  help: "Help Center",
  partners: "Contributor records",
  cases: "Project examples",
  logs: "Activity & security",
  templates: "Web & 3D templates",
  components: "React components",
  mobile: "Mobile catalog",
  billing: "Billing",
  events: "Transactions",
  coupons: "Promo codes",
};
const deskPages = [
  "teams",
  "academy",
  "help",
  "partners",
  "blog",
  "cases",
  "rules",
];
const insights = ["overview", "reports", "analytics", "notifications"];
const names = [
  "Component.jsx",
  "index.html",
  "style.css",
  "script.js",
  "Prompt.txt",
  "dependencies.json",
];

const title = (s) =>
  labels[s] || s.replaceAll("_", " ").replace(/^./, (x) => x.toUpperCase());
async function request(params, options) {
  const r = await fetch("/api/admin?" + new URLSearchParams(params), options);
  const body = await r.json();
  if (!r.ok) throw Error(body.error || "Request failed");
  return body;
}
function Integrations({ data, session }) {
  const [checks, set] = useState({});
  async function run(key) {
    set((prev) => ({ ...prev, [key]: "Checking…" }));
    const form = new FormData();
    form.set("payload", JSON.stringify({ action: "probe", service: key }));
    let status;
    try {
      status = (
        await request(
          {},
          {
            method: "POST",
            headers: { "X-CSRF-Token": session.csrf },
            body: form,
          },
        )
      ).result;
    } catch (e) {
      status = e.message;
    }
    set((prev) => ({ ...prev, [key]: status }));
  }
  return (
    <>
      <p>
        Configuration and read-only checks. OAuth still requires a personal
        sign-in. No payments or emails are sent.
      </p>
      <div className="services">
        {data.services?.map(({ key, name, status, detail, probe }) => (
          <section key={key}>
            <h2>{name}</h2>
            <b>{status}</b>
            <p>{detail}</p>
            {probe && (
              <button
                disabled={checks[key] === "Checking…"}
                onClick={() => run(key)}
              >
                Check connection
              </button>
            )}
            <p role="status">{checks[key]}</p>
          </section>
        ))}
      </div>
    </>
  );
}
function Editor({ page, row, save, close }) {
  const resource = ["templates", "components"].includes(page);
  let meta = {};
  try {
    const parsed = row.metadata ? JSON.parse(row.metadata) : {};
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed))
      meta = parsed;
  } catch {}
  const [value, set] = useState({
    ...meta,
    ...row,
    format: row.format || (page === "components" ? "component" : "2d"),
    status: row.status || "draft",
  });
  const [versions, list] = useState([]);
  const [error, report] = useState("");
  const change = (key, v) => set((old) => ({ ...old, [key]: v }));
  const field = (key, type = "text", choices = null) => (
    <label key={key}>
      {title(key)}
      {choices ? (
        <select
          value={value[key] ?? ""}
          onChange={(e) => change(key, e.target.value)}
        >
          <option value="">Select</option>
          {choices.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      ) : type === "area" ? (
        <textarea
          value={value[key] ?? ""}
          onChange={(e) => change(key, e.target.value)}
        />
      ) : type === "checkbox" ? (
        <input
          type="checkbox"
          checked={!!value[key]}
          onChange={(e) => change(key, e.target.checked)}
        />
      ) : (
        <input
          type={type}
          value={String(value[key] ?? "").replace(
            type === "datetime-local" ? " " : "\u0000",
            "T",
          )}
          onChange={(e) => change(key, e.target.value)}
        />
      )}
    </label>
  );
  const action = resource
    ? "resource"
    : {
        categories: "category",
        coupons: "coupon",
        settings: "settings",
        messages: "reply",
      }[page];
  async function submit(e) {
    e.preventDefault();
    report("");
    try {
      const data = {
        ...value,
        action,
        id:
          page === "categories" ? row.name || "" : row.id ? String(row.id) : "",
      };
      if (data.status === "deleted")
        data.confirm = prompt(
          "Enter the resource ID to remove it from the catalog.",
        );
      delete data.metadata;
      delete data.meta;
      if (!confirm("Save changes to " + page + "?")) return;
      await save(data, new FormData(e.currentTarget));
      close();
    } catch (err) {
      report(err.message);
    }
  }
  return (
    <div className="drawer">
      <form onSubmit={submit}>
        <div className="between">
          <h2>{resource && !row.id ? "Add New Resource" : title(page)}</h2>
          <button type="button" onClick={close}>
            Close
          </button>
        </div>
        {resource && (
          <>
            {field("name")}
            {field("category")}
            {!row.id &&
              page === "templates" &&
              field("format", "text", ["2d", "3d", "component"])}
            {field("summary", "area")}
            {field("status", "text", [
              "draft",
              "published",
              "archived",
              "deleted",
            ])}
            {field("tags")}
            {field("technologies")}
            {field("featured", "checkbox")}
            {field("premium", "checkbox")}
            {!row.id || meta.managed ? (
              <>
                <label>
                  Cover
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    name="cover"
                  />
                </label>
                <label>
                  Project ZIP
                  <input type="file" accept=".zip" name="archive" />
                </label>
                {names.map((k) => (
                  <label key={k}>
                    {k}
                    <textarea
                      value={value.files?.[k] || ""}
                      onChange={(e) =>
                        change("files", { ...value.files, [k]: e.target.value })
                      }
                    />
                  </label>
                ))}
                {value.files?.["index.html"] && (
                  <StaticPreview files={value.files} />
                )}
                <p>
                  HTML previews run in a sandbox. JSX is provided as source.
                </p>
              </>
            ) : (
              <p>
                {meta.tier_rebuild_required
                  ? "Rebuild pending: move source files between frontend/ and backend/premium/ and run npm run build to align the bundle with this tier."
                  : "Bundled asset: tier updates immediately in database and download API. Changing tier requires moving source files between frontend/ and backend/premium/ and running npm run build."}
              </p>
            )}
            {row.id && (
              <button
                type="button"
                onClick={async () =>
                  list((await request({ page: "versions", id: row.id })).rows)
                }
              >
                Show versions
              </button>
            )}
            {versions.map((v) => (
              <button
                key={v.revision}
                type="button"
                onClick={() => {
                  try {
                    const x = JSON.parse(v.data);
                    set({ ...value, ...x, ...x.meta });
                  } catch {
                    report("Version data unavailable.");
                  }
                }}
              >
                Load v{v.revision} · {v.created_at}
              </button>
            ))}
          </>
        )}
        {page === "categories" && (
          <>
            {field("name")}
            {field("position", "number")}
            {field("archived", "checkbox")}
          </>
        )}
        {page === "coupons" && (
          <>
            {field("code")}
            {field("kind", "text", ["percent", "fixed"])}
            {field("amount", "number")}
            {field("starts_at", "datetime-local")}
            {field("ends_at", "datetime-local")}
            {field("max_uses", "number")}
            {field("per_user", "number")}
            {field("enabled", "checkbox")}
          </>
        )}
        {page === "messages" && (
          <>
            <p>{row.original}</p>
            {field("body", "area")}
          </>
        )}
        {page === "settings" && (
          <>
            {[
              "name",
              "description",
              "contact",
              "social",
              "logo",
              "featured",
            ].map((k) => field(k))}
            {field("amount", "number")}
            {field("notifications", "checkbox")}
            {field("maintenance", "checkbox")}
          </>
        )}
        {error && <p role="alert">{error}</p>}
        <button className="accent">
          {action === "reply" ? "Send reply" : "Save changes"}
        </button>
      </form>
    </div>
  );
}
export default function Admin({ session = {} }) {
  const initial = new URLSearchParams(location.search).get("section");
  const [page, navigate] = useState(
      Object.hasOwn(sections, initial) ? initial : "overview",
    ),
    [dark, theme] = useState(false),
    [q, search] = useState(""),
    [offset, skip] = useState(0);
  const [data, set] = useState({}),
    [msg, notify] = useState(""),
    [edit, open] = useState(null),
    [version, refresh] = useState(0),
    [details, inspect] = useState(null);
  const [filter, refine] = useState({}),
    [global, find] = useState(""),
    [detailTab, pick] = useState("providers");
  function go(target, term = "", filters = {}) {
    navigate(target);
    search(term);
    find("");
    refine(filters);
    skip(0);
    open(null);
    inspect(null);
    notify("");
    set({});
    history.replaceState(null, "", "/admin?section=" + target);
    window.scrollTo(0, 0);
  }
  const params = {
    page: page === "organization" ? "settings" : page,
    q,
    offset,
    ...filter,
  };
  useEffect(() => {
    let active = true;
    set({});
    if (page === "mobile" || insights.includes(page)) return;
    const timer = setTimeout(
      () =>
        request(params)
          .then((d) => {
            if (active) set(d);
          })
          .catch((e) => notify(e.message)),
      180,
    );
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [page, q, offset, filter, version]);
  async function save(input, body = new FormData()) {
    body.set("payload", JSON.stringify(input));
    const result = await request(
      {},
      { method: "POST", headers: { "X-CSRF-Token": session.csrf }, body },
    );
    if (
      input.action === "resource" &&
      input.format === "component" &&
      page === "templates"
    )
      go("components");
    notify(result.warning || "Changes saved.");
    refresh((x) => x + 1);
  }
  function action(a, row, extra = {}) {
    const id = String(row.id);
    if (!confirm(title(a) + " · " + id + "?")) return;
    if(a==="agent-limit"){extra.limit=prompt("Lifetime free message allowance, including messages already used (default 3)");if(extra.limit===null)return;}
    if (a === "gift") extra.days = prompt("Access duration in days", "30");
    if (a === "delete")
      extra.confirm = prompt(
        "Type the user ID to permanently anonymize this account.",
      );
    save({ action: a, id, ...extra }).catch((e) => notify(e.message));
  }
  const rows = Array.isArray(data.rows) ? data.rows : [],
    keys = Object.keys(rows[0] || {}).filter(
      (k) => !["metadata", "position_", "body"].includes(k),
    );
  const editable = [
    "templates",
    "components",
    "coupons",
    "categories",
  ].includes(page);
  return (
    <main
      className={
        "ops console " +
        (page === "overview" ? "landing " : dark ? "night" : "")
      }
    >
      <Rail {...{ page, go, session, sections, title }} />
      {page === "overview" ? (
        <Overview
          {...{ go, session }}
          create={() => {
            go("templates");
            open({});
          }}
        />
      ) : (
        <div className="work">
          <header className="between">
            <button onClick={() => go("overview")}>Overview</button>
            <span className="crumb">Console / {title(page)}</span>
            <form
              className="global"
              onSubmit={(e) => {
                e.preventDefault();
                const key = Object.keys(sections).find(
                  (s) =>
                    global &&
                    title(s).toLowerCase().includes(global.toLowerCase()),
                );
                go(key || "users", key ? "" : global);
              }}
            >
              <Search />
              <input
                aria-label="Search console"
                placeholder="Find a section or user"
                value={global}
                onChange={(e) => find(e.target.value)}
              />
              {global && (
                <div>
                  {Object.keys(sections)
                    .filter((s) =>
                      title(s).toLowerCase().includes(global.toLowerCase()),
                    )
                    .map((s) => (
                      <button type="button" key={s} onClick={() => go(s)}>
                        {title(s)}
                      </button>
                    ))}
                  {["users", "templates", "components", "payments"].map(
                    (key) => (
                      <button
                        type="button"
                        key={key}
                        onClick={() => go(key, global)}
                      >
                        Search {title(key)} ↗
                      </button>
                    ),
                  )}
                </div>
              )}
            </form>
            <button
              aria-label="Notifications"
              onClick={() => go("notifications")}
            >
              <Bell />
            </button>
            <button aria-label="Switch theme" onClick={() => theme(!dark)}>
              {dark ? <Sun /> : <Moon />}
            </button>
            <a className="consoleLibrary" href="/?view=library">
              Library <ArrowUpRight />
            </a>
            <a className="person" aria-label="My account" href="/?view=account">
              {session.user?.name?.slice(0, 1)}
            </a>
          </header>
          <h1>{title(page)}</h1>
          {["templates", "components", "categories", "mobile"].includes(
            page,
          ) && (
            <nav className="tools" aria-label="Resource manager">
              {["templates", "components", "mobile", "categories"].map(
                (key) => (
                  <button
                    key={key}
                    aria-pressed={key === page}
                    onClick={() => go(key)}
                  >
                    {title(key)}
                  </button>
                ),
              )}
            </nav>
          )}
          {["settings", "logs", "integrations", "notifications"].includes(
            page,
          ) && (
            <nav className="tools" aria-label="Administration settings">
              {["settings", "integrations", "logs", "notifications"].map(
                (key) => (
                  <button
                    key={key}
                    aria-pressed={key === page}
                    onClick={() => go(key)}
                  >
                    {title(key)}
                  </button>
                ),
              )}
              <a href="/?view=account">
                Owner account <ArrowUpRight />
              </a>
            </nav>
          )}
          {["reports", "analytics"].includes(page) && (
            <div className="tools">
              <button
                onClick={() => go(page === "reports" ? "analytics" : "reports")}
              >
                {page === "reports" ? "Search analytics" : "All analytics"}{" "}
                <ArrowUpRight />
              </button>
            </div>
          )}
          {msg && (
            <button role="status" onClick={() => notify("")}>
              {msg} ×
            </button>
          )}
          {deskPages.includes(page) ? (
            <Desk key={page} {...{ page, data, save, skip, offset, go }} />
          ) : page === "organization" ? (
            <section>
              <h2>{data.settings?.name || "UI Forge"}</h2>
              <p>{data.settings?.description}</p>
              <p>{data.settings?.contact}</p>
              <p>{data.settings?.logo}</p>
              <button onClick={() => go("settings")}>Edit site details</button>
            </section>
          ) : insights.includes(page) ? (
            <Insights key={page} {...{ page, session, go }} />
          ) : page === "mobile" ? (
            <Mobile admin session={session} />
          ) : page === "integrations" ? (
            <Integrations {...{ data, session }} />
          ) : page === "billing" ? (
            <section>
              <h2>{data.mode} · 30-day access</h2>
              <p>
                Manual renewal. Reports show only the selected server
                environment.
              </p>
              {["payments", "subscriptions", "events"].map((s) => (
                <button
                  key={s}
                  onClick={() => {
                    go(s);
                    search("");
                    skip(0);
                  }}
                >
                  {title(s)} ↗
                </button>
              ))}
            </section>
          ) : page === "settings" ? (
            <button
              onClick={() => open({ ...data.settings, amount: data.amount })}
            >
              Edit site settings
            </button>
          ) : (
            <>
              <div className="tools">
                <Search />
                <input
                  placeholder="Search or filter by status"
                  value={q}
                  onChange={(e) => {
                    search(e.target.value);
                    skip(0);
                  }}
                />
                {editable && (
                  <button className="accent" onClick={() => open({})}>
                    <Plus /> Create
                  </button>
                )}
                {page === "users" &&
                  [
                    ["state", "active", "suspended", "deleted"],
                    ["tier", "free", "premium", "members"],
                  ].map(([k, ...opts]) => (
                    <select
                      aria-label={k}
                      key={k}
                      value={filter[k] || ""}
                      onChange={(e) => {
                        skip(0);
                        refine({ ...filter, [k]: e.target.value });
                      }}
                    >
                      <option value="">All {k}</option>
                      {opts.map((v) => (
                        <option key={v} value={v}>
                          {v === "members" ? "Active Premium members" : v}
                        </option>
                      ))}
                    </select>
                  ))}
                {page === "templates" && (
                  <select
                    aria-label="Format"
                    value={filter.format || ""}
                    onChange={(e) => {
                      skip(0);
                      refine({ format: e.target.value });
                    }}
                  >
                    <option value="">All formats</option>
                    <option>2d</option>
                    <option>3d</option>
                  </select>
                )}
                {["payments", "subscriptions", "events"].includes(page) && (
                  <strong>{data.mode} records</strong>
                )}
                {["payments", "subscriptions", "users"].includes(page) && (
                  <a
                    href={
                      "/api/admin?" + new URLSearchParams({ ...params, csv: 1 })
                    }
                  >
                    Export CSV
                  </a>
                )}
              </div>
              <section>
                <table>
                  <thead>
                    <tr>
                      <th>Actions</th>
                      {keys.map((k) => (
                        <th key={k}>{title(k)}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r, i) => (
                      <tr key={i}>
                        <td>
                          {editable && (
                            <button onClick={() => open(r)}>Edit</button>
                          )}
                          {["templates", "components"].includes(page) &&
                            r.status === "published" && (
                              <a
                                href={
                                  "/?view=library&focus=" +
                                  encodeURIComponent(r.id)
                                }
                              >
                                Preview
                              </a>
                            )}
                          {page === "users" && (
                            <>
                              <button
                                onClick={() =>
                                  request({ page: "detail", id: r.id })
                                    .then((d) => {
                                      pick("providers");
                                      inspect({ ...d, person: r });
                                    })
                                    .catch((e) => notify(e.message))
                                }
                              >
                                Details
                              </button>
                              <select
                                disabled={!!Number(r.is_owner)}
                                aria-label="Account action"
                                value=""
                                onChange={(e) => action(e.target.value, r)}
                              >
                                <option value="">Manage</option>
                                {[
                                  "suspend",
                                  "activate",
                                  "revoke",
                                  "agent-limit",
                                  "gift",
                                  "remove-gift",
                                  "delete",
                                ].map((x) => (
                                  <option key={x}>{x}</option>
                                ))}
                              </select>
                            </>
                          )}
                          {page === "messages" && (
                            <>
                              <button
                                onClick={() =>
                                  open({ ...r, original: r.body, body: "" })
                                }
                              >
                                Read / reply
                              </button>
                              {["read", "resolved", "archived"].map((state) => (
                                <button
                                  key={state}
                                  onClick={() =>
                                    action("message", r, { state })
                                  }
                                >
                                  {state}
                                </button>
                              ))}
                            </>
                          )}
                        </td>
                        {keys.map((k) => (
                          <td key={k}>
                            {k === "premium"
                              ? Number(r[k])
                                ? "Premium"
                                : "Free"
                              : String(r[k] ?? "—")}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
                {!rows.length && (
                  <p>{data.rows ? "No results." : "Loading…"}</p>
                )}
              </section>
              <div className="tools">
                <button disabled={!offset} onClick={() => skip(offset - 15)}>
                  Previous
                </button>
                {offset + 1} – {offset + rows.length} / {data.total || 0}
                <button
                  disabled={offset + 15 >= data.total}
                  onClick={() => skip(offset + 15)}
                >
                  Next
                </button>
              </div>
            </>
          )}
          {details && (
            <div className="drawer">
              <section className="detailPanel">
                <button onClick={() => inspect(null)}>Close</button>
                <h2>{details.person.name}</h2>
                <p>
                  {details.person.email} · {details.mode}
                </p>
                <div className="tools">
                  {[
                    "providers",
                    "subscriptions",
                    "payments",
                    "downloads",
                    "favorites",
                  ].map((k) => (
                    <button
                      key={k}
                      aria-pressed={detailTab === k}
                      onClick={() => pick(k)}
                    >
                      {title(k)}
                    </button>
                  ))}
                </div>
                <Records title={title(detailTab)} rows={details[detailTab]} />
              </section>
            </div>
          )}
          {edit && (
            <Editor {...{ page, row: edit, save }} close={() => open(null)} />
          )}
        </div>
      )}
    </main>
  );
}
