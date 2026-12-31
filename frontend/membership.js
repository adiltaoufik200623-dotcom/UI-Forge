export const requested = new URLSearchParams(globalThis.location?.search).get("item") || "";
export function destination(item, signed, active) {
  const id = encodeURIComponent(item || "");
  if (active) return "/api/premium?view=library&item=" + id;
  return "/?view=" + (signed ? "checkout" : "login") + "&plan=premium&item=" + id;
}
export async function billing(action, data, csrf) {
  const response = await fetch("/api/billing/" + action, {
    method: "POST", headers: { "Content-Type": "application/json", "X-CSRF-Token": csrf },
    body: JSON.stringify(data),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "Please try again.");
  return result;
}
export async function authorizeExport(items) {
  const locked = items.find(x => x.locked);
  if (location.protocol === "file:") {
    if (locked) alert("Open UI Forge online to unlock Premium.");
    return !items.some(x => x.premium);
  }
  try {
    const session = await (await fetch("/api/auth/session")).json();
    if (locked || (items.some(x=>x.premium) && !session.subscription)) {
      location.assign(destination((locked || items.find(x=>x.premium)).id, session.user, session.subscription));
      return false;
    }
    if (session.user) await billing("downloads", {items:items.map(x=>String(x.id))}, session.csrf);
    return true;
  } catch {
    if (!items.some(x=>x.premium)) return true;
    alert("Could not verify access. Please sign in again.");
    return false;
  }
}
