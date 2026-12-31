import { useState, useEffect } from "react";

const offline =
  "Account access needs the PHP server. You can still explore the library.";
async function api(action, payload, csrf) {
  let response, data;
  try {
    if (location.protocol === "file:") throw new Error();
    response = await fetch((action==="cancel-renewal"?"/api/billing/":"/api/auth/") + action, {
      credentials: "same-origin",
      cache: "no-store",
      method: payload ? "POST" : "GET",
      headers: payload
        ? { "Content-Type": "application/json", "X-CSRF-Token": csrf }
        : {},
      body: payload ? JSON.stringify(payload) : undefined,
    });
    data = await response.json();
  } catch {
    throw new Error(offline);
  }
  if (!response.ok) throw new Error(data.error || "Please try again.");
  return data;
}

export function useSession() {
  const [session, setSession] = useState({ loading: true });
  useEffect(() => {
    let active = true;
    function refresh() {
      api("session")
        .then((data) => {
          if (active) setSession(data);
        })
        .catch((error) => {
          if (active) setSession({ error: error.message });
        });
    }
    function restore(e) {
      if (e.persisted) refresh();
    }
    refresh();
    window.addEventListener("pageshow", restore);
    return () => {
      active = false;
      window.removeEventListener("pageshow", restore);
    };
  }, []);
  async function submit(action, payload = {}) {
    const next = await api(action, payload, session.csrf);
    if (next.redirect) {
      location.assign(next.redirect);
      return next;
    }
    setSession(next);
    return next;
  }
  return { ...session, submit };
}
