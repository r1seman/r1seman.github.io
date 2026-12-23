// Dishes the basket knows about: name and price
const DISHES = {"margherita": ["Margherita", 9], "diavola": ["Diavola", 12], "spinaci": ["Spinaci", 11], "rucola": ["Rucola", 11], "formaggi": ["Quattro formaggi", 12], "funghi": ["Funghi", 11], "ragu": ["Penne al ragù", 12], "vongole": ["Linguine vongole", 14.5], "tiramisu": ["Tiramisù", 6.5], "panna": ["Panna cotta", 6], "espresso": ["Espresso", 2.4], "vino": ["House red", 6]};
{
const $ = id => document.getElementById(id);
const pounds = n => '£' + n.toFixed(2);
const clock = m => (Math.floor(m / 60) % 12 || 12) + ':' + String(m % 60).padStart(2, '0') + (m < 720 ? 'am' : 'pm');
const OPEN = 12 * 60, CLOSE = 22 * 60;

// Current day and time in Margate, wherever the visitor is
const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {timeZone: 'Europe/London', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'}).formatToParts(new Date()).map(p => [p.type, p.value]));
const today = `${parts.year}-${parts.month}-${parts.day}`, mins = +parts.hour * 60 + +parts.minute;
const plus = (iso, n) => { const d = new Date(iso + 'T12:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const monday = iso => new Date(iso + 'T12:00Z').getUTCDay() === 1;
const dayName = iso => new Date(iso + 'T12:00Z').toLocaleDateString('en-GB', {weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC'});
// Next day we can still serve someone
const lastOrder = CLOSE - 30;
let next = today;
if (monday(next) || mins > lastOrder - 30) next = plus(next, 1);
if (monday(next)) next = plus(next, 1);
const when = next === today ? 'today' : next === plus(today, 1) ? 'tomorrow' : dayName(next);

if ($('open')) $('open').textContent = !monday(today) && mins >= OPEN && mins < CLOSE ? 'Open now, until 10pm' : `Closed now. Open ${!monday(today) && mins < OPEN ? 'today' : plus(today, 1) && !monday(plus(today, 1)) ? 'tomorrow' : dayName(plus(today, 2))} from noon`;

// Basket, remembered between pages
let bag = {};
try { bag = JSON.parse(localStorage.getItem('nonna-bag')) || {}; } catch (e) {}
for (const id in bag) if (!DISHES[id] || !(bag[id] > 0)) delete bag[id];
function show() {
  const ids = Object.keys(bag);
  $('count').textContent = ids.reduce((n, id) => n + bag[id], 0);
  $('total').textContent = pounds(ids.reduce((n, id) => n + bag[id] * DISHES[id][1], 0));
  $('lines').innerHTML = ids.map(id => `<li><span>${DISHES[id][0]}</span><div class="q"><button type="button" data-id="${id}" data-n="-1" aria-label="One less ${DISHES[id][0]}">−</button><span>${bag[id]}</span><button type="button" data-id="${id}" data-n="1" aria-label="One more ${DISHES[id][0]}">+</button></div><b>${pounds(bag[id] * DISHES[id][1])}</b></li>`).join('');
  $('empty').hidden = ids.length > 0; $('pay').hidden = !ids.length;
}
function change(id, n) {
  bag[id] = Math.min(20, (bag[id] || 0) + n);
  if (bag[id] < 1) delete bag[id];
  try { localStorage.setItem('nonna-bag', JSON.stringify(bag)); } catch (e) {}
  $('om').textContent = '';
  show();
}
document.addEventListener('click', e => {
  const add = e.target.closest('[data-add]'), step = e.target.closest('[data-n]');
  if (add) { change(add.dataset.add, 1); add.textContent = 'Added'; clearTimeout(add.t); add.t = setTimeout(() => add.textContent = 'Add', 1200); }
  if (step) {
    const {id, n} = step.dataset; change(id, +n);
    ($('lines').querySelector(`[data-id="${id}"][data-n="${n}"]`) || $('close')).focus();
  }
});
$('cart').addEventListener('click', () => $('bag').showModal());
$('close').addEventListener('click', () => $('bag').close());
$('bag').addEventListener('click', e => { if (e.target === $('bag') && e.clientX < $('bag').getBoundingClientRect().left) $('bag').close(); });
let slots = '';
for (let m = Math.max(OPEN + 15, next === today ? Math.ceil((mins + 25) / 15) * 15 : 0); m <= lastOrder; m += 15) slots += `<option>${clock(m)} ${when}</option>`;
$('ot').innerHTML = slots;
$('order').addEventListener('submit', e => {
  e.preventDefault();
  const text = `Grazie, ${$('on').value.trim()}. ${$('total').textContent}, collect at ${$('ot').value}. This is a demo website, so no order was sent.`;
  bag = {}; try { localStorage.removeItem('nonna-bag'); } catch (err) {}
  show(); $('empty').hidden = true; $('om').textContent = text;
});
show();

// Menu: vegetarian filter
if ($('veg')) $('veg').addEventListener('change', () => document.querySelectorAll('.dish').forEach(d => d.hidden = $('veg').checked && d.dataset.v !== '1') || document.querySelectorAll('.group').forEach(g => g.hidden = !g.querySelector('.dish:not([hidden])')));

// Table booking
if ($('book')) {
  let o = ''; for (let m = OPEN; m <= CLOSE - 60; m += 30) o += `<option value="${m}"${m === 1140 ? ' selected' : ''}>${clock(m)}</option>`;
  $('bh').innerHTML = o; $('bd').min = today;
  let d = plus(today, 1); if (monday(d)) d = plus(d, 1); $('bd').value = d;
  $('book').addEventListener('submit', e => {
    e.preventDefault();
    const date = $('bd').value, m = +$('bh').value;
    $('bm').textContent = monday(date) ? 'We’re closed on Mondays. Pick any other day.'
      : date === today && m <= mins ? 'That time has already gone. Pick a later one.'
      : `Grazie, ${$('bn').value.trim()}. Table for ${$('bp').value}, ${dayName(date)} at ${clock(m)}. This is a demo website, so nothing was booked.`;
  });
}

// Home: the pizza turns as you scroll
const pie = document.querySelector('.pie');
if (pie && !matchMedia('(prefers-reduced-motion:reduce)').matches) addEventListener('scroll', () => pie.style.setProperty('--r', scrollY * .06 + 'deg'), {passive: true});
}
