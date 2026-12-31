import { reader, browser, sizes, shots } from "./agent-session.mjs";
import { randomUUID } from "node:crypto";
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
try {
  const { ctx, api } = await reader();
  const { id } = await api("chat", {
    action: "create",
    title: "Quota test",
    requestId: randomUUID(),
  });
  const env = { ...process.env, APP_ENV: "testing" },
    cwd = "..";
  const user = execFileSync(
    "php",
    [
      "-r",
      `require 'backend/store.php';require 'backend/platform.php';$db=database(settings());if($db->query('SELECT DATABASE()')->fetchColumn()!=='ui_forge_test')exit(1);echo lookup($db,'SELECT user_id FROM ai_conversations WHERE id=?',[$argv[1]])['user_id'];`,
      id,
    ],
    { cwd, env },
  ).toString();
  assert.match(user, /^[0-9]+$/);
  const owner = await browser.newContext({ baseURL: "http://127.0.0.1:3097" });
  const session = await (await owner.request.get("/api/auth/session")).json();
  const [email, password] = JSON.parse(
    execFileSync("php", ["tests/owner-fixture.php"], { cwd, env }),
  );
  const login = await (
    await owner.request.post("/api/auth/login", {
      headers: { "X-CSRF-Token": session.csrf },
      data: { email, password },
    })
  ).json();
  assert.equal(login.admin, true);
  assert.equal(
    (await (await owner.request.get("/api/studio/state")).json()).quota
      .messages,
    null,
  );
  assert.equal((await ctx.request.get("/api/admin?page=agent")).status(), 403);
  const metrics = await owner.request.get("/api/admin?page=agent");
  assert.equal(metrics.status(), 200);
  console.log("Owner and metrics OK");
  async function limit(n) {
    const res = await owner.request.post("/api/admin", {
      headers: { "X-CSRF-Token": login.csrf },
      multipart: {
        payload: JSON.stringify({ id: user, action: "agent-limit", limit: n }),
      },
    });
    assert.equal(res.status(), 200);
    assert.equal((await api("state")).quota.messages, n);
  }
  await limit(0);
  await limit(3);
  for (let n = 3; n > 0; n--) {
    assert.equal((await api("state")).quota.messages, n);
    execFileSync(
      "php",
      [
        "-r",
        `require 'backend/store.php';require 'backend/platform.php';$db=database(settings());if($db->query('SELECT DATABASE()')->fetchColumn()!=='ui_forge_test')exit(1);sql($db,"INSERT INTO ai_usage(id,user_id,images,code_request,status) VALUES(?,?,0,0,'done')",[$argv[1],$argv[2]]);`,
        randomUUID(),
        user,
      ],
      { cwd, env },
    );
  }
  assert.equal((await api("send", {}, 402)).upgrade, true);
  await api("search", { query: "login" });
  const page = await ctx.newPage();
  page.setDefaultTimeout(45000);
  await page.goto("/studio");
  await page.getByLabel("Message", { exact: true }).fill("Test");
  await page.getByLabel("Send", { exact: true }).click();
  await page.getByText("Unlock the full power of UI Forge").waitFor();
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(250);
    assert.ok(
      await page
        .locator(".premiumOffer")
        .evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
    );
    await page.screenshot({ path: shots + "/premium-" + width + ".png" });
  }
  await page.getByText("Maybe later").click();
  console.log("Web premium dialog OK");
  await page.setViewportSize({ width: 390, height: 844 });
  const ready = page.waitForResponse((r) =>
    r.url().includes("/api/studio/state"),
  );
  await page.goto("/mobile/?studio=1");
  await page
    .getByRole("button", { name: "Enable accessibility" })
    .evaluate((el) => el.click());
  assert.equal((await (await ready).json()).quota.messages, 0);
  await page.waitForTimeout(1600);
  await page
    .getByRole("button", { name: /React to Flutter/ })
    .first()
    .evaluate((el) => el.click());
  await page.waitForTimeout(550);
  await page
    .getByRole("button", { name: "Send", exact: true })
    .first()
    .evaluate((el) => el.click());
  await page.getByRole("button", { name: "Maybe later" }).waitFor();
  for (const [width, height] of sizes.slice(0, 5)) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(500);
    await page.screenshot({
      path: shots + "/flutter-premium-" + width + ".png",
    });
  }
  console.log("Shared Flutter quota and premium dialog OK");
} finally {
  await browser.close();
}
