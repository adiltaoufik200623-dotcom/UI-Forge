import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
const base='http://127.0.0.1:3097/api/';
function client(){
 let cookie='',csrf='';
 return async (path,body,status=200,token=csrf)=>{
  const r=await fetch(base+path,{method:body?'POST':'GET',headers:{cookie,'Content-Type':'application/json','X-CSRF-Token':token},body:body?JSON.stringify(body):undefined});
  assert.equal(r.headers.get('x-forge-test'),'isolated');
  for(const c of r.headers.getSetCookie())if(c.startsWith('forge_test='))cookie=c.split(';')[0];
  assert.equal(r.status,status,path+' '+r.status);
  const j=await r.json();csrf=j.csrf||csrf;return j;
 };
}
const a=client(),b=client(),predict='ml/predict',stats='admin/ml/statistics',test={description:'un bouton arrondi pour payer'};
await a(predict,test,401);
const email=randomUUID()+'@example.invalid';
await a('auth/session');await a('auth/signup',{name:'Reader',email,password:randomUUID()});
await a(predict,test,403);
const token=JSON.parse(readFileSync('backend/var/testing/outbox.jsonl','utf8').split('\n').find(l=>l.includes(email)&&l.includes('view=verify'))).link.split('#')[1];
await a('account/verify',{token});
await a(predict,test,403,'bad');
await a(predict,{description:' '},422);
await a(predict,{...test,platform:'ios'},422);
for(const path of [stats,'admin/ml/metrics','admin/ml/health','admin/ml/mappings'])await a(path,null,403);
if(process.argv.includes('--offline')){
 await a(predict,test,503);await a('mobile/state');console.log('OK offline, classic state, permissions');process.exit();
}
await a(predict,{description:'zzyyyyxxx'},422);
const [owner,password]=JSON.parse(execFileSync('php',['tests/owner-fixture.php'],{env:{...process.env,APP_ENV:'testing'}}));
await b('auth/session');await b('auth/login',{email:owner,password});
const n=(await b(stats)).ml.n;
for(const platform of ['web','mobile']){
 const r=await a(predict,{...test,platform});
 assert.equal(r.categorie,'bouton');assert.ok(r.matches.bouton.length);
 assert.equal(new Set(r.top3.map(t=>t.categorie)).size,3);
 assert.ok(r.top3.reduce((s,t)=>s+t.probabilite,0)<1);
 const feedback={ticket:r.ticket,helpful:true};
 await b('ml/feedback',feedback,403);await a('ml/feedback',feedback);
 await a('ml/feedback',{ticket:r.ticket,selected:r.top3[1].categorie});
 await a('ml/feedback',{ticket:r.ticket,item:'nonexistent'},422);
 await a('ml/feedback',{ticket:r.ticket,item:r.matches.bouton[0].id});
 console.log(platform,r.top3.map(t=>[t.categorie,t.probabilite]),r.ms);
}
await b('admin/ml/predict',test);assert.equal((await b(stats)).ml.n,n+2);
assert.equal((await b('admin/ml/metrics')).total,1200);
assert.equal((await b('admin/ml/health')).ok,true);
const m=(await b('admin/ml/mappings')).mobile.find(r=>r.id==='sign_in');
try{await b('admin/ml/mapping',{item:m.id,platform:'mobile',category:'carte'});}
finally{await b('admin/ml/mapping',{item:m.id,platform:'mobile',category:m.category});}
console.log('OK ML, isolation, feedback, metrics, mapping, usage');
