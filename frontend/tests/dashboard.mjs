import { chromium } from "playwright";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
const baseURL = "http://127.0.0.1:3097",
  shots = process.env.SHOTS;
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ["--disable-webgl"],
});
const ctx = await browser.newContext({
  baseURL,
  viewport: { width: 1280, height: 800 },
  reducedMotion: "reduce",
});
const page = await ctx.newPage(),
  errors = [];
page.setDefaultTimeout(14000);
page.on("pageerror", (e) => errors.push(e.message));
page.on("response", (r) => {
  if (r.status() >= 400) errors.push([new URL(r.url()).pathname, r.status()]);
});
const btn = (root, name) => root.getByRole("button", { name, exact: true });
const rail = page.locator(".rail"),
  board = page.locator(".board");
const ready = () => page.locator(".plotCol").first().waitFor();
const goBack = async () => {
  await btn(rail, "Dashboard").click();
  await ready();
};
const shot = async (name) => {
  if (shots) await page.screenshot({ path: shots + "/" + name + ".png" });
};
try {
  const r = await ctx.request.get("/api/auth/session");
  assert.equal(r.headers()["x-forge-test"], "isolated");
  const [email, password] = JSON.parse(
    execFileSync("php", ["tests/owner-fixture.php"], {
      cwd: fileURLToPath(new URL("../../", import.meta.url)),
      env: { ...process.env, APP_ENV: "testing" },
    }),
  );
  const login = await ctx.request.post("/api/auth/login", {
    headers: { "X-CSRF-Token": (await r.json()).csrf },
    data: { email, password },
  });
  assert.equal((await login.json()).admin, true);
  await page.goto("/admin");
  await ready();
  const widths = [
    [1152, 720],
    [1280, 674],
    [1280, 800],
    [1366, 768],
    [1440, 900],
    [1920, 1080],
    [2304, 1440],
    [2560, 1440],
  ];
  for (const [width, height] of widths) {
    await page.setViewportSize({ width, height });
    const dims = await page.evaluate(() => [
      document.documentElement.scrollWidth,
      document.documentElement.scrollHeight,
      ...[".board", ".statistics", ".boardLinks", ".rail"].map((q) =>
        Math.round(document.querySelector(q).getBoundingClientRect().bottom),
      ),
    ]);
    console.log(width, height, dims);
    assert.ok(dims[0] <= width + 1);
    if (height >= 674)
      assert.ok(
        dims[1] <= height + 1,
        "Desktop must fit " + width + " × " + height,
      );
    if (width === 1280 || width === 1920)
      await shot("desktop" + width + "x" + height);
  }
  await page.setViewportSize({ width: 1280, height: 800 });
  for (const n of ["1", "7", "30", "90", "year", "last", "custom"]) {
    await page.getByLabel("Period", { exact: true }).selectOption(n);
    await ready();
    assert.ok((await page.locator(".plotCol").count()) <= 8);
  }
  await page.getByLabel("From", { exact: true }).fill("2026-01-01");
  await page.getByLabel("To", { exact: true }).fill("2026-01-02");
  await ready();
  assert.equal(await page.locator(".plotCol").count(), 2);
  await page.getByLabel("Period", { exact: true }).selectOption("7");
  await ready();
  for (const key of [
    "downloads",
    "users",
    "revenue",
    "active",
    "premium",
    "favorites",
    "searches",
  ]) {
    await page.getByLabel("Statistic", { exact: true }).selectOption(key);
    await page.locator(".plotCol").last().focus();
    await page.locator("output:visible").first().waitFor();
    assert.doesNotMatch(
      await page.locator("output:visible").first().innerText(),
      /NaN|undefined/,
    );
  }
  console.log("OK · chart metrics and periods");
  for (const name of ["Total Users", "Total Revenue"]) {
    await btn(board, name + " details").click();
    await btn(board, "View records").click();
    await page.locator(".work table").waitFor();
    await goBack();
  }
  for (const [name, path] of [
    ["Website", "/"],
    ["Mobile App", "/mobile/"],
  ]) {
    const opened = ctx.waitForEvent("page");
    await board.getByRole("link", { name, exact: true }).click();
    const tab = await opened;
    await tab.waitForURL(baseURL + path);
    await tab.close();
  }
  for (const [idx, key] of [
    "users",
    "downloads",
    "users",
    "payments",
  ].entries()) {
    await board.locator(".boardLinks button").nth(idx).click();
    await page.locator(".work table").waitFor();
    assert.ok(page.url().endsWith("section=" + key));
    if (idx === 2)
      assert.equal(await page.getByLabel("tier").inputValue(), "members");
    await goBack();
  }
  await btn(board, "View Resources").click();
  await page.getByLabel("Resource manager").waitFor();
  await btn(page.getByLabel("Resource manager"), "React components").click();
  await page.locator(".work table").waitFor();
  await goBack();
  await btn(board, "Add New Resource").click();
  await page.locator(".drawer form").waitFor();
  const drawer = page.locator(".drawer form");
  await drawer
    .getByRole("combobox", { name: "Format" })
    .selectOption("component");
  const categories = await (
    await ctx.request.get("/api/admin?page=categories")
  ).json();
  const name = "Dashboard draft " + Date.now();
  await drawer.getByLabel("Name", { exact: true }).fill(name);
  await drawer
    .getByLabel("Category", { exact: true })
    .fill(categories.rows[0].name);
  page.once("dialog", (dialog) => dialog.accept());
  await btn(drawer, "Save changes").click();
  await drawer.waitFor({ state: "detached" });
  await page.waitForURL("**/admin?section=components");
  const created = await (
    await ctx.request.get(
      "/api/admin?page=components&q=" + encodeURIComponent(name),
    )
  ).json();
  assert.equal(created.rows[0].name, name);
  assert.equal(created.rows[0].status, "draft");
  await goBack();
  console.log(
    "OK · six shortcuts, counter actions, resource manager and editor",
  );
  for (const group of [".boardHead", ".pills", ".rail"]) {
    const buttons = page.locator(group + " > button");
    const names = await buttons.evaluateAll((nodes) =>
      nodes.map((el) => el.getAttribute("aria-label") || el.textContent.trim()),
    );
    for (const name of names) {
      if (
        ["All sections", "Add New Resource", "Overview", "Dashboard"].includes(
          name,
        )
      )
        continue;
      await btn(page.locator(group), name).click();
      await page.locator(".work h1").waitFor();
      await goBack();
    }
  }
  await btn(rail, "All sections").click();
  const labels = await page.locator(".railMenu button").allTextContents();
  await page.keyboard.press("Escape");
  for (const name of labels) {
    if (name === "Dashboard") continue;
    await btn(rail, "All sections").click();
    const response = page.waitForResponse(
      (r) =>
        r.url().includes("/api/admin") || r.url().endsWith("/api/mobile/admin"),
    );
    await btn(page.locator(".railMenu"), name).click();
    assert.ok((await response).ok(), name);
    await page.locator(".work h1").waitFor();
    await page.waitForTimeout(110);
    for (const width of [320, 390, 768, 1280, 1920]) {
      await page.setViewportSize({ width, height: 800 });
      const extra = await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      );
      if (extra > 1) errors.push([name, width, extra]);
    }
    await page.setViewportSize({ width: 1280, height: 800 });
    await goBack();
  }
  console.log("OK · primary navigation and", labels.length, "sections");
  assert.deepEqual(errors, []);
} catch (e) {
  await shot("debug-dashboard");
  console.error(errors);
  throw e;
} finally {
  await browser.close();
}
