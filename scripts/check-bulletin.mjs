// The noren (D-040): when it hangs, and that its text and link can't carry anything harmful.
import assert from 'node:assert/strict';
import { shouldShow, bulletinHTML, currentNotices } from '../src/ui/bulletin.js';
import { NOTICES } from '../src/data/bulletin.js';
import { isDate } from '../src/lib/sanitize.js';

const b = { show: true, id: 'news-1', until: '2026-11-30', label: 'Notice', panels: ['One', 'Two'], link: { text: 'Go', href: 'app' } };
assert.equal(shouldShow(b, { date: '2026-11-01' }), true, 'hangs when switched on');
assert.equal(shouldShow({ ...b, show: false }, { date: '2026-11-01' }), false, 'show: false takes it down');
assert.equal(shouldShow(b, { date: '2026-11-30' }), true, 'hangs through its last day');
assert.equal(shouldShow(b, { date: '2026-12-01' }), false, 'and not after it');
assert.equal(shouldShow({ ...b, until: null }, { date: '2026-11-01' }), false, 'no last day: not news, so it never hangs');
assert.equal(shouldShow({ ...b, until: 'soon' }, { date: '2026-11-01' }), false, 'nor with a last day that is not a date');
assert.equal(shouldShow({ ...b, panels: [] }, { date: '2026-11-01' }), false, 'nothing to say, nothing hung');

const html = bulletinHTML({ ...b, panels: ['<img src=x onerror=alert(1)>', 'Fine'], link: { text: '"><script>', href: 'app' } });
assert.doesNotMatch(html, /<img|<script/, 'panel and link text are escaped');
assert.match(bulletinHTML(b), /href="\/app(\.html)?"/, 'a named page becomes its address');
assert.match(bulletinHTML({ ...b, link: { text: 'Flock', href: 'flock' } }), /href="\/app(\.html)?#\/flock"/, 'and Flock is a place in the tracker');
assert.doesNotMatch(bulletinHTML({ ...b, link: { text: 'Win', href: 'https://evil.example.com' } }), /<a /, 'an outside address is never linked');
assert.doesNotMatch(bulletinHTML({ ...b, link: { text: 'x', href: 'javascript:alert(1)' } }), /<a /, 'nor a script');
assert.doesNotMatch(bulletinHTML({ ...b, link: { text: 'x', href: 'constructor' } }), /<a /, 'nor a name that only exists on every object');
assert.equal((bulletinHTML({ ...b, panels: ['1', '2', '3', '4', '5', '6'] }).match(/<li /g) || []).length, 4, 'at most four strips, the link included');

// Notices take turns while they overlap.
const longer = { ...b, id: 'longer', until: '2026-12-31' };
assert.deepEqual(currentNotices([b, longer], { date: '2026-11-01' }).map((n) => n.id), ['news-1', 'longer'], 'both take turns, in the order written');
assert.deepEqual(currentNotices([b, longer], { date: '2026-12-01' }).map((n) => n.id), ['longer'], 'after its last day a notice drops out');
assert.deepEqual(currentNotices([b, longer], { date: '2027-01-01' }), [], 'and with no news left, no noren');
assert.deepEqual(currentNotices([{ ...b, show: false }, longer], { date: '2026-11-01' }).map((n) => n.id), ['longer'], 'a notice switched off never takes a turn');

// The notices in the file: a last day, short phrases, simple unique ids.
for (const n of NOTICES) {
  assert.ok(isDate(n.until), `${n.id}: has a last day (YYYY-MM-DD)`);
  assert.ok(n.panels.every((p) => typeof p === 'string' && p.length <= 32), `${n.id}: each strip is a short phrase`);
  assert.match(n.id, /^[a-z0-9-]{1,40}$/, `${n.id}: the id is a simple name`);
}
assert.equal(new Set(NOTICES.map((n) => n.id)).size, NOTICES.length, 'ids are unique');
console.log('bulletin: all checks pass');
