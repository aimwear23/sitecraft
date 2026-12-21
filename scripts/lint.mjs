// Static checks for HTML and CSS files. No browser, no dependencies.
// Each finding: { code, level: 'error' | 'warn' | 'note', file, line, message }
import { readFileSync, existsSync, statSync, readdirSync } from 'node:fs';
import path from 'node:path';
import {
  parseHTML, parseCSS, walk, textOf, classes, elementChildren, nextElementSibling, closest, styleFor,
  lineOf, colorsIn, hueSat, parseDecls,
} from './parse.mjs';

const GENERIC_FONTS = ['inter', 'roboto', 'arial', 'helvetica', 'helvetica neue', 'system-ui', '-apple-system', 'blinkmacsystemfont', 'segoe ui', 'sans-serif', 'ui-sans-serif', 'open sans', 'lato', 'montserrat', 'poppins', 'noto sans'];
const CLICHES = [
  'unlock', 'elevate your', 'empower', 'supercharge', 'seamless', 'revolutioni', 'transform your', 'game-changer', 'game changer',
  'next-level', 'next level', 'cutting-edge', 'cutting edge', 'state-of-the-art', 'world-class', 'best-in-class',
  "in today's fast-paced", 'in today’s fast-paced', 'look no further', "we've got you covered", 'we’ve got you covered', 'one-stop',
  'harness the power', 'unleash', 'reimagined', 'redefin', 'take your', 'to the next level', 'effortless', 'like never before',
];
const VAGUE_BUTTONS = ['get started', 'learn more', 'click here', 'discover more', 'read more', 'explore', 'submit'];
const EMOJI = /\p{Extended_Pictographic}/u;

function px(value, base = 16) {
  if (!value) return null;
  const v = value.trim().split(/\s+/)[0];
  let m;
  if ((m = v.match(/^(-?[\d.]+)px$/))) return parseFloat(m[1]);
  if ((m = v.match(/^(-?[\d.]+)r?em$/))) return parseFloat(m[1]) * base;
  return null;
}

function parseShadow(value) {
  // split top-level commas
  const parts = []; let depth = 0; let cur = '';
  for (const ch of value) { if (ch === '(') depth++; if (ch === ')') depth--; if (ch === ',' && !depth) { parts.push(cur); cur = ''; } else cur += ch; }
  parts.push(cur);
  return parts.map((p) => {
    const inset = /\binset\b/.test(p);
    const color = colorsIn(p)[0] || null;
    const nums = (p.replace(/#[0-9a-f]+|rgba?\([^)]*\)|hsla?\([^)]*\)|oklch\([^)]*\)|color-mix\([^)]*\)|var\([^)]*\)/gi, '').match(/-?[\d.]+(px|rem|em)?/g) || []).map((n) => parseFloat(n));
    return { inset, color, x: nums[0] ?? 0, y: nums[1] ?? 0, blur: nums[2] ?? 0, spread: nums[3] ?? 0, raw: p.trim() };
  });
}

function isPurpleBlue(c) {
  const { h, s, l } = hueSat(c);
  return s > 0.35 && l > 0.2 && l < 0.85 && h >= 210 && h <= 320;
}

export function lintFiles(targets) {
  const files = [];
  const visit = (p) => {
    const st = statSync(p);
    if (st.isDirectory()) {
      for (const name of readdirSync(p)) {
        if (name.startsWith('.') || name === 'node_modules' || name === 'dist' || name === 'build' || name === 'out') continue;
        visit(path.join(p, name));
      }
    } else if (/\.(html?|css|jsx|tsx|vue|svelte|astro)$/i.test(p)) files.push(p);
  };
  for (const t of targets) { if (!existsSync(t)) throw new Error(`Not found: ${t}`); visit(t); }
  const findings = [];
  const linkedCss = new Set();
  const htmlFiles = files.filter((f) => /\.html?$/i.test(f));
  for (const f of htmlFiles) findings.push(...lintHTML(f, linkedCss));
  for (const f of files.filter((f) => /\.css$/i.test(f) && !linkedCss.has(path.resolve(f)))) findings.push(...lintCSS(readFileSync(f, 'utf8'), f));
  for (const f of files.filter((f) => /\.(jsx|tsx|vue|svelte|astro)$/i.test(f))) findings.push(...lintComponent(f));
  return { files, findings };
}

// ---------- CSS-only rules (also used for <style> blocks) ----------

export function lintCSS(css, file, offsetLine = 0, rules = parseCSS(css)) {
  const out = [];
  const at = (r) => offsetLine + lineOf(css, r.index);
  const add = (code, level, r, message) => out.push({ code, level, file, line: r ? at(r) : null, message });
  let hasFocusVisible = false; let removesOutline = null; let animates = null; let reduced = false;
  let blurRules = 0; let firstBlur = null;
  for (const r of rules) {
    if (r.media && /prefers-reduced-motion/.test(r.media)) reduced = true;
    if (/:focus-visible|:focus-within|:focus\b/.test(r.selector) && !/^(none|0)$/.test((r.decls.outline || '').trim()) && (r.decls.outline || r.decls['box-shadow'] || r.decls['outline-color'] || r.decls.border || r.decls['text-decoration'] || r.decls.background || r.decls['background-color'])) hasFocusVisible = true;
    if (r.keyframes) { animates = animates || r; continue; }
    const d = r.decls;
    const bg = [d.background, d['background-image']].filter(Boolean).join(' ');
    if ((/text/.test(d['background-clip'] || '') || /text/.test(d['-webkit-background-clip'] || '')) && /gradient/.test(bg)) {
      add('gradient-text', 'error', r, `Gradient text on "${r.selector}". Use weight, size or one solid accent instead.`);
    }
    if (/gradient\(/.test(bg)) {
      const cs = colorsIn(bg);
      if (cs.filter(isPurpleBlue).length >= 2 || (cs.length >= 2 && cs.every(isPurpleBlue))) {
        add('ai-gradient', 'warn', r, `Purple/blue gradient on "${r.selector}": the most common generated-page colour. Take colour from the site's own world.`);
      }
    }
    for (const prop of ['box-shadow', 'text-shadow', 'filter']) {
      const v = d[prop];
      if (!v || v === 'none') continue;
      if (prop === 'filter') {
        const m = v.match(/drop-shadow\(([^)]*\)?[^)]*)\)/);
        if (m) { const s = parseShadow(m[1])[0]; if (s && !s.x && !s.y && s.blur >= 8 && s.color && hueSat(s.color).s > 0.4) add('glow-shadow', 'warn', r, `Coloured glow (drop-shadow with no offset) on "${r.selector}".`); }
        continue;
      }
      for (const s of parseShadow(v)) {
        if (s.inset) {
          if (prop === 'box-shadow' && s.x && !s.y && !s.blur && Math.abs(s.x) >= 2 && (d['border-radius'] || '').match(/[1-9]/)) add('side-stripe', 'warn', r, `Inset stripe down one side of a rounded box on "${r.selector}". Use a full border, a tint or a leading icon.`);
          continue;
        }
        if (!s.x && !s.y && s.blur >= 10 && s.color && hueSat(s.color).s > 0.4 && hueSat(s.color).l > 0.25) {
          add('glow-shadow', 'warn', r, `Coloured glow on "${r.selector}" (${prop}: ${s.raw}). Real shadows have an offset and a darker tone of the ground.`);
        } else if (prop === 'box-shadow' && (Math.abs(s.x) >= 3 || Math.abs(s.y) >= 3) && s.blur === 0 && s.spread === 0) {
          add('hard-shadow', 'warn', r, `Hard offset shadow on "${r.selector}" (${s.raw}). Fine for a deliberately brutalist world; otherwise use a soft shadow or a border.`);
        }
      }
    }
    for (const side of ['border-left', 'border-right', 'border-inline-start', 'border-inline-end']) {
      const v = d[side];
      if (!v) continue;
      const w = px(v.match(/[\d.]+(px|rem|em)/)?.[0]);
      const others = ['border', 'border-top', 'border-bottom'].some((k) => d[k] && !/none|0\b/.test(d[k]));
      const boxy = /[1-9]/.test(d['border-radius'] || '') || /^(?!transparent|none).+/.test(d.background || d['background-color'] || '');
      if (w >= 3 && !others && /solid|double/.test(v) && boxy) {
        add('side-stripe', 'warn', r, `Thick ${side} stripe on "${r.selector}". A coloured bar down one side of a box is a generated-UI habit; use a full border, a tint or a label.`);
      }
    }
    if (/blur\(/.test(d['backdrop-filter'] || d['-webkit-backdrop-filter'] || '')) { blurRules++; firstBlur = firstBlur || r; }
    const fsz = px(d['font-size']);
    if (fsz !== null && fsz > 0 && fsz < 12 && !/::?(before|after|marker)/.test(r.selector)) add('tiny-font', 'warn', r, `font-size ${d['font-size']} on "${r.selector}" is under 12px.`);
    if (/^(body|html|p|\.prose|main)$/.test(r.selector.trim()) && /^(100|200|300|thin|light|extralight)$/.test(d['font-weight'] || '')) {
      add('thin-body', 'warn', r, `Body text weight ${d['font-weight']} on "${r.selector}" is hard to read on screens; use 400 or more.`);
    }
    if (/^(none|0)$/.test((d.outline || '').trim()) || /^(0|0px)$/.test((d['outline-width'] || '').trim())) removesOutline = removesOutline || r;
    if ((d.animation && !/none/.test(d.animation)) || (d.transition && !/none/.test(d.transition)) || d['animation-name']) animates = animates || r;
    if (d['scroll-behavior'] === 'smooth') animates = animates || r;
  }
  if (removesOutline && !hasFocusVisible) add('outline-removed', 'error', removesOutline, `Focus outline removed on "${removesOutline.selector}" and no :focus-visible style anywhere. Keyboard users can't see where they are.`);
  if (animates && !reduced) add('no-reduced-motion', 'warn', animates, 'Animations or transitions with no prefers-reduced-motion rule. Add one that removes movement.');
  if (blurRules >= 3) add('glass-default', 'warn', firstBlur, `backdrop-filter blur on ${blurRules} rules. Frosted glass as a default surface is a generated-UI habit; keep it for one specific effect.`);
  return out;
}

// ---------- HTML rules ----------

function cssFor(file, root, linkedCss) {
  const blocks = [];
  for (const el of walk(root)) {
    if (el.tag === 'style') blocks.push({ css: el.children[0]?.text || '', file, offset: 0, start: el.children[0]?.index || 0 });
    if (el.tag === 'link' && /stylesheet/i.test(el.attrs.rel || '') && el.attrs.href && !/^(https?:)?\/\//.test(el.attrs.href)) {
      const p = path.resolve(path.dirname(file), el.attrs.href.split(/[?#]/)[0]);
      if (existsSync(p)) { linkedCss.add(p); blocks.push({ css: readFileSync(p, 'utf8'), file: p, offset: 0, start: 0, linked: true }); }
    }
  }
  return blocks;
}

function lintHTML(file, linkedCss) {
  const src = readFileSync(file, 'utf8');
  const root = parseHTML(src);
  const out = [];
  const add = (code, level, el, message) => out.push({ code, level, file, line: el ? lineOf(src, el.index) : null, message });
  const all = [...walk(root)];
  const byTag = (t) => all.filter((e) => e.tag === t);
  const isFragment = !byTag('html').length && !byTag('body').length;

  // CSS (style blocks and linked local stylesheets)
  const blocks = cssFor(file, root, linkedCss);
  let rules = [];
  for (const b of blocks) {
    const r = parseCSS(b.css);
    const offset = b.linked ? 0 : lineOf(src, b.start) - 1;
    out.push(...lintCSS(b.css, b.file, offset, r));
    rules = rules.concat(r);
  }
  for (const el of all) if (el.attrs.style) out.push(...lintCSS(`x{${el.attrs.style}}`, file, lineOf(src, el.index) - 1).map((f) => ({ ...f, line: lineOf(src, el.index) })));

  // Document basics
  if (!isFragment) {
    const html = byTag('html')[0];
    if (html && !html.attrs.lang) add('no-lang', 'error', html, '<html> has no lang attribute. Screen readers need it to pronounce the page.');
    if (!byTag('meta').some((m) => (m.attrs.name || '').toLowerCase() === 'viewport')) add('no-viewport', 'error', html || null, 'No <meta name="viewport">. Phones will show a zoomed-out desktop page.');
    if (!byTag('title').length || !textOf(byTag('title')[0]).trim()) add('no-title', 'error', html || null, 'No <title>. It names the tab, the bookmark and the search result.');
    const h1 = byTag('h1');
    if (!h1.length) add('h1-count', 'warn', html || null, 'No <h1>. Give the page one main heading.');
    else if (h1.length > 1) add('h1-count', 'warn', h1[1], `${h1.length} <h1> elements. Use one main heading; the rest are h2/h3.`);
  }
  let prev = 0;
  for (const el of all) {
    const m = el.tag.match(/^h([1-6])$/);
    if (!m) continue;
    const lvl = +m[1];
    if (prev && lvl > prev + 1) add('heading-skip', 'warn', el, `Heading jumps from h${prev} to h${lvl} ("${textOf(el).trim().slice(0, 40)}"). Don't skip levels.`);
    prev = lvl;
  }

  // Images, buttons, inputs, links
  for (const img of byTag('img')) if (!('alt' in img.attrs)) add('img-no-alt', 'error', img, `<img src="${img.attrs.src || ''}"> has no alt. Describe it, or alt="" if it is decoration.`);
  for (const b of [...byTag('button'), ...all.filter((e) => e.attrs.role === 'button')]) {
    const name = textOf(b).trim() || b.attrs['aria-label'] || b.attrs['aria-labelledby'] || b.attrs.title || all.filter((e) => closest(e, (n) => n === b) && e.tag === 'img' && e.attrs.alt).length;
    if (!name) add('button-no-name', 'error', b, 'Button with no text or aria-label. Screen readers will announce just "button".');
  }
  const labelled = new Set(byTag('label').map((l) => l.attrs.for).filter(Boolean));
  for (const inp of [...byTag('input'), ...byTag('select'), ...byTag('textarea')]) {
    const type = (inp.attrs.type || 'text').toLowerCase();
    if (['hidden', 'submit', 'button', 'reset', 'image'].includes(type)) continue;
    const ok = (inp.attrs.id && labelled.has(inp.attrs.id)) || inp.attrs['aria-label'] || inp.attrs['aria-labelledby'] || closest(inp, (n) => n.tag === 'label') || inp.attrs.title;
    if (!ok) add('input-no-label', 'error', inp, `<${inp.tag}${inp.attrs.name ? ` name="${inp.attrs.name}"` : ''}> has no label. Placeholders are not labels.`);
  }
  const dead = byTag('a').filter((a) => { const href = (a.attrs.href ?? '').trim(); return href === '#' || /^javascript:/i.test(href) || !('href' in a.attrs) && !a.attrs.name && !a.attrs.id; });
  if (dead.length) add('dead-link', 'warn', dead[0], `${dead.length} link(s) go nowhere (${dead.slice(0, 4).map((a) => `"${textOf(a).trim().slice(0, 24) || '(no text)'}"`).join(', ')}${dead.length > 4 ? ', …' : ''}). Link to a real place, or use a <button> for actions.`);
  for (const el of [...byTag('a'), ...byTag('button')]) {
    const t = textOf(el).trim().toLowerCase().replace(/[→›»>\s]+$/, '');
    if (VAGUE_BUTTONS.includes(t)) add('vague-action', 'note', el, `"${textOf(el).trim()}" doesn't say what happens. Name the action and its object ("Book a table", "See the timetable").`);
  }

  // Generated-design habits in markup
  const text = textOf(root);
  const lorem = text.search(/lorem ipsum|dolor sit amet/i);
  if (lorem >= 0) add('lorem', 'error', root.children.find((c) => c.tag !== '#text') || null, 'Lorem ipsum left in the page. Write real copy or a labelled sample.');

  const lowerText = text.toLowerCase();
  const seen = new Set();
  for (const el of all.filter((e) => /^(h[1-6]|p|li|a|button|span|strong)$/.test(e.tag))) {
    const t = textOf(el).toLowerCase();
    if (elementChildren(el).some((c) => /^(h[1-6]|p|li)$/.test(c.tag))) continue;
    for (const c of CLICHES) {
      if (t.includes(c) && !seen.has(c)) { seen.add(c); add('copy-cliche', 'warn', el, `"${c}" in "${textOf(el).trim().slice(0, 60)}". Say what it actually does, in plain words.`); }
    }
  }
  for (const h of all.filter((e) => /^h[12]$/.test(e.tag))) if (/^\s*welcome to\b/i.test(textOf(h))) add('copy-cliche', 'warn', h, `"${textOf(h).trim()}": a headline that names the site instead of saying what it offers.`);
  const claims = [...new Set((lowerText.match(/trusted by [\d,.]+\+?[^.\n]{0,20}|[\d,.]+[k+]+\s*(happy\s+|satisfied\s+|active\s+)?(customers|users|teams|companies|businesses|clients|developers|members)|★★★★★|\b4\.\d\s*\/\s*5\b|\b99\.9\d*%/g) || []).map((x) => x.trim()))];
  if (claims.length) add('check-claim', 'note', null, `Claims on the page: ${claims.slice(0, 4).map((c) => `"${c}"`).join(', ')}. Make sure each comes from the user, not from you.`);

  // Eyebrow labels: short uppercase-tracked text right before a heading
  for (const el of all) {
    const next = nextElementSibling(el);
    if (!next || !/^h[1-3]$/.test(next.tag) || /^h[1-6]$/.test(el.tag)) continue;
    const t = textOf(el).trim();
    if (!t || t.length > 40 || elementChildren(el).length > 1) continue;
    const st = styleFor(el, rules);
    const cls = classes(el).join(' ');
    const upper = /uppercase/.test(st['text-transform'] || '') || (t === t.toUpperCase() && /[A-Z]{3}/.test(t));
    const tracked = /[\d.]+(em|px)/.test(st['letter-spacing'] || '') && parseFloat(st['letter-spacing']) > 0;
    if (/eyebrow|kicker|overline|pretitle|pre-title|tagline|section-label|label-top/.test(cls) || (upper && (tracked || t.split(/\s+/).length <= 3) && el.tag !== 'nav')) {
      add('eyebrow-label', 'warn', el, `Small label "${t}" above the heading "${textOf(next).trim().slice(0, 40)}". Delete it and let the heading say it.`);
    }
  }

  // Section numbers 01 / 02 / 03
  const numbered = all.filter((e) => /^(span|p|div|small|strong|b|i|em|h[1-6])$/.test(e.tag) && /^\s*(0[1-9]|[1-9]0?)\s*[.\/—–:-]?\s*$/.test(textOf(e)) && /^0/.test(textOf(e).trim()));
  if (numbered.length >= 3) add('section-numbers', 'warn', numbered[0], `${numbered.length} labels like "${textOf(numbered[0]).trim()}". Number sections only when order matters to the visitor.`);

  // Emoji used as icons
  for (const el of all.filter((e) => /^(h[1-6]|li|button|a|span|div|i)$/.test(e.tag))) {
    const own = (el.children || []).filter((c) => c.tag === '#text').map((c) => c.text).join('').trim();
    if (own && EMOJI.test(own) && (own.length <= 3 || /^(h[1-6]|button)$/.test(el.tag) || /icon/.test(classes(el).join(' ')))) {
      add('emoji-icon', 'warn', el, `Emoji "${own.slice(0, 8)}" used as an icon. Draw icons from one SVG set with one stroke weight.`);
      break;
    }
  }

  // Cards inside cards, and the three-card icon row
  const isCard = (e) => classes(e).some((c) => /(^|-)card(s)?$|^card-|panel$|tile$/i.test(c) && !/cards$/i.test(c));
  for (const el of all.filter(isCard)) if (closest(el, isCard)) { add('nested-card', 'error', el, 'A card inside a card. Flatten it: one container per item.'); break; }
  for (const el of all) {
    const kids = elementChildren(el);
    if (kids.length < 3 || kids.length > 4) continue;
    const sig = (k) => `${k.tag}.${classes(k).sort().join('.')}`;
    if (!kids.every((k) => sig(k) === sig(kids[0]))) continue;
    const looksLikeFeature = (k) => {
      const d = [...walk(k)];
      const hasIcon = d.some((x) => x.tag === 'svg' || x.tag === 'i' || (x.tag === 'img' && /icon/.test(x.attrs.src + x.attrs.class)) || /icon/.test(classes(x).join(' ')) || EMOJI.test(textOf(x).slice(0, 4)));
      return hasIcon && d.some((x) => /^h[2-5]$/.test(x.tag)) && d.some((x) => x.tag === 'p');
    };
    const ps = styleFor(el, rules);
    const cols = ps['grid-template-columns'] || '';
    const tracks = /repeat\(\s*(3|4|auto-fit|auto-fill)/.test(cols) || cols.trim().split(/\s+(?![^(]*\))/).filter(Boolean).length >= 3;
    const row = /flex/.test(ps.display || '') && !/column/.test(ps['flex-direction'] || ps['flex-flow'] || '');
    const twClass = /(^|\s)(\w+:)?(grid-cols-[34]|flex)(\s|$)/.test(el.attrs.class || '');
    const known = Object.keys(ps).length > 0;
    if (known && !(tracks || row || twClass)) continue;
    if (kids.every(looksLikeFeature)) { add('card-trio', 'warn', el, `${kids.length} identical icon + heading + paragraph boxes. The most common generated section; try a list, a table, a split with one big example, or steps.`); break; }
  }

  // Fonts: only generic families
  const families = new Set();
  for (const r of rules) {
    const v = r.decls['font-family'] || (r.decls.font && r.decls.font.match(/[\d.]+(px|rem|em|%)?(\/[\d.]+\w*)?\s+(.+)$/)?.[3]);
    if (v && !r.fontFace) for (const f of v.split(',')) families.add(f.trim().replace(/^["']|["']$/g, '').toLowerCase());
  }
  for (const el of all) { const d = parseDecls(el.attrs.style); if (d['font-family']) for (const f of d['font-family'].split(',')) families.add(f.trim().replace(/^["']|["']$/g, '').toLowerCase()); }
  const real = [...families].filter((f) => f && !f.startsWith('var(') && !GENERIC_FONTS.includes(f) && !/mono|serif$|cursive|fantasy|emoji|inherit|initial/.test(f));
  const usesVars = [...families].some((f) => f.startsWith('var('));
  if (families.size && !real.length && !usesVars) {
    add('default-font-only', 'warn', null, `Only default fonts (${[...families].slice(0, 4).join(', ')}). Pick a display face from the site's world; keep a neutral face for text if you like.`);
  }
  return out;
}

// ---------- component files (JSX/TSX/Vue/Svelte/Astro): class strings + style blocks ----------

function lintComponent(file) {
  const src = readFileSync(file, 'utf8');
  const out = [];
  const add = (code, level, index, message) => out.push({ code, level, file, line: lineOf(src, index), message });
  for (const m of src.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)) out.push(...lintCSS(m[1], file, lineOf(src, m.index) - 1));
  for (const m of src.matchAll(/class(?:Name)?=["'{`]([^"'`}]*)/g)) {
    const c = m[1];
    if (/\bbg-clip-text\b/.test(c) && /\bbg-gradient-to-|bg-linear-/.test(c)) add('gradient-text', 'error', m.index, 'Gradient text (bg-clip-text with a gradient). Use weight, size or one solid accent.');
    if (/\bfrom-(purple|violet|indigo|fuchsia)-\d+/.test(c) && /\bto-(blue|indigo|purple|violet|pink|cyan)-\d+/.test(c)) add('ai-gradient', 'warn', m.index, 'Purple/blue Tailwind gradient: the most common generated-page colour.');
    if (/\bshadow-(purple|violet|indigo|blue|cyan|fuchsia|pink)-\d+/.test(c)) add('glow-shadow', 'warn', m.index, 'Coloured shadow (glow) utility.');
    if (/\bborder-l-(4|8)\b/.test(c) && /\brounded/.test(c)) add('side-stripe', 'warn', m.index, 'Thick left border on a rounded box.');
    if (/\btext-\[(\d|1[01])px\]/.test(c)) add('tiny-font', 'warn', m.index, 'Text under 12px.');
    if (/\b(outline-none|focus:outline-none)\b/.test(c) && !/focus-visible:/.test(src)) add('outline-removed', 'error', m.index, 'outline-none with no focus-visible style anywhere in the file.');
  }
  if (/lorem ipsum/i.test(src)) add('lorem', 'error', src.search(/lorem ipsum/i), 'Lorem ipsum left in the component.');
  const low = src.toLowerCase();
  for (const c of CLICHES) { const i = low.indexOf(c); if (i >= 0 && !/^\s*(import|\/\/)/.test(src.slice(src.lastIndexOf('\n', i) + 1, i))) { add('copy-cliche', 'warn', i, `"${c}" in the copy. Say what it actually does.`); break; } }
  return out;
}
