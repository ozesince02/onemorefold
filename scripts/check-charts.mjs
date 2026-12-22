// Charts you can touch (D-059): what they say (src/lib/chart-words.js) and the markup they're drawn
// with (src/ui/chart-touch.js), against the tracker's own monthStats and yearStats.
import assert from 'node:assert/strict';
import { sampleState } from '../src/data/sample.js';
import { monthStats, yearStats } from '../src/lib/stats.js';
import { monthWords, dayWords, spoken } from '../src/lib/chart-words.js';
import { mountains, hillY } from '../src/ui/charts.js';
import { peakColumns, touchHill } from '../src/ui/chart-touch.js';

const count = (s, re) => (s.match(re) || []).length;

// ---- Words: every percentage says what it counts (D-006) ---------------------------------------
const oct = { m: 10, daysRate: 0.82, goalRate: 0.9, done: 143 };
assert.deepEqual(monthWords(oct, 'days'), { title: 'October', lines: ['82% of its days', '143 folds'] });
assert.deepEqual(monthWords(oct, 'goal').lines, ['90% of its goals', '143 folds']);
assert.deepEqual(monthWords(oct, 'both').lines, ['82% of its days', '90% of its goals', '143 folds']);
assert.equal(monthWords(oct, 'days', true).lines[0], '82% of its days so far', 'the month still running says so');
assert.equal(monthWords({ ...oct, done: 1 }, 'days').lines[1], '1 fold');
assert.equal(monthWords({ m: 12, daysRate: null, goalRate: null, done: 0 }, 'both'), null, 'a month not reached has nothing to say, not 0%');

assert.equal(spoken(dayWords({ day: 9, done: 4, goal: 6 }, 2026, 12)), 'Wed 9 December, 67%, 4 of 6 habits');
assert.equal(dayWords({ day: 9, done: 1, goal: 1 }, 2026, 12, true).lines[0], '100%, 1 of 1 habit so far');
assert.equal(dayWords({ day: 9, done: 0, goal: 0 }, 2026, 12).lines[0], 'Nothing due', 'a day with nothing due has no score');

// ---- Mountains: a button for each month with a figure, and a mountain for each button ----------
const now = { y: 2026, m: 10, d: 22 };
const ys = yearStats(sampleState(), 2026, now);
const cols = peakColumns(ys.months, 'days', now.m);
const range = mountains(ys.months, { width: 1200, height: 380, current: now.m });
const rated = ys.months.filter((x) => x.daysRate !== null).map((x) => x.m);
assert.deepEqual([...cols.matchAll(/data-peak="(\d+)"/g)].map((x) => Number(x[1])), rated);
assert.deepEqual([...range.matchAll(/class="peak" data-m="(\d+)"/g)].map((x) => Number(x[1])), rated);
assert.equal(count(cols, /<button|<span>/g), 12, 'twelve columns, so each month keeps its twelfth of the width');
assert.equal(count(cols, /tabindex="0"/g), 1, 'one tab stop; arrow keys do the rest');
assert.equal(count(range, /<g\b/g), count(range, /<\/g>/g), 'every group is closed');

// ---- The Daily score: only the month still running has a dot to drag ----------------------------
const month = (m, at = now) => monthStats(sampleState().months[`2026-${String(m).padStart(2, '0')}`], 2026, m, at);
const live = touchHill(month(10), now);
const over = touchHill(month(9), now);
assert.equal(count(live, /data-hill-dot/g), 1);
assert.equal(count(over, /data-hill-dot/g), 0);
assert.match(live, /type="range" min="1" max="22" value="22"/, 'a running month stops at today');
assert.match(over, /type="range" min="1" max="30" value="30"/);
const first = touchHill(month(10, { y: 2026, m: 10, d: 1 }), { y: 2026, m: 10, d: 1 });
assert.ok(!first.includes('data-hill'), 'one day is no hill yet, so nothing to touch');
assert.ok(hillY(1, 190) < hillY(0, 190), 'a better day stands higher');

console.log('charts: all checks pass');
