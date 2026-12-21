// Small, forgiving HTML and CSS readers for the static checks. They are not full parsers; they are good enough to
// find elements, their attributes, their text, and the CSS rules that apply by tag, class or id.

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const RAW = new Set(['script', 'style', 'textarea', 'title']);
// Elements whose start tag closes an open element of the same kind (enough for common unclosed markup).
const AUTO_CLOSE = { p: ['p'], li: ['li'], dt: ['dt', 'dd'], dd: ['dt', 'dd'], tr: ['tr'], td: ['td', 'th'], th: ['td', 'th'], option: ['option'] };

export function lineOf(src, index) {
  let n = 1;
  for (let i = 0; i < index && i < src.length; i++) if (src.charCodeAt(i) === 10) n++;
  return n;
}

function decode(s) {
  return s.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, e) => {
    const named = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0', mdash: '—', ndash: '–', hellip: '…', copy: '©', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', times: '×', middot: '·' };
    if (e[0] === '#') {
      const code = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : m;
    }
    return named[e.toLowerCase()] ?? m;
  });
}

function parseAttrs(s) {
  const attrs = {};
  const re = /([^\s"'<>\/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  let m;
  while ((m = re.exec(s))) attrs[m[1].toLowerCase()] = decode(m[2] ?? m[3] ?? m[4] ?? '');
  return attrs;
}

export function parseHTML(src) {
  const root = { tag: '#root', attrs: {}, children: [], parent: null, index: 0 };
  let cur = root;
  const re = /<!--[\s\S]*?-->|<!doctype[^>]*>|<\/([a-zA-Z][\w:-]*)\s*>|<([a-zA-Z][\w:-]*)((?:\s+[^\s"'<>\/=]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'=<>`]+))?)*)\s*(\/?)>/gi;
  let last = 0;
  let m;
  const addText = (text, index) => { if (text) cur.children.push({ tag: '#text', text: decode(text), parent: cur, index }); };
  while ((m = re.exec(src))) {
    addText(src.slice(last, m.index), last);
    last = re.lastIndex;
    if (m[0].startsWith('<!')) continue;
    if (m[1]) { // end tag
      const name = m[1].toLowerCase();
      let n = cur;
      while (n && n.tag !== name && n !== root) n = n.parent;
      if (n && n !== root) cur = n.parent;
      continue;
    }
    const tag = m[2].toLowerCase();
    if (AUTO_CLOSE[tag]) {
      let n = cur;
      while (n !== root && !AUTO_CLOSE[tag].includes(n.tag) && !['ul', 'ol', 'dl', 'table', 'tbody', 'thead', 'select', 'div', 'section', 'body'].includes(n.tag)) n = n.parent;
      if (n !== root && AUTO_CLOSE[tag].includes(n.tag)) cur = n.parent;
    }
    const el = { tag, attrs: parseAttrs(m[3] || ''), children: [], parent: cur, index: m.index };
    cur.children.push(el);
    if (RAW.has(tag)) {
      const close = new RegExp(`</${tag}\\s*>`, 'ig');
      close.lastIndex = re.lastIndex;
      const c = close.exec(src);
      const end = c ? c.index : src.length;
      el.children.push({ tag: '#text', text: tag === 'title' || tag === 'textarea' ? decode(src.slice(re.lastIndex, end)) : src.slice(re.lastIndex, end), parent: el, index: re.lastIndex });
      re.lastIndex = c ? close.lastIndex : src.length;
      last = re.lastIndex;
      continue;
    }
    if (!VOID.has(tag) && !m[4]) cur = el;
  }
  addText(src.slice(last), last);
  return root;
}

export function* walk(node) {
  for (const c of node.children || []) {
    if (c.tag === '#text') continue;
    yield c;
    yield* walk(c);
  }
}

export function textOf(node) {
  if (node.tag === '#text') return node.text;
  if (node.tag === 'script' || node.tag === 'style' || node.tag === 'template') return '';
  return (node.children || []).map(textOf).join('');
}

export function classes(el) { return (el.attrs.class || '').split(/\s+/).filter(Boolean); }

export function elementChildren(el) { return (el.children || []).filter((c) => c.tag !== '#text'); }

export function nextElementSibling(el) {
  if (!el.parent) return null;
  const sibs = elementChildren(el.parent);
  return sibs[sibs.indexOf(el) + 1] || null;
}

export function closest(el, test) {
  for (let n = el.parent; n && n.tag !== '#root'; n = n.parent) if (test(n)) return n;
  return null;
}

// ---------- CSS ----------

export function stripComments(css) { return css.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' ')); }

// Returns flat rules: { selector, decls: {prop: value}, media, index }
export function parseCSS(css, base = 0) {
  const src = stripComments(css);
  const rules = [];
  const parseBlock = (start, end, media) => {
    let i = start;
    while (i < end) {
      const open = src.indexOf('{', i);
      if (open < 0 || open >= end) break;
      const head = src.slice(i, open).trim();
      // find matching close
      let depth = 1; let j = open + 1;
      while (j < end && depth) { if (src[j] === '{') depth++; else if (src[j] === '}') depth--; j++; }
      const body = src.slice(open + 1, j - 1);
      const semi = head.lastIndexOf(';');
      const sel = semi >= 0 ? head.slice(semi + 1).trim() : head; // skip @import ...; before
      if (sel.startsWith('@media') || sel.startsWith('@supports') || sel.startsWith('@layer') || sel.startsWith('@container')) {
        parseBlock(open + 1, j - 1, sel.startsWith('@media') ? sel : media);
      } else if (sel.startsWith('@keyframes') || sel.startsWith('@-webkit-keyframes')) {
        rules.push({ selector: sel, decls: {}, media, index: base + i, keyframes: true, body });
      } else if (!sel.startsWith('@')) {
        const decls = {};
        for (const part of body.split(';')) {
          const k = part.indexOf(':');
          if (k < 0) continue;
          const prop = part.slice(0, k).trim().toLowerCase();
          const val = part.slice(k + 1).trim();
          if (prop) decls[prop] = val;
        }
        rules.push({ selector: sel, decls, media, index: base + open });
      } else if (sel.startsWith('@font-face')) {
        rules.push({ selector: '@font-face', decls: Object.fromEntries(body.split(';').map((p) => { const k = p.indexOf(':'); return k < 0 ? null : [p.slice(0, k).trim().toLowerCase(), p.slice(k + 1).trim()]; }).filter(Boolean)), media, index: base + i, fontFace: true });
      }
      i = j;
    }
  };
  parseBlock(0, src.length, null);
  return rules;
}

export function parseDecls(style) {
  const decls = {};
  for (const part of (style || '').split(';')) {
    const k = part.indexOf(':');
    if (k < 0) continue;
    decls[part.slice(0, k).trim().toLowerCase()] = part.slice(k + 1).trim();
  }
  return decls;
}

// Does a (simple) selector's last compound match this element? Handles tag, .class, #id; ignores pseudo parts.
export function compoundMatches(compound, el) {
  const c = compound.replace(/::?[a-z-]+(\([^)]*\))?/gi, '').replace(/\[[^\]]*\]/g, '');
  if (!c || c === '*') return !!compound;
  const tag = (c.match(/^[a-z][\w-]*/i) || [])[0];
  if (tag && tag.toLowerCase() !== el.tag) return false;
  const cls = classes(el);
  for (const k of c.match(/\.[\w-]+/g) || []) if (!cls.includes(k.slice(1))) return false;
  for (const k of c.match(/#[\w-]+/g) || []) if (el.attrs.id !== k.slice(1)) return false;
  return !!(tag || /[.#]/.test(c));
}

export function selectorMatches(selectorList, el) {
  return selectorList.split(',').some((s) => {
    const parts = s.trim().split(/\s*[>+~]\s*|\s+/).filter(Boolean);
    return parts.length && compoundMatches(parts[parts.length - 1], el);
  });
}

// Declarations from all matching rules (no specificity; later rules win) plus inline style.
export function styleFor(el, rules) {
  const out = {};
  for (const r of rules) if (!r.keyframes && !r.fontFace && !r.media && selectorMatches(r.selector, el)) Object.assign(out, r.decls);
  Object.assign(out, parseDecls(el.attrs.style));
  return out;
}

// ---------- colours ----------

export function parseColor(s) {
  if (!s) return null;
  s = s.trim().toLowerCase();
  let m;
  if ((m = s.match(/^#([0-9a-f]{3,8})$/))) {
    let h = m[1];
    if (h.length === 3 || h.length === 4) h = [...h].map((c) => c + c).join('');
    return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16), a: h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1 };
  }
  if ((m = s.match(/^rgba?\(([^)]+)\)$/))) {
    const p = m[1].split(/[\s,/]+/).filter(Boolean).map((x) => (x.endsWith('%') ? parseFloat(x) * 2.55 : parseFloat(x)));
    return { r: p[0], g: p[1], b: p[2], a: p[3] ?? 1 };
  }
  if ((m = s.match(/^hsla?\(([^)]+)\)$/))) {
    const p = m[1].split(/[\s,/]+/).filter(Boolean).map(parseFloat);
    const [h, sat, l] = [p[0], p[1] / 100, p[2] / 100];
    const k = (n) => (n + h / 30) % 12;
    const a = sat * Math.min(l, 1 - l);
    const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
    return { r: f(0) * 255, g: f(8) * 255, b: f(4) * 255, a: p[3] ?? 1 };
  }
  const named = { white: [255, 255, 255], black: [0, 0, 0], purple: [128, 0, 128], blue: [0, 0, 255], violet: [238, 130, 238], indigo: [75, 0, 130], magenta: [255, 0, 255], fuchsia: [255, 0, 255], cyan: [0, 255, 255] };
  if (named[s]) return { r: named[s][0], g: named[s][1], b: named[s][2], a: 1 };
  return null;
}

export function hueSat({ r, g, b }) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b); const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  if (!d) return { h: 0, s: 0, l };
  const s = d / (1 - Math.abs(2 * l - 1));
  let h;
  if (max === r) h = ((g - b) / d) % 6; else if (max === g) h = (b - r) / d + 2; else h = (r - g) / d + 4;
  h *= 60; if (h < 0) h += 360;
  return { h, s, l };
}

export function colorsIn(value) {
  const found = value.match(/#[0-9a-f]{3,8}\b|rgba?\([^)]*\)|hsla?\([^)]*\)|\b(?:purple|violet|indigo|magenta|fuchsia|blue|cyan|white|black)\b/gi) || [];
  return found.map(parseColor).filter(Boolean);
}
