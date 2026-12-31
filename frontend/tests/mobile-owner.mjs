import {chromium} from 'playwright';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';

const baseURL='http://127.0.0.1:3098';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']});
try {
  const context=await browser.newContext({baseURL,viewport:{width:390,height:844}});
  const page=await context.newPage();
  const session=await context.request.get('/api/auth/session');
  assert.equal(session.headers()['x-forge-test'],'isolated');
  const {csrf}=await session.json();
  const [email,password]=JSON.parse(execFileSync('php',['tests/owner-fixture.php'],{
    cwd:fileURLToPath(new URL('../../',import.meta.url)),env:{...process.env,APP_ENV:'testing'}
  }));
  const login=await context.request.post('/api/auth/login',{headers:{'X-CSRF-Token':csrf},data:{email,password}});
  assert.equal(login.status(),200);
  assert.equal((await context.request.get('/api/mobile/admin')).status(),403);
  const access=async()=>{
    await page.goto('/mobile/?admin=1');
    await page.getByRole('button',{name:'Enable accessibility'}).evaluate(el=>el.click());
  };
  await access();
  await page.getByText('Verify owner',{exact:true}).waitFor();
  assert.equal(await page.getByText('Visible in Discover').count(),0);
  const code=execFileSync('php',['-r',`require 'backend/platform.php';
    echo OTPHP\\TOTP::createFromSecret(trim(file_get_contents(settings()['data'].'/owner.key')))->now();`],{
    cwd:fileURLToPath(new URL('../../',import.meta.url)),env:{...process.env,APP_ENV:'testing'},encoding:'utf8'
  });
  await page.mouse.click(120,110);
  await page.keyboard.insertText(code);
  const result=page.waitForResponse(r=>r.url().endsWith('/api/account/mfa'));
  await page.getByText('Verify owner',{exact:true}).click();
  assert.equal((await result).status(),200);
  await page.getByText('Visible in Discover').waitFor();
  await page.getByRole('button',{name:'Back',exact:true}).click();
  await page.getByText('Admin Dashboard',{exact:true}).click();
  await page.getByText('Visible in Discover').waitFor();
  await access();
  await page.getByText('Visible in Discover').waitFor();
  console.log('OK · owner-only profile, MFA challenge, mobile dashboard and direct URL');
} finally { await browser.close(); }
