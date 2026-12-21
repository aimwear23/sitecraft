// Browser-backed commands: shot (screenshots + sheet) and the rendered half of check.
import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { Browser } from './chrome.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const PROBE = readFileSync(path.join(here, 'probe.js'), 'utf8');

export const DEFAULT_WIDTHS = [1440, 834, 390];

export function toUrl(target) {
  if (/^https?:\/\//i.test(target) || /^file:\/\//i.test(target)) return target;
  const p = path.resolve(target);
  if (!existsSync(p)) throw new Error(`Not found: ${target}`);
  return pathToFileURL(p).href;
}

function heightFor(w) { return w >= 1200 ? 900 : w >= 700 ? 1112 : 844; }

// Opens the page at each width; calls fn(page, width) for each.
export async function eachWidth(target, widths, fn, { executable } = {}) {
  const url = toUrl(target);
  const browser = await Browser.launch({ executable });
  try {
    for (const w of widths) {
      const h = heightFor(w);
      const page = await browser.newPage({ width: w, height: h });
      await page.open(url, { width: w, height: h, mobile: w < 600, scale: 1 });
      // Let entrance animations finish (up to 4 s) so screenshots show the page at rest.
      await page.eval(`Promise.race([Promise.all(document.getAnimations().filter((a) => { const t = a.effect && a.effect.getComputedTiming(); return t && Number.isFinite(t.endTime) && t.endTime < 6000; }).map((a) => a.finished.catch(() => {}))), new Promise((r) => setTimeout(r, 4000))]).then(() => true)`);
      await fn(page, w);
      await browser.send('Target.closeTarget', { targetId: page.targetId });
    }
  } finally {
    await browser.close();
  }
  return url;
}

export async function shoot(target, { widths = DEFAULT_WIDTHS, outDir = '.sitecraft/shots', full = true, sheet = true, executable, name } = {}) {
  mkdirSync(outDir, { recursive: true });
  const base = name || (/^https?:/i.test(target) ? new URL(target).hostname.replace(/\W+/g, '-') : path.basename(target).replace(/\.\w+$/, '')) || 'page';
  const files = [];
  const firstScreens = [];
  await eachWidth(target, widths, async (page, w) => {
    const top = await page.screenshot({ format: 'png' });
    const topFile = path.join(outDir, `${base}-${w}-top.png`);
    writeFileSync(topFile, top);
    firstScreens.push({ w, file: topFile, data: top });
    files.push(topFile);
    if (full) {
      const img = await page.screenshot({ format: 'jpeg', quality: 82, full: true });
      const f = path.join(outDir, `${base}-${w}-full.jpg`);
      writeFileSync(f, img);
      files.push(f);
    }
  }, { executable });
  if (sheet && firstScreens.length > 1) {
    const f = path.join(outDir, `${base}-sheet.png`);
    await makeSheet(firstScreens, f, { executable });
    files.push(f);
  }
  return files;
}

// Lays the first screens side by side, scaled to one height, on a neutral board, and screenshots it.
async function makeSheet(shots, file, { executable } = {}) {
  const H = 640;
  const items = shots.map((s) => {
    const h = s.w >= 1200 ? 900 : s.w >= 700 ? 1112 : 844;
    return { ...s, dw: Math.round((s.w * H) / h), src: `data:image/png;base64,${s.data.toString('base64')}` };
  });
  const width = items.reduce((a, s) => a + s.dw, 0) + 48 * (items.length + 1);
  const html = `<!doctype html><html><body style="margin:0;background:#e9e7e2;font:500 15px/1.2 system-ui,sans-serif;color:#555">
<div style="display:flex;gap:48px;padding:40px 48px 48px;align-items:flex-end">${items.map((s) => `<figure style="margin:0"><img src="${s.src}" style="display:block;width:${s.dw}px;height:${H}px;border-radius:${s.w < 600 ? 18 : 8}px;box-shadow:0 2px 6px rgba(0,0,0,.12),0 18px 40px rgba(0,0,0,.14)"><figcaption style="margin-top:14px">${s.w}px</figcaption></figure>`).join('')}</div></body></html>`;
  const tmp = path.join(path.dirname(file), '.sheet.html');
  writeFileSync(tmp, html);
  const browser = await Browser.launch({ executable });
  try {
    const page = await browser.newPage({ width, height: H + 130 });
    await page.open(pathToFileURL(path.resolve(tmp)).href, { width, height: H + 130 });
    writeFileSync(file, await page.screenshot({ format: 'png' }));
  } finally { await browser.close(); rmSync(tmp, { force: true }); }
}

export async function renderedChecks(target, { widths = DEFAULT_WIDTHS, executable } = {}) {
  const results = [];
  await eachWidth(target, widths, async (page, w) => {
    const r = await page.eval(PROBE);
    for (const f of r.findings) results.push({ ...f, width: w });
    for (const l of page.logs.filter((x) => x.type === 'error')) results.push({ code: 'js-error', level: 'error', width: w, selector: null, message: l.text.split('\n')[0].slice(0, 200) });
    for (const f of [...new Set(page.failed || [])]) if (!/favicon/.test(f)) results.push({ code: 'failed-request', level: 'warn', width: w, selector: null, message: `Request failed: ${f.slice(0, 200)}` });
    results.stats = results.stats || {};
    results.stats[w] = r.stats;
  }, { executable });
  // Merge identical findings across widths
  const merged = new Map();
  for (const f of results) {
    const key = `${f.code}|${f.selector}|${f.message.replace(/\d+px/g, '')}`;
    if (merged.has(key)) merged.get(key).widths.push(f.width); else merged.set(key, { ...f, widths: [f.width] });
  }
  return { findings: [...merged.values()], stats: results.stats || {} };
}
