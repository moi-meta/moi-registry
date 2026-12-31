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
async function layouts(page, name) {
  for (const width of [1440,1024,768,320,390]) {
    await page.setViewportSize({width,height:900});
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), name+' overflow '+width);
    if (process.env.PREVIEW_DIR) await page.screenshot({path:path.join(process.env.PREVIEW_DIR,name+'-'+width+'.png')});
  }
  await page.addScriptTag({content:axe.source});
  const issues = await page.evaluate(async () => (await axe.run()).violations.map(v => [v.id,v.nodes.map(n => n.target)]));
  assert.deepEqual(issues,[]);
}
async function check(browser, url) {
  const page = await browser.newPage({permissions:['clipboard-read','clipboard-write']});
  page.setDefaultTimeout(10000);
  const errors = [];
  page.on('pageerror', err => errors.push(err.message));
  page.on('console', line => {if (line.type() === 'error') errors.push(line.text());});
  const index = page.waitForResponse(resp => resp.url().endsWith('/registry-sdk2.json'));
  await page.goto(url);
  const {packages} = await (await index).json();
  const stableVersions = name => packages.filter(p => p.name===name && !p.version.includes('-'))
    .map(p => p.version).sort((a,b) => b.localeCompare(a,'en',{numeric:true}));
  const testVersion = stableVersions('moi-forms')[0];
  const billing = stableVersions('moi-google-billing');
  const names = [...new Set(packages.map(p => p.name))].sort();
  const cards = page.locator('.card');
  const search = page.locator('[type=search]');
  const command = page.locator('#command');
  const active = page.locator('#versions [aria-current=page]');
  await page.waitForSelector('.card');
  assert.deepEqual(await cards.locator('strong').allTextContents(),names);
  assert.equal(await page.textContent('#status'), names.length+' packages');
  assert.equal(await page.locator('#details').isVisible(),false);
  await layouts(page, 'home');
  await page.keyboard.press('/');
  assert.equal(await page.evaluate(() => document.activeElement.type),'search');
  await page.keyboard.type('zzzz-missing');
  assert.equal(await cards.count(),0);
  await page.click('#reset');
  await page.check('[type=checkbox]');
  assert(!(await page.innerText('#results')).includes('-preview.'));
  await page.selectOption('select','android-arm64-v8a');
  await search.fill('moi-forms');
  assert.equal(await cards.count(),1);
  assert.equal(await cards.locator('small').innerText(),'v'+testVersion);
  await cards.focus();
  await page.keyboard.press('Enter');
  await active.waitFor();
  assert.equal(await search.isVisible(),false);
  assert.equal(await cards.count(),0);
  assert.equal(await command.innerText(),
    'moi add moi-forms@'+testVersion+' --registry https://moi-meta.github.io/moi-registry/registry-sdk2.json');
  assert.match(await page.getAttribute('#source','href'), /^https:\/\/github\.com\/moi-meta\/moi-forms(?:\/|$)/);
  await page.click('#copy');
  await page.waitForSelector('#feedback:not(:empty)');
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()),await command.innerText());
  await page.reload();
  await active.waitFor();
  assert((await page.locator('#details').innerText()).includes('≥ 2.0.0-beta.1 and < 3.0.0'));
  assert((await page.locator('#details').innerText()).includes('Candidate pins 2.0.0-rc.1'));
  const previous = page.getByRole('link', {name:'For SDK 1.1'});
  await previous.click();
  await page.waitForURL(u => u.searchParams.get('package')==='moi-forms@0.5.0');
  await active.waitFor();
  assert((await command.innerText()).includes('moi-forms@0.5.0 '));
  assert((await command.innerText()).endsWith('/registry-v2.json'));
  await page.locator('#reference').waitFor();
  assert((await page.getAttribute('#reference','href')).includes('/v1.1.0/#moi-forms@0.5.0'));
  await page.goBack();
  await active.waitFor();
  assert((await page.title()).includes('moi-forms v'+testVersion));
  await page.click('#back');
  await cards.first().waitFor();
  assert.equal(await search.inputValue(),'moi-forms');
  assert(await page.isChecked('[type=checkbox]'));
  assert.equal(await page.inputValue('select'),'android-arm64-v8a');
  await search.fill('moi-cafebazaar-billing');
  assert.equal(await cards.count(),1);
  await cards.click();
  await active.waitFor();
  assert((await command.innerText()).includes('moi-cafebazaar-billing@'+stableVersions('moi-cafebazaar-billing')[0]+' --flavor bazaar '));
  assert((await page.locator('#snippet').innerText()).includes('billing/session'));
  await page.click('#back');
  await cards.first().waitFor();
  await search.fill('moi-adivery');
  assert.equal(await cards.count(),1);
  await cards.click();
  await active.waitFor();
  assert((await command.innerText()).includes('moi-adivery@'+stableVersions('moi-adivery')[0]+' --flavor myket '));
  await page.click('#back');
  await cards.first().waitFor();
  await search.fill('moi-google-billing');
  await cards.click();
  await active.waitFor();
  const versionLinks = await page.locator('#versions a').evaluateAll(links =>
    links.map(a => new URL(a.href).searchParams.get('package')));
  assert.deepEqual(versionLinks.slice(0,billing.length),billing.map(v => 'moi-google-billing@'+v));
  await layouts(page, 'package');
  await page.getByRole('link',{name:'v0.1.0',exact:true}).click();
  await page.waitForURL(u => u.searchParams.get('package')==='moi-google-billing@0.1.0');
  await active.waitFor();
  assert.match(await command.innerText(),/moi-google-billing@0\.1\.0 --flavor play /);
  await page.goBack();
  await active.waitFor();
  assert((await command.innerText()).includes('moi-google-billing@'+billing[0]+' '));
  for (const old of ['swatches','mpv','spectrum','moi-test']) assert(!names.includes(old));
  await page.goto(url+'?package=moi-forms%4099.0.0');
  await page.waitForSelector('#status a');
  assert.equal(await command.isVisible(),false);
  await page.goto(url+'?package=moi-swatches%404.1.0');
  await page.click('dd a');
  await active.waitFor();
  assert.match(await page.title(),/moi-spectrum v2\.2\.0/);
  await page.goto(url+'?package=moi-crypto');
  await page.locator('#api summary').filter({hasText:'moi-crypto/unseal'}).click();
  assert.equal(await page.locator('#api details').count(),11);
  const opened = page.locator('#api details[open]');
  assert.match(await opened.innerText(),/default empty bytevector/);
  assert.match(await opened.innerText(),/moi-crypto\/unseal key envelope context/);
  assert.match(await opened.locator('a').getAttribute('href'),/v2\.14\.0\/#moi-crypto@0\.5\.0\/unseal$/);
  await layouts(page, 'reference');
  await page.getByRole('link',{name:'v0.2.0',exact:true}).click();
  await page.locator('#reference').waitFor();
  assert.match(await page.getAttribute('#reference','href'),/#moi-crypto@0\.2\.0$/);
  assert((await page.locator('#details').innerText()).includes('1.0.0-rc.1, 1.0.0-rc.2'));
  if (!process.argv[2]) {
    await page.route('**/reference.json',r => r.fulfill({json:[{name:'moi-crypto',version:'0.5.0',
      sha256:'stale',entries:[{name:'invalid',symbol:'bad',module:'moi-crypto'}]}]}));
    await page.goto(url+'?package=moi-crypto');
    await page.waitForSelector('#api p');
    assert.equal(await page.locator('#reference').isVisible(),false);
    assert((await command.innerText()).startsWith('moi add moi-crypto@0.5.0 '));
    await page.unroute('**/reference.json');
    // Every existing pin must still be addressable.
    for (const pkg of packages) {
      const pin = pkg.name+'@'+pkg.version;
      await page.goto(url+'?package='+encodeURIComponent(pin));
      await active.waitFor();
      assert.equal(await page.textContent('#digest'),pkg.sha256,pin);
      await page.waitForSelector('#api summary');
      const sdk = pin === 'moi-settings@0.5.0' ? '2.16.0' : pin === 'moi-bluetooth@0.4.0' ? '2.15.0' : ['moi-crypto@0.5.0','moi-network@0.6.0','moi-network@0.5.0','moi-network@0.4.0','moi-network@0.3.0','moi-imaging@0.3.0'].includes(pin) ? '2.14.0' : pin === 'moi-imaging@0.2.0' ? '2.12.0' : pin === 'moi-i18n@0.7.0' ? '2.11.0' :
        ['2.3.0','2.4.0','2.5.0','2.6.0','2.7.0','2.8.0','2.9.0','2.10.0','2.11.0','2.12.0'].includes(pkg.sdk.min) ? pkg.sdk.min : pkg.sdk.min.startsWith('2.') ? '2.0.0' : '1.1.0';
      if (pkg.name === 'moi-settings') {
        const migration = pin === 'moi-settings@0.5.0';
        assert.equal((await page.innerText('#snippet')).includes('legacy/read!'), migration);
        assert.equal(await page.locator('#api a[href$="/shared-preferences/read!"]').count(), migration ? 1 : 0);
        assert(!(await command.innerText()).includes('--features'));
      }
      if (pkg.name === 'moi-crypto') {
        const streaming = pin === 'moi-crypto@0.5.0';
        assert.equal((await page.innerText('#snippet')).includes('crypto/sha256-port'), streaming);
        for (const method of ['sha256','sha256-port','sha256-start','sha256-update!','sha256-finish!']) {
          assert.equal(await page.locator('#api a[href$="/'+method+'"]').count(), streaming ? 1 : 0, pin+' '+method);
        }
      }
      if (pkg.name === 'moi-imaging') {
        const photos = pin === 'moi-imaging@0.3.0';
        assert.equal((await page.innerText('#snippet')).includes('imaging/decode-to-fit'), photos);
        for (const method of ['decode-to-fit','region','copy-region','copy-regions']) {
          assert.equal(await page.locator('#api a[href$="/'+method+'"]').count(), photos ? 1 : 0);
        }
        const adjustments = pin !== 'moi-imaging@0.1.0';
        assert.equal((await page.innerText('#snippet')).includes('imaging/blur'), adjustments);
        for (const method of ['blur', 'sharpen', 'brightness', 'contrast', 'color-matrix', 'composite']) {
          assert.equal(await page.locator('#api a[href$="/'+method+'"]').count(), adjustments ? 1 : 0);
        }
      }
      if (pin === 'moi-i18n@0.7.0' || pin === 'moi-i18n@0.6.0') {
        const numeric = pin === 'moi-i18n@0.7.0';
        assert.equal((await page.innerText('#snippet')).includes('i18n/parse-number'), numeric);
        for (const method of ['ascii-digits', 'localize-digits', 'parse-number']) {
          assert.equal(await page.locator('#api a[href$="/'+method+'"]').count(), numeric ? 1 : 0);
        }
      }
      if (pkg.name === 'moi-sound') {
        const banks = pin === 'moi-sound@0.5.0';
        assert.equal((await page.innerText('#snippet')).includes('sound/limit!'), banks);
        assert.equal(await page.locator('#api summary').filter({hasText:'moi-sound/bank'}).count(), banks ? 1 : 0);
        if (banks) {
          assert.equal(await page.locator('#api a[href*="/blob/v0.5.0/src/moi-sound.sls#L"]').count(), 16);
        }
      }
      const gpu = pkg.name === 'moi-gpu';
      const orders = ['moi-cafebazaar-billing@0.5.0','moi-myket-billing@0.6.0'].includes(pin);
      if (gpu || orders) {
        const resident = pin === 'moi-gpu@0.4.0';
        const compute = resident || pin === 'moi-gpu@0.3.0';
        assert.equal(pkg.sdk.min, resident ? '2.25.0' : compute ? '2.24.0' : gpu ? '2.23.0' : '2.3.0');
        assert.equal(pkg.targets.length, gpu ? 4 : 2);
        assert((await page.innerText('#snippet')).includes(gpu ? 'gpu/capabilities' : 'billing/purchase-for'));
        const source = '/blob/v'+pkg.version+'/src/'+pkg.name+'.sls#L';
        assert.equal(await page.locator('#api a[href*="'+source+'"]').count(), resident ? 22 : compute ? 20 : gpu ? 17 : 4);
        if (resident) {
          for (const op of ['dispatch-into!', 'download!'])
            assert((await page.innerText('#api')).includes(op), op);
        }
        if (compute) {
          for (const op of ['kernel', 'dispatch!', 'read-result!'])
            assert((await page.innerText('#api')).includes(op), op);
        }
        if (pin === 'moi-gpu@0.2.0' || compute) {
          assert.equal(await page.locator('#api a[href*="/blob/v'+pkg.version+'/src/moi-gpu/batch.sls#L"]').count(), 1);
        }
      }
      const reference = pin === 'moi-gpu@0.4.0' ? pkg.documentation + '#resident-storage'
        : pin === 'moi-gpu@0.3.0' ? pkg.documentation + '#compute'
        : pin === 'moi-gpu@0.2.0' ? pkg.documentation + '#stable-instance-batching'
        : gpu ? pkg.documentation + '#record-and-compose'
        : orders ? pkg.documentation + '#public-api'
        : pin === 'moi-sound@0.5.0' ? pkg.documentation + '#manage-voices'
        : 'https://moi-meta.github.io/moi/v'+sdk+'/#'+pin;
      assert.equal(await page.getAttribute('#reference','href'), reference);
      assert.equal(await page.getAttribute('#docs','href'),pkg.documentation,pin);
      assert((await command.innerText()).startsWith('moi add '+pin+' '),pin);
      const index = pkg.sdk.min.startsWith('2.') ? 'registry-sdk2.json' : 'registry-v2.json';
      assert((await command.innerText()).endsWith('/'+index),pin);
      if (pin === 'moi-markdown@0.1.0-preview.7') {
        assert.equal(pkg.sdk.min, '2.11.0');
        assert.match(await page.innerText('#snippet'), /markdown\/preview :article/);
        assert.equal(await page.locator('#api a[href$="/preview"]').getAttribute('href'),
          'https://moi-meta.github.io/moi/v2.11.0/#'+pin+'/preview');
      }
      if (pkg.name === 'moi-charts' && !pkg.version.includes('-')) {
        const [major, minor] = pkg.version.split('.').map(Number);
        const level = major > 0 ? 10 + minor : minor;
        const snippet = level === 12 ? 'charts/line-style 2 7 4 -2'
          : level >= 11 ? 'charts/hover-animation' : level >= 9 ? 'charts/heatmap' : level === 8 ? 'output/csv'
          : level === 7 ? 'charts/log-scale' : level === 6 ? 'charts/doughnut'
          : level === 5 ? 'scale/zoom' : level === 4 ? 'charts/dataset' : 'charts/gauge';
        assert.ok((await page.innerText('#snippet')).includes(snippet));
        const trend = page.locator('#api a[href$="/trend"]');
        assert.equal(await trend.getAttribute('href'),'https://moi-meta.github.io/moi/v'+pkg.sdk.min+'/#'+pin+'/trend');
        for (const [introduced, methods] of [
          [2, ['columns']],
          [3, ['inspection']],
          [4, ['timeline']],
          [5, ['pinchable', 'viewport', 'append-sample']],
          [6, ['chart', 'legend', 'bubble-series', 'doughnut', 'radar', 'polar-area']],
          [7, ['calendar-scale', 'log-scale', 'gradient', 'tooltip-view', 'calendar-ticks']],
          [8, ['prepare', 'inspect-sample', 'snapshot', 'output/png', 'output/svg', 'output/csv']],
          [9, ['candlesticks', 'ohlc', 'box-plot', 'histogram', 'heatmap', 'matrix-labels',
               'waterfall', 'scale/live-trace', 'scale/push-sample!', 'scale/trace-at']],
          [11, ['hover-animation', 'hover-highlight', 'bar-indicator', 'slice-gap', 'slice-expand', 'slice-outline']]
        ]) {
          for (const method of methods) {
            assert.equal(await page.locator('#api a[href$="/'+method+'"]').count(),
              level >= introduced ? 1 : 0, pin+' '+method);
          }
        }
      } else if (pin === 'moi-charts@0.1.0-preview.5') {
        assert.match(await page.innerText('#snippet'),/chart\/bars/);
      }
      if (pkg.name === 'moi-bluetooth') {
        const modes = pin === 'moi-bluetooth@0.4.0';
        assert.equal((await page.innerText('#snippet')).includes('bluetooth/capabilities!'),modes);
        for (const method of ['capabilities!', 'capabilities', 'open-settings!', 'pair!']) {
          assert.equal(await page.locator('#api a[href$="/'+method+'"]').count(),modes ? 1 : 0);
        }
      }
      if (['moi-bluetooth@0.2.0','moi-bluetooth@0.3.0','moi-bluetooth@0.4.0'].includes(pin)) {
        const base = await command.innerText();
        await page.locator('input[value="discovery"]').check();
        await page.locator('input[value="ble"]').check();
        assert.match(await command.innerText(), /--features ble,discovery /);
        assert.match(await page.innerText('#snippet'), /ble\/service/);
        assert.match(await page.innerText('#snippet'), /androidNeverForLocation/);
        await page.locator('input[value="discovery"]').uncheck();
        await page.locator('input[value="ble"]').uncheck();
        assert.equal(await command.innerText(),base);
      }
      if (['moi-network@0.2.0','moi-network@0.3.0','moi-network@0.4.0','moi-network@0.5.0','moi-network@0.6.0'].includes(pin)) {
        const clients = pin !== 'moi-network@0.2.0';
        const profiles = pin === 'moi-network@0.6.0';
        const tls = profiles || pin === 'moi-network@0.5.0';
        for (const route of ['profile','perform-with','peer-chain','resumed?','forget-sessions!','dispose!']) {
          const links = await page.locator('#api a').evaluateAll(nodes => nodes.map(n => decodeURIComponent(n.href)));
          assert.equal(links.some(link => link.endsWith('/tls/'+route)),profiles,route);
        }
        const resolver = tls || pin === 'moi-network@0.4.0';
        assert.equal(await page.locator('#api a[href$="/tls/perform"]').count(),tls ? 1 : 0);
        assert.equal(await page.locator('#api a[href$="/tcp/resolve"]').count(),resolver ? 1 : 0);
        assert.equal(await page.locator('#features input').count(),tls ? 4 : clients ? 3 : 1);
        for (const route of ['tcp/perform','tcp/read!','tcp/write-all!','cost/perform']) {
          assert.equal(await page.locator('#api a[href$="/'+route+'"]').count(),clients ? 1 : 0);
        }
        const input = page.getByRole('checkbox', {name:/multicast/i});
        const base = await command.innerText();
        assert(!base.includes('--features'));
        await input.check();
        assert.equal(await command.innerText(),base.replace(' --registry ', ' --features multicast --registry '));
        assert.match(await page.innerText('#snippet'),/moi-network\/multicast/);
        await layouts(page, 'network');
        await input.uncheck();
        assert.equal(await command.innerText(),base);
        if (clients) {
          const initial = await page.innerText('#snippet');
          const secure = page.locator('input[value="tls"]');
          if (tls) {
            await secure.check();
            assert.equal(await command.innerText(),base.replace(' --registry ', ' --features tls --registry '));
            assert.match(await page.innerText('#snippet'),/moi-network\/tls[\s\S]*tls\/perform[\s\S]*tls\/version/);
            assert.doesNotMatch(await page.innerText('#snippet'),/tcp\//);
            assert.equal((await page.innerText('#snippet')).includes('tls/profile'),profiles);
            assert.equal((await page.innerText('#snippet')).includes('tls/dispose!'),profiles);
            await secure.uncheck();
          }
          await page.locator('input[value="tcp"]').check();
          await page.locator('input[value="cost"]').check();
          assert.equal(await command.innerText(),base.replace(' --registry ', ' --features cost,tcp --registry '));
          assert.match(await page.innerText('#snippet'),/cost\/perform[\s\S]*tcp\/read!/);
          assert.equal((await page.innerText('#snippet')).includes('tcp/resolve :addresses "localhost" :auto 3'),resolver);
          await input.check();
          assert.match(await command.innerText(),/--features cost,multicast,tcp /);
          if (tls) {
            await secure.check();
            assert.match(await command.innerText(),/--features cost,multicast,tcp,tls /);
            await secure.uncheck();
            assert.doesNotMatch(await page.innerText('#snippet'),/tls\//);
          }
          await page.locator('input[value="tcp"]').uncheck();
          assert.doesNotMatch(await page.innerText('#snippet'),/tcp\//);
          await page.locator('input[value="cost"]').uncheck();
          await input.uncheck();
          assert.equal(await page.innerText('#snippet'),initial);
          assert.equal(await command.innerText(),base);
        }
      } else if (pkg.name === 'moi-bluetooth') {
        assert(await page.locator('#features').isVisible(),pin);
        assert.equal(await page.locator('#features input').count(),pkg.version === '0.1.0' ? 1 : 2);
      } else {
        assert(!(await page.locator('#features').isVisible()),pin);
      }
      assert.equal(await page.locator('#versions a').count(),packages.filter(p => p.name===pkg.name).length);
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),pin);
    }
    const sample = ['1.2.1','2.0.0-rc.2','1.10.0','2.0.0-rc.10','1.9.9'].map((version,i) =>
      ({...packages[0],name:'demo',version,targets:[i===0?'windows-x64':'linux-x64']}));
    await page.route('**/registry-sdk2.json',r => r.fulfill({json:{schema:2,packages:sample}}));
    await page.goto(url);
    assert.equal(await cards.locator('small').innerText(),'v1.10.0');
    await page.selectOption('select','windows-x64');
    assert.equal(await cards.locator('small').innerText(),'v1.2.1');
    await cards.click();
    await active.waitFor();
    assert.equal(await active.innerText(),'v1.2.1');
    assert.deepEqual(await page.locator('#versions a').allTextContents(),
      ['v1.10.0Latest','v1.9.9','v1.2.1','v2.0.0-rc.10','v2.0.0-rc.2']);
    await page.goto(url+'?q=demo%402.0.0-rc.10');
    assert.equal(await cards.locator('small').innerText(),'v2.0.0-rc.10');
    await page.check('[type=checkbox]');
    assert.equal(await cards.count(),0);
    await page.unroute('**/registry-sdk2.json');
  }
  assert.deepEqual(errors,[]);
  console.log('Passed package grouping, history, filters, keyboard, copy, deep links, accessibility and five widths',url);
  if (!process.argv[2]) {
    await page.route('**/registry-sdk2.json', r => r.abort());
    await page.goto(url);
    await page.waitForSelector('#status button');
    await page.unroute('**/registry-sdk2.json');
    await page.click('#status button');
    await page.waitForSelector('.card');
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
