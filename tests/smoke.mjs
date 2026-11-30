/*
 * Smoke tests. No dependencies are needed for the static checks:
 *
 *   node tests/smoke.mjs
 *
 * The browser checks need Playwright and a Chromium binary. They are skipped
 * unless PW_ROOT points at a folder that can resolve "playwright-core"
 * (for example the folder holding node_modules) and CHROME_PATH is set, or
 * Playwright's own browser is installed:
 *
 *   PW_ROOT=/path/to/project/ node tests/smoke.mjs
 *   PW_ROOT=/path/to/project/ CHROME_PATH=/path/to/chrome node tests/smoke.mjs
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');

let failed = 0;
function check(name, ok, detail) {
  console.log((ok ? 'ok   ' : 'FAIL ') + name + (ok || !detail ? '' : ': ' + detail));
  if (!ok) failed++;
}

/* ---------- Static checks ---------- */

const sandbox = { window: {} };
vm.runInNewContext(read('js/config.js'), sandbox);
const CONFIG = sandbox.window.JALUZI_CONFIG;
const I18N = sandbox.window.JALUZI_I18N;

const ruKeys = Object.keys(I18N.ru);
const azKeys = Object.keys(I18N.az);
check('RU and AZ dictionaries have the same keys',
  ruKeys.every((k) => k in I18N.az) && azKeys.every((k) => k in I18N.ru),
  ruKeys.filter((k) => !(k in I18N.az)).concat(azKeys.filter((k) => !(k in I18N.ru))).join(', '));

const html = read('index.html');
const used = new Set();
for (const m of html.matchAll(/data-i18n="([^"]+)"/g)) used.add(m[1]);
for (const m of html.matchAll(/data-i18n-attr="([^"]+)"/g)) {
  m[1].split(';').forEach((p) => { const i = p.indexOf(':'); if (i > 0) used.add(p.slice(i + 1).trim()); });
}
const missing = [...used].filter((k) => !(k in I18N.ru) || !(k in I18N.az));
check('every data-i18n key used in index.html exists in RU and AZ', missing.length === 0, missing.join(', '));

check('static HTML matches the AZ default (lang, title, description, og:title)',
  /<html lang="az">/.test(html) &&
  html.includes('<title>' + I18N.az['meta.title'].replace('{brand}', CONFIG.brand) + '</title>') &&
  html.includes('content="' + I18N.az['meta.desc'] + '"') &&
  !/[А-Яа-я]/.test(html),
  'index.html static text is not Azerbaijani');

const emDash = String.fromCharCode(0x2014);
const textFiles = ['index.html', 'README.md', 'css/styles.css', 'js/config.js', 'js/i18n.js', 'js/hero.js', 'js/main.js'];
check('no em dashes in copy, code or docs', textFiles.every((f) => !read(f).includes(emDash)));

check('asset paths in index.html are relative',
  !/(src|href)="\/(?!\/)/.test(html));

/* ---------- Browser checks (optional) ---------- */

const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml' };
function serve() {
  const srv = http.createServer((req, res) => {
    let p = decodeURIComponent(req.url.split('?')[0]);
    if (p.endsWith('/')) p += 'index.html';
    const f = path.join(root, p);
    if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end('nf'); return; }
    res.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' });
    fs.createReadStream(f).pipe(res);
  });
  return new Promise((r) => srv.listen(0, '127.0.0.1', () => r(srv)));
}

async function browserChecks() {
  let chromium;
  try {
    const req = createRequire(process.env.PW_ROOT || (process.cwd() + '/'));
    ({ chromium } = req('playwright-core'));
  } catch (e) {
    console.log('skip browser checks (playwright-core not found, set PW_ROOT)');
    return;
  }
  const srv = await serve();
  const base = 'http://127.0.0.1:' + srv.address().port + '/';
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || undefined,
    args: ['--no-sandbox']
  });

  // Config overrides so the checks run in seconds and can exercise real contacts.
  const quick = (body) => body
    .replace('idleDelayMs: 3200', 'idleDelayMs: 300')
    .replace('sweepCycles: 2', 'sweepCycles: 0.3')
    .replace('sweepSpeed: 0.5,', 'sweepSpeed: 6,');
  const real = (body) => body
    .replace("'+994XXXXXXXXX'", "'+994501234567'")
    .replace("'994XXXXXXXXX'", "'994501234567'");

  async function open(opts) {
    const ctx = await browser.newContext({
      viewport: opts.viewport || { width: 1440, height: 900 },
      reducedMotion: opts.reducedMotion || 'no-preference'
    });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    page.on('console', (m) => { if (m.type() === 'error' && !/maps\.google|ERR_/.test(m.text())) errors.push(m.text()); });
    await page.route('**/js/config.js', async (route) => {
      const res = await route.fetch();
      let body = await res.text();
      if (opts.quick) body = quick(body);
      if (opts.real) body = real(body);
      await route.fulfill({ response: res, body });
    });
    await page.goto(base);
    await page.waitForFunction(() => window.JaluziHero);
    return { ctx, page, errors };
  }

  // Layout and console
  for (const w of [375, 1440]) {
    const { ctx, page, errors } = await open({ viewport: { width: w, height: 800 } });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    check('no horizontal overflow at ' + w, overflow <= 0, String(overflow));
    check('no console errors at ' + w, errors.length === 0, errors.join(' | '));
    await ctx.close();
  }

  // Placeholder guard
  {
    const { ctx, page } = await open({});
    const st = await page.evaluate(() => ({
      waHref: document.querySelector('[data-link="whatsapp"]').getAttribute('href'),
      callHref: document.querySelector('[data-link="phone"]').getAttribute('href'),
      disabled: document.querySelector('#measureForm button[type="submit"]').disabled,
      notice: !document.getElementById('formPending').hidden
    }));
    check('placeholder contacts disable WhatsApp and call links', st.waHref === null && st.callHref === null, JSON.stringify(st));
    check('placeholder contacts disable the form and show a notice', st.disabled && st.notice);
    await ctx.close();
  }
  {
    const { ctx, page } = await open({ real: true });
    await page.fill('#fName', 'Test');
    await page.fill('#fPhone', '+994 50 111 22 33');
    const st = await page.evaluate(() => ({
      waHref: document.querySelector('[data-link="whatsapp"]').getAttribute('href'),
      disabled: document.querySelector('#measureForm button[type="submit"]').disabled
    }));
    check('real contacts enable links and the form', st.waHref === 'https://wa.me/994501234567' && !st.disabled, JSON.stringify(st));
    await ctx.close();
  }

  // Hero: opens near the cursor and stays open over the header strip
  {
    const { ctx, page } = await open({});
    await page.mouse.move(700, 450);
    await page.mouse.move(720, 450, { steps: 6 });
    await page.waitForTimeout(700);
    const o = await page.evaluate(() => window.JaluziHero.openness());
    const near = Math.max(...o);
    const far = Math.min(...o);
    check('slats open near the cursor and stay closed far away', near > 0.8 && far < 0.05, near + ' / ' + far);

    await page.mouse.move(720, 20, { steps: 6 });
    await page.waitForTimeout(500);
    const max2 = await page.evaluate(() => Math.max(...window.JaluziHero.openness()));
    check('slats stay open with the cursor over the header strip', max2 > 0.8, String(max2));
    await ctx.close();
  }

  // Hero: the idle sweep ends and the loop settles
  {
    const { ctx, page } = await open({ quick: true });
    await page.waitForTimeout(5000);
    const a = await page.evaluate(() => ({ running: window.JaluziHero.running(), f: window.JaluziHero.frames() }));
    await page.waitForTimeout(800);
    const f2 = await page.evaluate(() => window.JaluziHero.frames());
    check('hero loop settles after the idle sweep', !a.running && a.f > 0 && f2 === a.f, JSON.stringify({ a, f2 }));
    await ctx.close();
  }

  // Reduced motion
  {
    const { ctx, page } = await open({ reducedMotion: 'reduce' });
    await page.waitForTimeout(600);
    const f = await page.evaluate(() => ({ frames: window.JaluziHero.frames(), reduced: window.JaluziHero.reduced() }));
    check('reduced motion renders no animation frames', f.reduced && f.frames === 0, JSON.stringify(f));
    await ctx.close();
  }

  // Language
  {
    const { ctx, page } = await open({});
    const def = await page.evaluate(() => document.documentElement.lang);
    check('default language is AZ', def === 'az', def);
    await page.click('[data-lang-btn="ru"]');
    const st = await page.evaluate(() => ({
      lang: document.documentElement.lang,
      og: document.querySelector('meta[property="og:description"]').getAttribute('content')
    }));
    check('switching to RU sets lang and og:description', st.lang === 'ru' && /[А-Яа-я]/.test(st.og), JSON.stringify(st));
    await ctx.close();
  }

  await browser.close();
  srv.close();
}

await browserChecks();

if (failed) {
  console.log('\n' + failed + ' check(s) failed');
  process.exit(1);
}
console.log('\nall checks passed');
