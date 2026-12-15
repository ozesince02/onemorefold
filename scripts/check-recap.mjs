// "Fold your year" (src/lib/recap.js): hand-counted small years for the definitions (runs, falls,
// rises, ties), then the example year against the tracker's own monthStats and yearStats, so the
// recap never disagrees with the Month and Year pages.
import assert from 'node:assert/strict';
import { sampleState } from '../src/data/sample.js';
import { monthStats, yearStats } from '../src/lib/stats.js';
import { monthKey } from '../src/lib/dates.js';
import { yearRecap, voiceOf, recapYear, dayLevel, HARDEST_MIN_DUE, HABIT_DAYS, FUTURE, PERFECT, BEFORE } from '../src/lib/recap.js';
import { CRANE_GOAL } from '../src/config.js';

const habit = (id, extra = {}) => ({ id, name: id.toUpperCase(), goal: 20, time: '', start: 1, ...extra });
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const month = (habits, checks) => ({ habits, checks });
const date = (y, m, d) => ({ y, m, d });
const dec15 = date(2026, 12, 15); // a Tuesday
const jan3 = date(2027, 1, 3);

// The recap reads the state and writes nothing: every object in it is frozen.
const c0 = (rec) => rec.calendar.flat().filter((n) => n === 4).length;
const freeze = (o) => { Object.values(o).forEach((v) => v && typeof v === 'object' && freeze(v)); return Object.freeze(o); };

// ---- No data ---------------------------------------------------------------------------------
for (const state of [{ months: {} }, { months: {}, years: {} }, {}]) {
  const r = yearRecap(state, 2026, dec15);
  assert.equal(r.empty, true, 'no data is an empty recap');
  assert.equal(r.folds, 0);
  assert.deepEqual(r.habits, []);
  assert.equal(r.longestRun, null);
  assert.deepEqual(r.falls, { count: 0, rises: 0, avgDaysToRise: null, quickRises: 0 });
  assert.equal(r.lastFold, null);
  assert.equal(r.bestWeek, null);
  assert.deepEqual(r.calendar.map((row) => row.length), [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31], 'a calendar row per month');
  assert.equal(r.calendar[11][14], 0, 'today counts as a day with nothing folded');
  assert.equal(r.calendar[11][15], FUTURE, 'tomorrow is still to come');
  assert.equal(r.hardest, null);
  assert.deepEqual(r.perfectDays, { count: 0, first: null, latest: null });
  assert.deepEqual(r.bestWeekdays, [], 'no best weekday without anything due');
  assert.equal(r.times.morning.pct, null, 'nothing due is no percentage, not 0%');
  assert.deepEqual(r.fallsByWeekday.most, []);
  assert.equal(r.voice, null, 'no voice without anything due');
  assert.equal(r.daysSoFar, 349, '1 January to 15 December');
  assert.equal(r.showedUp.days, 0);
  assert.equal(r.showedUp.since, null);
  assert.equal(r.months.length, 12, 'twelve months, ready for the chart');
}
assert.equal(yearRecap({ months: {} }, 2027, dec15).through, null, 'a year that has not started counts nothing');
assert.equal(yearRecap({ months: {} }, 2027, dec15).daysSoFar, 0);
const untouched = yearRecap({ months: { '2026-10': month([habit('x')], { x: [] }) } }, 2026, dec15);
assert.equal(untouched.empty, true, 'habits with no folds are still an empty year');
assert.equal(untouched.voice, 'quiet');

// ---- A hand-counted November and December (today: Tuesday 15 December) -------------------------
// A  every day from 1 Nov, 07:00: Nov 1-10, 12-30; Dec 1-14, and the 20th ticked ahead.
// B  Mon, Wed, Fri from December, 21:00: Dec 1 (a rest day), 2, 4, 9, 11, 14; Monday the 7th missed.
// C  once a week, no time: Nov 3, 10, 23, 29 (the week of 15-21 missed); Dec 2, 9.
// D  once a month in November only (let go in December), 12:00: Nov 5.
// E  three times a week, added on 8 December, 06:30: Dec 8, 9 (2 of 3 that week).
const A = habit('a', { time: '07:00' });
const B = habit('b', { time: '21:00', cadence: 'weekdays', weekdays: [1, 3, 5] });
const C = habit('c', { cadence: 'weekly' });
const D = habit('d', { time: '12:00', cadence: 'monthly' });
const E = habit('e', { time: '06:30', cadence: 'times_per_week', timesPerWeek: 3, start: 8 });
const nd = freeze({
  months: {
    '2026-11': month([A, C, D], { a: [...range(1, 10), ...range(12, 30)], c: [3, 10, 23, 29], d: [5] }),
    '2026-12': month([A, B, C, E], { a: [...range(1, 14), 20], b: [1, 2, 4, 9, 11, 14], c: [2, 9], e: [8, 9] }),
  },
  years: { 2026: { wish: 'a trip to Kyoto' } },
});
const r = yearRecap(nd, 2026, dec15);
assert.deepEqual(r.through, dec15, 'counts to today');
assert.equal(r.empty, false);

// Card 2: Nov 11 and Dec 15 had no fold; the 20th is ahead of today.
assert.deepEqual(r.showedUp, { days: 43, of: 349, since: date(2026, 11, 1), daysSinceStart: 45 });
assert.equal(r.folds, 44 + 6 + 6 + 1 + 2, 'every tick is a fold, the one ticked ahead too (as the crane count)');

// Card 3: equal folds share a rank, in the order the habits first appeared.
assert.deepEqual(r.habits.map((h) => [h.id, h.rank, h.folds]), [['a', 1, 44], ['c', 2, 6], ['b', 2, 6], ['e', 4, 2], ['d', 5, 1]]);
assert.deepEqual(r.habits.filter((h) => h.letGo).map((h) => h.id), ['d'], 'D was let go');
assert.deepEqual(r.habits.find((h) => h.id === 'e').since, { m: 12, d: 8 }, 'E started mid-month');
assert.equal(r.habits.reduce((s, h) => s + h.folds, 0), r.folds);

// Card 4: A ran from 12 November to 14 December, and today (not ticked yet) doesn't break it.
assert.deepEqual(r.longestRun, { id: 'a', name: 'A', unit: 'day', n: 33, days: 33, from: date(2026, 11, 12), to: date(2026, 12, 14), going: true, ended: null });
const longestOf = (id) => r.habits.find((h) => h.id === id).longest;
assert.deepEqual([longestOf('b').n, longestOf('b').from, longestOf('b').going], [3, date(2026, 12, 9), true], 'rest days neither break nor extend B\'s run');
assert.deepEqual([longestOf('c').n, longestOf('c').unit, longestOf('c').days, longestOf('c').going], [4, 'week', 17, true], 'C: four weeks, 23 Nov to 9 Dec, this week still open');
assert.deepEqual([longestOf('d').n, longestOf('d').unit, longestOf('d').going], [1, 'month', false], 'a let-go habit\'s run isn\'t still going');
assert.equal(longestOf('e'), null, 'E has no run yet');

// Card 5: three falls (A on Wed 11 Nov, C in the week of 15-21 Nov, B on Mon 7 Dec), all risen:
// A the next day, C two days after the week ended (the 23rd), B two days later (Wed the 9th).
// E's short first week is not a fall: no run broke. D's letting go is not a fall.
assert.equal(r.falls.count, 3);
assert.equal(r.falls.rises, 3);
assert.equal(r.falls.avgDaysToRise, 5 / 3);
assert.equal(r.falls.quickRises, 3, 'all three came back within two days');
// Weekdays: only daily and chosen-day falls have one. Monday and Wednesday tie.
assert.deepEqual(r.fallsByWeekday, { counts: [1, 0, 1, 0, 0, 0, 0], of: 2, most: [1, 3], mostCount: 1 });

// Months, from the tracker's own Days view.
for (const m of [11, 12]) {
  const s = monthStats(nd.months[monthKey(2026, m)], 2026, m, dec15).total;
  assert.deepEqual(r.months[m - 1], { m, done: s.doneSoFar, due: s.daysSoFar, pct: s.daysPct }, `month ${m} matches the tracker`);
}
assert.equal(r.months[0].pct, null, 'a month before the first habit has no percentage');
assert.deepEqual([r.months[10].done, r.months[10].due], [34, 36], 'November: A 29/30, C 4/5 weeks, D 1/1');
assert.deepEqual([r.months[11].done, r.months[11].due], [24, 27], 'December: A 15/16 (the 20th ahead), B 5/6, C 2/2, E 2/3');
assert.equal(r.hardest.m, 12, 'December was the harder month');
assert.equal(r.afterHardest, null, 'and no month after it yet');

// Card 6: November whenever A was ticked (C and D count only on the days they were done), December
// except Monday the 7th (B) and today.
assert.deepEqual(r.perfectDays, { count: 29 + 13, first: { m: 11, d: 1 }, latest: { m: 12, d: 14 } });

// Card 7: weekday rates add up to every day's score; morning is A and E, evening B.
assert.equal(r.weekdays.reduce((s, w) => s + w.due, 0), [11, 12].reduce((s, m) => s + monthStats(nd.months[monthKey(2026, m)], 2026, m, dec15).perDay.filter((d) => d.past).reduce((t, d) => t + d.goal, 0), 0));
assert.deepEqual(r.times.morning, { done: 43 + 2, due: 45 + 2, pct: 45 / 47 }, 'A on 45 due days up to today, E on the two days it was done');
assert.deepEqual(r.times.evening, { done: 5, due: 6, pct: 5 / 6 }, 'B on six due days');

// Card 8 and the voice.
assert.deepEqual(r.cranes, { folds: 59, goal: CRANE_GOAL, reached: false, wish: 'a trip to Kyoto' });
assert.deepEqual(r.rate, { done: 58, due: 63, pct: 58 / 63 });
assert.equal(r.voice, 'strong');

// Opened on 3 January, the same year counts to 31 December: A fell on the 15th and rose on the 20th.
const later = yearRecap(nd, 2026, jan3);
assert.deepEqual(later.through, date(2026, 12, 31));
assert.equal(later.daysSoFar, 365);
assert.equal(later.showedUp.days, 44, 'the 20th counts once it has passed');
assert.equal(later.longestRun.going, false, 'and the long run ended');
assert.equal(later.habits.find((h) => h.id === 'a').longest.n, 33);
assert.ok(later.falls.count > r.falls.count, 'the rest of December adds falls');

// ---- A month with no perfect day, and ties everywhere (today: Saturday 10 October) -------------
// X ticks the odd days, Y the even ones: every day has one fold and none has both.
const oe = freeze({ months: { '2026-10': month([habit('x'), habit('y')], { x: [1, 3, 5, 7, 9], y: [2, 4, 6, 8, 10] }) } });
const q = yearRecap(oe, 2026, date(2026, 10, 10));
assert.deepEqual(q.perfectDays, { count: 0, first: null, latest: null }, 'a year with no perfect day');
assert.deepEqual(q.showedUp, { days: 10, of: 283, since: date(2026, 10, 1), daysSinceStart: 10 });
assert.deepEqual(q.habits.map((h) => [h.id, h.rank]), [['x', 1], ['y', 1]], 'equal folds, equal rank');
// X falls on 2, 4, 6, 8 (the 10th is today); Y on 3, 5, 7, 9 (missing the 1st broke no run).
assert.deepEqual(q.falls, { count: 8, rises: 8, avgDaysToRise: 1, quickRises: 8 });
assert.deepEqual(q.fallsByWeekday.most, [5], 'two falls on Fridays (the 2nd and the 9th)');
assert.deepEqual([q.longestRun.id, q.longestRun.n, q.longestRun.from], ['x', 1, date(2026, 10, 1)], 'equal runs: the earlier one');
assert.deepEqual(q.longestRun.ended, { fell: date(2026, 10, 2), back: date(2026, 10, 3) }, 'X fell on the 2nd and folded again on the 3rd');
assert.equal(c0(q), 0, 'no perfect day: no top level on the calendar');

// ---- Schedules that change, habits let go, and the hardest month -----------------------------
// S: every day in October (all 31), then once a week in November: the 2nd, then nothing.
// G: every day in October, all 31, then let go.
// L: added on 29 September and never ticked that month: two due days at 0%.
const sg = freeze({
  months: {
    '2026-09': month([habit('l', { start: 29 })], { l: [] }),
    '2026-10': month([habit('s'), habit('g'), habit('l')], { s: range(1, 31), g: range(1, 31), l: range(1, 31).filter((d) => d % 2) }),
    '2026-11': month([habit('s', { cadence: 'weekly' }), habit('l')], { s: [2], l: range(1, 30) }),
  },
});
const c = yearRecap(sg, 2026, dec15);
// S's day run ends quietly when the schedule changes; its new weekly run breaks in the week of 8-14.
// G's run ends when it is let go: no fall. L's two missed September days had no run before them.
const fellOn = (rec) => rec.falls.count;
assert.equal(fellOn(c), 1 + 15, 'S once in November, L after each odd October day it kept (15 falls)');
// L's run, 31 October to 30 November, is as long as S's October and G's: the earliest wins, then
// the habit seen first. December has no data, so no run is still going.
assert.deepEqual([c.longestRun.id, c.longestRun.n, c.longestRun.from, c.longestRun.going], ['s', 31, date(2026, 10, 1), false]);
assert.deepEqual([c.habits.find((h) => h.id === 'l').longest.from, c.habits.find((h) => h.id === 'l').longest.n], [date(2026, 10, 31), 31], 'a run carries across the 1st');
assert.deepEqual([c.habits.find((h) => h.id === 's').longest.n, c.habits.find((h) => h.id === 's').longest.unit], [31, 'day'], 'S: 31 days in October, in October\'s unit, though it is weekly now');
assert.deepEqual(c.fallsByWeekday.of, 15, 'S\'s weekly fall has no weekday; L\'s 15 daily ones do');
assert.equal(c.habits.find((h) => h.id === 'g').letGo, true);
assert.equal(c.habits.find((h) => h.id === 'g').longest.going, false);
assert.equal(c.months[8].due, 2, 'September had two due days');
assert.ok(c.months[8].due < HARDEST_MIN_DUE && c.months[8].pct === 0);
assert.equal(c.hardest.m, 10, 'too short a month is never the hardest; October was');
assert.equal(c.afterHardest.m, 11, 'and November came after it');
// Perfect days: October's odd days (all three habits), every day of November (L daily; S weekly
// only counts on the 2nd, when it was done). September's days before L started had nothing due.
assert.deepEqual(c.perfectDays, { count: 16 + 30, first: { m: 10, d: 1 }, latest: { m: 11, d: 30 } });
const tiny = yearRecap({ months: { '2026-09': sg.months['2026-09'] } }, 2026, dec15);
assert.equal(tiny.hardest.m, 9, 'unless it is the only month there is');

// ---- The example year, against the tracker ----------------------------------------------------
const sample = freeze(sampleState());
const whole = yearRecap(sample, 2026, jan3);
const ys = yearStats(sample, 2026, jan3);
ys.months.forEach((mo, i) => assert.equal(whole.months[i].pct, mo.daysRate, `month ${mo.m}: the same % of due as the Year page`));
assert.equal(whole.folds, ys.cranes, 'the same folds as the crane count');
assert.equal(whole.perfectDays.count, ys.months.reduce((s, mo) => s + (mo.perfectDays || 0), 0), 'the same perfect days as the month pages');
assert.equal(whole.habits.reduce((s, h) => s + h.folds, 0), whole.folds);
assert.ok(whole.falls.rises <= whole.falls.count && whole.falls.count > 0);
assert.ok(whole.habits.some((h) => h.letGo), 'the example lets a habit go');
assert.ok(whole.habits.some((h) => h.since.d > 1), 'and starts one mid-month');
assert.equal(whole.fallsByWeekday.counts.reduce((s, n) => s + n, 0), whole.fallsByWeekday.of);
assert.ok(whole.rate.pct > 0 && whole.rate.pct < 1);
// Up to today: on the example's own date, nothing after 22 October counts.
const oct22 = yearRecap(sample, 2026, date(2026, 10, 22));
assert.equal(oct22.daysSoFar, 295);
assert.ok(oct22.showedUp.days <= 295);
assert.ok(oct22.perfectDays.latest.m < 10 || oct22.perfectDays.latest.d <= 22);

// ---- The calendar, the last fold, the best week, the 66th fold ------------------------------
assert.equal(r.calendar[10][0], PERFECT, '1 November, everything folded');
assert.equal(r.calendar[10][10], 0, '11 November, nothing folded');
assert.equal(r.calendar[11][13], PERFECT, '14 December, the latest perfect day');
assert.equal(r.calendar[11][19], FUTURE, 'the 20th was ticked ahead but is still to come');
assert.equal(r.calendar.flat().filter((n) => n === PERFECT).length, r.perfectDays.count, 'the calendar has every perfect day');
assert.equal(r.calendar.flat().filter((n) => n > 0).length, r.showedUp.days, 'and every day showed up');
assert.equal(r.calendar[0][0], BEFORE, 'January came before the first habit: not a miss');
assert.equal(r.calendar[9][30], BEFORE, 'nor 31 October');
assert.deepEqual(r.lastFold, date(2026, 12, 14), 'the last fold up to today');
assert.deepEqual(r.bestWeek, { from: date(2026, 11, 2), to: date(2026, 11, 8), days: 7, of: 7 }, 'the first full week of November');
assert.equal(r.habits.find((h) => h.id === 'a').practised, null, `44 folds is short of ${HABIT_DAYS}`);
const top = whole.habits.find((h) => h.folds >= HABIT_DAYS);
assert.ok(top, 'the example has a habit past 66 folds');
assert.ok(top.practised && (top.practised.m > 1 || top.practised.d >= HABIT_DAYS - 31), 'its 66th fold has a date');
assert.equal(whole.calendar.flat().filter((n) => n === PERFECT).length, whole.perfectDays.count);
assert.deepEqual([dayLevel(3, 3, true), dayLevel(0, 3, false), dayLevel(1, 4, true), dayLevel(2, 4, true), dayLevel(3, 4, true), dayLevel(0, 0, true)], [PERFECT, 0, 1, 2, 3, 2]);

// ---- The recap tab's window: 15 December to 7 January -----------------------------------------
assert.equal(recapYear(date(2026, 12, 14)), null);
assert.equal(recapYear(date(2026, 12, 15)), 2026);
assert.equal(recapYear(date(2026, 12, 31)), 2026);
assert.equal(recapYear(date(2027, 1, 7)), 2026);
assert.equal(recapYear(date(2027, 1, 8)), null);
assert.equal(recapYear(date(2026, 6, 1)), null);

// ---- The voice ----------------------------------------------------------------------------------
assert.equal(voiceOf(0.8), 'strong');
assert.equal(voiceOf(0.79), 'steady');
assert.equal(voiceOf(0.4), 'steady');
assert.equal(voiceOf(0.39), 'quiet');
assert.equal(voiceOf(0), 'quiet');
assert.equal(voiceOf(null), null);

console.log('recap: all checks pass');
