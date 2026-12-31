import assert from "node:assert/strict";
import { chromium } from "playwright";
import { preview } from "vite";
import { unzipSync, strFromU8 } from "fflate";
import { readFile } from "node:fs/promises";
import { transform } from "esbuild";

const server = process.env.TEST_URL
  ? null
  : await preview({
      preview: { host: "127.0.0.1", port: 0, open: false },
    });
const base =
  process.env.TEST_URL ||
  "http://127.0.0.1:" + server.httpServer.address().port + "/";
const errors = [];
const launch = (webgl = true) =>
  chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || undefined,
    args: [webgl ? "--enable-unsafe-swiftshader" : "--disable-webgl"],
  });
async function open(browser, width, height, reducedMotion = "reduce") {
  const page = await browser.newPage({
    viewport: { width, height },
    permissions: ["clipboard-write"],
    reducedMotion,
  });
  page.setDefaultTimeout(15000);
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text().slice(0, 250));
  });
  await page.route("**/api/auth/session", (r) =>
    r.fulfill({ json: { user: null, providers: [] } }),
  );
  await page.goto(base);
  await page.locator(".hero").waitFor();
  assert.equal(
    await page.evaluate(() => document.documentElement.scrollWidth),
    width,
  );
  return page;
}
async function zip(page, button) {
  const [file] = await Promise.all([
    page.waitForEvent("download"),
    button.click(),
  ]);
  const archive = unzipSync(await readFile(await file.path()));
  if (process.env.EXPORT_DIR)
    await file.saveAs(process.env.EXPORT_DIR + "/" + file.suggestedFilename());
  return archive;
}
async function desktop() {
  const browser = await launch();
  try {
    const page = await open(browser, 1400, 875, "no-preference");
    await page.locator(".portrait canvas[data-ready]").waitFor();
    await page.getByLabel("Pause animation").click();
    await page.getByLabel("Play animation").click();
    await page.mouse.move(800, 340);
    await page.locator(".forge-nav a[href='#features']").click();
    await page.waitForFunction(
      () =>
        document.querySelector("#features").getBoundingClientRect().top < 40,
    );
    await page.locator(".feature-panels button").nth(1).click();
    await page.locator(".feature-art img").waitFor();
    await page.locator(".feature-panels button").nth(2).click();
    await page.locator(".feature-detail button").waitFor();
    await page.locator(".forge-nav a[href='#pricing']").click();
    await page.waitForFunction(
      () => document.querySelector("#pricing").getBoundingClientRect().top < 40,
    );
    assert.equal(await page.locator(".tiers > div").count(), 2);
    assert.match(await page.locator(".tiers").innerText(), /200 DH/);
    assert.equal(await page.locator(".wordmarks img").count(), 6);
    await page.locator(".pulse-asset").nth(1).click();
    await page.locator(".pulse-graph button").first().click();
    assert.match(await page.locator(".pulse-graph").innerText(), /Ethereum/);
    await page.getByRole("button", { name: "Dashboard Code" }).click();
    const source = await page.locator("dialog pre").innerText();
    assert.match(source, /container-type/);
    await transform(source, { loader: "jsx" });
    await page.locator("dialog .primary").click();
    await page.waitForFunction(() =>
      document.querySelector("dialog .primary").innerText.includes("Copied"),
    );
    await page.keyboard.press("Escape");
    console.log("OK · 3D hero, links, dashboard and reusable JSX");

    await page.locator(".forge-nav a[href='?view=templates']").click();
    await page
      .locator(".template")
      .filter({ hasText: "First Snow" })
      .locator(".premium")
      .waitFor();
    assert.equal(await page.locator(".premium").count(), 16);
    assert.equal(await page.locator(".template").count(), 26);
    await page.getByLabel("Save First Snow").click();
    if (await page.locator(".lock-cta").count()) {
      assert.equal(await page.locator(".lock-cta").count(),16);
      const free = await zip(page, page.getByLabel("Download Mono", {exact:true}));
      assert.ok(free["mono/src/mono/App.jsx"]);
      await page.locator(".batch").click();
      await page.locator("dialog.purchase-dialog .secure").click();
      await page.waitForURL(/view=login.*plan=premium/);
      console.log("OK · Free ZIP, 16 locked items, purchase modal and protected collection");
      return;
    }
    const all = await zip(page, page.locator(".batch"));
    const snow = await zip(page, page.getByLabel("Download First Snow"));
    assert.equal(
      Object.keys(snow).filter((k) => k.endsWith(".webp")).length,
      10,
    );
    for (const [key, bytes] of Object.entries(snow))
      assert.deepEqual(bytes, all[key]);
    assert.equal(
      new Set(Object.keys(all).map((name) => name.split("/")[0])).size,
      26,
    );
    await page.locator(".libraryTop button").last().click();
    assert.equal(await page.locator("article").count(), 1);
    await page.getByLabel("Source code for First Snow").click();
    assert.equal(
      (await page.locator(".workspace pre").innerText()).trim(),
      strFromU8(snow["first-snow/src/Intro.jsx"]).trim(),
    );
    await page.locator(".switcher button").first().click();
    const frame = page.frameLocator("iframe");
    await frame.locator("canvas[data-ready]").waitFor();
    for (const i of [1, 2, 3, 4, 0]) {
      await frame.locator(".angles button").nth(i).click();
      await frame
        .locator(".angles button[aria-pressed=true]")
        .filter({
          hasText: ["Approach", "Reflection", "Layers", "Roof plan", "Detail"][
            i
          ],
        })
        .waitFor();
    }
    await frame.locator(".actions button").last().click();
    assert.equal(
      await frame
        .locator(".actions button")
        .last()
        .getAttribute("aria-pressed"),
      "true",
    );
    await page.locator(".device").click();
    await frame.locator(".menu").waitFor();
    await page.locator("button.close").click();
    await page.locator(".libraryTop button").first().click();
    await page.getByRole("link", { name: "Browse Code" }).first().click();
    await page.locator(".template .title").first().click();
    await page.locator(".workspace pre").waitFor();
    console.log(
      "OK · collection, ZIP archives, First Snow camera, source and mobile preview",
    );
  } finally {
    await browser.close();
  }
}
async function mobile() {
  const browser = await launch(false);
  try {
    const page = await open(browser, 375, 812);
    await page.waitForFunction(
      () => document.querySelector(".portrait img").naturalWidth > 0,
    );
    assert.equal(await page.locator(".portrait canvas[data-ready]").count(), 0);
    await page.getByRole("button", { name: "Menu", exact: true }).click();
    await page.locator(".forge-nav a[href='?view=components']").click();
    await page.locator(".search input").fill("login");
    assert.equal(await page.locator("article").count(), 1);
    await page.locator("article .title").click();
    assert.match(await page.locator("dialog pre").innerText(), /MinimalLogin/);
    await page.goto(base + "?demo=first-snow");
    if (!base.includes("/api/premium")) {
      await page.locator(".locked-demo-page .preview-card img").waitFor();
      await page.locator(".locked-demo-page button.primary").first().click();
      await page.locator("dialog.purchase-dialog .secure").click();
      await page.waitForURL(/view=login.*3d-first-snow/);
      console.log("OK · mobile navigation, search, free premium preview and purchase modal");
      return;
    }
    await page.waitForFunction(() => document.querySelector(".poster img").naturalWidth > 0);
    await page.locator(".menu").click();
    await page.locator(".mast nav button").nth(1).click();
    await page.locator(".story .count").filter({ hasText: "Layers" }).waitFor();
    console.log("OK · mobile navigation, search and WebGL fallback");
  } finally {
    await browser.close();
  }
}
try {
  await desktop();
  await mobile();
  assert.deepEqual(errors, []);
} finally {
  server?.httpServer.close();
}
