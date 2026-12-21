// Sample runs. In a real build these come from the tracking system.
const runs = [
  { id: 'R7', route: 'Yeshwanthpur loop', driver: 'Suresh', done: 3, total: 5, back: '17:10', docket: 'RC-24-11807', status: 'stuck' },
  { id: 'R5', route: 'Tumkur Road north', driver: 'Imran', done: 4, total: 7, back: '17:35', docket: 'RC-24-11802', status: 'late' },
  { id: 'R2', route: 'Malleshwaram / Rajajinagar', driver: 'Kavya', done: 2, total: 9, back: '18:05', docket: 'RC-24-11795', status: 'late' },
  { id: 'R3', route: 'Mathikere ring', driver: 'Prakash', done: 8, total: 10, back: '16:20', docket: 'RC-24-11798', status: 'ok' },
  { id: 'R4', route: 'Sadashivanagar', driver: 'Anitha', done: 5, total: 6, back: '16:05', docket: 'RC-24-11799', status: 'ok' },
  { id: 'R6', route: 'Jalahalli cross', driver: 'Ravi', done: 1, total: 6, back: '18:20', docket: 'RC-24-11805', status: 'ok' },
  { id: 'R8', route: 'Hebbal flyover side', driver: 'Deepa', done: 0, total: 5, back: '19:00', docket: 'RC-24-11810', status: 'ok' },
  { id: 'R1', route: 'Peenya industrial', driver: 'Manju', done: 7, total: 7, back: 'Back 14:10', docket: 'RC-24-11790', status: 'ok' },
];
const label = { stuck: 'Stuck', late: 'Late', ok: 'On time' };
const order = { stuck: 0, late: 1, ok: 2 };
const rowsEl = document.getElementById('rows');
let filter = 'all';

function sorted() { return [...runs].sort((a, b) => order[a.status] - order[b.status] || a.back.localeCompare(b.back)); }

function render() {
  // FLIP: remember where each row was, re-order, then animate from old to new position.
  const before = new Map([...rowsEl.children].map((el) => [el.dataset.id, el.getBoundingClientRect().top]));
  const existing = new Map([...rowsEl.children].map((el) => [el.dataset.id, el]));
  for (const r of sorted()) {
    let el = existing.get(r.id);
    if (!el) { el = document.createElement('div'); el.className = 'tr'; el.setAttribute('role', 'row'); el.dataset.id = r.id; }
    el.dataset.status = r.status;
    el.hidden = filter !== 'all' && r.status !== filter;
    const pct = Math.round((r.done / r.total) * 100);
    el.innerHTML = `
      <span role="cell"><span class="tag ${r.status}">${label[r.status]}</span></span>
      <span role="cell" class="route"><b class="code">${r.id}</b> ${r.route}</span>
      <span role="cell">${r.driver}</span>
      <span role="cell" class="stops-cell"><span class="bar" aria-hidden="true"><i style="width:${pct}%"></i></span>${r.done}/${r.total}</span>
      <span role="cell" class="num">${r.back}</span>
      <span role="cell" class="docket">${r.docket}</span>
      <span role="cell">${r.status === 'ok' ? '' : `<a class="act" href="tel:+910000000000">Call ${r.driver}</a>`}</span>`;
    rowsEl.appendChild(el);
  }
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for (const el of rowsEl.children) {
    const was = before.get(el.dataset.id);
    if (was == null || el.hidden) continue;
    const dy = was - el.getBoundingClientRect().top;
    if (!dy) continue;
    el.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)' });
  }
}

function counts() {
  for (const s of ['stuck', 'late', 'ok']) document.getElementById(`n-${s}`).textContent = runs.filter((r) => r.status === s).length;
}

document.querySelectorAll('.count').forEach((b) => b.addEventListener('click', () => {
  filter = b.dataset.filter;
  document.querySelectorAll('.count').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  render();
}));

// "Move stops to R3": R7 is no longer stuck; its row slides down to its new place.
document.getElementById('reassign').addEventListener('click', (e) => {
  const r7 = runs.find((r) => r.id === 'R7');
  r7.status = 'late'; r7.driver = 'Suresh + Prakash';
  e.currentTarget.textContent = 'Moved to R3';
  e.currentTarget.disabled = true;
  document.querySelector('.detail-status').innerHTML = '<span class="tag late">Late</span> Two stops moved to R3 (Prakash). Suresh continues to the market.';
  counts(); render();
});

render();
