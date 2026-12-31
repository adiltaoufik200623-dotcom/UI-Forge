// Local-only callback test. Stub the two external calls in a disposable copy.
// The real router never has a test provider or a bypass for authentication.
import {strict as assert} from 'node:assert';
import {spawn} from 'node:child_process';
import {randomUUID} from 'node:crypto';
import {mkdir,mkdtemp,copyFile,readFile,writeFile,symlink,rm} from 'node:fs/promises';
import {resolve} from 'node:path';
import {setTimeout as sleep} from 'node:timers/promises';
const temp=await mkdtemp(resolve('backend/var/oauth-test-'));
const root=temp+'/backend';
const base='http://127.0.0.1:3099';
const unique=randomUUID();
let server;
try{
  await mkdir(root);
  await symlink(resolve('mobile'),temp+'/mobile');
  await mkdir(root+'/var',{mode:0o700});
  await mkdir(root+'/public');
  for(const f of ['store','platform','router','auth','accounts','billing','public','admin','workspace','integrations','catalogue','mobile','mobile-export','mobile-oauth'])
    await copyFile('backend/'+f+'.php',root+'/'+f+'.php');
  await symlink(resolve('backend/vendor'),root+'/vendor');
  await symlink(resolve('backend/var/test.local.php'),root+'/var/test.local.php');
  const oauth=await readFile('backend/oauth.php','utf8');
  const stub=`
    function providerRequest(string $endpoint,array $fields):array {
      if(!isset($fields['code_verifier']) || $fields['code']!=='fixture')throw new RuntimeException();
      return ['access_token'=>'fixture'];
    }
    function providerProfile(string $provider,array $tokens,array $flow,array $config):array {
      return ['${unique}-'.$provider,'Reader','${unique}@example.invalid',null];
    }
  `;
  await writeFile(root+'/oauth.php',oauth.slice(0,oauth.indexOf('function providerRequest'))+stub+oauth.slice(oauth.indexOf('function callbackError')));
  server=spawn('php',['-S','127.0.0.1:3099','-t',root+'/public',root+'/router.php'],{
    env:{...process.env,APP_ENV:'testing',APP_URL:base,GOOGLE_ID:'test',GOOGLE_SECRET:'test',GITHUB_ID:'test',GITHUB_SECRET:'test'},stdio:'ignore'});
  for(let i=0;i<60;i++){
    await sleep(150);
    if(server.exitCode!==null)throw Error("Test port in use");
    if(await fetch(base+'/api/site').then(r=>r.headers.get('x-forge-test')==='isolated').catch(()=>false))break;
  }
  function client(){
    let cookie='',csrf='';
    return async (path,body,status=200)=>{
      const r=await fetch(base+path,{redirect:'manual',method:body?'POST':'GET',headers:{cookie,'Content-Type':'application/json','X-CSRF-Token':csrf},body:body?JSON.stringify(body):undefined});
      assert.equal(r.headers.get('x-forge-test'),'isolated');
      assert.equal(r.status,status,path);
      for(const c of r.headers.getSetCookie())if(c.startsWith('forge_test='))cookie=c.split(';')[0];
      if(status===303)return r.headers.get('location');
      if(r.headers.get('content-type').startsWith('text/plain'))return r.text();
      const result=await r.json();csrf=result.csrf||csrf;return result;
    };
  }
  const web=client(),app=client();
  const session='/api/auth/session',start='/api/auth/oauth';
  const callback=url=>{
    const u=new URL(url);
    return new URL(u.searchParams.get('redirect_uri')).pathname+'?code=fixture&state='+u.searchParams.get('state');
  };
  await web(session);await app(session);
  const url=callback((await web(start,{provider:'google',mobile:'web'})).redirect);
  assert.equal(await web(url,null,303),'/mobile/?workspace=1');
  assert.equal((await web(session)).user.provider,'google');
  assert.match(await web(url,null,303),/expired/);
  await web('/api/auth/logout',{});
  const popup=callback((await web(start,{provider:'google',mobile:'popup'})).redirect);
  assert.equal(await web(popup,null,303),'/mobile/oauth/done');
  assert.equal((await web(session)).user.provider,'google');
  await web('/api/auth/logout',{});
  const conflict=callback((await web(start,{provider:'github',mobile:'web'})).redirect);
  assert.match(await web(conflict,null,303),/conflict/);
  assert.equal((await web(session)).user,null);
  const ticket=await app(start,{provider:'google',mobile:'native'});
  const redirect=await web(ticket.browser,null,303);
  const code=(await web(callback(redirect))).trim().split('\n').at(-1);
  assert.equal((await web(session)).user,null);
  const loggedIn=await app('/api/mobile/pair',{code});
  assert.equal(loggedIn.user.email,unique+'@example.invalid');
  assert.equal((await app('/api/mobile/state')).items.length,100);
  await app('/api/auth/logout',{});
  console.log("OK · simulated OAuth success, web replay, GitHub conflict, independent browser and native session, pairing");
  if(process.env.CHROMIUM_PATH){
    const {chromium}=await import('../frontend/node_modules/playwright/index.mjs');
    const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']});
    try{
      const context=await browser.newContext({viewport:{width:390,height:844}});
      // Model the simulator's target rewriting and missing window handle.
      await context.addInitScript(()=>{
        const original=window.open;
        window.open=(url,target,features)=>{
          original.call(window,url,['_top','_parent'].includes(target)?'_self':target,features);
        };
      });
      await context.route('https://accounts.google.com/**',route=>route.fulfill({
        contentType:'text/html',body:'<script>location.replace('+JSON.stringify(base+callback(route.request().url()))+')</script>'
      }));
      const page=await context.newPage();
      const ready=page.waitForResponse(r=>r.url()===base+session);
      await page.goto(base+'/mobile/');await ready;
      await page.getByRole('button',{name:'Enable accessibility'}).evaluate(el=>el.click());
      const closed=context.waitForEvent('page').then(w=>w.waitForEvent('close'));
      await page.getByRole('button',{name:'Google',exact:true}).click();
      await Promise.all([closed,page.getByText('Mobile templates',{exact:true}).waitFor()]);
      console.log('OK · Chrome simulated provider and window.open wrapper, automatic close and Flutter library');
    }finally{await browser.close()}
  }
}finally{
  server?.kill();
  await rm(temp,{recursive:true,force:true});
}
