// Run against a loopback test server configured with a non-local HTTPS APP_URL.
import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
const base="http://127.0.0.1:3098/api/";
const jar=new Map();
let csrf="";
async function request(path,body,status=200) {
  const headers={"Cookie":[...jar].map(entry=>entry.join("=")).join("; "),"Content-Type":"application/json","X-CSRF-Token":csrf};
  const r=await fetch(base+path,{method:body?"POST":"GET",headers,body:body?JSON.stringify(body):undefined});
  assert.equal(r.headers.get("x-forge-test"),"isolated");
  for(const line of r.headers.getSetCookie()){const [name,value]=line.split(";")[0].split("=");jar.set(name,value);}
  const data=await r.json();assert.equal(r.status,status,path+" "+data.error);csrf=data.csrf||csrf;
  return data;
}
await request("auth/session");
const [email,password,code]=JSON.parse(execFileSync("php",["tests/owner-fixture.php"],{env:{...process.env,APP_ENV:"testing"}}));
const owner=await request("auth/login",{email,password});
assert.ok(owner.owner_factor && !owner.admin);
await request("admin?page=payments",null,403);
await request("mobile/admin",null,403);
await request("mobile/admin",{item:"apex",visible:false},403);
const pending=await request("mobile/state");
assert.equal(pending.canVerify,true);
assert.equal(pending.factorConfigured,true);
assert.equal(pending.owner,false);
await request("account/mfa",{code:"invalid"},403);
assert.ok((await request("account/mfa",{code})).admin);
await request("account/mfa",{code},403);
assert.equal((await request("mobile/state")).owner,true);
const mobile=await request("mobile/admin");
assert.equal(mobile.items.length,100);
const current=mobile.items.find(row=>row.id==="checklist");
try{
  await request("mobile/admin",{item:current.id,visible:false});
  await request("mobile/detail?item=checklist",null,404);
}finally{
  await request("mobile/admin",{item:current.id,visible:current.visible});
}
console.log("OK · mobile owner MFA, visibility and restoration");
const result=await request("admin?page=payments");
assert.ok(JSON.stringify(result).includes("sandbox"));
await request("auth/logout",{});
await request("admin?page=payments",null,403);
console.log("OK · owner MFA required, invalid and reused codes refused, Sandbox transaction list and logout");
