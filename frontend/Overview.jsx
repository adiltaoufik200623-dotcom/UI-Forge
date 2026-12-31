import React, { useEffect, useState } from "react";
import {
  House,
  Puzzle,
  Globe,
  EllipsisVertical,
  Settings,
  Plus,
  ArrowUpRight,
  Layers,
  ChartColumnIncreasing,
  Users,
  ChevronRight,
  TrendingUp,
  Check,
  Wallet,
  PanelsTopLeft,
  Smartphone,
  CreditCard,
  Download,
  Bell,
  ShieldCheck,
  BadgeCheck,
  UserPlus,
} from "lucide-react";
import architecture from "./websites/covers/ligne.webp?inline";
import studio from "./websites/covers/raw.webp?inline";
import travel from "./websites/covers/atlasguide.webp?inline";
import { api } from "./search";

const tabs = [
  ["overview", "Overview"],
  ["users", "Users"],
  ["templates", "Templates"],
  ["components", "Components"],
  ["mobile", "Mobile"],
  ["subscriptions", "Subscriptions"],
  ["payments", "Payments"],
  ["reports", "Analytics"],
];
const nav = [
  ["overview", "Dashboard", House],
  ["users", "Users", Users],
  ["templates", "Templates", PanelsTopLeft],
  ["components", "Components", Puzzle],
  ["mobile", "Mobile App", Smartphone],
  ["payments", "Payments", CreditCard],
  ["downloads", "Downloads", Download],
  ["reports", "Analytics", ChartColumnIncreasing],
  ["notifications", "Notifications", Bell],
  ["logs", "Security", ShieldCheck],
  ["settings", "Settings", Settings],
  ["all", "All sections", EllipsisVertical],
];
export function Rail({ page, go, session, sections, title }) {
  const [menu, set] = useState(false);
  useEffect(() => {
    if (!menu) return;
    const close = (e) => {
      if (!e.target.closest(".rail")) set(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [menu]);
  return (
    <nav
      className="rail"
      aria-label="Administration"
      onKeyDown={(e) => {
        if (e.key === "Escape") set(false);
      }}
    >
      <a href="/" aria-label="UI Forge" className="emblem">
        <svg viewBox="0 0 36 34" fill="currentColor" aria-hidden="true">
          <path d="M1 12 11 2h24L25 12ZM1 24l9.5-9.5H28L18.5 24ZM1 26.5h7L1 33.5Z" />
        </svg>
      </a>
      {nav.map(([key, label, Icon]) => (
        <button
          key={key}
          title={label}
          aria-label={label}
          aria-pressed={key === "all" ? menu : key === page}
          onClick={() => {
            if (key === "all") set(!menu);
            else {
              set(false);
              go(key);
            }
          }}
        >
          <Icon />
        </button>
      ))}
      <a className="accountDot" title="My account" href="/?view=account">
        {session.profile?.avatar ? (
          <img src="/api/avatar" alt="Account" />
        ) : (
          session.user.name?.slice(0, 1)
        )}
      </a>
      {menu && (
        <div className="railMenu">
          {Object.keys(sections).map((key) => (
            <button
              key={key}
              onClick={() => {
                set(false);
                go(key);
              }}
            >
              {title(key)}
            </button>
          ))}
        </div>
      )}
    </nav>
  );
}
const day = (d) => new Date(d).toISOString().slice(0, 10);
const sum = (rows, k) => rows.reduce((n, r) => n + Number(r[k] || 0), 0);
const periods = {
  1: "Today",
  7: "7 days",
  30: "30 days",
  90: "90 days",
  year: "This year",
  last: "Last year",
  custom: "Custom",
};
function range(period, custom) {
  const today = day(Date.now()),
    y = +today.slice(0, 4);
  if (period === "custom") return custom;
  if (period === "last") return [y - 1 + "-01-01", y - 1 + "-12-31"];
  return [
    period === "year"
      ? y + "-01-01"
      : day(Date.now() - (Number(period) - 1) * 86400000),
    today,
  ];
}
function groups(rows) {
  const count = Math.min(8, rows.length);
  return Array.from({ length: count }, (_, i) =>
    rows.slice(
      Math.floor((i * rows.length) / count),
      Math.floor(((i + 1) * rows.length) / count),
    ),
  );
}
const number = (v, money = false) =>
  Number(v).toLocaleString("en-US", { maximumFractionDigits: money ? 2 : 0 });
function Counter({ money = false, data, go }) {
  const [info, toggle] = useState(false);
  const rows = data?.series || [];
  const label = money ? "Total Revenue" : "Total Users";
  const key = money ? "revenue" : "users";
  const now = sum(rows, key),
    before = Number(data?.previous[key]);
  const missing = money && (sum(rows, "unpriced") || data?.previous.unpriced);
  const value = money && data?.totals.unpriced ? null : data?.totals[key];
  const delta = before > 0 && !missing ? ((now - before) * 100) / before : null;
  const change =
    delta == null
      ? "—"
      : delta.toLocaleString("en-US", {
          signDisplay: "exceptZero",
          maximumFractionDigits: 1,
        }) + "%";
  const period = money ? "Live sales in MAD" : "New registrations";
  const hint = !data
    ? "Waiting for data"
    : missing
      ? "Some orders have no recorded MAD price."
      : period +
        " · " +
        number(now, money) +
        " vs " +
        number(before, money) +
        " in the previous " +
        rows.length +
        (rows.length === 1 ? " day." : " days.") +
        (before === 0 ? " No percentage base." : "");
  const bars = groups(rows).map((group) => sum(group, key));
  const peak = Math.max(1, ...bars);
  return (
    <div className={"counter " + (money ? "revenueCard" : "")}>
      <div className="metricTop">
        <i>{money ? <Wallet /> : <Users />}</i>
        {label}
        <button
          aria-label={label + " details"}
          aria-expanded={info}
          onClick={() => toggle(!info)}
        >
          <EllipsisVertical />
        </button>
      </div>
      <div className="countLine">
        <span title={value == null ? "" : number(value, money)}>
          {value == null
            ? "—"
            : Number(value).toLocaleString("en-US", {
                notation: value >= 10000 ? "compact" : "standard",
                maximumFractionDigits: money ? 2 : 1,
              })}
        </span>
        {money && <em>MAD</em>}
        <small title={hint} aria-label={hint}>
          {change}
        </small>
      </div>
      <span className="countMeta">
        {!data
          ? "…"
          : money
            ? data.totals.unpriced
              ? "Incomplete MAD history"
              : number(data.totals.subscriptions) + " active Premium plans"
            : "+" + number(now) + " new registrations"}
      </span>
      <div className="strips" aria-label={period}>
        {bars.map((n, i) => (
          <div key={i} title={period + " · " + number(n, money)}>
            {n > 0 && <b style={{ height: (n * 100) / peak + "%" }} />}
          </div>
        ))}
      </div>
      {info && (
        <div className="counterInfo">
          {hint}
          <button onClick={() => go(money ? "payments" : "users")}>
            View records <ChevronRight />
          </button>
        </div>
      )}
    </div>
  );
}
function ActivityBar({ height, fill, dot }) {
  const h = Math.max(1, height);
  return (
    <g>
      <rect y={330 - h} width="52" height={h} rx="26" fill={fill} />
      {h > 16 && (
        <circle
          cx="26"
          cy={330 - h + Math.min(26, h / 2)}
          r={Math.min(9, h / 4)}
          fill={dot}
        />
      )}
    </g>
  );
}
function Statistics({ rows, period, select, custom, change, error }) {
  const [metric, choose] = useState("downloads");
  const metrics = {
    downloads: [
      "Downloads",
      "Total Downloads",
      "Mobile Downloads",
      "mobileDownloads",
    ],
    users: ["Registrations", "New users"],
    revenue: ["Revenue", "Live sales · MAD"],
    active: ["Active users", "Latest session per user"],
    premium: ["Premium subscriptions", "Paid plans started"],
    favorites: ["Favorites", "New additions since tracking began"],
    searches: [
      "Web & mobile activity",
      "All searches",
      "Mobile searches",
      "mobile",
    ],
  };
  const [, main, secondary, secondKey] = metrics[metric];
  const series = groups(rows).map((group) => ({
    date: group[0].day,
    last: group.at(-1).day,
    total: sum(group, metric),
    d: secondKey ? sum(group, secondKey) : 0,
  }));
  const peak = Math.max(1, ...series.map((r) => r.total));
  return (
    <div className="statistics">
      <div className="statHead">
        <i>
          <ChartColumnIncreasing />
        </i>
        <span>Statistics</span>
        <div className="legend">
          <label>
            <b />
            {main}
          </label>
          {secondary && (
            <label>
              <b />
              {secondary}
            </label>
          )}
        </div>
        <select
          aria-label="Statistic"
          value={metric}
          onChange={(e) => choose(e.target.value)}
        >
          {Object.entries(metrics).map(([key, [name]]) => (
            <option key={key} value={key}>
              {name}
            </option>
          ))}
        </select>
        <select
          aria-label="Period"
          value={period}
          onChange={(e) => select(e.target.value)}
        >
          {Object.entries(periods).map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
      </div>
      {period === "custom" && (
        <div className="dates">
          {custom.map((d, i) => (
            <input
              key={i}
              aria-label={i ? "To" : "From"}
              type="date"
              value={d}
              onChange={(e) =>
                change(custom.map((x, j) => (j === i ? e.target.value : x)))
              }
            />
          ))}
        </div>
      )}
      {metric === "revenue" && sum(rows, "unpriced") > 0 ? (
        <p role="alert">
          MAD prices are missing for some orders in this period.
        </p>
      ) : error ? (
        <p role="alert">{error}</p>
      ) : !rows.length ? (
        <p role="status">Loading…</p>
      ) : (
        <div className="plot">
          <div className="scale">
            {Array.from({ length: 6 }, (_, i) => (
              <span key={i}>{Number(((peak * (5 - i)) / 5).toFixed(1))}</span>
            ))}
          </div>
          {series.map((r) => {
            const label =
              r.date +
              (r.last === r.date ? "" : " – " + r.last) +
              " · " +
              main +
              " " +
              number(r.total, metric === "revenue") +
              (secondary ? " · " + secondary + " " + number(r.d) : "") +
              (metric === "searches"
                ? " · Web searches " + number(r.total - r.d)
                : "");
            return (
              <div
                tabIndex={0}
                role="img"
                aria-label={label}
                className="plotCol"
                key={r.date}
              >
                <svg
                  className="activityBar"
                  aria-hidden="true"
                  viewBox="0 0 52 330"
                  preserveAspectRatio="none"
                >
                  {r.total === 0 ? (
                    <>
                      <rect
                        x="1"
                        y="1"
                        width="50"
                        height="328"
                        rx="25"
                        fill="none"
                        stroke="#a39e97"
                        strokeDasharray="4 5"
                      />
                      <circle cx="26" cy="26" r="9" fill="#a39e97" />
                    </>
                  ) : (
                    <>
                      <ActivityBar
                        height={(r.total * 330) / peak}
                        fill="var(--charcoal)"
                        dot="white"
                      />
                      {r.d > 0 && (
                        <ActivityBar
                          height={(r.d * 330) / peak}
                          fill="var(--fire)"
                          dot="var(--charcoal)"
                        />
                      )}
                    </>
                  )}
                </svg>
                <span>
                  {new Date(r.date).toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "short",
                    timeZone: "UTC",
                  })}
                </span>
                <output>{label}</output>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
export default function Overview({ go, session, create }) {
  const [agent,setAgent]=useState(null);
  useEffect(()=>{api("admin?page=agent",session).then(setAgent).catch(()=>setAgent(null))},[session.csrf]);
  const [period, select] = useState("7"),
    [custom, change] = useState(range("30")),
    [data, set] = useState(null),
    [error, fail] = useState("");
  const [from, to] = range(period, custom);
  useEffect(() => {
    const c = new AbortController();
    fail("");
    set(null);
    if (!from || !to || from > to) {
      fail("Choose a valid range.");
      return;
    }
    api(
      "admin/ml/statistics?" + new URLSearchParams({ from, to }),
      session,
      null,
      c.signal,
    )
      .then((d) => {
        if (!c.signal.aborted) set(d);
      })
      .catch((e) => {
        if (!c.signal.aborted) fail(e.message);
      });
    return () => c.abort();
  }, [from, to, session.csrf]);
  const rows = data?.series || [],
    latest = data?.latest;
  const payment = latest?.payment;
  const links = [
    ["website", "Website", Globe, null, "/"],
    ["app", "Mobile App", Smartphone, null, "/mobile/"],
    [
      "users",
      "Recent Users",
      UserPlus,
      latest?.user?.name || "No accounts yet",
    ],
    [
      "downloads",
      "Latest Downloads",
      Download,
      latest?.download?.name || "No downloads yet",
    ],
    [
      "members",
      "Premium Members",
      BadgeCheck,
      number(data?.totals.premium || 0) + " active members",
    ],
    [
      "payments",
      "Recent Payments",
      CreditCard,
      payment
        ? payment.amount + " " + payment.currency + " · " + payment.status
        : "No live payments yet",
    ],
  ];
  return (
    <div className="board">
      <div className="boardHead">
        <h1>
          Manage{" "}
          <i>
            <Settings />
          </i>{" "}
          Your
          <br />
          UI Forge{" "}
          <i>
            <Layers />
          </i>{" "}
          Platform
        </h1>
        {agent && (
          <details className="agentStats">
            <summary>UI Forge Agent · {agent.messages} messages</summary>
            <div>
              {agent.exhausted || 0} at limit · {agent.active || 0} active Premium
              <br />
              Free to Premium {Number(agent.cohort)
                ? (100 * agent.converted / agent.cohort).toFixed(1) + "%"
                : "—"} ({agent.converted || 0}/{agent.cohort || 0} free users
              with a subsequent active paid plan)
            </div>
          </details>
        )}
        <button
          aria-label="Notifications"
          title="Notifications"
          onClick={() => go("notifications")}
        >
          <Bell />
        </button>
        <button
          title="Settings"
          aria-label="Settings"
          onClick={() => go("settings")}
        >
          <Settings />
        </button>
        <button onClick={create}>
          <Plus /> Add New Resource
        </button>
      </div>
      <div className="boardBody">
        <div className="boardMain">
          <div className="pills">
            {tabs.map(([k, l]) => (
              <button
                key={k}
                aria-current={k === "overview" ? "page" : undefined}
                onClick={() => go(k)}
              >
                {l}
              </button>
            ))}
          </div>
          <div className="featureRow">
            <Counter data={data} go={go} />
            <Counter money data={data} go={go} />
            <div className="resourcePhoto">
              <div className="coverStack" aria-hidden="true">
                {[studio, architecture, travel].map((src) => (
                  <img key={src} src={src} alt="" />
                ))}
              </div>
              <div>
                Manage your
                <br />
                UI library <TrendingUp />
              </div>
              <button onClick={() => go("templates")}>
                View Resources <ChevronRight />
              </button>
            </div>
          </div>
          <Statistics {...{ rows, period, select, custom, change, error }} />
        </div>
        <div className="boardLinks">
          {links.map(([page, label, Icon, note, href]) => {
            const Tag = href ? "a" : "button";
            const detail = data ? note : error ? "Unavailable" : "Loading…";
            return (
              <Tag
                key={page}
                {...(href
                  ? { href, target: "_blank", rel: "noopener noreferrer" }
                  : {
                      onClick: () =>
                        page === "members"
                          ? go("users", "", { tier: "members" })
                          : go(page),
                    })}
              >
                <i>
                  <Icon />
                </i>
                {!href && <ArrowUpRight />}
                <span>{label}</span>
                {!href && <small title={detail}>{detail}</small>}
              </Tag>
            );
          })}
        </div>
      </div>
    </div>
  );
}
export function Desk({ page, data, save, skip, offset, go }) {
  const [entry, edit] = useState(null),
    [error, fail] = useState("");
  const team = page === "teams",
    rules = page === "rules";
  const kinds = team
    ? ["reader", "editor", "support"]
    : ["publication", "expiration", "support"];
  return (
    <div className="desk">
      {team && (
        <p>
          Prepare invitations and proposed roles. Reader · view, editor ·
          catalog, support · inbox. No email is sent and no access is granted.
        </p>
      )}
      {rules && (
        <p>
          Active rules count drafts, unread messages or live subscriptions
          nearing expiry when you open this page. Review before acting.
        </p>
      )}
      {page === "help" && (
        <button onClick={() => go("messages")}>Support inbox</button>
      )}
      {Object.entries(data.queue || {}).map(([key, count]) => (
        <button
          key={key}
          onClick={() =>
            go(
              {
                support: "messages",
                publication: "templates",
                expiration: "subscriptions",
              }[key],
            )
          }
        >
          {key} · {count} to review
        </button>
      ))}
      <button className="accent" onClick={() => edit({})}>
        <Plus />
        {team
          ? "Prepare invitation"
          : rules
            ? "Create review rule"
            : "New entry"}
      </button>
      {data.rows?.length === 0 && <p>No entries yet.</p>}
      {data.rows?.map((r) => (
        <section key={r.id}>
          <h2>{r.title}</h2>
          <p>{r.text}</p>
          <p>{[r.email, r.kind, r.state].filter(Boolean).join(" · ")}</p>
          <button onClick={() => edit(r)}>Edit</button>
        </section>
      ))}
      {offset > 0 && (
        <button onClick={() => skip(offset - 20)}>Previous</button>
      )}
      {data.more && <button onClick={() => skip(offset + 20)}>Next</button>}
      {entry && (
        <div className="drawer">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const body = Object.fromEntries(new FormData(e.currentTarget));
              if (!confirm("Save this entry?")) return;
              try {
                await save({
                  ...body,
                  action: "desk",
                  section: page,
                  id: entry.id || "",
                });
                edit(null);
              } catch (e) {
                fail(e.message);
              }
            }}
          >
            <button type="button" onClick={() => edit(null)}>
              Close
            </button>
            <label>
              Title
              <input
                required
                name="title"
                maxLength={140}
                defaultValue={entry.title}
              />
            </label>
            {team && (
              <label>
                Email
                <input
                  type="email"
                  name="email"
                  required
                  defaultValue={entry.email}
                />
              </label>
            )}
            {(team || rules) && (
              <label>
                {team ? "Proposed role" : "Review"}
                <select name="kind" defaultValue={entry.kind}>
                  {kinds.map((k) => (
                    <option key={k}>{k}</option>
                  ))}
                </select>
              </label>
            )}
            {rules && (
              <label>
                Expiry window in days
                <input
                  name="days"
                  type="number"
                  min="1"
                  max="90"
                  defaultValue={entry.days || 7}
                />
              </label>
            )}
            <label>
              Content
              <textarea
                name="text"
                maxLength={4000}
                defaultValue={entry.text}
              />
            </label>
            <label>
              Status
              <select name="state" defaultValue={entry.state}>
                {["draft", "active", "archived"].map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </label>
            <p>Internal records only.</p>
            {error && <p role="alert">{error}</p>}
            <button className="accent">
              <Check /> Save
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
