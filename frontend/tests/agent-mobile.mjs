import { reader, browser, sizes, shots } from "./agent-session.mjs";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
const { ctx, api } = await reader();
const page = await ctx.newPage();
page.setDefaultTimeout(26000);
const errors = [];
page.on("pageerror", (e) => errors.push(e.message.slice(0, 180)));
page.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text().slice(0, 180));
});
try {
  const chat = await api("chat", {
    action: "create",
    requestId: randomUUID(),
    title: "Shared conversation",
  });
  const p = await api("save", {
    title: "Mobile check",
    requestId: randomUUID(),
    framework: "Flutter",
    chat: chat.id,
    files: {
      "main.dart": "void main() {}",
      "preview.json":
        '[{"type":"heading","text":"Shared project"},{"type":"toggle","text":"Updates"}]',
    },
  });
  await page.setViewportSize({ width: 390, height: 844 });
  const ready = page.waitForResponse((r) =>
    r.url().includes("/api/studio/state"),
  );
  await page.goto("/mobile/?studio=1");
  await page
    .getByRole("button", { name: "Enable accessibility" })
    .evaluate((el) => el.click());
  assert.equal((await ready).status(), 200);
  await page
    .getByText(/What will you build/)
    .first()
    .waitFor();
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(600);
    await page.screenshot({ path: shots + "/flutter-" + width + ".png" });
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(600);
  console.log("Flutter deep link and viewport checks OK");
  const tap = async (rx) => {
    await page
      .getByRole("button", { name: rx })
      .or(page.getByText(rx))
      .first()
      .evaluate((el) => el.click());
    await page.waitForTimeout(900);
  };
  const history = page.getByRole("button", { name: /History/ }).first();
  await history.evaluate((el) => el.click());
  await page.waitForTimeout(600);
  const drawer = await page.locator("body").ariaSnapshot();

  assert.match(drawer, /Shared conversation/);
  await page.mouse.click(121, 92);
  await page.waitForTimeout(800);
  await page.mouse.click(112, 142);
  await page.waitForTimeout(1300);

  await page
    .getByRole("group", { name: /Shared project/ })
    .first()
    .waitFor();
  await page.screenshot({ path: shots + "/flutter-preview.png" });
  await tap(/Send to Desktop/);
  const d = await api("project?id=" + p.id);
  assert.equal(d.desktop, 1);
  assert.equal(d.revision, 2);
  const download = page.waitForEvent("download");
  await tap(/^ZIP$/);
  assert.equal((await download).suggestedFilename(), "studio-v2.zip");
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/studio?projects=1");
  await page.getByText("Mobile check", { exact: false }).first().click();
  await page.frameLocator("iframe").getByText("Shared project").waitFor();
  await page.screenshot({ path: shots + "/desktop.png" });
  assert.deepEqual(errors, []);
  console.log("Flutter → desktop, version, download and React preview OK");
} finally {
  console.log(errors.slice(0, 4));
  await page.screenshot({ path: shots + "/last-mobile.png" });
  await browser.close();
}
