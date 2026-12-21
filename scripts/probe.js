// Runs inside the page (sent as one expression). Returns { findings: [...], stats: {...} }.
// Kept dependency-free and self-contained on purpose.
(() => {
  const out = [];
  const W = window.innerWidth;
  const isPhone = W < 600;
  const seen = new Set();
  const add = (code, level, el, message) => {
    const key = code + '|' + message;
    if (seen.has(key)) return;
    seen.add(key);
    out.push({ code, level, selector: el ? describe(el) : null, message });
  };
  function describe(el) {
    if (!el || el.nodeType !== 1) return '';
    if (el.id) return `${el.tagName.toLowerCase()}#${el.id}`;
    const cls = [...el.classList].slice(0, 2).map((c) => '.' + c).join('');
    const parent = el.parentElement && el.parentElement !== document.body ? describe(el.parentElement).split(' ').pop() + ' > ' : '';
    return parent + el.tagName.toLowerCase() + cls;
  }
  const visible = (el) => {
    const cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity === 0) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };
  const ownText = (el) => [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim();
  const srOnly = (el) => {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    return (r.width <= 2 && r.height <= 2) || cs.clip === 'rect(0px, 0px, 0px, 0px)' || cs.clipPath === 'inset(50%)';
  };

  // --- colour helpers ---
  const parse = (s) => {
    const m = s.match(/rgba?\(([^)]+)\)/);
    if (m) { const p = m[1].split(/[\s,/]+/).filter(Boolean).map(parseFloat); return { r: p[0], g: p[1], b: p[2], a: p[3] ?? 1 }; }
    // color(srgb r g b / a) and other spaces: let the canvas convert
    const c = document.createElement('canvas').getContext('2d');
    c.fillStyle = '#000'; c.fillStyle = s;
    const v = c.fillStyle;
    if (v.startsWith('#')) return { r: parseInt(v.slice(1, 3), 16), g: parseInt(v.slice(3, 5), 16), b: parseInt(v.slice(5, 7), 16), a: 1 };
    const n = v.match(/rgba?\(([^)]+)\)/);
    if (n) { const p = n[1].split(/[\s,/]+/).filter(Boolean).map(parseFloat); return { r: p[0], g: p[1], b: p[2], a: p[3] ?? 1 }; }
    return null;
  };
  const lum = ({ r, g, b }) => {
    const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const over = (top, bottom) => ({ r: top.r * top.a + bottom.r * (1 - top.a), g: top.g * top.a + bottom.g * (1 - top.a), b: top.b * top.a + bottom.b * (1 - top.a), a: 1 });
  // Effective background: blend background colours up the tree; give up (null) on images/gradients/video.
  const bgOf = (el) => {
    const layers = [];
    for (let n = el; n; n = n.parentElement) {
      const cs = getComputedStyle(n);
      if (cs.backgroundImage && cs.backgroundImage !== 'none') return null;
      if (n.tagName === 'VIDEO' || n.tagName === 'CANVAS') return null;
      const c = parse(cs.backgroundColor);
      if (c && c.a > 0) { layers.push(c); if (c.a >= 1) break; }
    }
    let bg = { r: 255, g: 255, b: 255, a: 1 };
    for (let i = layers.length - 1; i >= 0; i--) bg = over(layers[i], bg);
    return bg;
  };

  // 1. Sideways scrolling
  const sw = Math.max(document.documentElement.scrollWidth, document.body ? document.body.scrollWidth : 0);
  if (sw > W + 1) {
    let culprit = null; let worst = W;
    for (const el of document.body.querySelectorAll('*')) {
      const r = el.getBoundingClientRect();
      if (r.right > worst + 1 && r.width > 0 && getComputedStyle(el).position !== 'fixed') {
        let clipped = false;
        for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) { const o = getComputedStyle(p).overflowX; if (o === 'hidden' || o === 'auto' || o === 'scroll' || o === 'clip') { clipped = true; break; } }
        if (!clipped) { worst = r.right; culprit = el; }
      }
    }
    add('page-overflow', 'error', culprit, `The page scrolls sideways at ${W}px (content is ${sw}px wide)${culprit ? `; widest: ${describe(culprit)}` : ''}.`);
  }

  const textEls = [...document.body.querySelectorAll('*')].filter((el) => ownText(el).length > 0 && !['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE', 'OPTION'].includes(el.tagName) && visible(el) && !srOnly(el));
  let lowContrast = 0; let small = 0; let longLines = 0; let checked = 0; let clipped = 0;
  const clip = (el, msg) => { clipped++; if (clipped <= 4) add('clipped-text', 'warn', el, msg); };
  for (const el of textEls) {
    const cs = getComputedStyle(el);
    let size = parseFloat(cs.fontSize);
    if (el instanceof SVGElement && el.getScreenCTM) { const m = el.getScreenCTM(); if (m) size = Math.round(size * Math.hypot(m.a, m.b) * 10) / 10; }
    const weight = parseInt(cs.fontWeight, 10) || 400;
    const text = ownText(el);
    // 2. Contrast
    const fg = parse(cs.color);
    const bg = bgOf(el);
    if (fg && bg) {
      checked++;
      const eff = over({ ...fg, a: fg.a * (+cs.opacity || 1) }, bg);
      const r = ratio(eff, bg);
      const large = size >= 24 || (size >= 18.66 && weight >= 700);
      const need = large ? 3 : 4.5;
      if (r < need && !el.closest('[aria-hidden="true"], [disabled], .sr-only')) {
        lowContrast++;
        if (lowContrast <= 6) add('low-contrast', 'error', el, `Contrast ${r.toFixed(2)}:1 (needs ${need}:1) for "${text.slice(0, 40)}" at ${Math.round(size)}px.`);
      }
    }
    // 3. Small text
    if (size < 12 && text.length > 1) { small++; if (small <= 4) add('small-text', 'warn', el, `Text at ${size}px: "${text.slice(0, 40)}". Use at least 12px (16px for paragraphs).`); }
    if (isPhone && el.tagName === 'P' && el.closest('main') && size < 15 && text.length > 80) add('small-body', 'warn', el, `Paragraph text at ${size}px on a ${W}px screen. Use 16px or more on phones.`);
    // 4. Line length (paragraphs only)
    if ((el.tagName === 'P' || el.tagName === 'LI') && text.length > 120) {
      const w = el.getBoundingClientRect().width;
      const chars = w / (size * 0.5);
      if (chars > 95) { longLines++; if (longLines <= 3) add('long-lines', 'warn', el, `Lines about ${Math.round(chars)} characters long in "${text.slice(0, 40)}…". Keep paragraphs to 60–75 (max-width: 65ch).`); }
    }
    // 5. Clipped text
    const ox = cs.overflowX; const oy = cs.overflowY;
    if (el.scrollWidth > el.clientWidth + 2 && (ox === 'hidden' || ox === 'clip') && cs.textOverflow !== 'ellipsis') clip(el, `Text is cut off sideways: "${text.slice(0, 40)}".`);
    else if (el.scrollHeight > el.clientHeight + 2 && (oy === 'hidden' || oy === 'clip') && !cs.webkitLineClamp?.match(/\d/)) clip(el, `Text is cut off at the bottom: "${text.slice(0, 40)}".`);
    const r = el.getBoundingClientRect();
    if (getComputedStyle(el).position !== 'fixed') {
      let hidden = false;
      let scrolls = false;
      for (let p = el.parentElement; p; p = p.parentElement) {
        const o = getComputedStyle(p).overflowX;
        if (o === 'auto' || o === 'scroll') { scrolls = true; break; }
        if ((o === 'hidden' || o === 'clip') && (p === document.body || p === document.documentElement ? r.right > W + 2 : r.right > p.getBoundingClientRect().right + 2)) { hidden = true; break; }
      }
      if (hidden && !scrolls) clip(el, `Text is cut off on the right at ${W}px: "${text.slice(0, 40)}".`);
    }
  }
  if (clipped > 4) add('clipped-text', 'warn', null, `${clipped} text elements in total are cut off at ${W}px.`);
  if (lowContrast > 6) add('low-contrast', 'error', null, `${lowContrast} text elements in total fail contrast at ${W}px.`);

  // 6. Tap targets on phones
  if (isPhone) {
    let n = 0;
    for (const el of document.querySelectorAll('a[href], button, input:not([type=hidden]), select, textarea, [role=button], summary')) {
      if (!visible(el) || srOnly(el)) continue;
      let r = el.getBoundingClientRect();
      const lab = el.closest('label') || (el.id && document.querySelector(`label[for="${el.id}"]`));
      if (lab && /^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName)) { const lr = lab.getBoundingClientRect(); if (lr.width * lr.height > r.width * r.height) r = lr; }
      const inline = getComputedStyle(el).display === 'inline' && el.closest('p, li') && el.tagName === 'A';
      if (inline) continue;
      if (r.width < 24 || r.height < 24) { n++; if (n <= 4) add('small-target', 'warn', el, `Tap target ${Math.round(r.width)}×${Math.round(r.height)}px ("${(el.innerText || el.getAttribute('aria-label') || '').trim().slice(0, 30)}"). Make it at least 24×24, ideally 44×44.`); }
    }
  }

  // 7. Images
  for (const img of document.images) {
    if (img.complete && img.naturalWidth === 0 && img.getAttribute('src')) add('broken-image', 'error', img, `Image failed to load: ${img.getAttribute('src')}`);
    else if (img.naturalWidth && visible(img)) {
      const r = img.getBoundingClientRect();
      const fit = getComputedStyle(img).objectFit;
      const natural = img.naturalWidth / img.naturalHeight; const shown = r.width / r.height;
      if ((fit === 'fill' || !fit) && Math.abs(natural - shown) / natural > 0.08) add('stretched-image', 'warn', img, `Image is stretched (${img.naturalWidth}×${img.naturalHeight} shown at ${Math.round(r.width)}×${Math.round(r.height)}). Use object-fit: cover or keep its ratio.`);
      if (img.naturalWidth < r.width * (window.devicePixelRatio || 1) * 0.6) add('low-res-image', 'note', img, `Image is upscaled (${img.naturalWidth}px wide shown at ${Math.round(r.width)}px).`);
    }
  }

  // 8. Fonts that never loaded
  const families = new Set();
  for (const el of [document.body, ...document.body.querySelectorAll('h1, h2, h3, p, a, button, li')].slice(0, 400)) {
    const first = getComputedStyle(el).fontFamily.split(',')[0].trim().replace(/^["']|["']$/g, '');
    if (first) families.add(first);
  }
  const generic = /^(serif|sans-serif|monospace|cursive|fantasy|system-ui|ui-\w+|-apple-system|blinkmacsystemfont|emoji|math|fangsong)$/i;
  const canvas = document.createElement('canvas').getContext('2d');
  const width = (font) => { canvas.font = font; return canvas.measureText('Hamburgefonstiv 0123 Wq').width; };
  for (const f of families) {
    if (generic.test(f)) continue;
    const faces = [...document.fonts].filter((ff) => ff.family.replace(/^["']|["']$/g, '') === f);
    let missing;
    if (faces.length) missing = !faces.some((ff) => ff.status === 'loaded');
    else missing = width(`32px "${f}", monospace`) === width('32px monospace') && width(`32px "${f}", serif`) === width('32px serif');
    if (missing) add('font-missing', 'warn', null, `Font "${f}" is asked for but did not load; the browser is showing a fallback.`);
  }

  // 9. Headings outline (for the report)
  const outline = [...document.querySelectorAll('h1, h2, h3')].filter(visible).slice(0, 40).map((h) => `${h.tagName.toLowerCase()} ${h.innerText.trim().replace(/\s+/g, ' ').slice(0, 70)}`);
  const sections = [...document.querySelectorAll('main > section, main > article, body > section, main > div > section')].filter(visible).length;

  return { findings: out, stats: { width: W, height: document.documentElement.scrollHeight, textChecked: checked, sections, outline } };
})()
