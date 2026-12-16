// Ujian hujung-ke-hujung dalam browser sebenar (Chrome), pada saiz komputer dan telefon.
// Jalankan: npm run test:e2e   (guna CHROME_PATH jika Chrome bukan di /usr/bin/google-chrome)
// Data rekaan sahaja. Tiada rangkaian luar: semua fail dihidangkan oleh pelayan tempatan di bawah.
import { chromium } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile, mkdtemp } from 'node:fs/promises';
import { join, extname, normalize } from 'node:path';
import { tmpdir } from 'node:os';
import assert from 'node:assert/strict';

const ROOT = new URL('..', import.meta.url).pathname;
const FIX = join(ROOT, 'tests/fixtures');
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.ttf': 'font/ttf', '.json': 'application/json' };

const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^\/+/, '') || 'index.html';
  try {
    const body = await readFile(join(ROOT, path));
    res.writeHead(200, { 'content-type': TYPES[extname(path)] || 'application/octet-stream' });
    res.end(body);
  } catch {
    res.writeHead(404); res.end();
  }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const BASE = `http://127.0.0.1:${server.address().port}`;

const LIST = [
  'Bil\tNama\tNo. IC',
  '1\tAhmad Danish bin Rosli\t120314101235',
  '2\tNur Aisyah binti Kamal\t50312101234',
  '3\tTan Wei Ling\t120219145566',
].join('\n');

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
let passed = 0;
async function check(name, fn) {
  try { await fn(); passed++; console.log(`ok - ${name}`); }
  catch (e) { console.log(`not ok - ${name}\n  ${e.message}`); process.exitCode = 1; }
}

for (const [label, viewport] of [['komputer', { width: 1440, height: 900 }], ['telefon', { width: 375, height: 812 }]]) {
  const ctx = await browser.newContext({ viewport, acceptDownloads: true, serviceWorkers: 'block' });
  ctx.setDefaultTimeout(8000);
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/Fail Word/.test(m.text())) errors.push(m.text()); });
  page.on('request', (r) => { if (!r.url().startsWith(BASE) && !/^(data|blob):/.test(r.url())) errors.push(`luar: ${r.url()}`); });

  await check(`[${label}] link utama terus buka app`, async () => {
    await page.goto(`${BASE}/`);
    assert.equal(await page.textContent('h1'), 'JANA SIJIL');
    assert.match(await page.textContent('#uploadTile'), /Upload sijil sendiri/);
  });

  await check(`[${label}] link lama app.html terus masuk app`, async () => {
    await page.goto(`${BASE}/app.html`);
    await page.waitForSelector('#uploadTile');
    assert.ok(!page.url().endsWith('app.html'), page.url());
  });

  await check(`[${label}] langkah 1: Melintang/Menegak, 10 template dan petak Upload sijil sendiri`, async () => {
    assert.equal(await page.isVisible('[data-orient="landscape"]'), true);
    assert.equal(await page.isVisible('[data-orient="portrait"]'), true);
    assert.equal(await page.locator('.design-option[data-design]').count(), 10);
    assert.equal(await page.isVisible('#uploadTile'), true);
    assert.equal(await page.getAttribute('#uploadTile', 'for'), 'fileInput');
    assert.equal(await page.isVisible('#designForm'), false);
  });

  await check(`[${label}] pilih template Songket: gambar sijil + borang maklumat muncul`, async () => {
    await page.click('.design-option[data-design="songket"]');
    await page.waitForSelector('#designForm:not([hidden])');
    await page.waitForFunction(() => {
      const t = JSON.parse(localStorage.getItem('sijil-bulk-print:template:v1') || '{}');
      return t.design?.id === 'songket' && t.image?.startsWith('data:image/jpeg');
    });
    assert.equal(await page.isVisible('.stage-img'), true);
    assert.equal(await page.getAttribute('.design-option[data-design="songket"]', 'aria-pressed'), 'true');
    assert.equal(await page.inputValue('#df-tajuk'), 'SIJIL PENGHARGAAN');
  });

  await check(`[${label}] isi nama program dan kosongkan penandatangan kedua`, async () => {
    const before = await page.evaluate(() => JSON.parse(localStorage.getItem('sijil-bulk-print:template:v1')).image);
    await page.fill('#df-program', 'Kejohanan Bola Sepak 2026');
    await page.fill('#df-ttd2_nama', '');
    await page.fill('#df-ttd2_jawatan', '');
    await page.waitForFunction((old) => {
      const t = JSON.parse(localStorage.getItem('sijil-bulk-print:template:v1'));
      return t.design.values.program === 'Kejohanan Bola Sepak 2026' && t.design.values.ttd2_nama === '' && t.image !== old;
    }, before);
  });

  await check(`[${label}] muat semula: template dan maklumat kekal`, async () => {
    await page.reload();
    await page.waitForSelector('#designForm:not([hidden])');
    assert.equal(await page.inputValue('#df-program'), 'Kejohanan Bola Sepak 2026');
    assert.equal(await page.getAttribute('.design-option[data-design="songket"]', 'aria-pressed'), 'true');
  });

  await check(`[${label}] tukar ke Menegak: template sama, sijil jadi menegak`, async () => {
    const before = await page.evaluate(() => JSON.parse(localStorage.getItem('sijil-bulk-print:template:v1')).image);
    await page.click('[data-orient="portrait"]');
    await page.waitForFunction((old) => {
      const t = JSON.parse(localStorage.getItem('sijil-bulk-print:template:v1'));
      return t.orientation === 'portrait' && t.design.id === 'songket' && t.image !== old;
    }, before);
    const box = await page.locator('.stage').boundingBox();
    assert.ok(box.height > box.width, 'pratonton menegak');
    assert.equal(await page.inputValue('#df-program'), 'Kejohanan Bola Sepak 2026');
    assert.equal(await page.getAttribute('[data-orient="portrait"]', 'aria-pressed'), 'true');
  });

  await check(`[${label}] fail Word ditolak dengan arahan simpan sebagai PDF`, async () => {
    await page.setInputFiles('#fileInput', { name: 'sijil.docx', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', buffer: Buffer.from('PK') });
    await page.waitForSelector('#fileError:not([hidden])');
    assert.match(await page.textContent('#fileError'), /^Fail Word perlu disimpan sebagai PDF dahulu\./);
    assert.equal(await page.isVisible('#removeImageBtn'), false);
  });

  await check(`[${label}] PDF diterima, kemudian boleh Buang`, async () => {
    await page.setInputFiles('#fileInput', join(FIX, 'sijil-tpl.pdf'));
    await page.waitForFunction(() => document.querySelector('#fileName').textContent.includes('sijil-tpl.pdf'));
    assert.equal(await page.isVisible('#fileError'), false);
    assert.equal(await page.isVisible('.stage-img'), true);
    assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('sijil-bulk-print:template:v1')).design), null);
    await page.click('#removeImageBtn');
    assert.equal(await page.isVisible('.stage-img'), false);
  });

  await check(`[${label}] senarai ditampal, IC tak lengkap diberi amaran merah`, async () => {
    await page.setInputFiles('#fileInput', join(FIX, 'sijil.jpg'));
    await page.waitForFunction(() => document.querySelector('#fileName').textContent.includes('sijil.jpg'));
    await page.fill('#listInput', LIST);
    assert.match(await page.textContent('#listSummary'), /3 murid/);
    assert.match(await page.textContent('#icAlert'), /1 murid ada No\. IC yang tidak lengkap \(Bil 2\)/);
  });

  await check(`[${label}] muat turun PDF dan halaman ujian`, async () => {
    const dir = await mkdtemp(join(tmpdir(), 'sijil-'));
    let [dl] = await Promise.all([page.waitForEvent('download'), page.click('#downloadBtn')]);
    assert.match(dl.suggestedFilename(), /^sijil-\d{8}\.pdf$/);
    const pdf = await readFile(await dl.path());
    assert.equal(pdf.subarray(0, 4).toString(), '%PDF');
    await dl.saveAs(join(dir, 'a.pdf'));
    await page.click('[data-mode="teks"]');
    [dl] = await Promise.all([page.waitForEvent('download'), page.click('#testBtn')]);
    assert.equal(dl.suggestedFilename(), 'sijil-ujian.pdf');
  });

  await check(`[${label}] muat semula: susunan sijil kekal, senarai nama tidak disimpan`, async () => {
    await page.reload();
    assert.match(await page.textContent('#fileName'), /sijil\.jpg/);
    assert.equal(await page.inputValue('#listInput'), '');
  });

  await check(`[${label}] tiada ralat dan tiada panggilan ke server luar`, async () => {
    assert.deepEqual(errors, []);
  });
  await ctx.close();
}

await browser.close();
server.close();
console.log(`\nE2E: ${passed} lulus${process.exitCode ? ', ADA YANG GAGAL' : ', 0 gagal'}`);
