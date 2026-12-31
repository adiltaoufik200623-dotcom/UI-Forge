import { reader, browser, sizes, shots } from "./agent-session.mjs";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { unzipSync, strFromU8 } from "fflate";
try {
  const { ctx, api } = await reader();
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => {
    errors.push(e.message);
    console.error(e.message.slice(0, 150));
  });
  page.on("console", (m) => {
    if (m.type() === "error") console.error(m.text().slice(0, 180));
  });
  page.setDefaultTimeout(30000);
  const state = await api("state");
  assert.equal(state.ready, false);
  assert.equal(
    state.catalog.filter((r) => r.id.startsWith("mobile:")).length,
    100,
  );
  assert.ok(!state.catalog.some((r) => r.level === "Premium"));
  await api("send", {}, 503);
  await api("search", { query: "test" }, 403, "invalid");
  await page.goto("/studio");
  await page.getByText("What will you build today?").waitFor();
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    await page.reload();
    await page.getByText("What will you build today?").waitFor();
    assert.ok(
      await page
        .locator("main")
        .evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
    );
    await page.screenshot({ path: shots + "/studio-" + width + ".png" });
  }
  await page.getByLabel("Toggle theme").click();
  await page.screenshot({ path: shots + "/dark.png" });
  await page.getByLabel("Toggle theme").click();
  await page.getByText("Find a template").click();
  await page
    .getByLabel("Message", { exact: true })
    .fill("brit page login zwina");
  await page.getByLabel("Send", { exact: true }).click();
  await page.getByText("Minimal login", { exact: false }).first().waitFor();
  console.log("Chrome, eight sizes and local results OK");
  const second = await reader();
  const create = {
    action: "create",
    requestId: randomUUID(),
    title: "Test chat",
  };
  const c = await api("chat", create);
  assert.equal((await api("chat", create)).id, c.id);
  await api("chat", { id: c.id, action: "rename", title: "Travel" });
  await api("chat", { id: c.id, action: "pinned", value: true });
  assert.equal((await api("state?q=travel")).chats[0].pinned, 1);
  await api("chat", { id: c.id, action: "archived", value: true });
  assert.equal((await api("state?archive=1")).chats[0].id, c.id);
  await api("chat", { id: c.id, action: "archived", value: false });
  await second.api("messages?id=" + c.id, null, 404);
  await second.api("chat", { action: "delete", id: c.id, confirm: true }, 404);
  const a = await api("upload", {
    name: "screen.png",
    data: readFileSync(shots + "/studio-390.png").toString("base64"),
  });
  assert.equal(a.mime, "image/webp");
  await second.api("file?id=" + a.id, null, 404);
  const asset = await api("save", {
    requestId: randomUUID(),
    title: "Photo",
    framework: "HTML",
    files: { "index.html": '<img src="assets/hero.webp">' },
    assets: { "assets/hero.webp": a.id },
  });
  const img = asset.assets["assets/hero.webp"];
  await second.api("file?id=" + img, null, 404);
  await second.api(
    "save",
    {
      requestId: randomUUID(),
      title: "Photo",
      framework: "HTML",
      files: { "index.html": "" },
      assets: { "assets/hero.webp": img },
    },
    404,
  );
  await api("detach", { id: a.id });
  assert.ok(
    unzipSync(await api("zip?id=" + asset.id))["assets/hero.webp"].length > 500,
  );
  await page.goto("/studio?projects=1");
  await page.getByText("Photo", { exact: false }).first().click();
  await page.waitForFunction(() =>
    document
      .querySelector("iframe")
      ?.srcdoc.includes("data:image/webp;base64,"),
  );
  console.log("Image asset persistence, preview and ZIP OK");
  await api("upload", { name: "wrong.png", data: "YWJjZA==" }, 422);
  await api("upload", { name: "../secret.env", data: "YWJjZA==" }, 422);
  const file = await api("upload", {
    name: "draft.js",
    data: Buffer.from('const password="do-not-send";').toString("base64"),
  });
  assert.ok(
    !Buffer.from((await api("file?id=" + file.id + "&json=1")).data, "base64")
      .toString()
      .includes("do-not-send"),
  );
  const req = {
    requestId: randomUUID(),
    chat: c.id,
    title: "Sketch",
    framework: "HTML",
    files: { "index.html": "<h1>Hello</h1>" },
    desktop: true,
  };
  const p = await api("save", req);
  assert.equal((await api("save", req)).id, p.id);
  const next = await api("save", {
    ...req,
    requestId: randomUUID(),
    project: p.id,
    base: 1,
    files: { "index.html": "World" },
  });
  assert.equal(next.revision, 2);
  await api(
    "save",
    { ...req, requestId: randomUUID(), project: p.id, base: 1 },
    409,
  );
  await api(
    "save",
    { ...req, requestId: randomUUID(), files: { "../test.php": "bad" } },
    422,
  );
  await second.api("project?id=" + p.id, null, 404);
  await second.api("zip?id=" + p.id, null, 404);
  assert.equal(
    strFromU8(
      unzipSync(await api("zip?id=" + p.id + "&revision=1"))["index.html"],
    ),
    req.files["index.html"],
  );
  for (const id of [
    "mobile:apex",
    state.catalog.find((x) => x.id.startsWith("web:")).id,
  ]) {
    await api("favorite", { id, confirm: true, add: true });
    assert.ok((await api("state")).favorites.includes(id));
    await api("favorite", { id, confirm: true, add: false });
  }
  await api("preferences", { framework: "Flutter", palette: "black" });
  assert.equal((await api("state")).preferences.palette, "black");
  await api("chat", { action: "delete", id: c.id }, 422);
  await api("chat", { action: "delete", id: c.id, confirm: true });
  assert.equal((await api("project?id=" + p.id)).chat, null);
  console.log(
    "Sessions, permissions, CSRF, chats, uploads, favorites, preferences, projects, ZIP and cross-account isolation OK",
  );
  await page.goto("/studio?projects=1");
  await page.getByText("New draft").click();
  await page.getByRole("button", { name: "Code", exact: true }).click();
  const editor = page.getByLabel("Source editor");
  await editor.fill("<h1>First</h1>");
  await editor.fill(
    '<h1>Second</h1><script>parent.alert(1)</script><img src="/api/studio/status"><meta http-equiv=refresh content="0;url=/admin">',
  );
  await page.getByLabel("Undo", { exact: true }).click();
  assert.match(await editor.inputValue(), /First/);
  await page.getByLabel("Redo", { exact: true }).click();
  assert.match(await editor.inputValue(), /Second/);
  await page.getByRole("button", { name: "Preview", exact: true }).click();
  const frame = page.frameLocator("iframe");
  await frame.getByText("Second").waitFor();
  assert.equal(
    await frame.locator("script,img,meta[http-equiv=refresh]").count(),
    0,
  );
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await page.getByText("Saved · v1").waitFor();
  await page.screenshot({ path: shots + "/workspace.png" });
  await page.getByLabel("Close workspace").click();
  for (const kind of ["drop", "paste"]) {
    await page.locator(".composer").evaluate((el, k) => {
      const data = new DataTransfer();
      data.items.add(
        new File(["<div>Code</div>"], k + ".html", { type: "text/html" }),
      );
      if (k === "paste")
        el.querySelector("textarea").dispatchEvent(
          new ClipboardEvent(k, {
            clipboardData: data,
            bubbles: true,
            cancelable: true,
          }),
        );
      else
        el.dispatchEvent(
          new DragEvent(k, {
            dataTransfer: data,
            bubbles: true,
            cancelable: true,
          }),
        );
    }, kind);
    await page.locator(".attachment").first().waitFor();
    await page.locator(".work").waitFor();
    const [message] = await Promise.all([
      page.waitForEvent("dialog").then(async dialog => {
        const message = dialog.message();
        await dialog.accept();
        return message;
      }),
      page.getByLabel("Close workspace").click(),
    ]);
    assert.equal(message, "Discard the unsaved draft?");
    await page.locator(".work").waitFor({ state: "detached" });
    await page.reload();
    await page.getByText("What will you build today?").waitFor();
  }
  assert.deepEqual(errors, []);
  console.log("Editor, undo, redo, sandbox, save, drop, paste OK");
} finally {
  await browser.close();
}
