// Local contract tests. The browser intercepts generation; there is no Gemini request.
import { browser, reader } from "./agent-session.mjs";
import assert from "node:assert/strict";
try {
  const { ctx } = await reader();
  const page = await ctx.newPage();
  page.setDefaultTimeout(15000);
  const errors = [];
  page.on("pageerror", (err) => errors.push(err.message.slice(0, 200)));
  const source =
    'export default function App(){return <section><h1>Review fixture</h1><input placeholder="Name"/><button>Submit</button></section>}';
  const draft = {
    framework: "React",
    title: "Review test",
    files: { "App.jsx": source, "style.css": "h1{color:#b65620}" },
  };
  await page.route("**/api/studio/state*", async (route) => {
    const response = await route.fetch();
    await route.fulfill({
      response,
      json: { ...(await response.json()), ready: true },
    });
  });
  let calls = 0;
  await page.route("**/api/studio/send", async (route) => {
    calls++;
    assert.equal(route.request().postDataJSON().framework, "React");
    const body = [
      { status: "Fixture" },
      { delta: "Local test" },
      { done: true, meta: { draft } },
    ]
      .map((x) => JSON.stringify(x) + "\n")
      .join("");
    await route.fulfill({
      status: 200,
      contentType: "application/x-ndjson",
      body,
    });
  });
  await page.goto("/studio");
  const input = page.getByLabel("Message", { exact: true });
  const mode=page.getByLabel("Mode",{exact:true});
  await page.getByText("Find a template",{exact:true}).click();
  assert.equal(await mode.inputValue(),"Chat");
  await mode.selectOption("Catalog");
  await page.getByText("Switch to Chat").click();
  assert.equal(await mode.inputValue(),"Chat");
  await mode.selectOption("Build");
  await input.fill("Fixture only");
  await input.press("Shift+Enter");
  assert.equal(calls, 0);
  await input.press("Enter");
  await page.frameLocator("iframe").getByText("Review fixture").waitFor();
  await page.getByRole("button", { name: "Discard", exact: true }).click();
  assert.equal(await page.locator("iframe").count(), 0);
  await input.fill("Fixture only");
  await input.press("Enter");
  await page.getByRole("button", { name: "Accept draft" }).click();
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await page.getByText(/Saved · v1/).waitFor();
  await page.getByRole("button", { name: "Code", exact: true }).click();
  await page
    .getByLabel("Source editor")
    .fill(source.replace("Review fixture", "Changed fixture"));
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await page.getByText(/Saved · v2/).waitFor();
  await page.getByRole("button", { name: "Versions" }).click();
  await page.getByText(/Restore v1 as a draft/).click();
  await page.frameLocator("iframe").getByText("Review fixture").waitFor();
  assert.equal(calls, 2);
  assert.deepEqual(errors, []);
  console.log(
    "Simulated response · keyboard, JSX, accept, discard, save and restore OK",
  );
} finally {
  await browser.close();
}
