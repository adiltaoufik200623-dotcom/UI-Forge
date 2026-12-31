import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {randomUUID} from "node:crypto";
const base="http://127.0.0.1:3097/api/";
assert.equal((await fetch(base+"site")).headers.get("x-forge-test"),"isolated","Testing server required");
let cookie={},csrf='';
async function req(path,data,expected=200){
 const res=await fetch(base+path,{method:data?"POST":"GET",headers:{Cookie:Object.entries(cookie).map(k=>k.join("=")).join("; "),"Content-Type":"application/json","X-CSRF-Token":csrf},body:JSON.stringify(data)});
 for(const entry of res.headers.getSetCookie()){const [k,v]=entry.split(";")[0].split("=");cookie[k]=v;}
 const obj=await res.json();assert.equal(res.status,expected,path+" "+res.status+" "+obj.error);csrf=obj.csrf||csrf;return obj;
}
const email=randomUUID()+"@example.invalid",password=randomUUID();
await req("auth/session");
await req("auth/signup",{email,password,name:"Test QA",remember:true});
const token=()=>JSON.parse(readFileSync("backend/var/testing/outbox.jsonl","utf8").trim().split("\n").at(-1)).link.split("#")[1];
const t=token();await req("account/verify",{token:t});await req("account/verify",{token:t},422);
delete cookie.forge_test;assert.equal((await req("auth/session")).user.email,email);
await req("account/profile",{name:"Updated"});
await req("account/logout-all",{});
await req("account/forgot",{email});const r=token();
await req("account/reset",{password:password+"1",token:r});await req("account/reset",{password,token:r},422);
await req("auth/login",{email,password},401);await req("auth/login",{email,password:password+"1"});
await req("account/password",{current:password+"1",password});
await req("auth/login",{email,password});
await req("account/contact",{name:"QA",email,body:"QA message"});
await req("account/delete",{confirm:"DELETE"});
await req("auth/login",{email,password},401);
console.log("OK signup, verify, replay, remember, profile, logout all, reset, change, contact, deletion");
