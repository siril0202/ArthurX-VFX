// node tools/test.mjs [URL]   drives every control in the gallery with real touch, mouse and key events at phone and desktop widths. Exits 1 on a failure.
// Needs Node 22 or later and Chrome, Chromium or Edge (set CHROME if it is somewhere unusual).
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { rmSync, mkdtempSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.md': 'text/markdown; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8', '.webp': 'image/webp', '.png': 'image/png', '.gif': 'image/gif', '.svg': 'image/svg+xml',
};

let server = null;
let URL_ = process.argv[2];
if (!URL_) {
  server = createServer(async (req, res) => {
    try {
      const u = new URL(req.url || '/', 'http://127.0.0.1');
      let p = resolve(root, decodeURIComponent(u.pathname).replace(/^\/+/, ''));
      if (!p.startsWith(root)) { res.writeHead(403).end('Forbidden'); return; }
      const st = await stat(p).catch(() => null);
      if (st?.isDirectory()) p = join(p, 'index.html');
      const data = await readFile(p);
      res.writeHead(200, { 'Content-Type': MIME[extname(p)] || 'application/octet-stream' });
      res.end(data);
    } catch { res.writeHead(404).end('Not found'); }
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  URL_ = `http://127.0.0.1:${server.address().port}/gallery/`;
}

const localAppData = process.env.LOCALAPPDATA || '';
const CHROME = process.env.CHROME || [
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  localAppData ? join(localAppData, 'Google/Chrome/Application/chrome.exe') : '',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
].filter(Boolean).find(existsSync);
if (!CHROME) { console.error('Chrome/Edge not found. Set CHROME env var.'); process.exit(2); }

const PORT = 9800 + Math.floor(Math.random() * 150), PROFILE = mkdtempSync(join(tmpdir(), 'axv-'));
const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${PROFILE}`, '--no-first-run', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let targets;
for (let i = 0; i < 60; i++) { try { targets = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json(); if (Array.isArray(targets) && targets.some((t) => t.type === 'page')) break; } catch {} await sleep(200); }
const ws = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r, { once: true }));
let id = 0; const pending = new Map(), logs = [];
ws.addEventListener('message', (e) => {
  const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
  if (m.method === 'Runtime.exceptionThrown') logs.push('EXC ' + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text));
  if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') logs.push('CONSOLE ' + m.params.args.map((a) => a.value ?? a.description).join(' '));
});
const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, (m) => (m.error ? rej(new Error(`${method}: ${m.error.message}`)) : res(m.result))); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (expr) => (await send('Runtime.evaluate', { expression: expr, returnByValue: true })).result.value;
await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 900, deviceScaleFactor: 2, mobile: true });
await send('Emulation.setTouchEmulationEnabled', { enabled: true });
await send('Page.enable'); await send('Page.navigate', { url: URL_ }); await sleep(1800);

// "tag >>> selector" reaches into the element's shadow root
const find = (s) => { const [host, inner] = s.split(' >>> '); return inner ? `document.querySelector(${JSON.stringify(host)}).shadowRoot.querySelector(${JSON.stringify(inner)})` : `document.querySelector(${JSON.stringify(host)})`; };
const at = async (s, fx = 0.5, fy = 0.5) => JSON.parse(await ev(`(() => { const e = ${find(s)}; e.scrollIntoView({ block: 'center' }); const b = e.getBoundingClientRect(); return JSON.stringify([b.left + b.width * ${fx}, b.top + b.height * ${fy}]); })()`));
const touch = (type, x, y) => send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
const tap = async (s, fx, fy) => { const [x, y] = await at(s, fx, fy); await sleep(150); await touch('touchStart', x, y); await touch('touchEnd', x, y); };
const key = async (k, code) => { await send('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code: k, windowsVirtualKeyCode: code }); await send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code: k, windowsVirtualKeyCode: code }); };
const type = async (text) => { for (const ch of text) { await send('Input.dispatchKeyEvent', { type: 'keyDown', key: ch, text: ch }); await send('Input.dispatchKeyEvent', { type: 'keyUp', key: ch }); await sleep(40); } };
let fails = 0;
const check = (name, ok, got) => { if (!ok) fails++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${got !== undefined ? `  ->  ${got}` : ''}`); };

check('all eleven elements are defined', (await ev(`['button','toggle','slider','checkbox','radio','input','tabs','progress','rating','toast','tooltip'].every((n) => customElements.get('arthurx-' + n))`)));
check('one shared core', (await ev('window.ArthurXFX.version')) === 1);
{ await tap('arthurx-button[data-demo=primary] >>> .btn'); await sleep(1200); check('button: tap fires click and done() lands the check', +(await ev(`${find('arthurx-button[data-demo=primary] >>> .btn')}.style.getPropertyValue('--ok')`)) > 0.5); }
{ await tap('arthurx-toggle >>> .tog'); await sleep(500); check('toggle: tap turns it on', await ev(`document.querySelector('arthurx-toggle').checked`));
  check('toggle: aria-checked follows', (await ev(`${find('arthurx-toggle >>> .tog')}.getAttribute('aria-checked')`)) === 'true'); }
{ const [x, y] = await at('arthurx-slider >>> .sld', 0.2); const [x1] = await at('arthurx-slider >>> .sld', 0.9); await sleep(200); await touch('touchStart', x, y);
  for (let i = 1; i <= 10; i++) { await touch('touchMove', x + (x1 - x) * i / 10, y); await sleep(25); } await touch('touchEnd', x1, y); await sleep(400);
  const v = +(await ev(`document.querySelector('arthurx-slider').value`)); check('slider: a drag moves it', v > 70, v);
  await ev(`${find('arthurx-slider >>> input')}.focus()`); await key('ArrowLeft', 37); await sleep(200); check('slider: arrow key steps it', +(await ev(`document.querySelector('arthurx-slider').value`)) === v - 1); }
{ await tap('arthurx-checkbox >>> .box'); await sleep(400); check('checkbox: tap ticks it', await ev(`document.querySelector('arthurx-checkbox').checked`)); }
{ await tap('arthurx-radio >>> label:nth-child(2) .dot'); await sleep(400); check('radio: tap selects B', (await ev(`document.querySelector('arthurx-radio').value`)) === 'b'); }
{ await tap('arthurx-input >>> input'); await sleep(200); await type('hey'); await sleep(300); check('input: typing sets the value', (await ev(`document.querySelector('arthurx-input').value`)) === 'hey'); }
{ await tap('arthurx-tabs >>> button:nth-of-type(3)'); await sleep(500); check('tabs: tap selects the third', (await ev(`document.querySelector('arthurx-tabs').selected`)) === 2);
  await ev(`${find('arthurx-tabs >>> button:nth-of-type(3)')}.focus()`); await key('ArrowLeft', 37); await sleep(300); check('tabs: arrow key moves back', (await ev(`document.querySelector('arthurx-tabs').selected`)) === 1); }
{ await tap('arthurx-rating >>> button:nth-child(4)'); await sleep(700); check('rating: tap sets four', (await ev(`document.querySelector('arthurx-rating').value`)) === 4);
  check('rating: four stars lit', (await ev(`${find('arthurx-rating >>> .stars')}.querySelectorAll('.lit').length`)) === 4); }
{ await at('arthurx-progress'); let done = false; for (let i = 0; i < 24 && !done; i++) { await sleep(500); done = await ev(`document.querySelector('arthurx-progress').done`); }
  check('progress: the demo load completes', done, await ev(`${find('arthurx-progress >>> .pct')}.textContent`)); }
{ await ev(`(() => { const p = document.querySelector('arthurx-progress'); p.removeAttribute('demo'); p.reset(); p.set(0.5); })()`); await sleep(1500);
  check('progress: set(0.5) eases to half', Math.abs((await ev(`+getComputedStyle(${find('arthurx-progress >>> .prog')}).getPropertyValue('--v')`)) - 0.5) < 0.02); }
{ await tap('[data-demo=save] >>> .btn'); await sleep(900); check('toast: it arrives', await ev(`document.querySelector('arthurx-toast').open`)); await sleep(3400); check('toast: it leaves', !(await ev(`document.querySelector('arthurx-toast').open`))); }
{ await tap('arthurx-tooltip >>> .help'); await sleep(600); check('tooltip: tap opens it', await ev(`document.querySelector('arthurx-tooltip').open`)); await key('Escape', 27); await sleep(300); check('tooltip: Escape closes it', !(await ev(`document.querySelector('arthurx-tooltip').open`))); }
{ await ev(`(() => { const f = document.createElement('form'); f.id = 'tf'; f.innerHTML = '<arthurx-checkbox name="c" checked></arthurx-checkbox><arthurx-slider name="s" value="42"></arthurx-slider><arthurx-rating name="r" value="3"></arthurx-rating><arthurx-toggle name="t" checked></arthurx-toggle><arthurx-input name="i" value="hi"></arthurx-input><arthurx-radio name="rad"><option value="x">X</option><option value="y" selected>Y</option></arthurx-radio>'; document.body.append(f); })()`); await sleep(300);
  const qs = await ev(`new URLSearchParams(new FormData(document.getElementById('tf'))).toString()`);
  check('forms: values are sent with a form', qs === 'c=on&s=42&r=3&t=on&i=hi&rad=y', qs); }
check('no horizontal scroll at 390', (await ev('document.documentElement.scrollWidth')) <= 390, await ev('document.documentElement.scrollWidth'));

// Desktop verification on main landing page (/)
const baseUrl = new URL('../', URL_).href;
await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
await send('Emulation.setTouchEmulationEnabled', { enabled: false });
await send('Page.navigate', { url: baseUrl }); await sleep(1200);
check('landing: hero and gallery loaded', (await ev('document.querySelectorAll("#grid .card").length')) === 12);
check('landing: no horizontal scroll at 1280', (await ev('document.documentElement.scrollWidth')) <= 1280, await ev('document.documentElement.scrollWidth'));
{ const [x, y] = await at('#hero-btn >>> .btn'); await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 }); await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 }); await sleep(1000);
  check('landing: desktop mouse click works on hero button', +(await ev(`${find('#hero-btn >>> .btn')}.style.getPropertyValue('--ok')`)) > 0.5); }

// Check all 11 individual component pages load cleanly without errors
for (const name of ['button', 'toggle', 'slider', 'checkbox', 'radio', 'input', 'tabs', 'progress', 'rating', 'toast', 'tooltip']) {
  await send('Page.navigate', { url: `${baseUrl}${name}/` }); await sleep(400);
  const hasEl = await ev(`!!document.querySelector('arthurx-${name}')`);
  if (!hasEl) { fails++; console.log(`FAIL ${name}/ page missing <arthurx-${name}>`); }
}
console.log('ok   all 11 individual component pages loaded');

if (logs.length) { console.log(logs.join('\n')); fails++; }
ws.close(); chrome.kill(); if (server) server.close();
await sleep(300); try { rmSync(PROFILE, { recursive: true, force: true }); } catch {}
process.exit(fails ? 1 : 0);
