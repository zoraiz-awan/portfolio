// Regression test for the Replay intro button.
//
// Bug this guards (2026-12-31): Replay did nothing on a real desktop
// browser. Hover decoded the pen sound and called AudioContext.resume()
// before any user gesture; that promise can stay pending forever in
// Chrome, the cached prepare promise never settled, and the animation
// waited on it. Headless tests passed because headless Chrome allows
// resume without a gesture. This test therefore mocks a resume() that
// never settles, hovers before clicking like a real mouse, and
// asserts the writing still starts promptly. Audio must never block
// the animation.
//
// Zero dependencies: drives system Chrome over CDP with Node's built-in
// WebSocket and http server. Run after `npm run build`.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';

const CHROME = process.env.CHROME_BIN || 'google-chrome';
const PORT = 4399;
const DEBUG_PORT = 9339;
const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript',
  '.mp3': 'audio/mpeg', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.webp': 'image/webp', '.xml': 'application/xml',
  '.txt': 'text/plain', '.woff2': 'font/woff2' };

const server = createServer(async (req, res) => {
  let path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (path.endsWith('/')) path += 'index.html';
  try {
    const body = await readFile(join('dist', path));
    res.writeHead(200, { 'content-type': MIME[extname(path)] || 'application/octet-stream' });
    res.end(body);
  } catch { res.writeHead(404); res.end('not found'); }
});
await new Promise((r) => server.listen(PORT, r));

const chrome = spawn(CHROME, [
  '--headless=new', '--no-sandbox', '--disable-gpu',
  '--autoplay-policy=user-gesture-required',
  `--remote-debugging-port=${DEBUG_PORT}`, 'about:blank',
], { stdio: 'ignore' });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let ws;
try {
  // Wait for the debugging endpoint, then grab the page target.
  let target;
  // Sleep every round, not only on fetch errors: an empty target list
  // otherwise burns all retries in milliseconds before Chrome is up,
  // which flaked PR CI twice on 2027-01-02. by M
  for (let n = 0; n < 100 && !target; n++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${DEBUG_PORT}/json/list`)).json();
      target = list.find((t) => t.type === 'page');
    } catch { /* endpoint not up yet */ }
    if (!target) await sleep(200);
  }
  if (!target) throw new Error('Chrome debugging target never appeared');

  ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r, { once: true }));
  let id = 0;
  const pending = new Map();
  const errors = [];
  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
    if (msg.method === 'Runtime.exceptionThrown') {
      errors.push(msg.params.exceptionDetails.text || 'page error');
    }
  });
  const send = (method, params = {}) => new Promise((resolve) => {
    const mid = ++id;
    pending.set(mid, resolve);
    ws.send(JSON.stringify({ id: mid, method, params }));
  });
  const evaluate = async (expression) => {
    const msg = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (msg.result.exceptionDetails) throw new Error(JSON.stringify(msg.result.exceptionDetails));
    return msg.result.result.value;
  };

  await send('Page.enable');
  await send('Runtime.enable');
  // Mock the real-browser failure: first resume() hangs forever, the
  // context only runs after a later resume inside a gesture. Also mark
  // the intro seen so load does not auto-play it.
  await send('Page.addScriptToEvaluateOnNewDocument', { source: `
    localStorage.setItem('intro-seen', '1');
    const RealAC = window.AudioContext;
    window.AudioContext = function () {
      const ctx = new RealAC();
      // Worst case: resume never settles. Animation must still start.
      ctx.resume = () => new Promise(() => {});
      return ctx;
    };
  ` });
  await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/` });
  await sleep(1500);
  // Baseline: intro must not already be writing, or the click assertion
  // below would pass on the load animation instead of the replay.
  for (let n = 0; n < 80; n++) {
    const busy = await evaluate(`document.documentElement.classList.contains('intro-writing') || document.documentElement.classList.contains('intro-playing')`);
    if (!busy) break;
    await sleep(100);
  }

  // Hover first, like a real mouse: this triggers decode-ahead.
  await evaluate(`document.querySelector('[data-replay-intro]').scrollIntoView()`);
  await evaluate(`document.querySelector('[data-replay-intro]').dispatchEvent(new PointerEvent('pointerenter', { bubbles: true }))`);
  await sleep(600);

  const startedAt = Date.now();
  await evaluate(`document.querySelector('[data-replay-intro]').click()`);
  let writing = false;
  let elapsed = 0;
  for (let n = 0; n < 40 && !writing; n++) {
    await sleep(50);
    writing = await evaluate(`document.documentElement.classList.contains('intro-writing')`);
    elapsed = Date.now() - startedAt;
  }
  if (!writing) throw new Error('Replay click did not start the writing animation within 2s');
  if (elapsed > 1000) throw new Error(`Replay took ${elapsed}ms to start writing, over the 1000ms budget`);
  console.log(`replay: writing started ${elapsed}ms after click (hung-resume mock active)`);

  // Theme toggle still flips, footer Home link present.
  const themeBefore = await evaluate(`document.documentElement.dataset.theme || 'light'`);
  await evaluate(`document.querySelector('[data-theme-toggle]').click()`);
  const themeAfter = await evaluate(`document.documentElement.dataset.theme || 'light'`);
  if (themeBefore === themeAfter) throw new Error('Theme toggle did not flip the theme');
  const homeHref = await evaluate(`document.querySelector('footer a[href="/"]')?.textContent.trim()`);
  if (homeHref !== 'Home') throw new Error('Footer Home link missing');
  if (errors.length) throw new Error(`Page errors: ${errors.join('; ')}`);
  console.log('PASS test=replay');
} finally {
  ws?.close();
  chrome.kill();
  server.close();
}
