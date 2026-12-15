// Run with Node, playwright-core, axe-core and CHROME_PATH set to Chromium or Edge.
const {chromium} = require('playwright-core');
const axe = require('axe-core');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const types = {html:'text/html',css:'text/css',js:'application/javascript',svg:'image/svg+xml',json:'application/json'};
const server = http.createServer((request, response) => {
  const name = new URL(request.url, 'http://localhost').pathname.slice(1) || 'index.html';
  const file = path.join(__dirname, '../docs', name);
  if (!/^[a-z0-9.-]+$/.test(name) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    response.writeHead(404).end();
    return;
  }
  response.setHeader('content-type',types[name.split('.').pop()]+'; charset=utf-8');
  response.end(fs.readFileSync(file));
});
async function check(browser, url) {
  const page = await browser.newPage({permissions:['clipboard-read','clipboard-write']});
  page.setDefaultTimeout(7500);
  const errors = [];
  page.on('pageerror', err => errors.push(err.message));
  page.on('console', line => {if (line.type() === 'error') errors.push(line.text());});
  await page.goto(url);
  await page.waitForSelector('.release', {timeout: 10000});
  const count = await page.locator('.release').count();
  assert(count > 0);
  for (const width of [1440,1024,768,320,390]) {
    await page.setViewportSize({width,height:900});
    await page.waitForTimeout(100);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'overflow '+width);
    if (process.env.PREVIEW_DIR) await page.screenshot({path:path.join(process.env.PREVIEW_DIR,width+'.png')});
  }
  await page.keyboard.press('/');
  assert.equal(await page.evaluate(() => document.activeElement.type),'search');
  await page.keyboard.type('zzzz-missing');
  assert.equal(await page.locator('.release').count(),0);
  await page.click('#reset');
  await page.check('[type=checkbox]');
  assert(await page.locator('.release').count() <= count);
  assert(!await page.locator('#results').innerText().then(s => s.includes('-preview.')));
  await page.selectOption('select','android-arm64-v8a');
  await page.fill('input[type=search]','moi-test');
  await page.locator('.release').first().focus();
  await page.keyboard.press('Enter');
  assert.equal(await page.textContent('#command'),
    'moi add moi-test@' + (await page.textContent('#package small')).slice(1) +
    ' --dev --registry https://moi-meta.github.io/moi-registry/registry-v1.json');
  assert.match(await page.getAttribute('#source','href'), /^https:\/\/github\.com\/moi-meta\/moi-test\//);
  await page.click('#copy');
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()),await page.textContent('#command'));
  await page.reload();
  await page.waitForSelector('#package');
  assert.match(await page.textContent('#package'),/moi-test/);
  await page.addScriptTag({content:axe.source});
  const issues = await page.evaluate(async () => (await axe.run()).violations.map(v => [v.id,v.nodes.map(n => n.target)]));
  assert.deepEqual(issues,[]);
  assert.deepEqual(errors,[]);
  console.log('Passed search, filters, keyboard, copy, deep links, accessibility and five widths',url);
  if (!process.argv[2]) {
    await page.route('**/registry-v1.json', r => r.abort());
    await page.reload();
    await page.waitForSelector('#status button');
    await page.unroute('**/registry-v1.json');
    await page.click('#status button');
    await page.waitForSelector('.release');
  }
  await page.close();
}
server.listen(0,'127.0.0.1',async () => {
  let browser;
  try {
    browser = await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true});
    await check(browser,process.argv[2] || 'http://127.0.0.1:'+server.address().port+'/');
  } catch (e) {console.error(e); process.exitCode = 1;}
  finally {await browser?.close(); server.close();}
});
