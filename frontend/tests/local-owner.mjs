// Run with APP_ENV=testing, FORGE_TEST_LOCAL_OWNER=1 on loopback port 3097.
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import assert from 'node:assert/strict';

const baseURL='http://127.0.0.1:3097';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']});
try {
  const context=await browser.newContext({baseURL,viewport:{width:1366,height:900}});
  const page=await context.newPage();
  const api=context.request;
  const session=async()=>{
    const r=await api.get('/api/auth/session');
    assert.equal(r.headers()['x-forge-test'],'isolated');
    return r.json();
  };
  const post=async(path,data,csrf)=>api.post('/api/'+path,{headers:{'X-CSRF-Token':csrf},data});
  const initial=await session();
  const [email,password]=JSON.parse(execFileSync('php',['tests/owner-fixture.php'],{
    cwd:fileURLToPath(new URL('../../',import.meta.url)),env:{...process.env,APP_ENV:'testing'}
  }));
  assert.equal((await post('auth/login',{email,password},'wrong')).status(),403);
  assert.equal((await post('auth/login',{email,password:randomUUID()},initial.csrf)).status(),401);
  await page.goto('/admin');
  await page.locator('input[name=email]').fill(email);
  await page.locator('input[name=password]').fill(password);
  await page.getByRole('button',{name:'Log in as administrator'}).click();
  await page.waitForURL(baseURL+'/admin');
  await page.getByText('Statistics',{exact:true}).waitFor();
  const owner=await session();
  assert.ok(owner.owner && owner.admin && !owner.owner_factor);
  await page.goto('/?view=account');
  await page.getByRole('link',{name:/Admin Dashboard/}).click();
  await page.getByText('Statistics',{exact:true}).waitFor();
  console.log('OK · owner password login, CSRF, wrong password rejected, web dashboard and profile link');
  for(const path of ['/api/admin?page=overview','/api/mobile/admin']){
    assert.equal((await api.get(path)).status(),200);
    assert.equal((await api.get(path,{headers:{'X-Forwarded-For':'192.0.2.1'}})).status(),403);
  }
  const mobile=async()=>{
    await page.setViewportSize({width:390,height:844});
    await page.goto('/mobile/?admin=1');
    await page.getByRole('button',{name:'Enable accessibility'}).evaluate(el=>el.click());
  };
  await mobile();
  await page.getByText('Visible in Discover').waitFor();
  await page.getByRole('button',{name:'Back',exact:true}).click();
  await page.getByText('Admin Dashboard',{exact:true}).click();
  await page.getByText('Visible in Discover').waitFor();
  console.log('OK · shared login, Flutter dashboard, profile button and proxy restrictions');
  await post('auth/logout',{},owner.csrf);
  const reader=randomUUID()+'@example.invalid';
  const signup=await post('auth/signup',{email:reader,password:randomUUID(),name:'Reader'},(await session()).csrf);
  assert.equal(signup.status(),200);
  const entry=readFileSync(new URL('../../backend/var/testing/outbox.jsonl',import.meta.url),'utf8').split('\n').find(x=>x.includes(reader)&&x.includes('view=verify'));
  assert.equal((await post('account/verify',{token:JSON.parse(entry).link.split('#')[1]},(await session()).csrf)).status(),200);
  const normal=await session();
  assert.ok(!normal.admin&&!normal.owner);
  for(const path of ['/admin','/api/admin?page=overview','/api/mobile/admin'])assert.equal((await api.get(path)).status(),403);
  assert.equal((await post('mobile/admin',{item:'apex',visible:false},normal.csrf)).status(),403);
  await page.goto('/?view=account');
  await page.getByText('Profile & security',{exact:true}).waitFor();
  assert.equal(await page.getByRole('link',{name:/Admin Dashboard/}).count(),0);
  await mobile();
  await page.getByText('Sign out',{exact:true}).waitFor();
  assert.equal(await page.getByText('Admin Dashboard',{exact:true}).count(),0);
  console.log('OK · verified reader denied web/mobile, no dashboard links');
} finally { await browser.close(); }
