import { readFile } from "node:fs/promises";
import { chromium } from "playwright";
import { preview } from "vite";
import { strFromU8, unzipSync } from "fflate";
import assert from "node:assert/strict";
const studios = JSON.parse(await readFile("templates/studio.json"));
const server = await preview({
  preview: { host: "127.0.0.1", port: 0, open: false },
});
const base = "http://127.0.0.1:" + server.httpServer.address().port + "/";
const b = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
  args: ["--disable-webgl"],
});
try {
  const p = await b.newPage({
    viewport: { width: 375, height: 812 },
    reducedMotion: "reduce",
  });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.setDefaultTimeout(12000);
  p.setDefaultNavigationTimeout(60000);
  await p.route("**/api/auth/session", (r) =>
    r.fulfill({ json: { user: null, providers: [] } }),
  );
  const click = (name) => p.getByRole("button", { name, exact: true }).click();
  const see = (txt) => p.getByText(txt).first().waitFor();
  await p.goto(base + "?view=studio");
  assert.equal(await p.locator(".template").count(), 15);
  if (await p.locator(".lock-cta").count()) {
    assert.equal(await p.locator(".lock-cta").count(),15);
    await p.locator("button.batch").click();
    await p.locator("dialog.purchase-dialog .secure").click();
    await p.waitForURL(/view=login.*plan=premium/);
    for (const slug of Object.keys(studios)) {
      await p.goto(base + "?demo=" + slug);
      await p.locator(".locked-demo-page .preview-card img").waitFor();
      await p.getByRole("button", { name: "Source code" }).click();
      await p.locator("dialog.purchase-dialog .secure").waitFor();
    }
    assert.deepEqual(errors,[]);
    console.log("OK · All Studio demos preview freely and require purchase for source/ZIP");
  } else {
  const [download] = await Promise.all([
    p.waitForEvent("download"),
    p.locator("button.batch").click(),
  ]);
  if (process.env.EXPORT_DIR)
    await download.saveAs(
      process.env.EXPORT_DIR + "/" + download.suggestedFilename(),
    );
  const files = unzipSync(await readFile(await download.path()));
  for (const [slug, { url }] of Object.entries(studios)) {
    const prefix = slug + "/src/" + slug + "/";
    assert.equal(
      strFromU8(files[prefix + "App.jsx"]),
      await readFile("../backend/premium/templates/" + slug + "/App.jsx", "utf8"),
    );
    assert.ok(
      files[prefix + "poster.webp"].length > 1000 &&
        files[slug + "/Preview.webp"].length > 1000,
    );
    assert.ok(strFromU8(files[slug + "/Reference.md"]).includes(url));
  }
  assert.ok(files["frame/blocks/assets/record.webp"]);
  await click("Source code for Nova");
  await see("TorusKnotGeometry");
  await click("Prompt");
  await see("Crée un site");
  await click("Close");
  async function bag() {
    await p.locator(".action").click();
    await click("Remove");
    await see("Your bag is empty.");
    await click("Close bag");
  }
  const tests = {
    temps: bag,
    dune: bag,
    arc: bag,
    echo: bag,
    moka: bag,
    nova: async () => {
      await click("◉ Lights / 01");
      await p.getByText("+ Add", { exact: true }).first().click();
      await see("My sets (1)");
    },
    paloma: async () => {
      await click("Explode model");
      await click("Next study →");
      await see("Assemble model");
      await see("Salt house");
    },
    bloc: async () => {
      await click("3");
      await see("View 2 matches");
      await p.locator("input").press("Home");
      await see("No homes");
      await click("Clear filters");
      await see("View 6 matches");
    },
    logic: async () => {
      await click("<Profile />");
      await click("Next lesson →");
      await click("useState");
      await click("Next lesson →");
      await click("A stable record ID");
      await see("3/3 done");
    },
    flux: async () => {
      await click("International");
      await see("1,600 DH");
    },
    volt: async () => {
      await click("1 unit");
      await p.locator("input").press("End");
      await see("48.0 MWh");
    },
    riad: async () => {
      await click("Twilight ☾");
      await p.locator("select").first().selectOption("1450");
      await see("2900 DH");
    },
    edit: async () => {
      await click("Next story →");
      await click("Save article");
      await see("Reading list (1)");
    },
    frame: async () => {
      await click("Nature");
      await p.locator(".tiles button").first().click();
      await click("Close ✕");
    },
    zest: async () => {
      await click("More servings");
      await see("195 g flour");
      await p.locator("input").first().check();
      await see("Ingredients · 1/6");
    },
  };
  for (const slug of Object.keys(studios)) {
    console.log("Checking", slug);
    await p.goto(base + "?demo=" + slug);
    await p.waitForFunction(
      () => document.querySelector(".scene3d img")?.naturalWidth > 0,
    );
    assert.equal(
      await p.evaluate(() => document.documentElement.scrollWidth),
      375,
    );
    await tests[slug]();
  }
  assert.deepEqual(errors, []);
  console.log(
    "OK · 15 source projects, marketing references, interactions and mobile fallbacks",
  );
  }
} finally {
  await b.close();
  server.httpServer.close();
}
