import { chromium } from "playwright";
import { randomUUID } from "node:crypto";
import { readFileSync, mkdirSync } from "node:fs";

import assert from "node:assert/strict";
const baseURL = "http://127.0.0.1:3097";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ["--enable-unsafe-swiftshader"],
});
const shots = (process.env.B || "../backend/var/testing") + "/shots";
mkdirSync(shots, { recursive: true });
async function reader() {
  const ctx = await browser.newContext({
    baseURL,
    viewport: { width: 1440, height: 900 },
  });
  let csrf = "";
  async function api(path, data, status = 200, token = csrf) {
    const r = await ctx.request.fetch("/api/" + path, {
      method: data ? "POST" : "GET",
      data,
      headers: { "X-CSRF-Token": token },
    });
    assert.equal(r.headers()["x-forge-test"], "isolated");
    if (r.status() !== status)
      throw Error(
        path + " " + r.status() + " " + (await r.text()).slice(0, 110),
      );
    if (r.headers()["content-type"] === "application/zip") return r.body();
    const j = await r.json();
    csrf = j.csrf || csrf;
    return j;
  }
  await api("studio/state", null, 401);
  await api("auth/session");
  const email = randomUUID() + "@example.invalid",
    password = randomUUID();
  await api("auth/signup", { email, password, name: "Reader" });
  await api("studio/state", null, 403);
  const token = JSON.parse(
    readFileSync("../backend/var/testing/outbox.jsonl", "utf8")
      .trim()
      .split("\n")
      .reverse()
      .find((x) => x.includes(email) && x.includes("view=verify")),
  ).link.split("#")[1];
  await api("account/verify", { token });
  return { ctx, api: (path, ...args) => api("studio/" + path, ...args) };
}
const sizes = [
  [320, 568],
  [375, 667],
  [390, 844],
  [430, 932],
  [768, 1024],
  [1366, 768],
  [1440, 900],
  [1920, 1080],
];

export { reader, browser, sizes, shots };
