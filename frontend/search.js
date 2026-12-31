import { useState, useEffect } from "react";

export const fold = (value) =>
  String(value ?? "")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");

export async function api(path, session, body, signal) {
  const r = await fetch("/api/" + path, {
    method: body ? "POST" : "GET",
    cache: "no-store",
    signal,
    headers: {
      "Content-Type": "application/json",
      "X-CSRF-Token": session.csrf,
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await r.json();
  if (!r.ok) throw Error(data.error || "Request failed");
  return data;
}

export function useSearch(query, items, enabled, session) {
  const q = fold(query);
  const [remote, set] = useState(null);
  const csrf = session.csrf;
  const eligible =
    enabled &&
    !!session.profile?.verified_at &&
    q.length <= 500 &&
    (q.includes(" ") ||
      /^(bouton|carte|formulaire|modale|navigation|tableau)$/.test(q)) &&
    !items.some(
      (x) =>
        fold(x.name) === q || ((x.web || x.slug) && fold(x.name).includes(q)),
    );
  useEffect(() => {
    if (!eligible) {
      set(null);
      return;
    }
    const ctl = new AbortController();
    const timer = setTimeout(async () => {
      let ids = [];
      try {
        ({ ids } = await api(
          "search",
          { csrf },
          { description: q, platform: "web" },
          ctl.signal,
        ));
      } catch {}
      if (!ctl.signal.aborted) set({ q, csrf, ids });
    }, 300);
    return () => {
      clearTimeout(timer);
      ctl.abort();
    };
  }, [q, eligible, csrf]);
  const pending = eligible && (remote?.q !== q || remote?.csrf !== csrf);
  const ids = eligible && !pending ? remote.ids : [];
  const words = q.split(" ");
  function score(x) {
    if (!q) return 1;
    const title = fold(x.name);
    if (title === q) return 10000;
    if (title.includes(q)) return 5000;
    const hay = fold(
      [
        x.name,
        x.type,
        x.kind,
        x.summary,
        x.tags,
        x.ref,
        x.web ? "2d web react" : x.slug ? "3d three.js react" : "react jsx",
      ].join(" "),
    );
    if (hay.includes(q)) return 3000;
    if (words.every((w) => hay.includes(w))) return 2000;
    const i = ids.indexOf(String(x.id));
    return i < 0 ? 0 : 1000 - i;
  }
  return {
    pending,
    rank: (rows) =>
      !q
        ? rows
        : rows
            .map((x) => [x, score(x)])
            .filter(([, n]) => n)
            .sort((a, b) => b[1] - a[1])
            .map(([x]) => x),
  };
}
