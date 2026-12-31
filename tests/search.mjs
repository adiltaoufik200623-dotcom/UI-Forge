import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
const offline = process.argv.includes("--offline");
const base = offline
  ? "http://127.0.0.1:3098/api/"
  : "http://127.0.0.1:3097/api/";
function client() {
  let cookie = "",
    csrf = "";
  return async (path, body, status = 200, token = csrf) => {
    const r = await fetch(base + path, {
      method: body ? "POST" : "GET",
      headers: {
        cookie,
        "Content-Type": "application/json",
        "X-CSRF-Token": token,
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    assert.equal(r.headers.get("x-forge-test"), "isolated");
    for (const c of r.headers.getSetCookie())
      if (c.startsWith("forge_test=")) cookie = c.split(";")[0];
    assert.equal(r.status, status, path + " " + r.status);
    const j = await r.json();
    csrf = j.csrf || csrf;
    return j;
  };
}
const a = client(),
  predict = "search",
  test = { description: "un bouton arrondi pour payer" };
await a(predict, test, 401);
const email = randomUUID() + "@example.invalid";
await a("auth/session");
await a("auth/signup", { name: "Reader", email, password: randomUUID() });
await a(predict, test, 403);
const token = JSON.parse(
  readFileSync("backend/var/testing/outbox.jsonl", "utf8")
    .split("\n")
    .find((l) => l.includes(email) && l.includes("view=verify")),
).link.split("#")[1];
await a("account/verify", { token });
await a("admin?page=teams", null, 403);
await a("admin", { action: "desk", section: "teams" }, 403);
await a(predict, test, 403, "bad");
await a(predict, { description: " " }, 422);
for (const q of ["zzzyyyxxx", "template de site web", "3d template"])
  assert.deepEqual((await a(predict, { description: q })).ids, []);
if (offline) {
  assert.deepEqual(await a(predict, test), { ids: [] });
  await a("mobile/state");
  console.log("OK fallback");
  process.exit();
}
for (const description of [
  "Un bouton arrondi pour effectuer un paiement",
  "Un formulaire de connexion avec email et mot de passe",
  "Une carte produit avec une image et un prix",
  "Une fenêtre de confirmation",
  "Un tableau avec pagination",
  "Un menu de navigation responsive",
  "Un bouton pour acheter maintenant",
  "Une navbar avec logo à gauche",
]) {
  for (const platform of ["web", "mobile"]) {
    const r = await a(predict, { platform, description });
    assert.deepEqual(Object.keys(r), ["ids"]);
    assert.ok(r.ids.length);
    console.log(platform, description, r.ids.slice(0, 3));
  }
}
