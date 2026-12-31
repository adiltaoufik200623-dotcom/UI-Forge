import { chromium } from "playwright";
import { readFile } from "node:fs/promises";
import { unzipSync, strFromU8 } from "fflate";
import assert from "node:assert/strict";
import { preview } from "vite";
const list = JSON.parse(await readFile("blocks/list.json"));
const server = process.env.TEST_URL
  ? null
  : await preview({ preview: { host: "127.0.0.1", port: 0, open: false } });
const base =
  process.env.TEST_URL ||
  "http://127.0.0.1:" + server.httpServer.address().port + "/";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
  args: ["--disable-webgl"],
});
try {
  const p = await browser.newPage({
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
  });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message.slice(0, 170)));
  p.setDefaultTimeout(30000);
  const click = (name) => p.getByRole("button", { name, exact: true }).click();
  const has = async (txt) => await p.getByText(txt).first().waitFor();
  const tests = {
    voucher: async () => {
      await p.locator("input").fill("FORGE15");
      await click("Apply discount");
      await has("700 DH");
    },
    delivery: async () => {
      await p.getByRole("button", { name: /Express/ }).click();
      await p.getByText("55 DH").last().waitFor();
    },
    installments: () => click("4 months"),
    feedback: async () => {
      await click("4 stars");
      await p.locator("textarea").fill("Great service");
      await click("Preview review");
      await has("4/5");
    },
    fit: async () => {
      await click("Use inches");
      await has("Use cm");
    },
    "compare-plans": async () => {
      await click("Team");
      await has("299 DH");
    },
    "shipping-meter": async () => {
      await click("More");
      await click("More");
      await has("Shipping is free!");
    },
    receipt: () => p.locator("input").press("End"),
    returns: async () => {
      await click("Review return");
      await has("Edit request");
    },
    stock: () => p.locator("input").click(),
    brief: async () => {
      await click("Store");
      await click("Continue →");
      await has("Step 2");
    },
    address: async () => {
      for (const [i, v] of ["1 Rue Test", "Rabat", "10000"].entries())
        await p.locator("input").nth(i).fill(v);
      await click("Review address");
      await has("Rabat");
    },
    consent: async () => {
      await click("Accept all");
      await click("Reject all");
      assert.equal(await p.locator("input:checked").count(), 0);
    },
    tags: async () => {
      await click("SEO");
      await has("Selected 3/4");
    },
    availability: async () => {
      await click("09:00");
      await click("Select time");
      await has("selected.");
    },
    contact: async () => {
      await p.locator("select").selectOption("Support");
      await p.locator("textarea").fill("Hello");
      await has("5/400");
    },
    poll: () => click("Dark mode"),
    reminders: async () => {
      await click("Enable all");
      assert.equal(await p.locator("input:checked").count(), 4);
    },
    support: () => p.getByText("Can I return a product?").click(),
    onboard: async () => {
      await click("Mark as done");
      await has("25%");
    },
    hours: () => click("Start timer"),
    budget: async () => {
      await p.locator("input").fill("120");
      await click("Add expense");
    },
    timezone: () => p.locator("input").press("End"),
    contrast: () => click("Swap"),
    paginator: () => click("Next"),
    timeline: () => p.getByRole("button", { name: /Packed/ }).click(),
    margin: () => p.locator("input").first().fill("215"),
    approval: () => click("Revise"),
    snippet: async () => {
      await p.locator("input").last().fill("winter");
      await click("Copy link");
    },
    "export-table": async () => {
      await click("Select all");
      const [file] = await Promise.all([
        p.waitForEvent("download"),
        click("Export 3 rows"),
      ]);
      assert.match(file.suggestedFilename(), /\.csv$/);
    },
    peak: async () => {
      await click("Toggle menu");
      await click("Forest");
      await has("Deep green");
    },
    market: async () => {
      await p.locator("input").fill("bass");
      await click("Add Bass mini");
      await click("View bag");
      await has("345 DH");
      await click("Remove");
      await has("Total · 0 DH");
    },
    "orbit-nav": async () => {
      await click("Resources");
      await p.getByRole("button", { name: /Guides/ }).click();
      await has("Orbit / Guides");
    },
    dock: async () => {
      await click("Paris");
      await click("Bookmark place");
      await click("Saved");
      await click("Paris →");
      await has("Paris");
    },
    "agency-footer": async () => {
      await click("Paris");
      await has("paris@example.com");
      await click("Copy email");
      await has("Copied");
    },
    "shop-footer": async () => {
      await p.locator("select").selectOption("UK");
      await has("£85");
      await p.getByText("Returns", { exact: true }).click();
      await has("Return unused");
    },
    insights: async () => {
      await p.locator("select").selectOption("14");
      await click("Day 1");
      await has("Day 1 · 1,450 DH");
    },
    ledger: async () => {
      await p.locator("select").selectOption("Pending");
      await has("2 results");
      const [csv] = await Promise.all([
        p.waitForEvent("download"),
        click("CSV"),
      ]);
      const text = await readFile(await csv.path(), "utf8");
      assert.ok(text.includes("Adam") && !text.includes("Amal"));
    },
    sprint: async () => {
      await p.locator("select").selectOption("1");
      await p.getByText("Publish beta").click();
      await has("67%");
    },
    rail: async () => {
      await click("Toggle sidebar");
      await click("Starred");
      await click("Star Landing.jsx");
      assert.equal(await p.locator(".docs .line").count(), 1);
    },
    gradient: async () => {
      await click("Shuffle colors");
      await click("Copy CSS");
      await has("Copied");
    },
    compare: async () => {
      await p.getByRole("slider").press("Home");
      await has("· 0%");
      await click("Reset");
      await has("· 50%");
    },
    upload: async () => {
      await p.locator("input").setInputFiles("blocks/list.json");
      await has("Choose a PNG");
      await p.locator("input").setInputFiles("blocks/assets/girl.webp");
      await has("girl.webp");
      await click("Remove file");
    },
    bag: async () => {
      await click("Add");
      await click("Add one");
      await has("980 DH");
      await click("Remove");
      await has("empty");
      await p.keyboard.press("Escape");
      await p.locator("[role=dialog]").waitFor({ state: "hidden" });
    },
    team: async () => {
      await click("Add");
      await p.locator("input").fill("test@example.org");
      await click("Add member");
      await has("People (4)");
      await p.getByLabel("Role for test@example.org").selectOption("Editor");
      await click("Remove test@example.org");
      await has("People (3)");
    },
    pass: async () => {
      await click("Flip pass");
      assert.equal(
        await p.locator("button").getAttribute("aria-pressed"),
        "true",
      );
      await click("Flip pass");
    },
    tasks: async () => {
      await p.locator("form input").fill("New task");
      await click("Add task");
      await p.getByLabel("New task", { exact: true }).check();
      await has("2 / 4");
      await click("Hide done");
      assert.equal(await p.getByText("New task").count(), 0);
    },
    focus: async () => {
      await click("Short break");
      await click("Start");
      await has("04:59");
      await click("Pause");
      await click("Reset timer");
      await has("05:00");
    },
    seats: async () => {
      await click("A2");
      await click("Review");
      await has("195 DH");
      await click("Edit");
    },
    pulse: async () => {
      await p.locator("select").selectOption("1");
      await click("Visits");
      await click("Mon 2040");
      await has("Mon · 2,040");
    },
    escapes: async () => {
      await click("Favorite stay");
      await click("Next stay");
      await has("Forest hideaway");
      assert.equal(
        await p.getByLabel("Favorite stay").getAttribute("aria-pressed"),
        "false",
      );
    },
    spectrum: async () => {
      await click("Play");
      await p.waitForFunction(() => document.body.textContent.includes("0:01"));
      await click("Pause");
      await click("Next track");
      await has("Neon District");
    },
    stride: async () => {
      await p.getByRole("radio", { name: "42" }).click();
      await click("Add to bag");
      await has("Bag (1)");
      await click("Remove EU 42 from bag");
      await has("Bag (0)");
    },
    dates: async () => {
      await p.locator("nav button").last().click();
      const days = p.locator("td button");
      await days.nth(1).click();
      await days.nth(3).click();
      await has("2 nights · 1360 DH");
      await click("Clear");
    },
    billing: async () => {
      await p.getByRole("switch").click();
      await click("Review plan");
      await has("1920 DH");
    },
    verify: async () => {
      await p.locator("input").fill("111111");
      await has("Incorrect");
      await p.locator("input").fill("247593");
      await has("Code accepted");
      await click("Generate new code");
      await has("Verify your email");
    },
    atlas: async () => {
      await click("Explore");
      await p.getByRole("menuitem", { name: "Black Forest" }).click();
      await has("Germany");
    },
    inbox: async () => {
      await click("Mark all as read");
      await p.getByRole("tab", { name: /Unread/ }).click();
      await has("all caught up");
    },
    palette: async () => {
      await p.locator("input").fill("light");
      await p.keyboard.press("Enter");
      await has("Use dark mode");
    },
    faq: async () => {
      await p.getByRole("button", { name: /When will/ }).click();
      await has("business days");
    },
  };
  for (const { block } of list.slice(Number(process.env.START || 0))) {
    console.log("Checking", block);
    await p.goto(base + "?component=" + block);
    await p.waitForSelector(".uf-" + block);
    assert.equal(
      await p.evaluate(() => document.documentElement.scrollWidth),
      390,
    );
    const section = p.locator(".uf-" + block);
    const before = await section.innerHTML();
    await tests[block]();
    if (list.findIndex((x) => x.block === block) >= 30)
      assert.ok(before !== (await section.innerHTML()), block + " interaction");
  }
  // gallery
  await p.route("**/api/auth/session", (r) =>
    r.fulfill({ json: { user: null, providers: [] } }),
  );
  await p.goto(base + "?view=components");
  await click("Batch 01");
  assert.equal(await p.locator(".block-card").count(), 10);
  await click("Batch 02");
  assert.equal(await p.locator(".block-card").count(), 10);
  await click("Batch 03");
  assert.equal(await p.locator(".block-card").count(), 10);
  for (const n of [4, 5, 6]) {
    await click("Batch 0" + n);
    assert.equal(await p.locator(".block-card").count(), 10);
  }
  await click("All batches");
  await click("Alpine escapes");
  await p.frameLocator("iframe").getByLabel("Next stay").click();
  await click("Prompt");
  await has("Construis un carrousel");
  await click("Copy");
  await has("Copied");
  await click("Source code");
  await has("useEmblaCarousel");
  await click("Close");
  async function archive(button) {
    const [file] = await Promise.all([
      p.waitForEvent("download"),
      button.click(),
    ]);
    if (process.env.EXPORT_DIR)
      await file.saveAs(
        process.env.EXPORT_DIR + "/" + file.suggestedFilename(),
      );
    return unzipSync(await readFile(await file.path()));
  }
  const zip = await archive(p.locator("button.batch"));
  for (const { block, assets, ref } of list) {
    const key = "UI-Forge-" + block + "/";
    for (const name of [
      "README.md",
      "main.jsx",
      "index.html",
      "Component.jsx",
      "Prompt.txt",
      "Preview.webp",
      "package.json",
    ])
      assert.ok(zip[key + name]?.length, key + name);
    assert.equal(
      strFromU8(zip[key + "Component.jsx"]),
      await readFile("blocks/" + block + ".jsx", "utf8"),
    );
    for (const name of Object.keys(assets))
      assert.ok(zip[key + "assets/" + name + ".webp"].length > 100);
    if (ref) assert.ok(zip[key + "SHADCN-LICENSE.txt"]);
  }
  const single = await archive(p.getByLabel("Download Alpine escapes"));
  assert.ok(single["UI-Forge-escapes/assets/alps.webp"]);
  console.log("OK · previews, source, prompts, copy, six batches and archives");
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  server?.httpServer.close();
}
