import assert from "node:assert/strict";
const origin="http://127.0.0.1:3097";
async function check(path,status) {
 const r=await fetch(origin+path,{headers:{"accept-encoding":"identity"}});assert.equal(r.headers.get("x-forge-test"),"isolated");
 assert.equal(r.status,status,path);return r;
}
const adminPage=await fetch(origin+"/admin",{redirect:"manual"});
assert.equal(adminPage.status,303);assert.equal(adminPage.headers.get("location"),"/admin/login");
assert.match(adminPage.headers.get("x-robots-tag"),/noindex/);await adminPage.text();
const adminLogin=await check("/admin/login",200),adminLoginHtml=await adminLogin.text();
assert(!adminLoginHtml.includes("Sign in with Apple"));
assert(adminLoginHtml.includes('id="root"'));
for(const path of ["/api/admin?page=users","/backend/config.local.php","/backend/var/owner.key","/admin.html","/missing","/api/premium"]){
 const r=await check(path,path.includes("admin")&&!path.endsWith(".html")?403:path==="/api/premium"?401:404);
 assert.match(r.headers.get("x-robots-tag"),/noindex/);await r.text();
}
const site=await (await check("/sitemap.xml",200)).text();
assert(!site.includes("/admin"));assert(site.includes("/faq"));
assert((await (await check("/robots.txt",200)).text()).includes("Disallow: /admin"));
for(const path of ["/","/about","/faq","/contact","/privacy","/refunds","/terms","/cookies","/forgot","/reset","/verify","/cancelled"]){
 const r=await check(path,200),html=await r.text();
 const nonce=r.headers.get("content-security-policy").match(/nonce-([^']+)/)[1];
 assert(html.includes('nonce="'+nonce+'"'));
 if(site.includes(origin+path+"</loc>"))assert(html.includes('rel="canonical" href="'+origin+path+'"'));
}
console.log("OK · public routes, CSP nonce, canonical, sitemap, robots, 401/403/404");
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
const page=await (await check("/",200)).text();
import {get} from 'node:http';
const assets=page.match(/\/media\/[a-f0-9]{32}\.(js|css)/g);
assert.equal(assets.length,2);
for(const path of assets){
 const r=await new Promise((resolve,reject)=>get(origin+path,{headers:{"accept-encoding":"gzip"}},resolve).on("error",reject));
 assert.equal(r.statusCode,200);assert.equal(r.headers["content-encoding"],"gzip");
 assert.match(r.headers["cache-control"],/immutable/);
 const chunks=[];
 for await(const chunk of r)chunks.push(chunk);
 const compressed=Buffer.concat(chunks);
 assert.deepEqual(compressed,readFileSync("frontend/dist"+path+".gz"));
 assert.deepEqual(gunzipSync(compressed),readFileSync("frontend/dist"+path));
}
console.log("OK · immutable CSS/JS, gzip and byte identity");
