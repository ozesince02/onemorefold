// The home page (D-053), for someone deciding whether to use One More Fold. Everything it shows is
// an example made up for the page (D-016): the six demo habits, a month, a gang and a year. The
// story of how One More Fold began, with oze's real numbers, lives on Our story (src/our-story.js).
import { monthShort } from './lib/dates.js';
import { CRANE_GOAL, CRANE_GOAL_TEXT, PRIVACY_PATH } from './config.js';
import { tearAll, craneMark, sfxPop, confetti, rng } from './ui/paper.js';
import { mountains } from './ui/charts.js';
import { createCraneStage } from './three/stage.js';
import { esc } from './lib/sanitize.js';
import { DEMO_HABITS } from './data/demo.js';
import { hangBulletin } from './ui/bulletin.js';
import { startSite, revealSections, wireFoldNote, loadStory, openStory, gsap, $, $$, reduced } from './ui/site.js';

startSite();
hangBulletin($('[data-bulletin]'));
$$('[data-privacy-link]').forEach((a) => { a.href = PRIVACY_PATH; });

// ---------- Hero collage pieces ----------
function cloud(seed) {
  const r = rng(seed);
  const bumps = Array.from({ length: 5 }, (_, i) => ({ cx: 30 + i * 34 + r() * 8, cy: 52 - Math.sin((i / 4) * Math.PI) * 22 - r() * 6, r: 22 + r() * 12 }));
  return `<svg viewBox="0 0 220 90">${bumps.map((b) => `<circle cx="${b.cx}" cy="${b.cy}" r="${b.r}" fill="var(--paper-back)"/>`).join('')}<rect x="14" y="52" width="192" height="30" rx="15" fill="var(--paper-back)"/></svg>`;
}
$$('[data-cloud]').forEach((el, i) => { el.innerHTML = cloud(i * 13 + 5); });

const lines = $('[data-speedlines]');
if (lines) {
  const r = rng(9);
  let s = '';
  for (let i = 0; i < 46; i++) {
    const a = (i / 46) * Math.PI * 2 + r() * 0.05;
    const inner = 190 + r() * 60, outer = 430;
    const w = 1 + r() * 3.5;
    const x1 = 300 + Math.cos(a) * inner, y1 = 300 + Math.sin(a) * inner;
    const x2 = 300 + Math.cos(a - 0.012 * w) * outer, y2 = 300 + Math.sin(a - 0.012 * w) * outer;
    const x3 = 300 + Math.cos(a + 0.012 * w) * outer, y3 = 300 + Math.sin(a + 0.012 * w) * outer;
    s += `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)} L${x3.toFixed(1)} ${y3.toFixed(1)} Z" fill="var(--paper-back)"/>`;
  }
  lines.innerHTML = s;
}

// ---------- The live thing: fold today's habits into a crane ----------
// Generic tasks, not anyone's real habits (D-016).
const demoDone = new Set();
const list = $('[data-demo-list]');
const count = $('[data-demo-count]');
const words = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six'];

list.innerHTML = DEMO_HABITS.map((h) => `
  <li><button class="tag" type="button" aria-pressed="false" data-id="${esc(h.id)}" style="--c:${esc(h.color)}">
    <span class="tag-box" aria-hidden="true"></span>
    <span class="tag-time">${esc(h.time) || '—'}</span>
    <span class="tag-name">${esc(h.name)}</span>
  </button></li>`).join('');

const stage = createCraneStage($('.stage-canvas'), {
  color: '#C8302C',
  progress: 0,
  flock: reduced ? 0 : 3,
  onCraneClick: (e) => sfxPop(e.clientX, e.clientY, 'パタパタ'),
});

list.addEventListener('click', (e) => {
  const btn = e.target.closest('.tag');
  if (!btn) return;
  const id = btn.dataset.id;
  const on = !demoDone.has(id);
  on ? demoDone.add(id) : demoDone.delete(id);
  btn.setAttribute('aria-pressed', String(on));
  const n = demoDone.size, total = DEMO_HABITS.length;
  stage.setProgress(n / total);
  const r = btn.querySelector('.tag-box').getBoundingClientRect();
  if (on) sfxPop(r.right + 6, r.top + 4, n === total ? 'パーフェクト!' : 'パタ', { size: n === total ? 30 : 24 });
  if (on && !reduced) gsap.fromTo(btn.querySelector('.tag-box'), { rotateY: -180 }, { rotateY: 0, duration: 0.5, ease: 'back.out(2)' });
  if (n === total && on) { confetti(); craneSays(); }
  count.textContent = n === 0 ? 'No folds yet. Tap a habit you\'ve done.'
    : n === total ? `All ${words[total]?.toLowerCase() || total}. That's a whole crane.`
      : `${words[n] || n} of ${total} folds. ${total - n} to go.`;
});

// Once the six are ticked and the crane is whole, it asks a question, once per visit (D-023).
const says = $('[data-crane-says]');
let saidIt = false;
function craneSays() {
  if (saidIt) return;
  saidIt = true;
  loadStory();
  setTimeout(() => { says.hidden = false; }, reduced ? 0 : 900);
}
says.addEventListener('click', (e) => {
  if (e.target.closest('[data-story]')) openStory().catch(() => {});
  else if (e.target.closest('[data-crane-says-x]')) says.hidden = true;
});

// ---------- The month on one sheet ----------
// An example November 2026, seen on the 19th: six made-up habits on different schedules (D-013).
// 1 = ticked, 0 = not; days after the 19th are still to come. Weeks count from the 1st, like the
// app's: days 1–7, 8–14, 15–21 ... Figures follow D-006: done of due so far, and today counts once
// it's ticked, so "Learn something new" (not ticked yet today) is 15 of 18 days.
const EX = { name: 'November', days: 30, today: 19, firstWeekday: 7 }; // 1 November 2026 is a Sunday
const weekdayOf = (d) => ((EX.firstWeekday - 1 + d - 1) % 7) + 1; // 1 = Monday ... 7 = Sunday
const EX_HABITS = [
  { name: 'Make your bed', rule: 'Every day', c: 'var(--shu)', kind: 'daily', ticks: '1111011111110111111' },
  { name: 'Gym', rule: 'Mon, Wed, Fri', c: 'var(--ai)', kind: 'days', on: [1, 3, 5], ticks: '0101010010001001010' },
  { name: 'Swim', rule: '3 times a week', c: 'var(--sora)', kind: 'week', target: 3, ticks: '1010010100010010101' },
  { name: 'Read ten pages', rule: 'Every day', c: 'var(--kraft)', kind: 'daily', ticks: '1101110111111111111' },
  { name: 'Call home', rule: 'Once a week', c: 'var(--matcha)', kind: 'week', target: 1, ticks: '0001000001000000000' },
  { name: 'Learn something new', rule: 'Every day', c: 'var(--yamabuki)', kind: 'daily', ticks: '1111011101111011110' },
];
const ticked = (h, d) => h.ticks[d - 1] === '1';
const dueOn = (h, d) => h.kind === 'daily' || (h.kind === 'days' && h.on.includes(weekdayOf(d)));

function figure(h) {
  if (h.kind === 'week') {
    // A week counts once it's over, or once it's done.
    let done = 0, due = 0;
    for (let from = 1; from <= EX.today; from += 7) {
      const to = Math.min(from + 6, EX.days);
      let n = 0;
      for (let d = from; d <= Math.min(to, EX.today); d++) n += ticked(h, d) ? 1 : 0;
      const met = n >= h.target;
      if (to < EX.today || met) { due++; if (met) done++; }
    }
    return { done, due, unit: 'weeks' };
  }
  let done = 0, due = 0;
  for (let d = 1; d <= EX.today; d++) {
    if (!dueOn(h, d)) continue;
    if (d === EX.today && !ticked(h, d)) continue;
    due++;
    if (ticked(h, d)) done++;
  }
  return { done, due, unit: 'days' };
}

function cellClass(h, d) {
  const cls = ['mg-cell'];
  if (h.kind === 'days' && !dueOn(h, d)) cls.push('is-rest');
  else if (d > EX.today) cls.push('is-future');
  else if (ticked(h, d)) cls.push('is-on');
  else if (h.kind === 'week') cls.push('is-flex');
  if (d === EX.today && !cls.includes('is-rest')) cls.push('is-today');
  return cls.join(' ');
}

const grid = $('[data-mg]');
const dayNums = Array.from({ length: EX.days }, (_, i) => i + 1);
grid.style.setProperty('--days', EX.days);
grid.innerHTML = `<span></span>${dayNums.map((d) => `<span class="mg-day${d === EX.today ? ' is-today' : ''}">${d}</span>`).join('')}<span class="mg-sumh">Done of due</span>` +
  EX_HABITS.map((h) => {
    const f = figure(h);
    return `<span class="mg-name" style="--c:${h.c}"><i></i><b>${esc(h.name)}</b><small>${esc(h.rule)}</small></span>` +
      dayNums.map((d) => `<i class="${cellClass(h, d)}" style="--c:${h.c}"></i>`).join('') +
      `<span class="mg-sum">${f.done} of ${f.due}<small>${f.unit}</small></span>`;
  }).join('');
$('[data-mg-title]').textContent = EX.name;
grid.setAttribute('aria-label', `An example ${EX.name} on the ${EX.today}th, with six habits: ${EX_HABITS.map((h) => { const f = figure(h); return `${h.name} (${h.rule.toLowerCase()}), ${f.done} of ${f.due} ${f.unit}`; }).join('; ')}.`);

// ---------- Flock: a gang's sugoroku board ----------
// Morning run, four people, the 1st to the 19th of November: how many folded each day.
const GANG = { size: 4, today: 19, shown: 21, folded: [4, 4, 3, 4, 4, 2, 4, 4, 4, 3, 4, 4, 4, 1, 4, 4, 3, 4, 3] };
const PAPERS = ['var(--sora)', 'var(--sakura)', 'var(--matcha)', 'var(--yamabuki)'];
const stamp = craneMark('var(--accent)', 'var(--accent)');
let full = 0;
function square(d) {
  const n = GANG.folded[d - 1];
  const today = d === GANG.today ? ' is-today' : '';
  const token = d === GANG.today ? `<span class="tg-token">${craneMark('var(--on-color)', 'var(--on-color)')}</span>` : '';
  if (d > GANG.today) return '<li class="tg-sq is-later"></li>';
  if (n === GANG.size) return `<li class="tg-sq is-all${today}" style="--c:${PAPERS[full++ % PAPERS.length]}">${stamp}${token}</li>`;
  return `<li class="tg-sq${today}"><span class="tg-dots">${Array.from({ length: GANG.size }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>${token}</li>`;
}
// Rows of seven that snake back and forth, like a sugoroku board.
const rows = [];
for (let from = 1; from <= GANG.shown; from += 7) {
  const row = Array.from({ length: 7 }, (_, i) => from + i);
  rows.push(rows.length % 2 ? row.reverse() : row);
}
const order = rows.flat();
const cells = new Map(order.slice().sort((a, b) => a - b).map((d) => [d, square(d)]));
$('[data-board]').innerHTML = `<li class="tg-start"><span lang="ja">フリダシ</span><span>Day ${GANG.today} of 30</span></li>` + order.map((d) => cells.get(d)).join('');

// ---------- The year and the wish ----------
// An example year: each month's share of due days done. December hasn't started.
const EX_YEAR = [0.48, 0.55, 0.62, 0.51, 0.66, 0.71, 0.58, 0.69, 0.77, 0.81, 0.74, null].map((rate, i) => ({ m: i + 1, rate }));
const EX_CRANES = 640;
$('[data-range]').innerHTML = mountains(EX_YEAR, { current: 11 });
$('[data-range-labels]').innerHTML = EX_YEAR.map((x) => `<li class="${x.rate === null ? 'muted' : ''}"><span class="long">${monthShort(x.m)}</span><span class="short">${monthShort(x.m)[0]}</span><b>${x.rate === null ? '—' : `${Math.round(x.rate * 100)}<span class="pct">%</span>`}</b></li>`).join('');
$('[data-wish-figure]').textContent = `${EX_CRANES} of ${CRANE_GOAL_TEXT} cranes`;
const meterWidth = `${Math.min(100, (EX_CRANES / CRANE_GOAL) * 100)}%`;

wireFoldNote($('[data-fold-note]'));
tearAll();

// ---------- Motion ----------
revealSections({ drift: '.remind-print, .range-print, .closing-print', lift: '.notif, .tg-card, .tg-gang, .next-slip' });
if (reduced) {
  $('[data-wish-meter] span').style.width = meterWidth;
} else {
  // The collage assembles itself: sheets drop onto the table one after another.
  gsap.timeline({ defaults: { ease: 'back.out(1.6)' } })
    .fromTo('.stage-sky', { opacity: 0, y: -40, rotate: -8 }, { opacity: 1, y: 0, rotate: -1.5, duration: 0.7 })
    .fromTo('.stage-sun', { scale: 0 }, { scale: 1, duration: 0.5 }, '-=0.35')
    .fromTo('.speedlines', { opacity: 0, scale: 0.8 }, { opacity: 0.55, scale: 1, duration: 0.6, ease: 'power2.out' }, '-=0.3')
    .fromTo('.cloud', { opacity: 0, x: (i) => (i ? 60 : -60) }, { opacity: 1, x: 0, duration: 0.6, stagger: 0.1 }, '-=0.4')
    .fromTo('.today', { opacity: 0, y: 60, rotate: 6 }, { opacity: 1, y: 0, rotate: 1.2, duration: 0.7 }, '-=0.3')
    .fromTo('.stage-sfx', { opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1, duration: 0.4, ease: 'back.out(3)' }, '-=0.2');

  // The month fills in day by day, the first time it comes into view.
  gsap.fromTo('.mg .mg-cell.is-on', { scale: 0.4, opacity: 0 }, {
    scale: 1, opacity: 1, duration: 0.3, ease: 'back.out(2)', stagger: { each: 0.004, from: 'start' },
    scrollTrigger: { trigger: '.month-sheet', start: 'top 75%', once: true },
  });

  // The notifications drop in one after another.
  gsap.fromTo('.notif', { opacity: 0, y: -30 }, {
    opacity: 1, y: 0, duration: 0.6, stagger: 0.25, ease: 'back.out(1.6)',
    scrollTrigger: { trigger: '.remind', start: 'top 70%', once: true },
  });

  // Mountains rise out of the ground in order, January first.
  gsap.fromTo('.range-svg .mtn', { scaleY: 0 }, {
    scaleY: 1, duration: 0.9, ease: 'back.out(1.4)', stagger: 0.06,
    scrollTrigger: { trigger: '.range', start: 'top 75%', once: true },
  });
  gsap.fromTo('.range-svg .peak-flag', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.5, delay: 1, scrollTrigger: { trigger: '.range', start: 'top 75%', once: true } });
  gsap.fromTo('[data-wish-meter] span', { width: '0%' }, {
    width: meterWidth, duration: 1.6, ease: 'power2.out',
    scrollTrigger: { trigger: '.wish-card', start: 'top 80%', once: true },
  });
}
