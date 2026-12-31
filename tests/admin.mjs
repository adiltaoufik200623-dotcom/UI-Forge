import assert from "node:assert/strict";
import {zipSync,strToU8} from "../frontend/node_modules/fflate/esm/index.mjs";
import {randomUUID} from "node:crypto";
const base="http://127.0.0.1:3097/api/";
assert.equal((await fetch(base+"site")).headers.get("x-forge-test"),"isolated","Testing server required");
let cookie={},csrf='';
async function req(path,data,expected=200){
 const res=await fetch(base+path,{method:data?"POST":"GET",headers:{Cookie:Object.entries(cookie).map(k=>k.join("=")).join("; "),"Content-Type":"application/json","X-CSRF-Token":csrf},body:JSON.stringify(data)});
 for(const entry of res.headers.getSetCookie()){const [k,v]=entry.split(";")[0].split("=");cookie[k]=v;}
 const obj=await res.json();assert.equal(res.status,expected,path+" "+res.status+" "+obj.error);csrf=obj.csrf||csrf;return obj;
}
import {execFileSync} from "node:child_process";
const [email,password]=JSON.parse(execFileSync("php",["tests/owner-fixture.php"],{env:{...process.env,APP_ENV:"testing"}}));
await req("auth/session");await req("auth/login",{email,password});
for(const page of ["overview","users","templates","components","messages","payments","subscriptions","events","settings","categories","coupons","logs"])await req("admin?page="+page);
async function write(input,archive=null,expected=200){
 const data=new FormData();data.append("payload",JSON.stringify(input));
 if(archive)data.append("archive",new Blob([archive]),"test.zip");
 const r=await fetch(base+"admin",{method:"POST",headers:{Cookie:"forge_test="+cookie.forge_test,"X-CSRF-Token":csrf},body:data});
 const body=await r.json();assert.equal(r.status,expected,body.error);return body;
}
const services=await req("admin?page=integrations");
assert.equal(services.services.length,8);
assert(!JSON.stringify(services).match(/password|client_secret|private_key/i));
assert.equal((await write({action:"probe",service:"mysql"})).result,"Connected");
assert.equal((await req("admin?page=billing")).mode,"sandbox");
const name="QA-"+randomUUID().slice(0,6);
await write({action:"category",name});
for(const format of ["2d","3d","component"]){
 const a={action:"resource",format,name,category:name,status:"published",files:{"index.html":"<b>Test</b>"}};
 const {id}=await write(a);
 assert((await req("catalog")).items.find(x=>x.id===id));
 assert.equal((await req("resource/source?id="+id)).files["index.html"],"<b>Test</b>");
 await write({...a,id,status:"archived"});
 assert(!(await req("catalog")).items.find(x=>x.id===id));
}
await write({action:"coupon",code:"TEST20",kind:"percent",amount:20,starts_at:"2020-01-01",ends_at:"2035-01-01",max_uses:10,per_user:1,enabled:true});
assert.equal((await req("billing/quote",{coupon:"TEST20"})).mad,160);
await req("billing/quote",{coupon:"BAD"},422);
console.log("OK direct admin login, admin reads, categories, publish/archive, coupons");
const owner={cookie,csrf};
const buyer={email:randomUUID()+"@example.invalid",password:randomUUID(),name:"Lifecycle"};
cookie={};csrf="";await req("auth/session");await req("auth/signup",buyer);
const customer={cookie,csrf};
function use(who){cookie=who.cookie;csrf=who.csrf}
use(owner);
const uid=String((await req("admin?page=users&q="+encodeURIComponent(buyer.email))).rows[0].id);
const entry={action:"resource",format:"component",name,category:name,premium:true,status:"published",files:{"Component.jsx":"export default function Demo(){return null}"}};
await write(entry,zipSync({"server.php":strToU8("rejected")}),422);
const zip=zipSync({"Component.jsx":strToU8(entry.files["Component.jsx"])});
const {id}=await write(entry,zip);
use(customer);
for(const page of ["overview","integrations","billing","users","detail","versions","templates","components","messages","payments","subscriptions","events","settings","categories","coupons","logs"])await req("admin?page="+page,undefined,403);
await write({action:"probe",service:"mysql"},null,403);
await req("resource/source?id="+id,undefined,403);
await req("auth/favorite",{item:id,saved:true});
use(owner);await write({action:"gift",days:1,id:uid});
use(customer);
assert.equal((await req("resource/source?id="+id)).archive,true);
const get=path=>fetch(base+path,{headers:{Cookie:"forge_test="+customer.cookie.forge_test}});
assert.deepEqual(new Uint8Array(await (await get("resource/archive?id="+id)).arrayBuffer()),zip);
const premium=await get("premium?view=library");assert.equal(premium.status,200);assert.match(premium.headers.get("cache-control"),/no-store/);await premium.arrayBuffer();
use(owner);await write({action:"remove-gift",id:uid});
use(customer);await req("resource/archive?id="+id,undefined,403);
use(owner);await write({action:"suspend",id:uid});
use(customer);assert.equal((await req("auth/session")).user,null);await req("auth/login",buyer,403);
use(owner);await write({action:"activate",id:uid});
use(customer);await req("auth/session");await req("auth/login",buyer);
use(owner);await write({action:"revoke",id:uid});
use(customer);assert.equal((await req("auth/session")).user,null);
use(owner);await write({action:"delete",id:uid,confirm:uid});await write({...entry,id,status:"archived"});
console.log("OK · upload validation, private ZIP, gift, revoke, suspend, reactivate, deletion");
