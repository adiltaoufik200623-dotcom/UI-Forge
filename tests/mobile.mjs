import assert from "node:assert/strict";
import {randomUUID} from "node:crypto";
import {execFileSync} from "node:child_process";
import {readFileSync,writeFileSync} from "node:fs";
import {unzipSync,strFromU8} from "../frontend/node_modules/fflate/esm/index.mjs";
const origin="http://127.0.0.1:3097";
const env={...process.env,APP_ENV:"testing"};
const php=(source,...args)=>execFileSync("php",["-r",`
require "backend/store.php";require "backend/platform.php";require "backend/mobile-oauth.php";
$config=settings();$db=database($config);
if($db->query("SELECT DATABASE()")->fetchColumn()!=="ui_forge_test")exit(1);
${source}`,...args],{env,encoding:"utf8"}).trim();
function client(){
  let cookie="", csrf="";
  return async (path,data,status=200,token=csrf)=>{
    const r=await fetch(origin+path,{redirect:"manual",method:data?"POST":"GET",headers:{cookie,"Content-Type":"application/json","X-CSRF-Token":token},body:data?JSON.stringify(data):undefined});
    assert.equal(r.headers.get("x-forge-test"),"isolated");
    for(const c of r.headers.getSetCookie())if(c.startsWith("forge_test="))cookie=c.split(";")[0];
    assert.equal(r.status,status,path+" "+r.status);
    if(status===303)return new URL(r.headers.get("location"),origin);
    if(r.headers.get("content-type").includes("json")){
      const result=await r.json();csrf=result.csrf||csrf;return result;
    }
    return Buffer.from(await r.arrayBuffer());
  };
}
const state="/api/mobile/state", save="/api/mobile/save", session="/api/auth/session", admin="/api/mobile/admin";
const getCode=email=>JSON.parse(readFileSync("backend/var/testing/outbox.jsonl","utf8").trim().split("\n").reverse().find(x=>x.includes(email)&&x.includes("view=verify"))).link.split("#")[1];
async function signup(){
  const c=client(),email=randomUUID()+"@example.invalid",password=randomUUID();
  await c(session);await c("/api/auth/signup",{name:"Mobile QA",email,password});
  await c(state,null,403);await c("/api/account/verify",{token:getCode(email)});
  assert.equal((await c(state)).items.length,100);
  return {c,email,password};
}
const guest=client();
await guest(state,null,401);
for(const path of ["/mobile/lib/kit.dart","/mobile/assets/lib/gallery/apex.dart","/mobile/assets/assets/photos/car.webp","/mobile/server/items.json","/mobile/flutter_service_worker.js","/UI-Forge.zip","/mobile/build/web/index.html","/backend/examples/mobile/apex.dart"])await guest(path,null,404);
const {c:a,email,password}=await signup(),{c:b}=await signup();
const update=sql=>php('sql($db,$argv[1],[ $argv[2] ]);',sql,email);
const favorite={group:"Favorites",item:"vesper",add:true};
await a(save,favorite,403,"invalid");
await a(save,{...favorite,item:"../vesper"},422);
await a(save,{...favorite,user_id:8},422);
await a(save,favorite);await a(save,favorite);
await a(save,{...favorite,group:"Projects"});
const design={title:"New $title",accent:4284764927,radius:18,symbol:1,font:"Inter",dark:true};
const desktop={...favorite,group:"Desktop",design};
await a(save,{...desktop,design:{...design,radius:-3}},422);
await a(save,desktop);
assert.deepEqual((await a(state)).designs.vesper,design);
assert.deepEqual((await a(state)).library.Favorites,["vesper"]);
assert.deepEqual((await b(state)).library,{});
assert.deepEqual((await b(state)).designs,{});
await a(admin,null,403);await a(admin,{item:"vesper",visible:false},403);
const apex=async (c,status)=>{
  for(const op of ["detail","media","source","zip"]){
    const post=["source","zip"].includes(op);
    const r=await c("/api/mobile/"+op+(post?"":"?item=apex"+(op==="media"?"&photo=car":"")),post?{item:"apex",design}:null,status);
    if(status!==200)continue;
    if(op==="media")assert.equal(r.toString("ascii",8,12),"WEBP");
    if(op==="source")assert.match(r.files["lib/gallery/apex.dart"],/class ApexDemo/);
    if(op==="zip"){
      const files=unzipSync(r);
      assert.deepEqual(Buffer.from(files["apex/lib/gallery/apex.dart"]),readFileSync("backend/examples/mobile/apex.dart"));
      assert.ok(strFromU8(files["apex/lib/main.dart"]).includes("New \\$title"));
      assert.ok(files["apex/assets/photos/car.webp"]);
      assert.equal(Object.keys(files).length,12);
      if(process.env.ZIP_OUTPUT)writeFileSync(process.env.ZIP_OUTPUT,r,{mode:0o600});
    }
  }
};
await apex(guest,401);
await guest(admin,null,401);
assert.equal((await a(state)).canVerify,false);
const catalog=(await a(state)).items;
assert.equal(catalog.filter(x=>x.kind==='template').length,40);
assert.equal(catalog.filter(x=>x.kind==='component').length,60);
assert.ok(catalog.every(x=>x.premium===false));
// Share the checks between ordinary readers to respect the ZIP rate limit.
const readers=[a,b,(await signup()).c,(await signup()).c];
for(const [i,{id}] of catalog.entries()){
  const c=readers[i%readers.length];
  const detail=await c('/api/mobile/detail?item='+id);
  await c(save,{...desktop,item:id});
  const source=await c('/api/mobile/source',{item:id,design});
  const files=unzipSync(await c('/api/mobile/zip',{item:id,design}));
  for(const [path,content] of Object.entries(source.files))
    assert.equal(strFromU8(files[id+'/'+path]),content,id+' '+path);
  assert.ok(source.files['lib/main.dart'].includes("New \\$title"),id);
  assert.ok(source.files['lib/gallery/'+id+'.dart'].includes('class '+detail.item.widget));
  for(const photo of detail.item.photos)assert.ok(files[id+'/assets/photos/'+photo+'.webp']);
}
console.log('OK · all 100 free details, designs, sources and extracted ZIPs');
await apex(a,200);
const free=unzipSync(await a("/api/mobile/zip",{item:"vesper"}));
assert.ok(free["vesper/lib/main.dart"]);
update("UPDATE profiles JOIN users ON users.id=profiles.user_id SET gift_until=NOW()+INTERVAL 1 HOUR WHERE users.email=?");
await apex(a,200);await apex(b,200);
update("UPDATE profiles JOIN users ON users.id=profiles.user_id SET gift_until=NOW()-INTERVAL 1 SECOND WHERE users.email=?");
await apex(a,200);
await a("/api/auth/logout",{});await a(state,null,401);
await a("/api/auth/login",{email,password});assert.deepEqual((await a(state)).designs.vesper,design);
update("UPDATE sessions JOIN users ON users.id=sessions.user_id SET expires_at=NOW()-INTERVAL 1 SECOND WHERE users.email=?");
await a(state,null,401);
console.log("OK · verification, CSRF, isolation, favorites, collections, desktop, source, media, standalone ZIP, expiry and logout");
const browser=client(),native=client(),other=client();
for(const c of [native,other,browser])await c(session);
for(const provider of ["google","github"]){
  const {redirect}=await browser("/api/auth/oauth",{provider,mobile:"web"});
  const url=new URL(redirect);
  assert.equal(url.searchParams.get("code_challenge_method"),"S256");
  const callback=new URL(url.searchParams.get("redirect_uri")).pathname;
  const cancel=await browser(callback+"?error=access_denied&state="+url.searchParams.get("state"),null,303);
  assert.equal(cancel.pathname,"/mobile/");assert.equal(cancel.searchParams.get("error"),"cancelled");
}
const ticket=await native("/api/auth/oauth",{provider:"github",mobile:"native"});
const providerURL=await browser(ticket.browser,null,303);
assert.equal(providerURL.hostname,"github.com");
await browser(ticket.browser,null,403);
await other("/api/auth/oauth",{provider:"google",mobile:"native"});
// Simulate a verified provider response using the actual browser flow. No HTTP test hook.
const issue=()=>php(`
session_save_path($config['data']);
foreach(glob($config['data'].'/sess_*') as $file){
  if(!str_contains(file_get_contents($file),$argv[1]))continue;
  session_id(substr(basename($file),5));session_start();
  $flow=$_SESSION['oauth'];session_write_close();
  $id=(int)lookup($db,'SELECT id FROM users WHERE email=?',[$argv[2]])['id'];
  mobileComplete($db,$id,$flow);
}
exit(1);`,providerURL.searchParams.get("state"),email).split("\n").at(-1);
const expired=issue();
php("sql($db,'UPDATE mobile_codes SET expires_at=NOW()-INTERVAL 1 SECOND WHERE digest=?',[hash('sha256',$argv[1])]);",expired);
await native("/api/mobile/pair",{code:expired},403);
const code=issue();
await other("/api/mobile/pair",{code},403);
assert.equal((await native("/api/mobile/pair",{code})).user.email,email);
assert.equal(php("echo sql($db,'SELECT COUNT(*) FROM mobile_codes WHERE digest=?',[hash('sha256',$argv[1])])->fetchColumn();",code),"0");
await native("/api/mobile/pair",{code},403);
update("UPDATE profiles JOIN users ON users.id=profiles.user_id SET state='suspended' WHERE users.email=?");
await native(state,null,401);
console.log("OK · web OAuth cancellation, PKCE, native browser ticket, device binding, expiry, single use, suspension");
