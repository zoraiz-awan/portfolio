#!/usr/bin/env node
// Lean CI checks, zero dependencies. Modes: rules | dist
// rules: copy lint on src (no em dash, banned AI vocabulary, filler)
// dist:  internal/external links, broken images, basic HTML/a11y/SEO
//        (Lighthouse equivalent for a static site), bundle budget
import { readdir, readFile, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const failures = [];
const warnings = [];
const fail = (m) => failures.push(m);

async function walk(dir, exts) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...await walk(p, exts));
    else if (!exts || exts.some((x) => e.name.endsWith(x))) out.push(p);
  }
  return out;
}

// ---------- rules ----------
const BANNED = ['delve','leverage','crucial','robust','seamless','foster','unlock',
  'pivotal','intricate','tapestry','groundbreaking','transformative','game-changer',
  'cutting-edge','state-of-the-art','showcase','bolster','garner','testament',
  'vibrant','meticulous','holistic','multifaceted','ever-evolving','underscore',
  'comprehensive'];
const FILLER = [/\bmoreover\b/i, /\bfurthermore\b/i, /\badditionally\b/i,
  /\bin conclusion\b/i, /great question/i, /i hope this helps/i,
  /it'?s not [^,.]{1,40}, it'?s /i, /not just [^,.]{1,40}, but /i];

async function checkRules() {
  const files = await walk(path.join(root, 'src'), ['.astro', '.md', '.ts', '.tsx']);
  for (const f of files) {
    const lines = (await readFile(f, 'utf8')).split('\n');
    lines.forEach((line, i) => {
      const at = `${path.relative(root, f)}:${i + 1}`;
      if (line.includes('\u2014')) fail(`${at} em dash, use comma/colon/pipe`);
      for (const w of BANNED)
        if (new RegExp(`\\b${w}\\b`, 'i').test(line) && !line.includes(`lint-ok: ${w}`))
          fail(`${at} banned word: ${w}`);
      for (const p of FILLER)
        if (p.test(line)) fail(`${at} filler phrase: ${p}`);
    });
  }
  console.log(`rules: scanned ${files.length} src files`);
}

// ---------- dist ----------
const BUDGET = { total: 600_000, html: 100_000, asset: 100_000, image: 300_000 };
const SITE = 'https://zoraizawan.com';

function internalTarget(urlPath) {
  const clean = decodeURIComponent(urlPath.split('#')[0].split('?')[0]);
  if (!clean || clean === '/') return path.join(root, 'dist/index.html');
  const p = path.join(root, 'dist', clean);
  if (existsSync(p) && !clean.endsWith('/')) return p;
  if (existsSync(`${p.replace(/\/$/, '')}.html`)) return `${p.replace(/\/$/, '')}.html`;
  return path.join(p, 'index.html');
}

async function checkExternal(url) {
  try {
    const res = await fetch(url, { method: 'GET', redirect: 'follow',
      signal: AbortSignal.timeout(15_000),
      headers: { 'user-agent': 'zoraizawan-ci-link-check' } });
    // LinkedIn returns 999 to bots; 403/999 means reachable, not broken.
    if (res.status === 403 || res.status === 999)
      warnings.push(`external ${url} -> ${res.status} (bot block, treated reachable)`);
    else if (res.status >= 400) fail(`external link ${url} -> ${res.status}`);
    else console.log(`external ok ${res.status} ${url}`);
  } catch (e) { fail(`external link ${url} unreachable: ${e.message}`); }
}

async function checkDist() {
  const dist = path.join(root, 'dist');
  if (!existsSync(dist)) { fail('dist missing, run build first'); return; }
  const all = await walk(dist);
  let total = 0;
  for (const f of all) {
    const size = (await stat(f)).size; total += size;
    const rel = path.relative(dist, f);
    if (f.endsWith('.html') && size > BUDGET.html) fail(`budget html ${rel} ${size} > ${BUDGET.html}`);
    if (/\.(js|css|woff2?)$/.test(f) && size > BUDGET.asset) fail(`budget asset ${rel} ${size} > ${BUDGET.asset}`);
    if (/\.(png|jpe?g|webp|svg)$/.test(f) && size > BUDGET.image) fail(`budget image ${rel} ${size} > ${BUDGET.image}`);
  }
  if (total > BUDGET.total) fail(`budget dist total ${total} > ${BUDGET.total}`);
  console.log(`budget: dist total ${total} bytes (limit ${BUDGET.total})`);

  const htmlFiles = all.filter((f) => f.endsWith('.html'));
  const external = new Set();
  for (const f of htmlFiles) {
    const html = await readFile(f, 'utf8');
    const rel = path.relative(dist, f);
    // Basic HTML / a11y / SEO, the lean Lighthouse stand-in.
    if (!/^<!doctype html>/i.test(html.trim())) fail(`${rel} missing doctype`);
    if (!/<html[^>]+lang=/.test(html)) fail(`${rel} missing html lang`);
    if (!/<title>[^<]+<\/title>/.test(html)) fail(`${rel} missing title`);
    if (!/<meta[^>]+name="description"[^>]+content="[^"]+"/.test(html)) fail(`${rel} missing meta description`);
    if (!/<meta[^>]+name="viewport"/.test(html)) fail(`${rel} missing viewport`);
    const h1 = (html.match(/<h1[\s>]/g) || []).length;
    if (h1 !== 1) fail(`${rel} expected 1 h1, found ${h1}`);
    for (const m of html.matchAll(/<img\b[^>]*>/g))
      if (!/\balt="[^"]*"/.test(m[0])) fail(`${rel} img missing alt: ${m[0].slice(0, 80)}`);

    for (const m of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
      const url = m[1];
      if (/^(mailto:|tel:|data:|#)/.test(url)) continue;
      if (url.startsWith(SITE)) {
        if (!existsSync(internalTarget(url.slice(SITE.length))))
          fail(`${rel} broken internal link ${url}`);
      } else if (/^https?:\/\//.test(url)) external.add(url);
      else if (url.startsWith('/')) {
        if (!existsSync(internalTarget(url))) fail(`${rel} broken internal link/image ${url}`);
      } else {
        const p = path.resolve(path.dirname(f), url.split('#')[0]);
        if (!existsSync(p) && !existsSync(path.join(p, 'index.html')))
          fail(`${rel} broken relative link/image ${url}`);
      }
    }
  }
  console.log(`dist: checked ${htmlFiles.length} html pages, ${external.size} external links`);
  await checkPinned();
  await checkSignatureClip();
  for (const url of external) await checkExternal(url);
}

// Homepage must show pinned projects/posts and nothing unpinned.
// Frontmatter in src/content is the source of truth for the selection.
async function checkPinned() {
  const home = await readFile(path.join(root, 'dist/index.html'), 'utf8');
  for (const kind of ['projects', 'blog']) {
    const dir = path.join(root, 'src/content', kind);
    const listPage = await readFile(path.join(root, 'dist', kind, 'index.html'), 'utf8');
    let pinnedCount = 0;
    for (const f of await walk(dir, ['.md'])) {
      const slug = path.basename(f, '.md');
      const fm = (await readFile(f, 'utf8')).split('---')[1] ?? '';
      if (/^draft:\s*true/m.test(fm)) continue;
      const pinned = /^pinned:\s*true/m.test(fm);
      if (pinned) pinnedCount++;
      const href = `href="/${kind}/${slug}/"`;
      if (pinned && !home.includes(href))
        fail(`pinned ${kind}/${slug} missing from homepage`);
      if (!pinned && home.includes(href))
        fail(`unpinned ${kind}/${slug} leaked onto homepage`);
      if (!listPage.includes(href))
        fail(`${kind}/${slug} missing from /${kind}/ all list`);
    }
    const labels = (listPage.match(/class="pin-label"/g) || []).length;
    if (labels !== pinnedCount)
      fail(`/${kind}/ shows ${labels} Pinned labels, frontmatter has ${pinnedCount} pinned`);
    console.log(`pinned: ${kind} ${pinnedCount} on homepage, all list verified`);
  }
}

// Signature letters wipe in with clip-path. Allura flourishes draw
// outside the glyph box, so the clip must extend far past it or the
// Z gets visibly cut (owner caught this 2027-01-01 at -20% vertical).
async function checkSignatureClip() {
  const cssFiles = await walk(path.join(root, 'dist'), ['.css']);
  const css = (await Promise.all(cssFiles.map((f) => readFile(f, 'utf8')))).join('\n');
  if (!css.includes('padding:.45em .18em') && !css.includes('padding: 0.45em 0.18em'))
    fail('signature letter padding gone, Z flourish will be cut by clip-path');
  else console.log('signature: padded letter boxes, flourishes intact');
}

const mode = process.argv[2];
if (mode === 'rules') await checkRules();
else if (mode === 'dist') await checkDist();
else { console.error('usage: ci-checks.mjs rules|dist'); process.exit(2); }

for (const w of warnings) console.log(`WARN ${w}`);
if (failures.length) {
  for (const f of failures) console.error(`FAIL ${f}`);
  console.error(`FAIL: ${failures.length} violation(s), check=${mode}`);
  process.exit(1);
}
console.log(`PASS check=${mode}`);
