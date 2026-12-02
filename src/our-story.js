// Our story (D-053): how One More Fold began. It tells the story of the sheet the tracker grew from
// (D-016, D-021): oze's real numbers up to 22 October 2026, the day before One More Fold was born,
// under everyday habit names.
import { monthName, monthShort } from './lib/dates.js';
import { yearStats, percent } from './lib/stats.js';
import { CRANE_GOAL, CRANE_GOAL_TEXT } from './config.js';
import { tearAll, inkOn } from './ui/paper.js';
import { hills, mountains } from './ui/charts.js';
import { featuredMonth, daysLeftInYear } from './ui/insights.js';
import { esc, safeColor } from './lib/sanitize.js';
import { sheetState, STORY_DATE, STORY_SPAN } from './data/story.js';
import { STORY_ALIASES } from './data/demo.js';
import { startSite, revealSections, wireFoldNote, gsap, $, $$, reduced } from './ui/site.js';

startSite();

function storyState() {
  const s = sheetState();
  for (const month of Object.values(s.months)) {
    for (const h of month.habits) Object.assign(h, STORY_ALIASES[h.id] || { name: 'A habit', time: '' });
  }
  return s;
}
const state = storyState();
const now = STORY_DATE;
const feat = featuredMonth(state, now);
const year = yearStats(state, now.y, now);
const color = (id) => safeColor(state.colors[id]);
const fs = feat.stats;
const mName = monthName(feat.m);

// ---------- Why: real numbers from the sheet ----------
$('[data-why-numbers]').innerHTML = [
  ['13', 'tabs in oze\'s old sheet'],
  [String(fs.total.possible), `checkboxes in ${mName} alone`],
  [String(year.cranes), 'ticks from 1 January to 22 October'],
].map(([n, l]) => `<div class="ticket"><dt>${n}</dt><dd>${l}</dd></div>`).join('');

// The torn spreadsheet scrap uses the sheet's own TRUE/FALSE cells.
$('[data-scrap]').innerHTML = `<tr><th></th>${Array.from({ length: 6 }, (_, i) => `<th>${String.fromCharCode(74 + i)}</th>`).join('')}</tr>` +
  fs.habits.slice(0, 4).map((h) => `<tr><td>${esc(h.name)}</td>${h.cells.slice(0, 6).map((c) => `<td class="${c ? 't' : 'f'}">${c ? 'TRUE' : 'FALSE'}</td>`).join('')}</tr>`).join('');

// ---------- Keeps: the zine ----------
const top = fs.top[0];
const best = [...fs.habits].sort((a, b) => b.longest - a.longest)[0];
const goalHabit = [...fs.habits].sort((a, b) => b.goal - a.goal)[0];
const weekLine = fs.weeks.filter((w) => w.done > 0).slice(0, 2).map((w) => `week ${w.index} was ${w.done} of ${w.possible}`).join(', ');
const panels = [
  ['The month on one page', 'Every habit down the side, every day across, one tap to tick.',
    `<div class="mini-grid" style="grid-template-columns:repeat(${fs.days},minmax(0,1fr))">${fs.habits.map((h) => h.cells.map((c, i) => `<i class="${c ? 'on' : ''}${fs.isCurrent && i + 1 === now.d ? ' is-today' : ''}" style="--c:${color(h.id)}"></i>`).join('')).join('')}</div>`],
  ['A goal for each habit', `${esc(goalHabit.name)} wanted ${goalHabit.goal} days in ${mName}. Each habit shows what's done and what's left.`,
    `<div class="goal-bars">${fs.habits.slice(0, 5).map((h) => `<div class="goal-bar" style="--c:${color(h.id)}"><span>${esc(h.name)}</span><span>${h.done}/${h.goal}</span><div class="goal-track"><div class="goal-fill" style="width:${Math.min(100, h.progress * 100)}%"></div></div></div>`).join('')}</div>`],
  ['Streaks, current and longest', `${esc(best.name)} ran ${best.longest} days in a row in ${mName}. A run keeps counting past the 1st of the month, and today's counts until midnight.`,
    `<div class="chain" style="--c:${color(best.id)}">${'<i></i>'.repeat(best.longest)}</div><p class="chain-label">${best.longest} days, ${esc(best.name)}</p>`],
  ['Five weeks at a glance', `Weeks count from the 1st, like the sheet did: ${weekLine}.`,
    `<div class="weeks">${fs.weeks.map((w) => `<div class="week"><span>Week ${w.index}</span><div class="week-track"><div class="week-fill" style="width:${w.pct * 100}%"></div></div><span>${w.done}/${w.possible}</span></div>`).join('')}</div>`],
  ['Every day\'s score', 'The daily line the sheet drew as a chart, here as paper hills.',
    hills(fs.perDay.map((d) => (d.past ? d.pct : null)), { width: 320, height: 150, today: fs.isCurrent ? now.d : null })],
  ['The habits, ranked', `${esc(top.name)} led ${mName} at ${percent(top.progress)} of its goal.`,
    `<ol class="ranked">${fs.top.slice(0, 6).map((h) => `<li style="--c:${color(h.id)};color:${inkOn(color(h.id))}"><span>${esc(h.name)}</span><span>${percent(h.progress)}</span></li>`).join('')}</ol>`],
  ['The whole year', 'Each month\'s success rate, January to December, on one ridge.',
    `<svg class="mini-range" viewBox="0 0 320 150" aria-hidden="true">${mountains(year.months, { width: 320, height: 150, mini: true })}</svg>`],
];
$('[data-zine]').innerHTML = panels.map(([h, p, viz]) => `<li class="panel"><h3>${h}</h3><p>${p}</p><div class="panel-viz">${viz}</div></li>`).join('');

// ---------- Year: the mountain range ----------
const monthsWithData = year.months.filter((x) => x.rate !== null).length;
const nWord = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'][monthsWithData];
$('[data-year-title]').textContent = `${nWord} months, ${year.cranes} cranes.`;
const rated = year.months.filter((x) => x.rate !== null && !(x.m === now.m && now.y === year.year));
const worst = rated.reduce((a, b) => (b.rate < a.rate ? b : a), rated[0]);
$('[data-year-lede]').textContent = `oze's own year, ${STORY_SPAN}. Each mountain is a month, as tall as its success rate. ${monthName(year.best.m)} was the best at ${percent(year.best.rate)}, ${monthName(worst.m)} the dip at ${percent(worst.rate)}. ${monthName(now.m)} was still being folded when this tracker was born on 23 October.`;
$('[data-range]').innerHTML = mountains(year.months, { current: now.m });
$('[data-range-labels]').innerHTML = year.months.map((x) => `<li class="${x.rate === null ? 'muted' : ''}"><span class="long">${monthShort(x.m)}</span><span class="short">${monthShort(x.m)[0]}</span><b>${x.rate === null ? '—' : `${Math.round(x.rate * 100)}<span class="pct">%</span>`}</b></li>`).join('');

// ---------- Cranes: oze's count towards a thousand ----------
const remaining = Math.max(0, CRANE_GOAL - year.cranes);
const daysLeft = daysLeftInYear(now);
$('[data-wish-text]').textContent = remaining > 0
  ? `By 22 October oze had folded ${year.cranes}: ${remaining} more by 31 December is about ${Math.ceil(remaining / daysLeft)} a day.`
  : `oze passed ${CRANE_GOAL_TEXT} this year.`;
$('[data-wish-figure]').textContent = `${year.cranes} of ${CRANE_GOAL_TEXT} cranes`;
const meterWidth = `${Math.min(100, (year.cranes / CRANE_GOAL) * 100)}%`;

wireFoldNote($('[data-fold-note]'));
tearAll();

// ---------- Motion ----------
revealSections({ drift: '.book, .range-print, .wish-photo', lift: '.ticket' });
if (reduced) {
  $('[data-wish-meter] span').style.width = meterWidth;
} else {
  gsap.fromTo('.range-svg .mtn', { scaleY: 0 }, {
    scaleY: 1, duration: 0.9, ease: 'back.out(1.4)', stagger: 0.06,
    scrollTrigger: { trigger: '.range', start: 'top 75%', once: true },
  });
  gsap.fromTo('.range-svg .peak-flag', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.5, delay: 1, scrollTrigger: { trigger: '.range', start: 'top 75%', once: true } });
  gsap.fromTo('[data-wish-meter] span', { width: '0%' }, {
    width: meterWidth, duration: 1.6, ease: 'power2.out',
    scrollTrigger: { trigger: '.cranes', start: 'top 75%', once: true },
  });

  // The signature move: the zine of features unfolds as you scroll through it.
  gsap.matchMedia().add('(min-width: 761px)', () => {
    const zine = $('.zine');
    const panelsEls = $$('.panel', zine);
    const distance = () => Math.max(0, zine.scrollWidth - zine.parentElement.clientWidth);
    gsap.set(panelsEls, { rotateY: (i) => (i % 2 ? -32 : 32) });
    const tl = gsap.timeline({
      scrollTrigger: { trigger: '.keeps', start: 'top top', end: () => `+=${distance() + 160}`, scrub: 0.6, pin: true, invalidateOnRefresh: true },
    });
    tl.to(panelsEls, { rotateY: 0, duration: 0.35, stagger: 0.04, ease: 'power2.out' }, 0)
      .to(zine, { x: () => -distance(), duration: 1, ease: 'none' }, 0.1);
  });
}
