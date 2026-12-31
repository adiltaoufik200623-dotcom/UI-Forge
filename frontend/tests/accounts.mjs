// Exercise an isolated PHP server and a temporary SQLite database, never the user's accounts.
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { mkdtemp, copyFile, cp, mkdir, writeFile, rm } from "node:fs/promises";
import path from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { randomUUID } from "node:crypto";
import { createServer } from "node:net";
const temporary = await mkdtemp(path.resolve(".account-tests-"));
const root = path.join(temporary, "backend");
const displayErrors = [];
let browser, server;
try {
  await mkdir(root);
  for (const f of [
    "auth.php",
    "billing.php","platform.php","public.php","accounts.php","admin.php","workspace.php","integrations.php","catalogue.php",
    "router.php","mobile.php","mobile-oauth.php","mobile-export.php",
    "store.php",
    "oauth.php",
    "catalog.json",
  ])
    await copyFile("../backend/" + f, root + "/" + f);
  await cp("../backend/vendor", root + "/vendor", { recursive: true });
  await mkdir(temporary + "/frontend/dist", { recursive: true });
  await cp("dist", temporary + "/frontend/dist", {recursive:true});
  const portProbe = createServer();
  await new Promise((resolve) => portProbe.listen(0, "127.0.0.1", resolve));
  const port = portProbe.address().port;
  await new Promise((resolve) => portProbe.close(resolve));
  const base = "http://127.0.0.1:" + port;
  server = spawn(
    process.env.PHP_PATH || "php",
    [
      "-S",
      "127.0.0.1:" + port,
      "-t",
      temporary + "/frontend/dist",
      root + "/router.php",
    ],
    {
      stdio: "ignore",
      // This fixture must never inherit a real database or OAuth credentials.
      env: { PATH: process.env.PATH, HOME: process.env.HOME, APP_ENV: "local" },
    },
  );
  for (let n = 0; n < 60; n++) {
    if (
      await fetch(base + "/api/auth/session")
        .then((r) => r.ok)
        .catch(() => false)
    )
      break;
    await sleep(100);
  }
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || undefined,
    args: ["--disable-webgl"],
  });
  const page = await browser.newPage({
    reducedMotion: "reduce",
    viewport: { width: 390, height: 844 },
  });
  page.setDefaultTimeout(30000);
  page.on("pageerror", (e) => displayErrors.push(e.message));
  const name = "UI Forge",
    email = "test-" + randomUUID() + "@example.com",
    password = randomUUID();
  await page.goto(base + "/?view=login");
  await page.getByRole("button", { name: "Sign up", exact: true }).click();
  assert.equal(
    await page.getByRole("button", { name: /Apple/ }).count(),
    0,
  );
  for (const provider of ["Google", "GitHub"]) {
    await page
      .getByRole("button", { name: "Sign up with " + provider })
      .click();
    assert.match(
      await page.getByRole("status").innerText(),
      new RegExp(provider),
    );
  }
  await page.locator("input[name=name]").fill(name);
  await page.locator("input[name=email]").fill(email);
  await page.locator("input[name=password]").fill(password);
  await page.getByLabel("Show password").click();
  assert.equal(
    await page.locator("input[name=password]").getAttribute("type"),
    "text",
  );
  await page.getByLabel("Hide password").click();
  const submit = () =>
    page
      .locator("form button[type=submit],form .access-submit")
      .first()
      .click();
  await submit();
  await page.locator(".signed").waitFor();
  assert.equal(await page.locator(".signed .access-sub").textContent(), email);
  await page.reload();
  await page.locator(".signed").waitFor();
  await page.getByRole("button", { name: "Log out" }).click();
  await page.locator("form").waitFor();
  const request = page.request;
  const session = async () =>
    (await request.get(base + "/api/auth/session")).json();
  assert.equal((await session()).user, null);
  await page.locator("input[name=email]").fill(email);
  await page.locator("input[name=password]").fill(password + "!");
  await submit();
  await page.getByRole("alert").waitFor();
  assert.match(await page.getByRole("alert").innerText(), /incorrect/);
  await page.locator("input[name=password]").fill(password);
  await submit();
  await page.locator(".signed").waitFor();
  await page.locator(".access-submit").click();
  await page.locator('.account-link[href$="?view=account"]').waitFor();
  await page.getByLabel("Save First Snow").click();
  await page.locator(".pin[aria-pressed=true]").first().waitFor();
  assert.deepEqual((await session()).favorites, ["3d-first-snow"]);
  await page.reload();
  await page.locator(".pin[aria-pressed=true]").first().waitFor();
  await page.getByRole("link", { name: "My account", exact: true }).click();
  await page.getByRole("button", { name: "Log out" }).click();
  await page.locator("form").waitFor();
  const call = (api, data, token) =>
    request.post(base + "/api/auth/" + api, {
      data,
      headers: { "X-CSRF-Token": token },
    });
  const headers = (await request.head(base)).headers();
  assert.match(headers["content-security-policy"], /script-src 'nonce-/);
  assert.equal(headers["x-content-type-options"], "nosniff");
  assert.equal(headers["x-frame-options"], "SAMEORIGIN");
  const info = await request.get(base + "/api/auth/session");
  assert.match(info.headers()["cache-control"], /no-store/);
  const cookie = (await page.context().cookies()).find(
    (x) => x.name === "uiforge_session",
  );
  assert.ok(cookie.httpOnly);
  assert.equal(cookie.sameSite, "Lax");
  assert.equal((await request.post(base + "/", { data: {} })).status(), 405);
  let csrf = (await session()).csrf;
  assert.equal(
    (await call("login", { payload: "x".repeat(8200) }, csrf)).status(),
    413,
  );
  assert.equal(
    (
      await request.post(base + "/api/auth/login", {
        data: {},
        headers: { "X-CSRF-Token": csrf, "Sec-Fetch-Site": "cross-site" },
      })
    ).status(),
    403,
  );
  assert.equal(
    (await call("signup", { name, email, password }, csrf)).status(),
    409,
  );
  assert.equal(
    (await call("signup", { name, email, password: "short" }, csrf)).status(),
    422,
  );
  assert.equal(
    (await call("signup", { name, email, password }, "")).status(),
    403,
  );
  assert.deepEqual((await session()).favorites, []);
  assert.equal(
    (await call("favorite", { item: 0, saved: true }, csrf)).status(),
    401,
  );
  let result = await call(
    "signup",
    { name, email: "second-" + email, password },
    csrf,
  );
  assert.equal(result.status(), 200);
  const second = await result.json();
  assert.deepEqual(second.favorites, []);
  assert.equal(
    (
      await call("favorite", { item: "unknown", saved: true }, second.csrf)
    ).status(),
    422,
  );
  assert.equal(
    (await call("favorite", { item: 0, saved: true }, csrf)).status(),
    403,
  );
  for (const saved of [true, true, false]) {
    const response = await call("favorite", { item: 0, saved }, second.csrf);
    assert.deepEqual((await response.json()).favorites, saved ? [0] : []);
  }
  for (const item of ["web-loud", "block-voucher"]) {
    const saved = await call("favorite", { item, saved: true }, second.csrf);
    assert.ok((await saved.json()).favorites.includes(item));
  }
  csrf = (await (await call("logout", {}, second.csrf)).json()).csrf;
  const back = await call("login", { email, password }, csrf);
  const original = await back.json();
  assert.deepEqual(original.favorites, ["3d-first-snow"]);
  csrf = (await (await call("logout", {}, original.csrf)).json()).csrf;
  console.log(
    "OK · headers, cookies, CSRF, request limits, favorite persistence and account isolation",
  );
  assert.deepEqual(displayErrors, []);
  console.log(
    "OK · email account, persistence, invalid login, logout, duplicate email and validation",
  );
  // Fake configuration: check redirects and cancellation without sending any request to a provider.
  await writeFile(
    root + "/config.local.php",
    `<?php
  $cfg=['id'=>'test-client','secret'=>'test-secret'];
  return ['url'=>'https://example.invalid','google'=>$cfg,'apple'=>$cfg,'github'=>$cfg];`,
  );
  const sources = {
    github: "github.com",
    google: "accounts.google.com",
  };
  for (const [provider, host] of Object.entries(sources)) {
    const r = await call("oauth", { provider }, csrf);
    assert.equal(r.status(), 200);
    const url = new URL((await r.json()).redirect);
    assert.equal(url.host, host);
    if(provider==="google")assert.equal(url.searchParams.get("nonce").length,64);
    const state = url.searchParams.get("state");
    assert.ok(state.length > 30);
    assert.ok(url.searchParams.has("code_challenge"));
    assert.equal(
      url.searchParams.get("redirect_uri"),
      "https://example.invalid/api/auth/callback/" + provider,
    );
    const callback = base + "/api/auth/callback/" + provider;
    function cancel(state) {
      const data = { state, error: "access_denied" };
      return request.get(callback, { params: data, maxRedirects: 0 });
    }
    assert.match((await cancel("bad")).headers().location, /expired/);
    assert.match((await cancel(state)).headers().location, /cancelled/);
    assert.match((await cancel(state)).headers().location, /expired/);
    assert.equal((await session()).user, null);
  }
  const apple = await call("oauth", { provider: "apple" }, csrf);
  assert.equal(apple.status(), 503);
  console.log(
    "OK · OAuth setup, state checks and cancellation for Google and GitHub; Apple removed",
  );
} finally {
  await browser?.close();
  server?.kill();
  await rm(temporary, { recursive: true, force: true });
}
