import React from "react";
export const targets = ["React", "HTML", "Tailwind", "Flutter", "CSS"];
export let csrf = "";
export async function api(path, data, signal) {
  const r = await fetch("/api/studio/" + path, {
    signal,
    ...(data
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json", "X-CSRF-Token": csrf },
          body: JSON.stringify(data),
        }
      : {}),
  });
  if (r.status === 401) {
    location.replace("/studio");
    throw Error("Session expired.");
  }
  if (r.ok && path === "send") return r;
  const value = await r.json();
  if (value.csrf && csrf && value.csrf !== csrf) {
    location.reload();
    throw Error("Session changed.");
  }
  if (value.csrf) csrf = value.csrf;
  if (!r.ok)
    throw Object.assign(Error(value.error || "Studio unavailable."), {
      upgrade: value.upgrade,
    });
  return value;
}
export function Btn({ icon: Icon, title, ...props }) {
  return (
    <button aria-label={title} title={title} {...props}>
      <Icon />
    </button>
  );
}
export const wrap =
  (notify) =>
  (fn) =>
  async (...args) => {
    try {
      await fn(...args);
    } catch (e) {
      if (e.name !== "AbortError") notify(e.message);
    }
  };
