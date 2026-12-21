// Charts you can touch (D-059): a mountain lifts off the page when you point at its month, and the
// Daily score marks a day and rolls back when you drag today's dot. The markup is drawn with the
// view; the listeners sit on the view's root, so they survive its redraws.
import { gsap } from 'gsap';
import { hills, hillY } from './charts.js';
import { esc } from '../lib/sanitize.js';
import { monthWords, dayWords, spoken } from '../lib/chart-words.js';

const SVG = 'http://www.w3.org/2000/svg';
const LIFT = 9; // px a mountain rises
const GAP = 14; // px between a label and what it names
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// ---------- Markup ----------

// Twelve see-through columns over a mountain range, one button per month with a figure: the month
// under the pointer is its twelfth of the width, never the shape, so a tall month can't steal its
// neighbour's. Goes inside a [data-peaks] box beside the range's svg.
export function peakColumns(months, view, currentM = null) {
  let first = true;
  const cols = months.map((mo) => {
    const w = monthWords(mo, view, mo.m === currentM);
    if (!w) return '<span></span>';
    const tab = first ? 0 : -1;
    first = false;
    return `<button type="button" tabindex="${tab}" data-peak="${mo.m}" data-focus="peak:${mo.m}" data-title="${esc(w.title)}" data-lines="${esc(w.lines.join('|'))}" aria-label="${esc(spoken(w))}"></button>`;
  });
  return `<div class="peak-cols" role="group" aria-label="Month by month, arrow keys move">${cols.join('')}</div>`;
}

// The Daily score: the hill, a marker, today's dot to drag (only while the month is running), and a
// range input for the keyboard and screen readers.
export function touchHill(s, now) {
  const past = s.perDay.filter((d) => d.past);
  const hill = hills(s.perDay.map((d) => (d.past ? d.pct : null)), { width: 820, height: 190, stretch: true });
  if (past.length < 2) return `<div class="hills-wrap">${hill}</div>`;
  const today = s.isCurrent ? now.d : 0;
  const last = past.length;
  const points = past.map((d) => [d.done, d.goal]);
  const dot = today ? `<span class="hill-dot" data-hill-dot aria-hidden="true" style="left:${at(last, s.days)}%;top:${top(past[last - 1].pct)}%"></span>` : '';
  return `<div class="hills-wrap is-live" data-hill data-y="${s.y}" data-m="${s.m}" data-days="${s.days}" data-today="${today}" data-points="${esc(JSON.stringify(points))}">
    <input class="hill-range" type="range" min="1" max="${last}" value="${last}" step="1" data-focus="hill" aria-label="Daily score, day by day" aria-valuetext="${esc(spoken(dayWords(past[last - 1], s.y, s.m, last === today)))}">
    ${hill}<i class="hill-roll" aria-hidden="true"></i><i class="hill-mark" aria-hidden="true"></i>${dot}
  </div>`;
}

const at = (day, days) => ((day - 1) / (days - 1)) * 100;      // a day's place across, in %
const top = (pct) => (hillY(pct, 190) / 190) * 100;            // a score's height on the hill, in %

// ---------- The label ----------
function makeTip(box, title, lines) {
  const tip = document.createElement('div');
  tip.className = 'chart-tip';
  tip.setAttribute('aria-hidden', 'true'); // the button or the range input says the same words
  box.append(tip);
  fillTip(tip, title, lines);
  return tip;
}
function fillTip(tip, title, lines) {
  const b = document.createElement('b');
  b.textContent = title;
  tip.replaceChildren(b, ...lines.map((l) => { const s = document.createElement('span'); s.textContent = l; return s; }));
}
const EDGE = 8; // px a label keeps from the sides of its chart
function moveTip(tip, box, left, upper, sky = 0) {
  const x = clamp(left, EDGE, Math.max(EDGE, box.clientWidth - tip.offsetWidth - EDGE));
  const y = clamp(upper, EDGE - sky, Math.max(EDGE, box.clientHeight - tip.offsetHeight - EDGE));
  tip.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
}
// Empty paper between a chart and what stands above it, which a label may use.
const skyAbove = (box) => {
  const prev = box.previousElementSibling;
  return prev ? Math.max(0, box.getBoundingClientRect().top - prev.getBoundingClientRect().bottom) : 0;
};
// To the right of x if it fits there, otherwise to the left.
const besideX = (tip, box, x) => (x + GAP + tip.offsetWidth + EDGE <= box.clientWidth ? x + GAP : x - GAP - tip.offsetWidth);

// ---------- Mountains ----------
let lifted = null;            // { btn, tip, peak, g, over }
const settling = new Map();   // peak -> finishes its way down at once

function lift(btn) {
  if (lifted?.btn === btn) return;
  drop();
  const box = btn.closest('[data-peaks]');
  const svg = box?.querySelector('svg');
  const peak = svg?.querySelector(`.peak[data-m="${Number(btn.dataset.peak)}"]`);
  if (!peak) return;
  settling.get(peak)?.();

  // The month is drawn again in a layer of its own, on top of its neighbours. That layer counts in
  // real pixels, because the range's svg is stretched to fit and would stretch the stroke too.
  const vb = svg.viewBox.baseVal;
  const r = svg.getBoundingClientRect();
  const sx = r.width / vb.width, sy = r.height / vb.height;
  const over = document.createElementNS(SVG, 'svg');
  over.setAttribute('class', 'peak-up');
  over.setAttribute('aria-hidden', 'true');
  const g = over.appendChild(document.createElementNS(SVG, 'g'));
  const copy = g.appendChild(document.createElementNS(SVG, 'g'));
  copy.setAttribute('transform', `scale(${sx} ${sy})`);
  copy.append(...[...peak.children].map((c) => c.cloneNode(true)));
  const body = copy.querySelector('.mtn');
  const line = body.getAttribute('d').replace(/\s*Z\s*$/, '');
  const nums = line.match(/-?\d+(?:\.\d+)?/g).map(Number);
  // Its foot runs on below the ground, so lifting it opens no gap there.
  body.setAttribute('d', `${line} V${vb.height + 40} H${nums[0]} Z`);
  const edge = g.appendChild(document.createElementNS(SVG, 'path'));
  edge.setAttribute('class', 'peak-edge');
  edge.setAttribute('d', nums.reduce((d, n, i) => (i % 2 ? `${d} ${(n * sy).toFixed(1)}` : `${d}${i ? ' L' : 'M'}${(n * sx).toFixed(1)}`), ''));
  svg.after(over);
  peak.classList.add('is-away');

  const tip = makeTip(box, btn.dataset.title, btn.dataset.lines.split('|'));
  const b = box.getBoundingClientRect();
  const flag = peak.querySelector('.peak-flag') ? 38 * sy : 0;
  const x = r.left - b.left + Number(peak.dataset.x) * sx;
  const y = r.top - b.top + Number(peak.dataset.y) * sy - flag - LIFT;
  // Above the peak while there's sky for it, beside a tall one.
  const sky = skyAbove(box);
  const above = y - GAP - tip.offsetHeight;
  if (above >= EDGE - sky) moveTip(tip, box, x - tip.offsetWidth / 2, above, sky);
  else moveTip(tip, box, besideX(tip, box, x), y - tip.offsetHeight / 2, sky);

  if (!reduced()) {
    const len = edge.getTotalLength();
    gsap.to(g, { y: -LIFT, duration: 0.32, ease: 'back.out(2)' });
    gsap.fromTo(edge, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 0.55, ease: 'power2.inOut' });
    gsap.from(tip, { opacity: 0, duration: 0.16 });
  }
  lifted = { btn, tip, peak, g, edge, over };
}

function drop() {
  if (!lifted) return;
  const { tip, peak, g, edge, over } = lifted;
  lifted = null;
  tip.remove();
  gsap.killTweensOf([g, edge, tip]);
  const done = () => { gsap.killTweensOf(g); over.remove(); peak.classList.remove('is-away'); settling.delete(peak); };
  if (reduced()) { done(); return; }
  edge.remove();
  settling.set(peak, done);
  gsap.to(g, { y: 0, duration: 0.2, ease: 'power2.out', onComplete: done });
}

// ---------- The Daily score ----------
let marked = null; // { wrap, tip, day }
let drag = null;   // { wrap, id, dx, day, x }: the dot in hand, or on its way back

function read(wrap) {
  const d = wrap.dataset;
  return { y: Number(d.y), m: Number(d.m), days: Number(d.days), today: Number(d.today), points: JSON.parse(d.points) };
}
const pctOf = ([done, goal]) => (goal ? done / goal : 0);
const dayAt = (wrap, h, clientX) => {
  const r = wrap.getBoundingClientRect();
  return clamp(Math.round(((clientX - r.left) / r.width) * (h.days - 1)) + 1, 1, h.points.length);
};
// Past the last day drawn there's nothing to point at, beyond half a day's width.
const isOnHill = (wrap, h, clientX) => {
  const r = wrap.getBoundingClientRect();
  return ((clientX - r.left) / r.width) * (h.days - 1) <= h.points.length - 0.5;
};

function say(wrap, h, day) {
  const [done, goal] = h.points[day - 1];
  return dayWords({ day, done, goal }, h.y, h.m, day === h.today);
}

// The label stands at the foot of the day's line: the figures are up on the ridge, and a label
// there would hide the days beside the one it names.
const footTip = (tip, wrap, x) => moveTip(tip, wrap, besideX(tip, wrap, (x / 100) * wrap.clientWidth), wrap.clientHeight);

function mark(wrap, day) {
  if (marked?.wrap === wrap && marked.day === day) return;
  if (marked && marked.wrap !== wrap) unmark();
  const h = read(wrap);
  const w = say(wrap, h, day);
  const tip = marked?.tip || makeTip(wrap, w.title, w.lines);
  fillTip(tip, w.title, w.lines);
  const x = at(day, h.days), y = top(pctOf(h.points[day - 1]));
  wrap.style.setProperty('--x', `${x}%`);
  wrap.style.setProperty('--y', `${y}%`);
  wrap.classList.add('is-marked');
  footTip(tip, wrap, x);
  marked = { wrap, tip, day };
}
function unmark() {
  if (!marked) return;
  marked.tip.remove();
  marked.wrap.classList.remove('is-marked');
  marked = null;
}

// Rolls the hill back to x (a day, with fractions between days): what's past it is clipped, never
// redrawn, and the roll of paper thickens with how much it holds.
function rollTo(wrap, h, x) {
  const i = clamp(Math.floor(x), 1, h.points.length);
  const a = pctOf(h.points[i - 1]), b = pctOf(h.points[Math.min(i, h.points.length - 1)]);
  const y = top(a + (b - a) * (x - i));
  const left = at(x, h.days);
  wrap.style.setProperty('--cut', `${100 - left}%`);
  wrap.style.setProperty('--x', `${left}%`);
  wrap.style.setProperty('--y', `${y}%`);
  wrap.style.setProperty('--roll', `${(3 + 9 * ((h.today - x) / Math.max(1, h.today - 1))).toFixed(1)}px`);
  const dot = wrap.querySelector('[data-hill-dot]');
  dot.style.left = `${left}%`;
  dot.style.top = `${y}%`;
}

function grab(wrap, dot, e) {
  if (drag) gsap.killTweensOf(drag.pos); // caught on its way back
  unmark();
  const h = read(wrap);
  const r = wrap.getBoundingClientRect();
  const x = drag?.wrap === wrap ? drag.pos.x : h.today;
  drag = { wrap, h, id: e.pointerId, dx: e.clientX - (r.left + (at(x, h.days) / 100) * r.width), pos: { x }, tip: drag?.tip || null };
  wrap.classList.add('is-rolling', 'is-held');
  dot.setPointerCapture?.(e.pointerId);
  pull(e);
}

function pull(e) {
  const { wrap, h, dx, pos } = drag;
  if (!wrap.isConnected) return; // the page moved on with the dot still in hand
  const r = wrap.getBoundingClientRect();
  pos.x = clamp(((e.clientX - dx - r.left) / r.width) * (h.days - 1) + 1, 1, h.today);
  rollTo(wrap, h, pos.x);
  const w = say(wrap, h, Math.round(pos.x));
  if (!drag.tip) drag.tip = makeTip(wrap, w.title, w.lines);
  else fillTip(drag.tip, w.title, w.lines);
  footTip(drag.tip, wrap, at(pos.x, h.days));
}

function letGo(onFree) {
  const held = drag;
  const { wrap, h, pos } = held;
  held.id = null;
  held.tip?.remove();
  held.tip = null;
  wrap.classList.remove('is-held');
  const done = () => {
    if (drag !== held) return;
    rollTo(wrap, h, h.today);
    wrap.classList.remove('is-rolling');
    wrap.style.removeProperty('--cut');
    drag = null;
    onFree?.();
  };
  const left = (h.today - pos.x) / Math.max(1, h.today - 1);
  if (reduced() || left < 0.01) { done(); return; }
  gsap.to(pos, { x: h.today, duration: 0.35 + 0.65 * left, ease: 'power2.inOut', onUpdate: () => rollTo(wrap, h, pos.x), onComplete: done });
}

// True while the dot is in hand or on its way back: a redraw then would take it out of your hand.
export const chartBusy = () => Boolean(drag);

// ---------- Listening ----------
// `onFree` runs once a drag is over, for a redraw that waited.
export function wireCharts(root, { onFree } = {}) {
  // The last press. A finger has no hover, so it taps instead; and the browser moves a tap's click
  // towards the dot's wide grab area, so a day is read from where the finger came down.
  const press = { touch: false, x: 0, dragged: false };
  const clear = () => { drop(); unmark(); };

  root.addEventListener('pointermove', (e) => {
    if (drag) {
      if (e.pointerId !== drag.id) return;
      if (Math.abs(e.clientX - press.x) > 4) press.dragged = true;
      if (press.dragged) pull(e);
      return;
    }
    if (e.pointerType === 'touch') return;
    const btn = e.target.closest('[data-peak]');
    if (btn) { unmark(); lift(btn); return; }
    const wrap = e.target.closest('[data-hill]');
    if (wrap) {
      drop();
      const h = read(wrap);
      if (isOnHill(wrap, h, e.clientX)) mark(wrap, dayAt(wrap, h, e.clientX)); else unmark();
      return;
    }
    if (lifted && !lifted.btn.matches(':focus-visible')) drop();
    if (marked && !marked.wrap.querySelector('input').matches(':focus-visible')) unmark();
  });
  root.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'touch' && !drag) clear(); });

  document.addEventListener('pointerdown', (e) => {
    Object.assign(press, { touch: e.pointerType === 'touch', x: e.clientX, dragged: false });
    const dot = e.target.closest?.('[data-hill-dot]');
    if (dot && e.isPrimary && e.button === 0 && root.contains(dot)) {
      e.preventDefault();
      grab(dot.closest('[data-hill]'), dot, e);
      return;
    }
    if (!e.target.closest?.('[data-peak], [data-hill]')) clear();
  });
  const end = (e) => { if (drag && e.pointerId === drag.id) letGo(onFree); };
  window.addEventListener('pointerup', end);
  window.addEventListener('pointercancel', end);

  root.addEventListener('click', (e) => {
    if (!press.touch || press.dragged) return;
    const btn = e.target.closest('[data-peak]');
    if (btn) { unmark(); if (lifted?.btn === btn) drop(); else lift(btn); return; }
    const wrap = e.target.closest('[data-hill]');
    if (!wrap || drag) return;
    drop();
    const h = read(wrap);
    if (!isOnHill(wrap, h, press.x)) { unmark(); return; }
    const day = dayAt(wrap, h, press.x);
    if (marked?.wrap === wrap && marked.day === day) unmark(); else mark(wrap, day);
  });

  root.addEventListener('focusin', (e) => {
    if (!e.target.matches(':focus-visible')) return;
    if (e.target.matches('[data-peak]')) lift(e.target);
    else if (e.target.matches('.hill-range') && !drag) mark(e.target.closest('[data-hill]'), Number(e.target.value));
  });
  root.addEventListener('focusout', (e) => {
    if (e.target.matches('[data-peak]')) drop();
    else if (e.target.matches('.hill-range')) unmark();
  });
  root.addEventListener('input', (e) => {
    if (!e.target.matches('.hill-range')) return;
    const wrap = e.target.closest('[data-hill]');
    const day = Number(e.target.value);
    e.target.setAttribute('aria-valuetext', spoken(say(wrap, read(wrap), day)));
    if (!drag) mark(wrap, day);
  });
  root.addEventListener('keydown', (e) => {
    const btn = e.target.closest('[data-peak]');
    if (!btn) return;
    const all = [...btn.parentElement.querySelectorAll('[data-peak]')];
    const i = all.indexOf(btn);
    const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: all.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const next = all[clamp(to, 0, all.length - 1)];
    all.forEach((b) => { b.tabIndex = b === next ? 0 : -1; });
    next.focus();
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && (lifted || marked)) clear(); });
  window.addEventListener('resize', clear);
}
