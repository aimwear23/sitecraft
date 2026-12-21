// Signature moment: the counter scale dips as the weight goes up, and the price and WhatsApp message follow.
const prices = { // sample prices, same as the table
  'Peaberry 100': { 250: 220, 500: 420, 1000: 800 },
  'House 80/20': { 250: 185, 500: 350, 1000: 670 },
  'Strong 70/30': { 250: 165, 500: 320, 1000: 610 },
};
const form = document.getElementById('picker');
const beam = document.getElementById('beam');
const price = document.getElementById('price');
const wa = document.getElementById('wa');
const tilt = { 250: -4, 500: -9, 1000: -15 };
const load = { 250: 14, 500: 24, 1000: 38 };

function update() {
  const blend = form.elements.blend.value;
  const weight = Number(form.elements.weight.value);
  price.textContent = `₹${prices[blend][weight]}`;
  beam.style.transform = `rotate(${tilt[weight]}deg)`;
  beam.style.setProperty('--load', `${load[weight]}px`);
  const label = weight === 1000 ? '1 kg' : `${weight} g`;
  wa.href = `https://wa.me/910000000000?text=${encodeURIComponent(`Hello, I'd like ${label} of ${blend}`)}`;
  wa.textContent = `Order ${label} on WhatsApp`;
}
form.addEventListener('change', update);
update();
