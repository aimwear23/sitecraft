// Planisphere: background stars from a seeded random, hour ticks on the rim, and one slow turn to the event's sky.
const NS = 'http://www.w3.org/2000/svg';
let seed = 16012027;
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const stars = document.getElementById('stars');
for (let i = 0; i < 260; i++) {
  const a = rand() * Math.PI * 2; const r = Math.sqrt(rand()) * 170;
  const c = document.createElementNS(NS, 'circle');
  c.setAttribute('cx', (Math.cos(a) * r).toFixed(1));
  c.setAttribute('cy', (Math.sin(a) * r).toFixed(1));
  c.setAttribute('r', (0.4 + rand() ** 3 * 1.6).toFixed(2));
  c.setAttribute('opacity', (0.35 + rand() * 0.6).toFixed(2));
  stars.appendChild(c);
}
const ticks = document.getElementById('ticks');
for (let h = 0; h < 24; h++) {
  const a = (h / 24) * Math.PI * 2 - Math.PI / 2;
  const l = document.createElementNS(NS, 'line');
  const r1 = 178; const r2 = h % 3 ? 186 : 192;
  l.setAttribute('x1', Math.cos(a) * r1); l.setAttribute('y1', Math.sin(a) * r1);
  l.setAttribute('x2', Math.cos(a) * r2); l.setAttribute('y2', Math.sin(a) * r2);
  ticks.appendChild(l);
}
// Signature moment: the disc turns from "now" to 9 PM on the night (shown at rest if motion is reduced).
const disc = document.getElementById('disc');
if (!matchMedia('(prefers-reduced-motion: reduce)').matches && disc.animate) {
  disc.animate([{ transform: 'rotate(-75deg)' }, { transform: 'rotate(0deg)' }], { duration: 2600, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)' });
}

// Sample form: checks the phone number, then shows what would happen. Nothing is sent.
const form = document.getElementById('reg-form');
const people = document.getElementById('f-people');
const submit = form.querySelector('button');
people.addEventListener('change', () => { submit.textContent = `Book ${people.value} seat${people.value === '1' ? '' : 's'}`; });
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const phone = document.getElementById('f-phone');
  const err = document.getElementById('phone-err');
  const ok = /^[0-9 +]{10,14}$/.test(phone.value.trim());
  err.hidden = ok;
  phone.setAttribute('aria-invalid', String(!ok));
  if (!ok) { phone.setAttribute('aria-describedby', 'phone-err'); phone.focus(); return; }
  const done = document.getElementById('done');
  done.hidden = false;
  done.textContent = `This is a sample form, so nothing was sent. On the real page, ${people.value} seat(s) would be held and a reminder sent to ${phone.value.trim()}.`;
});
