import { chromium } from "playwright";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
const baseURL = "http://127.0.0.1:3097";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ["--enable-unsafe-swiftshader"],
});
const ctx = await browser.newContext({
  baseURL,
  viewport: { width: 1440, height: 900 },
});
const p = await ctx.newPage(),
  errors = [];
p.setDefaultTimeout(55000);
p.on("pageerror", (e) => {
  errors.push(e.message);
  console.log("Error", e.message.slice(0, 200));
});
p.on("response", (r) => {
  if (r.status() >= 400) console.log(r.status(), new URL(r.url()).pathname);
});
const shot = async (name) => {
  if (process.env.SHOTS)
    await p.screenshot({ path: process.env.SHOTS + "/" + name + ".png" });
};
const sizes = [
  [320, 568],
  [375, 667],
  [390, 844],
  [430, 932],
  [440, 956],
  [768, 1024],
  [1280, 720],
  [1280, 800],
  [2304, 1440],
  [2560, 1440],
  [1824, 1368],
  [1366, 768],
  [1440, 900],
  [1920, 1080],
];
const check = async (name) => {
  for (const [width, height] of sizes) {
    await p.setViewportSize({ width, height });
    await p.waitForTimeout(240);
    const extra = await p.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    );
    assert.ok(extra <= 1, name + " horizontal overflow at " + width);
    if ([390, 1280, 1440, 1824, 320, 768, 2560].includes(width))
      await shot(name + width);
  }
  console.log("checked", name, sizes.length);
};
const button = (name) => p.getByRole("button", { name, exact: true });
const access = async (path) => {
  await p.setViewportSize({ width: 390, height: 844 });
  await p.goto(path);
  await button("Enable accessibility").evaluate((el) => el.click());
};
try {
  const auth = await ctx.request.get("/api/auth/session");
  assert.equal(auth.headers()["x-forge-test"], "isolated");
  const [email, password] = JSON.parse(
    execFileSync("php", ["tests/owner-fixture.php"], {
      cwd: fileURLToPath(new URL("../../", import.meta.url)),
      env: { ...process.env, APP_ENV: "testing" },
    }),
  );
  const hidden =
    /smart search|machine learning|playground|model performance|\bAI\b|python|accuracy|F1-score/i;
  if (process.env.MOBILE_ONLY) {
    const login = await ctx.request.post("/api/auth/login", {
      headers: { "X-CSRF-Token": (await auth.json()).csrf },
      data: { email, password },
    });
    assert.equal((await login.json()).admin, true);
  } else {
    await p.goto("/admin");
    await p.locator("input[name=email]").fill(email);
    await p.locator("input[name=password]").fill(password);
    await button("Log in as administrator").click();
    await p.locator(".plotCol").first().waitFor();
    await check("overview");
    assert.doesNotMatch(await p.locator("body").innerText(), hidden);
    await p.getByLabel("Period").selectOption("30");
    await p.locator(".plotCol").first().focus();
    await p.locator("output:visible").first().waitFor();
    await button("Total Users details").click();
    await p.locator(".counterInfo").waitFor();
    await button("Add New Resource").click();
    await p.locator(".drawer form").waitFor();
    await button("Close").click();
    for (const section of [
      "academy",
      "help",
      "partners",
      "rules",
      "blog",
      "teams",
      "cases",
      "organization",
      "reports",
      "analytics",
      "settings",
      "integrations",
      "payments",
      "users",
    ]) {
      await p.goto("/admin?section=" + section);
      await p.locator(".work h1").waitFor();
      await p.waitForTimeout(610);
      if (section === "reports") {
        await p.locator(".insTiles").first().waitFor();
        await shot("reports");
      }
      assert.doesNotMatch(await p.locator("body").innerText(), hidden);
      assert.equal(
        await p.locator('.work > button[role="status"]').count(),
        0,
        section,
      );
    }
    await p.goto("/?view=components");
    await p.locator(".mobileShelf").waitFor();
    const input = p.getByLabel("Search library");
    await p.keyboard.press("Meta+k");
    assert.ok(await input.evaluate((e) => e === document.activeElement));
    const result = p.waitForResponse((r) => r.url().endsWith("/api/search"));
    await input.fill("un bouton arrondi pour effectuer un paiement");
    const ids = (await (await result).json()).ids;
    assert.ok(ids.length);
    await p.locator("input[aria-busy=false]").waitFor();
    assert.ok(await p.locator("article").count());
    await check("library");
    await input.fill("zzzzzzzzzz");
    await p.getByText("No matches found.", { exact: false }).first().waitFor();
    await input.fill("login");
    assert.ok(await p.locator("article").count());
    await p.goto("/");
    await p.locator(".hero").waitFor();
    await shot("home");
  }
  if (!process.env.ONLY_WEB) {
    await access("/mobile/?admin=1");
    await p.getByText("Visible in Discover", { exact: true }).waitFor();
    assert.doesNotMatch(await p.locator("body").ariaSnapshot(), hidden);
    await check("mobile-admin");
    await access("/mobile/");
    await p.getByText("Mobile templates", { exact: true }).waitFor();
    await p.waitForTimeout(500);
    await shot("templates");
    await p.mouse.click(118, 810);
    await p
      .getByText("Components", { exact: true })
      .first()
      .waitFor({ state: "attached", timeout: 4000 })
      .catch(() => {});
    await p.waitForTimeout(500);
    await shot("components");
    await p.mouse.click(111, 160);
    await p.waitForTimeout(450);
    const response = p.waitForResponse((r) => r.url().endsWith("/api/search"));
    await p.keyboard.insertText("un formulaire de connexion email");
    assert.ok((await (await response).json()).ids.includes("sign_in"));
    await p.waitForTimeout(650);
    assert.doesNotMatch(await p.locator("body").ariaSnapshot(), hidden);
    await check("mobile-search");
  }
  assert.deepEqual(errors, []);
  console.log(
    "OK · ordinary search, private controls, charts and resource editor",
  );
} catch (e) {
  await shot("failure");
  console.log((await p.locator("body").ariaSnapshot()).slice(0, 840));
  throw e;
} finally {
  await browser.close();
}
