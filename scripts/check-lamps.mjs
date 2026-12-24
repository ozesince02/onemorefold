// The deepmala (D-060): which crane lights which lamp, how far the light reaches, and what the
// drawing is allowed to contain.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LAMPS, CRANES_PER_LAMP, FRAME, lampsLit, nextLampAt, reach, lampWords } from '../src/lib/lamps.js';
import { courtyard } from '../src/ui/courtyard.js';
import { CRANE_GOAL } from '../src/config.js';

const count = (s, re) => (s.match(re) || []).length;

// ---- Lamps: one per twenty cranes, the last on crane 1,000 --------------------------------------
assert.equal(LAMPS * CRANES_PER_LAMP, CRANE_GOAL);
for (const [cranes, lit] of [[0, 0], [19, 0], [20, 1], [39, 1], [640, 32], [999, 49], [1000, 50], [2500, 50], [-5, 0], [NaN, 0], [undefined, 0]]) {
  assert.equal(lampsLit(cranes), lit, `${cranes} cranes light ${lit}`);
}
assert.equal(nextLampAt(0), 20);
assert.equal(nextLampAt(640), 660);
assert.equal(nextLampAt(999), 1000);
assert.equal(nextLampAt(1000), null, 'nothing left to light');

assert.equal(lampWords(640), '32 of 50 lamps are lit; the next one lights at 660.');
assert.equal(lampWords(985), '49 of 50 lamps are lit; the next one lights at 1,000.');
assert.equal(lampWords(640, true), '32 of 50 lamps were lit.', 'a year that is over has no next lamp');
assert.equal(lampWords(1200), 'All 50 lamps are lit.');

// ---- The light: night without a wish, a pool with one, every corner only at 1,000 ---------------
assert.equal(reach(0, false).r, 0);
assert.ok(reach(0, true).r > 30, 'the wish alone lights the foot of the tower');
let last = 0;
for (let i = 1; i <= LAMPS; i++) {
  const { r } = reach(i, true);
  assert.ok(r > last, `lamp ${i} widens the light`);
  last = r;
}
const corners = [[0, 0], [FRAME.w, 0], [0, FRAME.h], [FRAME.w, FRAME.h]];
const inside = (lamps, share) => { const l = reach(lamps, true); return corners.filter(([x, y]) => Math.hypot(x - l.x, y - l.y) <= l.r * share).length; };
assert.equal(inside(LAMPS, 0.97), 4, 'the last lamp lights every corner, even where the scissors cut inwards');
assert.ok(inside(LAMPS - 1, 1.03) < 4, 'and until then some of it is still dark');

// ---- The drawing --------------------------------------------------------------------------------
const lampsIn = (svg) => ({ all: count(svg, /class="cy-lamp(?! cy)/g), lit: count(svg, /class="cy-lamp is-lit"/g), foot: /cy-foot is-lit/.test(svg), top: /cy-top is-lit/.test(svg) });
assert.deepEqual(lampsIn(courtyard({ cranes: 0, wished: false, id: 'a' })), { all: 50, lit: 0, foot: false, top: false });
assert.deepEqual(lampsIn(courtyard({ cranes: 0, wished: true, id: 'a' })), { all: 50, lit: 0, foot: true, top: false });
assert.deepEqual(lampsIn(courtyard({ cranes: 640, wished: true, id: 'a' })), { all: 50, lit: 32, foot: true, top: false });
assert.deepEqual(lampsIn(courtyard({ cranes: 1000, wished: false, id: 'a' })), { all: 50, lit: 50, foot: false, top: true }, 'cranes light lamps with or without a wish');

const svg = courtyard({ cranes: 640, wished: true, id: 'one' });
const ids = [...svg.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
assert.equal(new Set(ids).size, ids.length, 'no id twice');
assert.ok(ids.every((id) => id.startsWith('one-')), 'ids carry the name they were given, so two can share a page');
for (const m of svg.matchAll(/(?:href="|url\()#([^")]+)/g)) assert.ok(ids.includes(m[1]), `#${m[1]} exists`);
assert.doesNotMatch(svg, /#[0-9a-f]{3,6}\b(?=")|rgb\(|NaN|undefined/i, 'papers only, no colours of its own, no broken numbers');

// Every paper the drawing asks for exists in all three lights (or on the tower).
const css = readFileSync(new URL('../src/styles/courtyard.css', import.meta.url), 'utf8');
const block = (name) => css.slice(css.indexOf(`.${name} {`), css.indexOf('}', css.indexOf(`.${name} {`)));
const used = (s) => new Set([...s.matchAll(/var\((--cy-[a-z0-9]+)\)/g)].map((m) => m[1]));
const [defs, tower] = [svg.slice(0, svg.indexOf('class="cy-tower"')), svg.slice(svg.indexOf('class="cy-tower"'))];
for (const light of ['cy-night', 'cy-dim', 'cy-lit']) for (const v of used(defs)) assert.ok(block(light).includes(`${v}:`), `.${light} sets ${v}`);
for (const v of used(tower)) assert.ok(block('cy-tower').includes(`${v}:`), `.cy-tower sets ${v}`);

// A buddy's page never shows the wish or its courtyard (D-052).
const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
assert.match(app, /src\.own \? wishPanel\(/, 'the wish panel is drawn on your own Year page only');

console.log('Lamps: every check passed.');
