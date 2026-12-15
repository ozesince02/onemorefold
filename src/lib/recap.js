// "Fold your year" (D-017): the figures behind the year-end recap's eight cards, worked out from
// the same monthStats the tracker shows, so the recap never disagrees with the Month and Year pages.
// A pure function of the state, a year and today: no DOM, no network, nothing written, so Node
// checks it (scripts/check-recap.mjs).
//
// It counts up to today only: a recap opened on 15 December counts 1 January to 15 December.
// Today is not over, so an unticked today never breaks a run (as streaks, D-041), but a fixed due
// day counts from its start in the "% of due" figures (D-041's Days view).
//
// Definitions:
// - Units follow the schedule (D-013): due days for daily and chosen-day habits (rest days neither
//   break nor extend a run), sheet weeks for times-a-week and weekly habits, the month for monthly.
// - A run is unbroken done units of one habit. It ends with a miss (a fall), or quietly when the
//   habit is let go, its schedule's unit changes, or it is added again mid-month; only a miss is a
//   fall. Runs start counting on 1 January.
// - A fall is a run of at least one unit that broke: the first missed unit after it. Several
//   misses in a row are one fall. A miss with no run before it (a habit never started) is not one.
// - A rise is the next tick of that habit, on a later day than the fall's missed unit ended.
//   Days to rise = that tick's date minus the missed unit's last day.
// - Folds count every tick in the year's months up to this one, as the crane count does.
// - Rises look only within the year: a fall on 30 December folded again on 1 January has not risen
//   in that year's recap.
//
// Names and the wish come back as typed: whatever renders them must escape them (esc()).
import { monthKey, minutesOf, daysIn } from './dates.js';
import { monthStats, pct } from './stats.js';
import { habitWeeks, isoWeekday } from './schedule.js';
import { wishOf } from './years.js';
import { CRANE_GOAL, RECAP_OPENS, RECAP_CLOSES } from '../config.js';

// The voice the recap speaks in, by the share of due units folded this year.
export const VOICES = [
  { voice: 'strong', from: 0.8 },
  { voice: 'steady', from: 0.4 },
  { voice: 'quiet', from: 0 },
];
// Morning habits are set before 09:00, evening ones at 17:00 or later; habits with no time, or a
// time in between, are in neither.
export const MORNING_BEFORE = 9 * 60;
export const EVENING_FROM = 17 * 60;
// The hardest month needs at least a week's worth of due units, so a habit added on the 30th
// can't make a two-day month the hardest. If no month has that many, any month counts.
export const HARDEST_MIN_DUE = 7;
// A comeback within this many days of the miss counts as a quick one.
export const QUICK_RISE_DAYS = 2;
// Lally et al. (2010): a median of 66 days of practice for a habit to reach its peak automaticity.
export const HABIT_DAYS = 66;

const DAY_MS = 86400000;
const dayNo = (y, m, d) => Math.round(Date.UTC(y, m - 1, d) / DAY_MS);
const dateOf = (n) => {
  const t = new Date(n * DAY_MS);
  return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() };
};
const rate = (done, due) => ({ done, due, pct: due > 0 ? pct(done, due) : null });
export const voiceOf = (share) => (share === null ? null : VOICES.find((v) => share >= v.from).voice);

// A day on the recap's calendar: BEFORE the first habit started, FUTURE not reached yet, 0 nothing folded, 1 to 3 some, about half
// or most of the day's due habits folded, PERFECT every one of them (as the jar counts them).
export const FUTURE = -1;
export const BEFORE = -2;
export const PERFECT = 4;
export function dayLevel(done, goal, any) {
  if (goal > 0 && done === goal) return PERFECT;
  if (!any) return 0;
  const share = goal > 0 ? done / goal : 0.5; // a day with only any-day habits, folded
  return share < 1 / 3 ? 1 : share < 2 / 3 ? 2 : 3;
}

// The year the recap tab offers on this day, or null: from RECAP_OPENS in December to RECAP_CLOSES
// in January (both counted). Outside that window the recap lives on its year's Year page only.
export function recapYear(now, opens = RECAP_OPENS, closes = RECAP_CLOSES) {
  if (now.m === 12 && now.d >= opens.d) return now.y;
  if (now.m === 1 && now.d <= closes.d) return now.y - 1;
  return null;
}

// The last day the recap counts: today, or 31 December once the year is over. Null before it starts.
function lastCounted(year, now) {
  if (now.y < year) return null;
  return now.y > year ? { y: year, m: 12, d: 31 } : { y: year, m: now.m, d: now.d };
}

// Every value in `items` that ties for the best `score` (higher wins), in their order.
function allBest(items, score) {
  const scored = items.filter((x) => score(x) !== null);
  if (!scored.length) return [];
  const top = Math.max(...scored.map(score));
  return scored.filter((x) => score(x) === top);
}

// A habit's units through one month, in order: { unit, from, to, done, over, first, last }, where
// from/to/first/last are day numbers (first/last: its first and last tick up to today).
function unitsOf(h, s, year, m, now) {
  const { lastDay, isCurrent, days } = s;
  const isToday = (d) => isCurrent && d === now.d;
  const ticked = (from, to) => {
    const t = [];
    for (let d = from; d <= Math.min(to, lastDay); d++) if (h.cells[d - 1]) t.push(dayNo(year, m, d));
    return t;
  };
  const unit = (from, to, done, over) => {
    const t = ticked(from, to);
    return { unit: h.unit, from: dayNo(year, m, from), to: dayNo(year, m, to), done, over, first: t[0], last: t[t.length - 1] };
  };
  if (h.unit === 'day') {
    const out = [];
    for (let d = 1; d <= lastDay; d++) {
      if (h.due[d - 1] === 'due') out.push(unit(d, d, Boolean(h.cells[d - 1]), !isToday(d)));
    }
    return out;
  }
  if (h.unit === 'month') {
    const got = ticked(h.start || 1, days).length;
    return [unit(h.start || 1, days, got >= 1, !isCurrent && lastDay === days)];
  }
  return habitWeeks(h, year, m)
    .filter((w) => w.from <= lastDay)
    .map((w) => unit(w.from, w.to, ticked(w.from, w.to).length >= w.target, w.to <= lastDay && !isToday(w.to)));
}

// Longer runs win by the calendar days they cover, then by units, then the earlier one.
const longer = (a, b) => !b || a.days > b.days || (a.days === b.days && (a.n > b.n || (a.n === b.n && a.from < b.from)));

export function yearRecap(state, year, now) {
  const end = lastCounted(year, now);
  const jan1 = dayNo(year, 1, 1);
  const daysSoFar = end ? dayNo(end.y, end.m, end.d) - jan1 + 1 : 0;

  const months = [];
  const habits = new Map(); // id -> tally, in order of first appearance
  const timelines = new Map(); // id -> units and breaks, in order
  const lastSeen = new Map(); // id -> { m, unit } of the habit's latest month so far
  const ticks = new Map(); // id -> day numbers ticked, up to today
  const weekdays = Array.from({ length: 7 }, (_, i) => ({ weekday: i + 1, done: 0, due: 0 }));
  const times = { morning: { done: 0, due: 0 }, evening: { done: 0, due: 0 } };
  const perfect = [];
  const calendar = []; // a row per month, a level per day (see dayLevel)
  const showedDays = []; // day numbers with at least one fold, up to today
  let showedUp = 0, folds = 0, firstDay = null, lastHabitMonth = 0;

  for (let m = 1; m <= 12; m++) {
    const month = state.months?.[monthKey(year, m)];
    const lastToday = !end || m > end.m ? 0 : m < end.m ? daysIn(year, m) : end.d;
    if (!end || m > end.m || !month?.habits?.length) {
      months.push({ m, ...rate(0, 0) });
      calendar.push(Array.from({ length: daysIn(year, m) }, (_, i) => (i < lastToday ? 0 : FUTURE)));
      continue;
    }
    const s = monthStats(month, year, m, now);
    months.push({ m, ...rate(s.total.doneSoFar, s.total.daysSoFar) });
    lastHabitMonth = m;

    for (const h of s.habits) {
      const t = habits.get(h.id) || { id: h.id, name: h.name, color: state.colors && Object.hasOwn(state.colors, h.id) ? state.colors[h.id] : null, folds: 0, done: 0, due: 0, firstMonth: m, start: h.start || 1, lastMonth: m, unit: h.unit };
      Object.assign(t, { name: h.name, lastMonth: m, unit: h.unit, folds: t.folds + h.done, done: t.done + h.doneSoFar, due: t.due + h.daysSoFar });
      habits.set(h.id, t);
      folds += h.done;
      const start = h.start || 1;
      if (!firstDay || dayNo(year, m, start) < firstDay) firstDay = dayNo(year, m, start);

      // A run carries on from last month only with the same unit, no gap, and no fresh start.
      const line = timelines.get(h.id) || [];
      const prev = lastSeen.get(h.id);
      if (!(prev && prev.m === m - 1 && prev.unit === h.unit && start === 1)) line.push({ break: true });
      line.push(...unitsOf(h, s, year, m, now));
      lastSeen.set(h.id, { m, unit: h.unit });
      timelines.set(h.id, line);

      const list = ticks.get(h.id) || [];
      for (let d = 1; d <= s.lastDay; d++) if (h.cells[d - 1]) list.push(dayNo(year, m, d));
      ticks.set(h.id, list);
    }

    const row = Array.from({ length: daysIn(year, m) }, (_, i) => (i < lastToday ? 0 : FUTURE));
    calendar.push(row);
    for (let d = 1; d <= s.lastDay; d++) {
      const i = d - 1;
      const day = s.perDay[i];
      const any = s.habits.some((h) => h.cells[i]);
      if (any) { showedUp++; showedDays.push(dayNo(year, m, d)); }
      row[i] = dayLevel(day.done, day.goal, any);
      if (day.goal > 0 && day.done === day.goal) perfect.push({ m, d });
      const w = weekdays[isoWeekday(year, m, d) - 1];
      w.done += day.done;
      w.due += day.goal;
      // The same habits a day's score counts: due that day, or any-day ones ticked that day.
      for (const h of s.habits) {
        if (!h.time || !(h.due[i] === 'due' || (h.due[i] === 'flex' && h.cells[i]))) continue;
        const at = minutesOf(h.time);
        const bucket = at < MORNING_BEFORE ? times.morning : at >= EVENING_FROM ? times.evening : null;
        if (bucket) { bucket.due++; if (h.cells[i]) bucket.done++; }
      }
    }
  }

  // Days before the first habit started are not misses.
  if (firstDay) calendar.forEach((row, i) => row.forEach((_, d) => { if (dayNo(year, i + 1, d + 1) < firstDay) row[d] = BEFORE; }));

  // Runs, falls and rises, habit by habit.
  const falls = [];
  let longest = null;
  for (const [id, line] of timelines) {
    const t = habits.get(id);
    let run = null;
    t.longest = null;
    const close = () => { run = null; };
    for (const u of line) {
      if (u.break) { close(); continue; }
      if (u.done) {
        run = run || { id, name: t.name, unit: u.unit, n: 0, from: u.first };
        run.n++;
        run.to = u.last;
        run.days = run.to - run.from + 1;
        if (longer(run, t.longest)) t.longest = { ...run };
      } else if (u.over) {
        if (run) falls.push({ id, unit: run.unit, at: u.to });
        close();
      }
    }
    // Still going: its longest run is the one open at the end, and the habit is in the month of
    // the last day counted (a month with no data is a gap, as on the Year page).
    if (t.longest && run && run.from === t.longest.from && t.lastMonth === end.m) t.longest.going = true;
    if (t.longest && longer(t.longest, longest)) longest = t.longest;
  }

  const fallsByWeekday = Array(7).fill(0);
  let rises = 0, riseDays = 0, dayFalls = 0, quickRises = 0;
  for (const f of falls) {
    const next = (ticks.get(f.id) || []).find((n) => n > f.at);
    if (next !== undefined) { rises++; riseDays += next - f.at; if (next - f.at <= QUICK_RISE_DAYS) quickRises++; }
    if (f.unit === 'day') {
      const { y, m, d } = dateOf(f.at);
      fallsByWeekday[isoWeekday(y, m, d) - 1]++;
      dayFalls++;
    }
  }
  const mostFalls = dayFalls ? Math.max(...fallsByWeekday) : 0;

  // How the longest run ended: its fall (the first missed unit after it) and the next fold after.
  let runEnd = null;
  if (longest && !longest.going) {
    const fall = falls.filter((f) => f.id === longest.id && f.at > longest.to).sort((a, b) => a.at - b.at)[0];
    if (fall) {
      const back = (ticks.get(longest.id) || []).find((n) => n > fall.at);
      runEnd = { fell: dateOf(fall.at), back: back === undefined ? null : dateOf(back) };
    }
  }

  // The week (Monday to Sunday, within the year) with the most days showed up; the earliest wins.
  let bestWeek = null;
  if (showedDays.length) {
    const weeks = new Map();
    const mondayOf = (n) => n - ((isoWeekday(dateOf(n).y, dateOf(n).m, dateOf(n).d) + 6) % 7);
    for (const n of showedDays) weeks.set(mondayOf(n), (weeks.get(mondayOf(n)) || 0) + 1);
    for (const [mon, days] of weeks) {
      if (!bestWeek || days > bestWeek.days || (days === bestWeek.days && mon < bestWeek.mon)) bestWeek = { mon, days };
    }
    const from = Math.max(bestWeek.mon, jan1);
    const to = Math.min(bestWeek.mon + 6, dayNo(end.y, end.m, end.d));
    bestWeek = { from: dateOf(from), to: dateOf(to), days: bestWeek.days, of: to - from + 1 };
  }

  // Hardest month by % of due, and the month after it.
  const rated = months.filter((x) => x.due > 0);
  const pool = rated.some((x) => x.due >= HARDEST_MIN_DUE) ? rated.filter((x) => x.due >= HARDEST_MIN_DUE) : rated;
  const hardest = pool.reduce((a, b) => (!a || b.pct < a.pct ? b : a), null);
  const after = hardest ? months.find((x) => x.m === hardest.m + 1 && x.due > 0) || null : null;

  // Folds per habit, most first; equal folds share a rank and keep the order they first appeared in.
  const ranked = [...habits.values()].sort((a, b) => b.folds - a.folds);
  let rank = 0;
  const habitList = ranked.map((h, i) => {
    if (i === 0 || h.folds < ranked[i - 1].folds) rank = i + 1;
    return {
      id: h.id, name: h.name, color: h.color, rank, folds: h.folds,
      ...rate(h.done, h.due),
      since: { m: h.firstMonth, d: h.start },
      letGo: h.lastMonth < lastHabitMonth,
      longest: h.longest ? runOut(h.longest) : null,
      // The day of its HABIT_DAYS-th fold, if it got there (the median in Lally et al., 2010).
      practised: (ticks.get(h.id) || []).length >= HABIT_DAYS ? dateOf(ticks.get(h.id)[HABIT_DAYS - 1]) : null,
    };
  });

  const total = months.reduce((s, x) => ({ done: s.done + x.done, due: s.due + x.due }), { done: 0, due: 0 });
  const overall = rate(total.done, total.due);
  const weekdayRates = weekdays.map((w) => ({ weekday: w.weekday, ...rate(w.done, w.due) }));

  return {
    year,
    through: end,
    empty: folds === 0,
    daysSoFar,
    // Card 2: days with at least one fold, of the days of the year so far; and every fold.
    showedUp: {
      days: showedUp,
      of: daysSoFar,
      since: firstDay ? dateOf(firstDay) : null,
      daysSinceStart: firstDay && end ? dayNo(end.y, end.m, end.d) - firstDay + 1 : 0,
    },
    folds,
    // Card 3
    habits: habitList,
    // Card 4
    longestRun: longest ? { ...runOut(longest), ended: runEnd } : null,
    // Card 5
    falls: {
      count: falls.length,
      rises,
      avgDaysToRise: rises ? riseDays / rises : null,
      quickRises, // back within QUICK_RISE_DAYS
    },
    months,
    hardest: hardest ? { ...hardest } : null,
    afterHardest: after ? { ...after } : null,
    // Card 6
    perfectDays: { count: perfect.length, first: perfect[0] || null, latest: perfect[perfect.length - 1] || null },
    // Card 2's calendar and the share card: a row per month, a level per day.
    calendar,
    lastFold: showedDays.length ? dateOf(showedDays[showedDays.length - 1]) : null,
    bestWeek,
    // Card 7
    weekdays: weekdayRates,
    bestWeekdays: allBest(weekdayRates, (w) => w.pct).map((w) => w.weekday),
    times: { morning: rate(times.morning.done, times.morning.due), evening: rate(times.evening.done, times.evening.due) },
    fallsByWeekday: {
      counts: fallsByWeekday, // Monday first; falls of daily and chosen-day habits only
      of: dayFalls,
      most: mostFalls ? fallsByWeekday.flatMap((n, i) => (n === mostFalls ? [i + 1] : [])) : [],
      mostCount: mostFalls,
    },
    // Card 8
    cranes: { folds, goal: CRANE_GOAL, reached: folds >= CRANE_GOAL, wish: wishOf(state, year) },
    // The voice: share of due units folded this year (the Days view, D-006).
    rate: overall,
    voice: voiceOf(overall.pct),
  };
}

function runOut(r) {
  return { id: r.id, name: r.name, unit: r.unit, n: r.n, days: r.days, from: dateOf(r.from), to: dateOf(r.to), going: Boolean(r.going) };
}

