#!/usr/bin/env node
// sitecraft: checks and screenshots for websites. Zero npm dependencies; Node 20+.
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, statSync, copyFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { lintFiles } from './lint.mjs';
import { findChrome } from './chrome.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const pkg = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'));

const HELP = `sitecraft ${pkg.version}: checks and screenshots for websites

Usage
  sitecraft doctor                       check Node and look for a Chrome-family browser
  sitecraft init <folder>                starter index.html, styles.css and site.md
  sitecraft lint <file|folder>...        static checks (no browser)
  sitecraft shot <file|url> [options]    screenshots at each width + a side-by-side sheet
  sitecraft check <file|url> [options]   lint + checks in a real browser at each width

Options
  --widths 1440,834,390   widths to test (default 1440,834,390)
  -o, --out <dir>         where shot writes images (default .sitecraft/shots)
  --no-full               shot: first screen only, no full-page images
  --json                  machine-readable findings
  --quiet                 lint/check: errors and warnings only, no notes

Exit codes: 0 clean (notes allowed), 1 could not run, 2 errors found (warnings alone exit 0).
Browser: Chrome, Chromium, Edge or Brave. Set SITECRAFT_CHROME=/path/to/browser if it isn't found.`;

const C = process.stdout.isTTY && !process.env.NO_COLOR
  ? { red: (s) => `\x1b[31m${s}\x1b[0m`, yellow: (s) => `\x1b[33m${s}\x1b[0m`, dim: (s) => `\x1b[2m${s}\x1b[0m`, bold: (s) => `\x1b[1m${s}\x1b[0m`, green: (s) => `\x1b[32m${s}\x1b[0m` }
  : { red: (s) => s, yellow: (s) => s, dim: (s) => s, bold: (s) => s, green: (s) => s };
const ICON = { error: C.red('✖'), warn: C.yellow('⚠'), note: C.dim('·') };

function args(argv) {
  const o = { _: [], widths: null, out: null, full: true, json: false, quiet: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--widths') o.widths = argv[++i].split(',').map((n) => parseInt(n, 10)).filter(Boolean);
    else if (a === '-o' || a === '--out') o.out = argv[++i];
    else if (a === '--no-full') o.full = false;
    else if (a === '--json') o.json = true;
    else if (a === '--quiet') o.quiet = true;
    else if (a === '-h' || a === '--help') o.help = true;
    else if (a === '-v' || a === '--version') o.version = true;
    else o._.push(a);
  }
  return o;
}

function report(findings, { quiet, title }) {
  const list = quiet ? findings.filter((f) => f.level !== 'note') : findings;
  const order = { error: 0, warn: 1, note: 2 };
  list.sort((a, b) => order[a.level] - order[b.level] || String(a.file || '').localeCompare(String(b.file || '')) || (a.line || 0) - (b.line || 0));
  if (title) console.log(C.bold(title));
  for (const f of list) {
    const where = f.file ? `${path.relative(process.cwd(), f.file) || f.file}${f.line ? ':' + f.line : ''}` : f.widths ? `@${f.widths.join(',')}px${f.selector ? ' ' + f.selector : ''}` : '';
    console.log(`${ICON[f.level]} ${f.code.padEnd(18)} ${C.dim(where)}\n    ${f.message}`);
  }
  const n = (l) => findings.filter((f) => f.level === l).length;
  console.log(`\n${n('error') ? C.red(`${n('error')} error(s)`) : C.green('0 errors')}, ${n('warn')} warning(s), ${n('note')} note(s). Codes are explained in references/checks.md.`);
  return n('error');
}

async function main() {
  const o = args(process.argv.slice(2));
  const cmd = o._.shift();
  if (o.version) return console.log(pkg.version);
  if (!cmd || o.help || cmd === 'help') return console.log(HELP);

  if (cmd === 'doctor') {
    const major = +process.versions.node.split('.')[0];
    console.log(`${major >= 20 ? '✔' : '✖'} Node ${process.versions.node}${major >= 20 ? '' : ' (needs 20+)'}`);
    const chrome = findChrome();
    console.log(chrome ? `✔ Browser: ${chrome}` : '⚠ No Chrome, Chromium, Edge or Brave found: lint works, shot and check need one (or set SITECRAFT_CHROME).');
    if (chrome) {
      try {
        const { Browser } = await import('./chrome.mjs');
        const b = await Browser.launch({});
        console.log(`✔ Browser starts: ${b.version}`);
        await b.close();
      } catch (e) { console.log(`✖ Browser found but did not start: ${e.message.split('\n')[0]}`); return 1; }
    }
    return major >= 20 ? 0 : 1;
  }

  if (cmd === 'init') {
    const dir = o._[0] || 'site';
    mkdirSync(dir, { recursive: true });
    const src = path.join(root, 'templates', 'starter');
    for (const f of readdirSync(src)) {
      const to = path.join(dir, f);
      if (existsSync(to)) { console.log(`skip ${to} (exists)`); continue; }
      copyFileSync(path.join(src, f), to);
      console.log(`wrote ${to}`);
    }
    console.log('\nNext: fill in site.md (brief and direction), then build index.html and styles.css, then `sitecraft check index.html`.');
    return 0;
  }

  if (cmd === 'lint') {
    const targets = o._.length ? o._ : ['.'];
    const { files, findings } = lintFiles(targets);
    if (o.json) { console.log(JSON.stringify({ files, findings }, null, 2)); return findings.some((f) => f.level === 'error') ? 2 : 0; }
    if (!files.length) { console.log('No HTML, CSS or component files found.'); return 0; }
    return report(findings, { quiet: o.quiet, title: `sitecraft lint: ${files.length} file(s)` }) ? 2 : 0;
  }

  if (cmd === 'shot' || cmd === 'check') {
    const target = o._[0];
    if (!target) { console.error(`Usage: sitecraft ${cmd} <file|url>`); return 1; }
    if (!findChrome()) { console.error('No Chrome-family browser found. Install Chrome, Chromium, Edge or Brave, or set SITECRAFT_CHROME. `sitecraft lint` works without one.'); return 1; }
    const { shoot, renderedChecks, DEFAULT_WIDTHS } = await import('./browse.mjs');
    const widths = o.widths || DEFAULT_WIDTHS;
    if (cmd === 'shot') {
      const files = await shoot(target, { widths, outDir: o.out || '.sitecraft/shots', full: o.full });
      if (o.json) console.log(JSON.stringify({ files }, null, 2)); else { console.log('Wrote:'); for (const f of files) console.log('  ' + f); console.log('\nOpen them and look: the first screen at each width, then the full pages.'); }
      return 0;
    }
    let staticFindings = [];
    if (!/^https?:/i.test(target) && existsSync(target)) {
      const t = statSync(target).isDirectory() ? target : target;
      staticFindings = lintFiles([t]).findings;
    }
    const page = statSync(target, { throwIfNoEntry: false })?.isDirectory() ? path.join(target, 'index.html') : target;
    const { findings, stats } = await renderedChecks(page, { widths });
    const all = [...staticFindings, ...findings];
    if (o.json) { console.log(JSON.stringify({ findings: all, stats }, null, 2)); return all.some((f) => f.level === 'error') ? 2 : 0; }
    const s = stats[widths[0]];
    if (s) console.log(C.dim(`Page ${s.height}px tall at ${widths[0]}px, ${s.sections} top-level section(s), ${s.textChecked} text elements checked for contrast.\nHeadings: ${s.outline.slice(0, 12).join(' | ')}${s.outline.length > 12 ? ' …' : ''}\n`));
    return report(all, { quiet: o.quiet, title: `sitecraft check: ${target} at ${widths.join(', ')}px` }) ? 2 : 0;
  }

  console.error(`Unknown command "${cmd}".\n\n${HELP}`);
  return 1;
}

main().then((code) => { process.exitCode = code ?? 0; }, (e) => { console.error(`sitecraft: ${e.message}`); process.exitCode = 1; });
