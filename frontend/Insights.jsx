import React, { useEffect, useState } from "react";
import {
  Users,
  Activity,
  Download,
  ScanSearch,
  Wallet,
  Bookmark,
  Layers,
  Boxes,
  UserPlus,
  Receipt,
  BadgeCheck,
  ChartNoAxesCombined,
  ArrowUpRight,
  RefreshCw,
} from "lucide-react";
import { api as intelligence } from "./search";
const percent = (n) => (n * 100).toFixed(1) + "%";
const date = (t) => new Date(t).toISOString().slice(0, 10);
const rate = (n, d) => (d ? percent(n / d) : "—");
const empty = <p className="quiet">No records for this period.</p>;
const definitions = [
  ["users", "Accounts", Users],
  ["revenue", "Revenue · MAD", Wallet],
  ["downloads", "Downloads", Download],
  ["searches", "Searches", ScanSearch],
  ["today", "New today", UserPlus],
  ["active", "Active · 7 days", Activity],
  ["premium", "Premium", BadgeCheck],
  ["favorites", "Favorites", Bookmark],
  ["templates", "Templates", Layers],
  ["components", "Components", Boxes],
  ["month", "Month · MAD", ChartNoAxesCombined],
  ["sales", "Paid orders", Receipt],
];
function Tiles({ items }) {
  return (
    <div className="insTiles">
      {items.map(([label, v, Icon]) => (
        <div key={label}>
          <span>
            {Icon && <Icon />}
            {label}
          </span>
          <strong>{v ?? "—"}</strong>
        </div>
      ))}
    </div>
  );
}
function Series({ rows, metric, title }) {
  const [point, select] = useState(null);
  const max = Math.max(1, ...rows.map((r) => +r[metric]));
  const values = rows.map((r, i) => [
    rows.length === 1 ? 300 : (600 * i) / (rows.length - 1),
    154 - (142 * r[metric]) / max,
  ]);
  const i = Math.min(point ?? rows.length - 1, rows.length - 1);
  const total = rows.reduce((s, r) => s + Number(r[metric]), 0);

  return (
    <div className="chart">
      <div className="chartHead">
        <b>{title}</b>
        <strong>
          {total.toLocaleString("en-US", { maximumFractionDigits: 2 })}
        </strong>
      </div>
      <div className="chartNote">
        {rows[i].day} · {rows[i][metric]}
      </div>
      <svg
        viewBox="0 0 600 166"
        preserveAspectRatio="none"
        role="slider"
        tabIndex={0}
        aria-label={title}
        aria-valuemin={0}
        aria-valuemax={rows.length - 1}
        aria-valuenow={i}
        aria-valuetext={rows[i].day + " " + rows[i][metric]}
        onKeyDown={(e) => {
          if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
            e.preventDefault();
            select(
              Math.max(
                0,
                Math.min(
                  rows.length - 1,
                  i + (e.key === "ArrowRight" ? 1 : -1),
                ),
              ),
            );
          }
        }}
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          select(
            Math.max(
              0,
              Math.round(((e.clientX - r.left) / r.width) * (rows.length - 1)),
            ),
          );
        }}
        onPointerLeave={() => select(null)}
      >
        {[12, 59, 106, 154].map((y) => (
          <path
            key={y}
            d={"M0 " + y + "H600"}
            stroke="var(--line)"
            strokeDasharray="4 4"
          />
        ))}
        <polygon
          fill="var(--accent)"
          opacity=".06"
          points={[[0, 154], ...values, [600, 154]].join(" ")}
        />
        <polyline
          points={values.join(" ")}
          fill="none"
          stroke="var(--accent)"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path
          d={"M" + values[i][0] + " 0V158"}
          stroke="#dd8849"
          strokeDasharray="4 5"
        />
        <circle
          cx={values[i][0]}
          cy={values[i][1]}
          r="5"
          fill="var(--accent)"
          stroke="white"
          strokeWidth="2"
        />
      </svg>
      <div className="chartHead quiet">
        <span>{rows[0].day}</span>
        {rows.length > 1 && <span>{rows.at(-1).day}</span>}
      </div>
    </div>
  );
}
function Bars({ title, rows, ratio = false }) {
  const max = ratio ? 1 : Math.max(1, ...rows.map((x) => x.n));
  return (
    <div className="chart">
      <h2>{title}</h2>
      {rows.length
        ? rows.map(({ label, n }) => (
            <div key={label} className="rankRow" title={label + " · " + n}>
              <span>{label}</span>
              <span className="meter">
                <i style={{ width: (n / max) * 100 + "%" }} />
              </span>
              <b>{ratio ? percent(n) : n}</b>
            </div>
          ))
        : empty}
    </div>
  );
}
export function Records({ title, rows }) {
  return (
    <div className="chart">
      <h2>{title}</h2>
      {rows?.length
        ? rows.map((row, i) => (
            <div className="insRow" key={i}>
              {Object.values(row).map((v, j) => (
                <span key={j}>{v ?? "—"}</span>
              ))}
            </div>
          ))
        : empty}
    </div>
  );
}
function Usage({ data }) {
  const { ml, series, categories } = data;
  return (
    <>
      <h2>Search analytics</h2>
      <p className="quiet">Component descriptions · recognized categories</p>
      <Tiles
        items={[
          ["Searches", ml.n],

          ["No matches", rate(ml.misses, ml.n)],
        ]}
      />
      <div className="insGrid">
        <Series rows={series} metric="searches" title="Searches" />
        <Bars title="Top categories" rows={categories} />
        <Series rows={series} metric="web" title="Web searches" />
        <Series rows={series} metric="mobile" title="Mobile searches" />
      </div>
    </>
  );
}
export default function Insights({ page, session, go }) {
  const [from, start] = useState(date(Date.now() - 29 * 86400000)),
    [to, end] = useState(date(Date.now())),
    [data, set] = useState(null),
    [error, fail] = useState(""),
    [rev, update] = useState(0),
    [expand, more] = useState(false);
  useEffect(() => {
    let current = true;
    set(null);
    fail("");
    intelligence(
      "admin/ml/statistics?" + new URLSearchParams({ from, to }),
      session,
    )
      .then((d) => {
        if (current) set(d);
      })
      .catch((e) => {
        if (current) fail(e.message);
      });
    return () => {
      current = false;
    };
  }, [page, from, to, rev]);
  return (
    <div className="insights">
      {data?.testing && (
        <small>Isolated test environment · ui_forge_test</small>
      )}
      <div className="tools">
        {[1, 7, 30, 90, 0].map((n) => (
          <button
            key={n}
            aria-pressed={
              to === date(Date.now()) &&
              from ===
                (n
                  ? date(Date.now() - (n - 1) * 86400000)
                  : to.slice(0, 4) + "-01-01")
            }
            onClick={() => {
              const now = date(Date.now());
              start(
                n
                  ? date(Date.now() - (n - 1) * 86400000)
                  : now.slice(0, 4) + "-01-01",
              );
              end(now);
            }}
          >
            {n === 1 ? "Today" : n ? n + "d" : "YTD"}
          </button>
        ))}
        <input
          aria-label="From"
          type="date"
          value={from}
          onChange={(e) => start(e.target.value)}
        />
        <input
          aria-label="Until"
          type="date"
          value={to}
          onChange={(e) => end(e.target.value)}
        />
        <button onClick={() => update(rev + 1)} aria-label="Refresh data">
          <RefreshCw />
        </button>
      </div>
      {error ? (
        <p role="alert">{error}</p>
      ) : !data ? (
        <div className="mlLoading">Loading…</div>
      ) : page === "analytics" ? (
        <Usage data={data} />
      ) : page === "notifications" ? (
        <>
          <Records title="Notifications" rows={data.notifications} />
          <button
            onClick={async () => {
              try {
                await intelligence("account/read", session, {});
                update(rev + 1);
              } catch (e) {
                fail(e.message);
              }
            }}
          >
            Mark all as read
          </button>
        </>
      ) : (
        <>
          <p className="quiet">
            Account and catalog totals · live payments only · charts follow the
            selected dates (UTC)
          </p>
          {data.totals.unpriced > 0 && (
            <p role="status">
              Orders missing a MAD price are excluded from revenue.
            </p>
          )}
          <Tiles
            items={definitions
              .slice(0, expand ? 12 : 4)
              .map(([key, name, icon]) => [
                name,
                Number(data.totals[key]).toLocaleString("en-US"),
                icon,
              ])}
          />
          <button onClick={() => more(!expand)}>
            {expand ? "Show fewer" : "All 12 indicators"}
          </button>
          <div className="insGrid">
            <Series rows={data.series} metric="users" title="Registrations" />
            <Series rows={data.series} metric="revenue" title="Revenue · MAD" />
            <Series rows={data.series} metric="downloads" title="Downloads" />
            <Bars
              title="Accounts · live plans & gifts"
              rows={[
                { label: "Free", n: data.totals.users - data.totals.premium },
                { label: "Premium", n: data.totals.premium },
              ]}
            />
            <Bars title="Top downloads" rows={data.ranks.components} />
            <Bars title="Top templates" rows={data.ranks.templates} />
            <Records title="Latest accounts" rows={data.recent.users} />
            <Records title="Live transactions" rows={data.recent.payments} />
            <Records title="Recent activity" rows={data.recent.activity} />
            <Records title="Security events" rows={data.recent.security} />
          </div>
          <Records
            title="Live orders · method, currency, status, count, amount"
            rows={data.methods}
          />
          <div className="tools">
            {["users", "payments", "integrations", "downloads"].map((p) => (
              <button key={p} onClick={() => go(p)}>
                {p}
                <ArrowUpRight />
              </button>
            ))}
          </div>
          <Usage data={data} />
        </>
      )}
    </div>
  );
}
