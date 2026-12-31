import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import assert from 'node:assert/strict';
const events=[], replies=[];
let channel, poll, user=null;
const window={open(){}, addEventListener(){}};
runInNewContext(readFileSync('mobile/web/login.js','utf8'), {
  window, location:{pathname:'/mobile/'},
  BroadcastChannel:window.BroadcastChannel=class {
    constructor(){channel=this}
    postMessage(event){events.push(event)}
  },
  fetch:async()=>({ok:true,json:async()=>({user})}),
  setInterval(fn){poll=fn}, clearInterval(){},setTimeout(){}
});
window.forgeLogin('google',ok=>replies.push(ok));
await poll();
assert.deepEqual(replies,[]);
user={id:1};
await poll();
channel.onmessage({data:'complete'});
assert.deepEqual(events,['restored','restored']);
assert.deepEqual(replies,[true]);
window.forgeLogin('github',ok=>replies.push(ok));
channel.onmessage({data:'cancelled'});
await poll();
assert.deepEqual(replies,[true,false]);
console.log('OK simulated early session, delayed callback, cancellation and single completion');
