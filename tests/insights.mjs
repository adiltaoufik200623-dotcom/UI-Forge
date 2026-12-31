import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
const base='http://127.0.0.1:3097';
let csrf='',cookie='';
async function request(path,body,status=200){
 const response=await fetch(base+path,{method:body?'POST':'GET',redirect:'manual',headers:{cookie,'Content-Type':'application/json','X-CSRF-Token':csrf},body:body?JSON.stringify(body):undefined});
 assert.equal(response.headers.get('x-forge-test'),'isolated');
 for(const c of response.headers.getSetCookie())if(c.startsWith('forge_test='))cookie=c.split(';')[0];
 assert.equal(response.status,status,path);
 if(status!==200)return;
 if(response.headers.get('Content-Type').includes('text/csv'))return response.text();
 const data=await response.json();csrf=data.csrf||csrf;return data;
}
for(const path of ['/machine-learning/model.json','/machine-learning/metrics.json','/machine-learning/uiforge_composants.csv','/machine-learning/UIForge-ML.html','/mobile/model.json','/backend/var/ml-history.jsonl'])await request(path,null,404);
await request('/api/auth/session');
const [email,password]=JSON.parse(execFileSync('php',['tests/owner-fixture.php'],{env:{...process.env,APP_ENV:'testing'}}));
await request('/api/auth/login',{email,password});
const read=page=>request('/api/admin?page='+page);
const owner=(await read('users&q='+encodeURIComponent(email))).rows[0];
assert.equal(owner.is_owner,1);
await request('/api/admin/ml/manage',{id:String(owner.id),action:'suspend'},403);
for(const page of ['users','payments','subscriptions']){
 const csv=await read(page+'&csv=1');
 assert.ok(!/password_hash|provider_key|subject_hash|remember_hash/.test(csv));
}
for(const page of ['users&tier=free&state=active','users&tier=premium','templates&format=3d','templates&format=2d','downloads','favorites','logs']){
 const data=await read(page);assert.ok(Array.isArray(data.rows));
}
const details=await read('detail&id='+owner.id);
for(const key of ['providers','favorites','payments','subscriptions','downloads'])assert.ok(Array.isArray(details[key]));
const report=await request('/api/admin/ml/statistics?from=2026-01-02&to=2026-01-08');
assert.equal(report.series.length,7);
assert.equal(report.testing,true);
await request('/api/admin/ml/statistics?from=2026-02-31',null,422);
const metrics=await request('/api/admin/ml/metrics');
assert.ok(metrics.ok&&metrics.runs.length);
const original=(await read('settings')).settings.notifications===true;
try{
 await request('/api/admin/ml/manage',{action:'notifications',enabled:!original});
 assert.equal((await read('settings')).settings.notifications,!original);
}finally{await request('/api/admin/ml/manage',{action:'notifications',enabled:original});}
console.log('OK · admin sections, dates, CSV, privacy, protected owner, ML files, notification toggle and restore');
