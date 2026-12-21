import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { lintFiles } from '../scripts/lint.mjs';
import { parseHTML, parseCSS, walk, textOf } from '../scripts/parse.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const codes = (findings) => new Set(findings.map((f) => f.code));
const page = (body, css = '', head = '') => `<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width"><title>t</title>${head}<style>${css}</style></head><body>${body}</body></html>`;
function lintString(html) {
  const dir = mkdtempSync(path.join(tmpdir(), 'sitecraft-test-'));
  const f = path.join(dir, 'index.html');
  writeFileSync(f, html);
  return lintFiles([f]).findings;
}

test('parser builds a tree and reads text', () => {
  const r = parseHTML('<div class="a"><p>One<p>Two</div><img src=x alt="">');
  const tags = [...walk(r)].map((e) => e.tag);
  assert.deepEqual(tags, ['div', 'p', 'p', 'img']);
  assert.equal(textOf(r), 'OneTwo');
});

test('CSS parser keeps media blocks', () => {
  const rules = parseCSS('a{color:red} @media (max-width:600px){ .b { font-size: 10px } } @keyframes k { from { opacity: 0 } }');
  assert.equal(rules.length, 3);
  assert.equal(rules[1].media, '@media (max-width:600px)');
  assert.ok(rules[2].keyframes);
});

test('the generated-looking example trips the habit checks', () => {
  const { findings } = lintFiles([path.join(root, 'examples/the-usual')]);
  const c = codes(findings);
  for (const code of ['gradient-text', 'ai-gradient', 'glow-shadow', 'glass-default', 'side-stripe', 'eyebrow-label', 'card-trio',
    'emoji-icon', 'section-numbers', 'copy-cliche', 'dead-link', 'outline-removed', 'no-reduced-motion', 'default-font-only', 'no-viewport', 'no-lang', 'tiny-font']) {
    assert.ok(c.has(code), `expected ${code}`);
  }
});

test('the three crafted examples are clean', () => {
  for (const ex of ['filter-coffee', 'dispatch-board', 'sky-night']) {
    const { findings } = lintFiles([path.join(root, 'examples', ex)]);
    assert.deepEqual(findings.filter((f) => f.level !== 'note').map((f) => `${f.code} ${f.message}`), [], ex);
  }
});

test('accessibility basics', () => {
  const c = codes(lintString(page('<h1>a</h1><h3>b</h3><img src="x.png"><button></button><input name="q"><a href="#">x</a>')));
  for (const code of ['heading-skip', 'img-no-alt', 'button-no-name', 'input-no-label', 'dead-link']) assert.ok(c.has(code), code);
  const ok = codes(lintString(page('<h1>a</h1><h2>b</h2><img src="x.png" alt=""><button aria-label="Close"></button><label for="q">Search</label><input id="q"><a href="/x">x</a>')));
  for (const code of ['heading-skip', 'img-no-alt', 'button-no-name', 'input-no-label', 'dead-link']) assert.ok(!ok.has(code), code);
});

test('focus outline removed is fine when focus-visible is styled', () => {
  assert.ok(codes(lintString(page('<h1>a</h1>', 'a:focus{outline:none}'))).has('outline-removed'));
  assert.ok(!codes(lintString(page('<h1>a</h1>', 'a:focus{outline:none} a:focus-visible{outline:2px solid red}'))).has('outline-removed'));
});

test('a one-column list with icons is not a card trio; a three-column grid is', () => {
  const item = '<li><svg></svg><h3>t</h3><p>p</p></li>';
  assert.ok(!codes(lintString(page(`<h1>a</h1><ul class="l">${item}${item}${item}</ul>`, '.l{display:grid;gap:8px}'))).has('card-trio'));
  assert.ok(codes(lintString(page(`<h1>a</h1><ul class="l">${item}${item}${item}</ul>`, '.l{display:grid;grid-template-columns:repeat(3,1fr)}'))).has('card-trio'));
});

test('soft shadows pass; glows and hard offsets are flagged', () => {
  assert.ok(!codes(lintString(page('<h1>a</h1>', '.c{box-shadow:0 12px 30px -10px rgba(20,10,0,.3)}'))).has('glow-shadow'));
  assert.ok(codes(lintString(page('<h1>a</h1>', '.c{box-shadow:0 0 30px #8b5cf6}'))).has('glow-shadow'));
  assert.ok(codes(lintString(page('<h1>a</h1>', '.c{box-shadow:6px 6px 0 #000}'))).has('hard-shadow'));
});

test('Tailwind class strings in components are read', () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'sitecraft-test-'));
  const f = path.join(dir, 'Hero.jsx');
  writeFileSync(f, 'export default () => <h1 className="bg-gradient-to-r from-purple-500 to-blue-500 bg-clip-text text-transparent">Unlock your potential</h1>;');
  const c = codes(lintFiles([f]).findings);
  for (const code of ['gradient-text', 'ai-gradient', 'copy-cliche']) assert.ok(c.has(code), code);
});
