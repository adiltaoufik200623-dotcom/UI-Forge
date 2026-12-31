import { chromium } from "playwright";
import { readFile } from "node:fs/promises";
import { unzipSync, strFromU8 } from "fflate";
import { preview } from "vite";
import assert from "node:assert/strict";
const list = JSON.parse(await readFile("websites/data.json"));
const server = process.env.TEST_URL
  ? null
  : await preview({ preview: { host: "127.0.0.1", port: 0, open: false } });
const base =
  process.env.TEST_URL ||
  "http://127.0.0.1:" + server.httpServer.address().port + "/";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ["--disable-webgl"],
});
try {
  const p = await browser.newPage({
    reducedMotion: "reduce",
    viewport: { width: 1420, height: 900 },
  });
  p.setDefaultTimeout(40000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message.slice(0, 160)));
  p.on("console", (m) => {
    if (m.type() === "error" && m.text().includes("Content Security Policy"))
      errors.push(m.text().slice(0, 150));
  });
  await p.route("**/api/auth/session", (r) =>
    r.fulfill({ json: { user: null, providers: [] } }),
  );
  const download = async (button) => {
    const [d] = await Promise.all([p.waitForEvent("download"), button.click()]);
    assert.equal(await d.failure(), null);
    return d;
  };
  if (!process.env.START) {
    await p.goto(base + "?view=web");
    const cards = p.locator("article.web-card");
    assert.equal(await cards.count(), 30);
    const categories = [...new Set(list.map((x) => x.category))];
    assert.equal(categories.length, 20);
    const selector = p.getByLabel("Website category");
    for (const c of categories) {
      await selector.selectOption(c);
      assert.equal(
        await cards.count(),
        list.filter((x) => x.category === c).length,
      );
    }
    await selector.selectOption("");
    const d = await download(p.locator("button.batch"));
    if (process.env.EXPORT_DIR)
      await d.saveAs(process.env.EXPORT_DIR + "/" + d.suggestedFilename());
    const zip = unzipSync(await readFile(await d.path()));
    for (const { slug, photos } of list) {
      for (const file of [
        "Preview.webp",
        "package.json",
        "Prompt.txt",
        "README.md",
        "index.html",
        "src/main.jsx",
        "src/base.css",
        "src/" + slug + "/style.css",
        "src/" + slug + "/App.jsx",
      ])
        assert.ok(zip[slug + "/" + file]?.length, slug + "/" + file);
      for (const key of Object.keys(photos))
        assert.deepEqual(
          Buffer.from(zip[slug + "/src/photos/" + key + ".webp"]),
          await readFile("websites/photos/" + key + ".webp"),
        );
      assert.equal(
        strFromU8(zip[slug + "/src/" + slug + "/App.jsx"]),
        await readFile("websites/" + slug + "/App.jsx", "utf8"),
      );
    }
    await p.getByLabel("Source code for " + list[0].name).click();
    await p.getByRole("button", { name: "Prompt", exact: true }).click();
    await p
      .getByText(/Développe un site/)
      .first()
      .waitFor();
    await p.getByRole("button", { name: "Preview", exact: true }).click();
    await p.frameLocator("iframe").locator("#action").waitFor();
    console.log("OK · web gallery, filters, source, prompt, iframe and ZIP");
  }
  await p.setViewportSize({ width: 375, height: 812 });
  for (const { slug, feature } of list.slice(Number(process.env.START || 0))) {
    console.log("Checking", slug, feature);
    await p.goto(base + "?demo=" + slug);
    const action = p.locator("#action");
    await action.waitFor();
    assert.equal(
      await p.evaluate(() => document.documentElement.scrollWidth),
      375,
    );
    assert.ok(
      await p.locator("img").evaluateAll(async (imgs) => {
        await Promise.all(
          imgs.map((el) => {
            el.loading = "eager";
            return el.decode();
          }),
        );
        return imgs.every((el) => el.naturalWidth > 0);
      }),
    );
    const before = await action.innerHTML();
    switch (feature) {
      case "shop":
      case "menu":
        await action.locator('[aria-label^="Add "]').first().click();
        break;
      case "folio":
        await action.locator("button").first().click();
        await action.locator("dialog[open]").waitFor();
        break;
      case "book":
        await action.locator("[type=date]").fill("2099-12-20");
        assert.match(
          (await download(action.locator("button.cta"))).suggestedFilename(),
          /\.ics$/,
        );
        break;
      case "rsvp":
        await action.locator("input").first().fill("Test Guest");
        await download(action.locator("button.cta"));
        break;
      case "loan":
      case "solar":
      case "impact":
      case "stay":
        await action.locator("input[type=range]").first().press("End");
        break;
      case "faq":
        await action.locator("[aria-expanded=false]").first().click();
        break;
      default:
        await action.locator("[aria-pressed=false]").first().click();
    }
    assert.notEqual((await action.innerHTML()) === before, true, slug);
    assert.deepEqual(errors, []);
  }
  console.log("OK · web interactions and mobile layouts");
} finally {
  await browser.close();
  server?.httpServer.close();
}
