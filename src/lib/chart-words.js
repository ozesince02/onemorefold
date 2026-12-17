// What the charts say when you point at them (D-059). Every percentage says what it counts (D-006).
import { dayShort, monthName } from './dates.js';
import { percent } from './stats.js';

// A month on the mountains: { title: 'October', lines: ['82% of its days', '143 folds'] }.
// `view` is the Days, Goal or Both choice; `current` marks the month still running. Null for a
// month with no figure yet.
export function monthWords(mo, view, current = false) {
  const days = mo.daysRate === null ? null : `${percent(mo.daysRate)} of its days${current ? ' so far' : ''}`;
  const goal = mo.goalRate === null ? null : `${percent(mo.goalRate)} of its goals`;
  const rates = { days: [days], goal: [goal], both: [days, goal] }[view].filter(Boolean);
  if (!rates.length) return null;
  return { title: monthName(mo.m), lines: [...rates, `${mo.done} fold${mo.done === 1 ? '' : 's'}`] };
}

// A day on the Daily score: { title: 'Wed 9 December', lines: ['67%, 4 of 6 habits'] }.
export function dayWords({ day, done, goal }, y, m, isToday = false) {
  const score = goal ? `${percent(done / goal)}, ${done} of ${goal} habit${goal === 1 ? '' : 's'}${isToday ? ' so far' : ''}` : 'Nothing due';
  return { title: `${dayShort(y, m, day)} ${day} ${monthName(m)}`, lines: [score] };
}

// The same words as one line, for screen readers.
export const spoken = (w) => [w.title, ...w.lines].join(', ');
