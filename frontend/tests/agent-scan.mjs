import { reader, browser, shots } from "./agent-session.mjs";
import assert from "node:assert/strict";
try {
  const { ctx } = await reader();
  const page = await ctx.newPage();
  page.setDefaultTimeout(60000);
  await page.setViewportSize({ width: 390, height: 844 });
  const state = page.waitForResponse((r) =>
    r.url().includes("/api/studio/state"),
  );
  await page.goto("/mobile/?studio=1");
  await page
    .getByRole("button", { name: "Enable accessibility" })
    .evaluate((el) => el.click());
  assert.equal((await state).status(), 200);
  const chooser = page.waitForEvent("filechooser");
  await page
    .getByRole("button", { name: /Scan to component/ })
    .first()
    .evaluate((el) => el.click());
  const file = await chooser;
  const uploaded = page.waitForResponse((r) =>
    r.url().endsWith("/api/studio/upload"),
  );
  await file.setFiles(shots + "/studio-390.png");
  const result = await uploaded;
  assert.equal(result.status(), 200);
  const item = await result.json();
  assert.equal(item.mime, "image/webp");
  await page.waitForTimeout(750);
  await page.screenshot({ path: shots + "/scan.png" });
  await page.mouse.click(95, 685);
  await page.keyboard.insertText(" Test");
  await page.setViewportSize({ width: 390, height: 500 });
  await page.waitForTimeout(700);
  await page.screenshot({ path: shots + "/keyboard.png" });
  await page
    .getByRole("button", { name: "Send", exact: true })
    .first()
    .waitFor({ state: "attached" });
  console.log(
    "Chrome · Scan picker, valid PNG upload, WebP and reduced viewport OK. No physical camera.",
  );
} finally {
  await browser.close();
}
