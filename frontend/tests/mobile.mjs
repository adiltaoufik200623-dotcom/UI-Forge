import {chromium} from "playwright";
import {readFileSync} from "node:fs";
import {randomUUID} from "node:crypto";
import assert from "node:assert/strict";

const baseURL="http://127.0.0.1:3097";
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:["--enable-unsafe-swiftshader"]});
try{
  const context=await browser.newContext({baseURL,viewport:{width:390,height:844}});
  const page=await context.newPage();
  const errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  page.on("console",m=>{if(m.type()==="error")errors.push(m.text().slice(0,180))});
  page.setDefaultTimeout(60000);
  let csrf;
  async function api(path,data){
    const response=await context.request.fetch("/api/"+path,{method:data?"POST":"GET",data,headers:{"X-CSRF-Token":csrf||""}});
    assert.equal(response.headers()["x-forge-test"],"isolated");
    assert.equal(response.status(),200,path);
    const body=await response.json();csrf=body.csrf||csrf;return body;
  }
  const email=randomUUID()+"@example.invalid",password=randomUUID();
  await api("auth/session");
  await api("auth/signup",{email,password,name:"Reader"});
  const token=JSON.parse(readFileSync("../backend/var/testing/outbox.jsonl","utf8").trim().split("\n").reverse().find(x=>x.includes(email)&&x.includes("view=verify"))).link.split("#")[1];
  await api("account/verify",{token});
  await api("auth/logout",{});
  const access=async()=>{
    const button=page.getByRole("button",{name:"Enable accessibility"});
    await button.waitFor({state:"attached"});
    await button.evaluate(el=>el.click());
  };
  const ready=page.waitForResponse(r=>r.url().endsWith("/api/auth/session"));
  await page.goto("/mobile/");await ready;await access();
  await page.getByText("Welcome back",{exact:true}).waitFor();
  const enter=async (y,value)=>{
    await page.mouse.click(105,y);
    await page.waitForTimeout(400);
    await page.keyboard.insertText(value);
  };
  await enter(460,email);await enter(522,password);
  const state=page.waitForResponse(r=>r.url().endsWith("/api/mobile/state"));
  await page.mouse.click(132,612);
  assert.equal((await state).status(),200);
  await api("auth/session");
  await page.getByText("Mobile templates",{exact:true}).waitFor();
  console.log("OK · Chrome Flutter login");
  const bookmark=page.getByRole("button",{name:/Bookmark Vesper/}).first();
  await bookmark.waitFor({state:"attached"});
  const save=page.waitForResponse(r=>r.url().endsWith("/api/mobile/save"));
  await bookmark.evaluate(el=>el.click());assert.equal((await save).status(),200);
  assert.deepEqual((await api("mobile/state")).library.Favorites,["vesper"]);
  await api("mobile/save",{item:"vesper",group:"Desktop",add:true,design:{accent:4284764927,radius:18,symbol:1,font:"Inter",dark:true,title:"Test design"}});
  await page.setViewportSize({width:1366,height:900});
  await page.goto("/?view=library&mobile=1");
  await page.getByText(/Test design · Desktop/).waitFor();
  const fav=page.getByRole("button",{name:"Favorite Vesper",exact:true});
  assert.equal(await fav.getAttribute("aria-pressed"),"true");
  await fav.click();await page.locator('[aria-label="Favorite Vesper"][aria-pressed="false"]').waitFor();
  assert.deepEqual((await api("mobile/state")).library.Favorites,undefined);
  console.log("OK · favorites and desktop style in React");
  const detail=page.waitForResponse(r=>r.url().includes("/api/mobile/detail?item=vesper"));
  await page.getByRole("link",{name:/Edit design/}).click();
  assert.equal((await detail).status(),200);
  console.log("OK · Flutter studio deep link");
  await access();
  await page.getByText("Export Flutter ZIP",{exact:true}).waitFor();
  assert.equal(await page.evaluate(async()=> (await navigator.serviceWorker.getRegistrations()).length),0);
  const download=page.waitForEvent("download");
  await page.getByText("Export Flutter ZIP",{exact:true}).evaluate(el=>el.click());
  assert.equal((await download).suggestedFilename(),"Forge-vesper.zip");
  await page.goto("/mobile/?admin=1");await access();
  await page.getByText("Sign out",{exact:true}).waitFor();
  assert.equal(await page.getByText("Admin Dashboard",{exact:true}).count(),0);
  assert.equal((await context.request.get("/api/mobile/admin")).status(),403);
  await page.goto("/mobile/?workspace=1&item=apex");await access();
  await page.getByText("Export Flutter ZIP",{exact:true}).waitFor();
  assert.equal(await page.getByText(/Premium|Upgrade/).count(),0);
  const sourceButton=page.getByRole("radio",{name:"Source",exact:true});
  const [source]=await Promise.all([
    page.waitForResponse(r=>r.url().endsWith("/api/mobile/source")),
    sourceButton.click()
  ]);
  assert.equal(source.status(),200);
  // Capture the clipboard write inside the test page, leaving the Mac clipboard intact.
  await page.evaluate(()=>Object.defineProperty(navigator.clipboard,"writeText",{
    value:async text=>{window.copiedSource=text}
  }));
  await page.getByRole("button",{name:"Copy file"}).click();
  await page.waitForFunction(()=>window.copiedSource);
  assert.equal(await page.evaluate(()=>window.copiedSource),(await source.json()).files["lib/main.dart"]);
  const apexDownload=page.waitForEvent("download");
  await page.getByText("Export Flutter ZIP",{exact:true}).evaluate(el=>el.click());
  assert.equal((await apexDownload).suggestedFilename(),"Forge-apex.zip");
  console.log("OK · ordinary account, private dashboard denied, Apex source and ZIP");
  await api("auth/logout",{});
  await page.reload();await access();await page.getByText("Welcome back",{exact:true}).waitFor();
  assert.deepEqual(errors,[]);
  console.log("OK · Flutter ↔ React favorites, desktop design, ZIP, no worker, logout");
}finally{await browser.close()}
