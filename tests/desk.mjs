import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
const base = "http://127.0.0.1:3097";
let csrf = "",
  cookie = "";
async function request(path, body, status = 200) {
  const form = path === "/api/admin";
  const response = await fetch(base + path, {
    method: body ? "POST" : "GET",
    redirect: "manual",
    headers: {
      cookie,
      "Content-Type": form
        ? "application/x-www-form-urlencoded"
        : "application/json",
      "X-CSRF-Token": csrf,
    },
    body: form
      ? new URLSearchParams({ payload: JSON.stringify(body) })
      : body
        ? JSON.stringify(body)
        : undefined,
  });
  assert.equal(response.headers.get("x-forge-test"), "isolated");
  for (const c of response.headers.getSetCookie())
    if (c.startsWith("forge_test=")) cookie = c.split(";")[0];
  assert.equal(response.status, status, path);
  if (status !== 200) return;
  if (response.headers.get("Content-Type").includes("text/csv"))
    return response.text();
  const data = await response.json();
  csrf = data.csrf || csrf;
  return data;
}
for (const path of [
  "/machine-learning/model.json",
  "/machine-learning/metrics.json",
  "/machine-learning/uiforge_composants.csv",
  "/machine-learning/UIForge-ML.html",
  "/mobile/model.json",
  "/backend/var/ml-history.jsonl",
])
  await request(path, null, 404);
await request("/api/auth/session");
const [email, password] = JSON.parse(
  execFileSync("php", ["tests/owner-fixture.php"], {
    env: { ...process.env, APP_ENV: "testing" },
  }),
);
await request("/api/auth/login", { email, password });
for (const section of [
  "teams",
  "academy",
  "help",
  "partners",
  "blog",
  "cases",
  "rules",
]) {
  const body = {
    section,
    action: "desk",
    title: "QA " + section,
    text: "Preview",
    state: "active",
    kind: section === "teams" ? "reader" : "publication",
    email: "reader@example.invalid",
    days: "7",
  };
  const { id } = await request("/api/admin", body);
  const result = await request("/api/admin?page=" + section);
  assert.ok(result.rows.some((r) => r.id === id && r.title === body.title));
  if (section === "rules") assert.ok(Number(result.queue.publication) >= 0);
  await request("/api/admin", { ...body, id, state: "archived" });
  await request("/api/admin", { ...body, id: "public" }, 422);
}
await request(
  "/api/admin",
  {
    section: "teams",
    action: "desk",
    title: "Test",
    state: "active",
    kind: "owner",
    email: "qa@example.invalid",
  },
  422,
);
console.log(
  "OK internal records, review counters, archive, protected keys and roles",
);
