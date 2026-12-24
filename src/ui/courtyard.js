// The deepmala (D-060): a temple lamp tower in a dark courtyard. The wish lights the lamp at its
// foot, every twentieth crane lights one more, and their light shows what was standing there.
//
// The courtyard is drawn once and used three times, in the papers of courtyard.css: night, the dim
// edge of the light, and the light itself, the last two cut to a hand-cut circle. Nothing a person
// typed goes into the drawing: the wish is written beside it.
import { gsap } from 'gsap';
import { FRAME, LAMPS, lampsLit, lampWords, reach } from '../lib/lamps.js';

const { w: W, h: H } = FRAME;
const CX = 176;
const n1 = (n) => Math.round(n * 10) / 10;
const c = (name) => `var(--cy-${name})`;
const path = (d, fill, more = '') => `<path d="${d}" fill="${fill}"${more}/>`;
const rect = (x, y, w, h, fill) => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" fill="${fill}"/>`;
const circ = (x, y, r, fill) => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r)}" fill="${fill}"/>`;
const poly = (pts, fill = '') => `<polygon points="${pts.map((p) => p.map(n1).join()).join(' ')}"${fill && ` fill="${fill}"`}/>`;
const at = (x, y, s, inner, r = 0) => `<g transform="translate(${n1(x)} ${n1(y)})${r ? ` rotate(${r})` : ''} scale(${s})">${inner}</g>`;

// ---------- What stands in the courtyard ----------
// A temple tower: a curved spire with ribs, a stone disc and a pot on top, and a flagpole.
function shikhara(x, y, w, h, body, trim) {
  let s = path(`M${x - w / 2} ${y}C${x - w / 2} ${n1(y - h * 0.55)} ${n1(x - w * 0.24)} ${n1(y - h * 0.82)} ${n1(x - w * 0.12)} ${y - h}H${n1(x + w * 0.12)}C${n1(x + w * 0.24)} ${n1(y - h * 0.82)} ${x + w / 2} ${n1(y - h * 0.55)} ${x + w / 2} ${y}Z`, body);
  for (let i = 1; i < 7; i++) {
    const q = i / 7;
    const hw = (w / 2) * (1 - q) ** 0.52 * 0.98 + w * 0.05 * q;
    s += rect(x - hw, y - h * q, hw * 2, 2.4, trim);
  }
  return s + rect(x - w * 0.055, y - h * 0.98, w * 0.11, h * 0.98, trim)
    + `<ellipse cx="${x}" cy="${y - h - 3}" rx="${n1(w * 0.17)}" ry="5" fill="${trim}"/>`
    + path(`M${x - 4} ${y - h - 7}C${x - 7} ${y - h - 15} ${x + 7} ${y - h - 15} ${x + 4} ${y - h - 7}Z`, trim)
    + rect(x - 0.8, y - h - 34, 1.6, 24, trim);
}
// Someone in a sari, seen from the side, carrying a lamp.
const sari = (x, y, s, cloth, drape, lamp = true, flip = false) => at(x, y, `${flip ? -s : s} ${s}`,
  path('M-8 0C-7-8-6-14-5-21-4-25 3-25 4-21 5-14 7-8 9 0Z', c(cloth))
  + path('M-5-21C-3-25 3-25 4-21 2-13-3-7-7-3L-8 0C-7-8-6-14-5-21Z', c(drape))
  + path('M-8.2-1.6H9.2L9.6 0H-8.4Z', c(drape))
  + path('M-1.4-26H1.4V-22H-1.4Z', c('skin')) + circ(0.2, -29.4, 4.2, c('skin'))
  + path('M-4.4-29C-4.6-35 3-36 4-31.4 1.6-32.4-.6-31.4-1.6-28.6-2.4-26-4-26.4-4.4-29Z', c('hair')) + circ(-4.6, -29.2, 2.5, c('hair'))
  + path('M1-20.4L10-17.4 13.4-19.4 14-17.6 10-14.8 0-17Z', c('skin'))
  + (lamp ? path('M9.6-20.4H18.4C17.4-17 15.8-16.4 14-16.4S10.6-17 9.6-20.4Z', c('trim')) + path('M14-20.6C12-22 12.4-24.6 14-27 15.6-24.6 16-22 14-20.6Z', c('flag')) : ''));
// Someone in a kurta and turban, a drum (dhol) slung in front.
const drummer = (x, y, s) => at(x, y, s,
  path('M-5 0L-4-12H4L5 0H1.6L0-8-1.6 0Z', c('white')) + path('M-6-9C-6-16-5-22-4-23-2-25 2-25 4-23 5-22 6-16 6-9Z', c('red'))
  + path('M-1.4-26H1.4V-23H-1.4Z', c('skin')) + circ(0, -29, 4.2, c('skin')) + path('M-5-30C-6-37 6-37 5-30 2-32-2-32-5-30Z', c('gold'))
  + path('M-3-17H14C16-14 16-10 14-7H-3C-5-10-5-14-3-17Z', c('gold')) + path('M-3-17C-1-14-1-10-3-7-5-10-5-14-3-17ZM14-17C16-14 16-10 14-7 12-10 12-14 14-17Z', c('white')) + path('M-4-20L16-14 15-12-5-17Z', c('skin')));
const cow = (x, y) => at(x, y, 1,
  path('M-30-8C-33-26-24-30-8-30H12C16-36 24-38 30-36L41-28C43-24 38-20 32-20 28-10 26-8 24-8V8H18.6V-6H-14V8H-20V-6C-26-6-28-4-28.6 5L-31 9-32.6 4C-32-2-31-4-30-8Z', c('white'))
  + path('M27-35C23-41 25-46 29-47 28-42 31-40 32-36Z', c('trim')) + path('M23-34L15-32 22-29Z', c('white')) + path('M-13-30H6C6-20 2-14-4-14S-13-20-13-30Z', c('red')) + path('M-13-24.4C-10-22 3-22 6-24.4L5.6-21.8C2-19-9-19-12.6-21.8Z', c('gold'))
  + circ(34, -29, 1.3, c('hair')) + path('M18-29C20-22 24-20 28-20L27-17C22-17 17-21 15-28Z', c('gold')));
const parrot = (x, y, flip) => at(x, y, `${flip ? -1 : 1} 1`, path('M-3 0C-5-6-1-10 2-10 5-10 6-7 4-5 3-1 0 2-6 9Z', c('parrot')) + path('M4.4-8.6L7-6.4 4.2-5.8Z', c('red')));
const monkey = (x, y) => at(x, y, 1, path('M-7 0C-8-7-5-12-1-12 4-12 6-6 5 0Z', c('trunk')) + circ(2, -14, 4, c('trunk')) + circ(3.4, -13.4, 2.4, c('trim')) + `<path d="M-6-2C-13-1-14-9-10-12" fill="none" stroke="${c('trunk')}" stroke-width="1.8" stroke-linecap="round"/>`);

function scene() {
  let s = rect(0, 0, W, H, c('sky')) + path('M44 36A25 25 0 1 0 72 72 28 28 0 0 1 44 36Z', c('moon'));
  s += [[112, 34], [16, 118], [150, 74], [214, 28], [290, 58], [232, 92], [100, 104]].map(([x, y]) => path(`M${x} ${y - 4}L${x + 1.2} ${y - 1.2} ${x + 4} ${y} ${x + 1.2} ${y + 1.2} ${x} ${y + 4} ${x - 1.2} ${y + 1.2} ${x - 4} ${y} ${x - 1.2} ${y - 1.2}Z`, c('moon'))).join('');
  // a kite somebody let go of
  s += `<path d="M332 78C322 104 344 112 334 138" fill="none" stroke="${c('kite2')}" stroke-width="1.2"/>` + path('M318 62L336 44 346 66 332 80Z', c('kite')) + path('M336 44L332 80 318 62Z', c('kite2'));
  s += path('M0 262C40 226 90 236 130 250S250 214 360 246V340H0Z', c('far'));
  // the temple with its hall, and the small shrine across the yard
  s += path('M272 98L304 106 272 115Z', c('flag')) + shikhara(272, 306, 104, 174, c('temple'), c('trim'));
  s += monkey(334, 269) + rect(208, 282, 140, 58, c('wall')) + poly([[200, 284], [356, 284], [344, 268], [212, 268]], c('roof')) + rect(200, 283, 156, 2.6, c('trim'));
  s += [216, 249, 282, 315].map((x) => path(`M${x} 340V314C${x} 306 ${x + 5} 306 ${x + 6} 302 ${x + 8} 300 ${x + 11} 298 ${x + 12} 295 ${x + 13} 298 ${x + 16} 300 ${x + 18} 302 ${x + 19} 306 ${x + 24} 306 ${x + 24} 314V340Z`, c('door')) + circ(x + 12, 313, 2.2, c('trim')) + rect(x + 11.5, 297, 1, 14, c('trim'))).join('');
  s += path('M32 200L52 206 32 212Z', c('flag')) + shikhara(32, 312, 58, 92, c('shrine'), c('roof')) + rect(-2, 306, 68, 34, c('temple')) + rect(-2, 304, 72, 4, c('trim')) + path('M22 340V324C22 312 42 312 42 324V340Z', c('door'));
  // the old tree, its parrots, and a swing nobody is on
  s += path('M90 346C98 320 92 304 80 288L88 286C94 296 98 298 100 280H107C106 300 110 300 120 288L126 292C114 306 110 322 118 346Z', c('trunk'));
  s += [[74, 272, 24], [98, 250, 27], [126, 266, 23], [106, 280, 20], [84, 292, 15], [130, 288, 14]].map(([x, y, r], i) => circ(x, y, r, i % 2 ? c('leaf') : c('leaf2'))).join('');
  s += [[70, 266], [84, 252], [102, 240], [118, 250], [130, 264], [104, 268], [84, 284], [118, 284]].map(([x, y]) => path(`M${x} ${y}c-4-4-4-8 0-12 4 4 4 8 0 12Z`, c('gold'))).join('');
  s += parrot(92, 262) + parrot(132, 280, true);
  // the floor, its stones, and the marigold string between the two temples
  s += rect(0, 338, W, H - 338, c('floor')) + rect(0, 338, W, 5, c('step'));
  for (let y = 356, h = 14; y < H; y += h, h *= 1.25) s += rect(0, y, W, 1.5, c('tile'));
  for (let i = -7; i <= 7; i++) s += path(`M${180 + i * 22} 343h1.4L${180 + i * 62 + 1.6} 480h-1.6Z`, c('tile'));
  // the chalk drawing before the plinth
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    s += `<ellipse cx="${n1(CX + Math.cos(a) * 84)}" cy="${n1(438 + Math.sin(a) * 27)}" rx="6.4" ry="2.8" fill="${i % 2 ? c('chalk') : c('chalk2')}"/>`;
    if (i % 2 === 0) s += `<ellipse cx="${n1(CX + Math.cos(a) * 103)}" cy="${n1(439 + Math.sin(a) * 34)}" rx="2.8" ry="1.4" fill="${c('chalk')}"/>`;
  }
  // who came
  s += cow(312, 392) + sari(70, 396, 0.78, 'red', 'gold') + sari(44, 412, 1.1, 'gold', 'red') + sari(18, 404, 0.94, 'green', 'white');
  s += drummer(330, 462, 1.22) + sari(292, 456, 1.02, 'pink', 'red', true, true) + sari(50, 470, 1.24, 'pink', 'blue') + sari(22, 474, 0.8, 'blue', 'gold');
  return s;
}

// ---------- The tower ----------
// After the stone pillars of Kolhapur: eleven rows of curled arms, five and four by turns. Fifty.
const ARM = 'M-3-9C6-10 12-8 15-4 18-1 20-2 20-6V-13H30V-5C30 6 22 12 12 11 6 10 2 11-3 12Z';
const TONGUE = 'M-8-8H8V0C8 8 4 13 0 14-4 13-8 8-8 0Z';
const T = { foot: 398, y0: 372, y1: 158, w0: 25, w1: 12 };
const TOP = T.y1 - 20;

function arms() {
  const out = [];
  for (let k = 0; k < 11; k++) {
    const t = k / 10.6;
    const y = T.y0 - (T.y0 - T.y1) * (1 - (1 - t) ** 1.08);
    const s = (1 - 0.36 * t) * 0.72;
    const hw = T.w0 + (T.w1 - T.w0) * t;
    for (const a of k % 2 ? [-0.32, 0.32, -0.86, 0.86] : [0, -0.62, 0.62, -1, 1]) {
      const side = Math.abs(a) > 0.8;
      const x = CX + a * hw;
      out.push({ a, y, s, x, side, lx: side ? x + Math.sign(a) * 25 * s : x + a * 5, ly: side ? y - 12.5 * s : y - 8 * s });
    }
  }
  return out; // foot to top, and in each row from the middle outwards: the order they light in
}
const ARMS = arms();

function tower() {
  const at2 = (y) => T.w0 * 1.06 + (T.w1 - T.w0 * 1.06) * ((T.foot - y) / (T.foot - TOP));
  const face = (a, b, fill) => poly([[CX + a * at2(T.foot), T.foot], [CX + b * at2(T.foot), T.foot], [CX + b * T.w1, TOP], [CX + a * T.w1, TOP]], fill);
  let s = '';
  let yy = 392;
  for (const [hw, h] of [[32, 14], [42, 12], [54.5, 20]]) {
    s += rect(CX - hw, yy, hw * 0.55, h, c('stone')) + rect(CX - hw * 0.45, yy, hw * 0.9, h, c('stone2')) + rect(CX + hw * 0.45, yy, hw * 0.55, h, c('stone3')) + rect(CX - hw - 3, yy - 3, hw * 2 + 6, 4, c('lip'));
    yy += h;
  }
  s += ARMS.filter((l) => l.side).map((l) => at(l.x, l.y, `${n1(Math.sign(l.a) * l.s * 100) / 100} ${n1(l.s * 100) / 100}`, path(ARM, l.a < 0 ? c('stone') : c('stone3')))).join('');
  s += face(-1, -0.42, c('stone')) + face(-0.42, 0.42, c('stone2')) + face(0.42, 1, c('stone3'));
  for (let k = 1; k < 22; k++) {
    const y = T.foot - ((T.foot - TOP) * k) / 22;
    s += rect(CX - at2(y), y, at2(y) * 2, 0.7, c('joint'));
  }
  s += ARMS.filter((l) => !l.side).map((l) => at(l.x + l.a * 7, l.y, n1(l.s * 100) / 100, path(TONGUE, c('stone'), ' transform="translate(2.5 3)"') + path(TONGUE, l.a < 0 ? c('stone2') : c('stone3')) + rect(-9.5, -10, 19, 4, c('lip')))).join('');
  const w = T.w1;
  return s + rect(CX - w * 1.2, TOP - 5, w * 2.4, 6, c('lip')) + poly([[CX - w * 0.82, TOP - 5], [CX + w * 0.82, TOP - 5], [CX + w * 0.7, TOP - 18], [CX - w * 0.7, TOP - 18]], c('stone2'))
    + poly([[CX - w * 0.7, TOP - 18], [CX + w * 0.7, TOP - 18], [CX + w * 1.35, TOP - 26], [CX - w * 1.35, TOP - 26]], c('stone')) + rect(CX - w * 1.35, TOP - 30, w * 2.7, 5, c('lip'));
}

const FLAME = 'M0 0C-4 0-5.2-4-3.4-7.4-2.3-9.4-.6-10.4 0-15 .9-10.6 2.6-9.4 3.6-7 5.2-3.6 4 0 0 0Z';
const HEART = 'M0-1C-2-1-2.4-3.4-1.3-5.2-.7-6.2-.2-6.8 0-8.6.6-6.6 1.7-5.6 2.1-4.2 2.5-2 1.6-1 0-1Z';
// Each lamp: a disc of light, a flame and its heart. The outer group places it, the inner one moves.
const lamp = (x, y, s, on, name = '') => `<g transform="translate(${n1(x)} ${n1(y)}) scale(${s})"><g class="cy-lamp${name}${on ? ' is-lit' : ''}">${circ(0, -6, 9, c('halo'))}${path(FLAME, c('flame'))}${path(HEART, c('heart'))}</g></g>`;

const CRANE = path('M-4 6L-40-6-10-2Z', c('fold3')) + path('M6 6L30-20 38-14 32-14 12 10ZM-8 0L-4-38 10 4Z', c('fold2')) + path('M-12 2L8-30 16 6 2 14Z', c('fold1')) + path('M-12 2L2 14 16 6Z', c('fold3'));

// ---------- The light ----------
// Scissors don't cut a true circle: 30 snips, a little in and out, the same every time.
const snips = (seed) => {
  let q = seed;
  return Array.from({ length: 30 }, (_, i) => {
    q = (q * 16807) % 2147483647;
    const r = 0.975 + (q / 2147483647) * 0.05;
    return [Math.cos((i / 30) * Math.PI * 2) * r, Math.sin((i / 30) * Math.PI * 2) * r];
  });
};
const round3 = (pts) => pts.map((p) => p.map((n) => Math.round(n * 1000) / 1000).join()).join(' ');
const LIGHT = round3(snips(7));
const EDGE = round3(snips(19));
const place = ({ x, y, r }, wider) => `translate(${n1(x)} ${n1(y)}) scale(${r > 0 ? n1(r + (wider ? 18 + r * 0.09 : 0)) : 0.001})`;

let drawn = null; // the scene and the tower never change, so they're put together once

// One courtyard as SVG markup. `id` keeps its clip paths apart from another's on the same page.
export function courtyard({ cranes, wished, id }) {
  drawn ||= { scene: scene(), tower: tower() };
  const lit = lampsLit(cranes);
  const light = reach(lit, wished);
  const full = lit >= LAMPS;
  return `<svg class="courtyard" viewBox="0 0 ${W} ${H}" data-courtyard="${id}" data-lamps="${lit}" data-wished="${wished ? 1 : ''}" role="img" aria-label="A temple courtyard at night. ${lampWords(cranes)}">
    <defs><g id="${id}-scene">${drawn.scene}</g>
      <clipPath id="${id}-light"><polygon data-light points="${LIGHT}" transform="${place(light)}"/></clipPath>
      <clipPath id="${id}-edge"><polygon data-edge points="${EDGE}" transform="${place(light, true)}"/></clipPath></defs>
    <use href="#${id}-scene" class="cy-night"/>
    <g clip-path="url(#${id}-edge)"><use href="#${id}-scene" class="cy-dim"/></g>
    <g clip-path="url(#${id}-light)"><use href="#${id}-scene" class="cy-lit"/></g>
    <g class="cy-tower">${drawn.tower}${ARMS.map((l, i) => lamp(l.lx, l.ly + 1, 0.72, i < lit)).join('')}${lamp(CX, 396, 1, wished, ' cy-foot')}${lamp(CX, TOP - 29, 1.9, full, ' cy-top')}
      <g transform="translate(98 150) rotate(6) scale(.86)"><g class="cy-crane${full ? ' is-lit' : ''}">${CRANE}</g></g></g>
  </svg>`;
}

// ---------- Lamps lighting ----------
// What each courtyard shows, while the page is open. It follows the light as it grows, so a redraw in
// the middle (a tick saves, then syncs) carries on from there instead of jumping to the end.
const seen = new Map();

// Called after every redraw. The first time a year's courtyard is opened its light grows up the
// tower to where it stands (`intro`); after that only what changed moves: the new lamp, the wider
// circle, the foot lamp when the wish is written. Unticking a fold just shows fewer lamps.
export function lightUp(root, { year, intro = false, reduced = false }) {
  const svg = root.querySelector('[data-courtyard]');
  if (!svg) return;
  const to = { lamps: Number(svg.dataset.lamps), wished: Boolean(svg.dataset.wished) };
  const key = `${svg.dataset.courtyard}:${year}`;
  const before = seen.get(key);
  const from = before || (intro ? { lamps: 0, wished: to.wished } : to);
  seen.set(key, to);
  if (reduced || from.lamps > to.lamps || (from.lamps === to.lamps && from.wished === to.wished)) return;

  const lamps = [...svg.querySelectorAll('.cy-lamp:not(.cy-foot):not(.cy-top)')];
  const [light, edge] = [svg.querySelector('[data-light]'), svg.querySelector('[data-edge]')];
  const extras = to.lamps >= LAMPS ? svg.querySelectorAll('.cy-top, .cy-crane') : [];
  const start = reach(from.lamps, from.wished);
  const end = reach(to.lamps, to.wished);
  const p = { t: 0 };
  let tween = null;
  const draw = () => {
    const now = from.lamps + (to.lamps - from.lamps) * p.t;
    const mid = reach(now, to.wished);
    // From full night the pool itself opens; otherwise follow the lamps up the tower.
    const r = start.r === 0 && to.lamps === 0 ? end.r * p.t : mid.r;
    light.setAttribute('transform', place({ ...mid, r }));
    edge.setAttribute('transform', place({ ...mid, r }, true));
    seen.set(key, { lamps: now, wished: to.wished });
    for (let i = Math.floor(from.lamps); i < to.lamps; i++) lamps[i].classList.toggle('is-lit', i < Math.floor(now + 1e-6));
  };
  extras.forEach((el) => el.classList.remove('is-lit'));
  draw();
  tween = gsap.to(p, {
    t: 1,
    duration: Math.min(2.4, 0.7 + (to.lamps - from.lamps) * 0.04),
    ease: 'power2.inOut',
    onUpdate: () => { if (svg.isConnected) draw(); else tween.kill(); },
    onComplete: () => { seen.set(key, to); extras.forEach((el) => el.classList.add('is-lit')); },
  });
}
