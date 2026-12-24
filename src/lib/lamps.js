// The deepmala's figures (D-060): how many lamps a year's cranes have lit, and how far their light
// reaches. Pure numbers, no drawing: src/ui/courtyard.js draws them.
import { CRANE_GOAL } from '../config.js';

export const LAMPS = 50;
export const CRANES_PER_LAMP = CRANE_GOAL / LAMPS;

export const lampsLit = (cranes) => Math.min(LAMPS, Math.max(0, Math.floor((Number(cranes) || 0) / CRANES_PER_LAMP)));

// The crane count that lights the next lamp, or null once they're all lit.
export const nextLampAt = (cranes) => {
  const lit = lampsLit(cranes);
  return lit >= LAMPS ? null : (lit + 1) * CRANES_PER_LAMP;
};

// The light, in the drawing's own units (360 by 480): a pool around the foot of the tower that rises
// and widens with every lamp, and takes the last corners only with the last one. `lamps` may be a
// fraction while it grows. The wish lights the lamp at the foot, so without a wish or a fold it's night.
export const FRAME = { w: 360, h: 480 };
const FOOT = { x: 176, y: 392 };
const MIDDLE = 250;
export function reach(lamps, wished) {
  if (lamps <= 0 && !wished) return { x: FOOT.x, y: FOOT.y, r: 0 };
  const t = Math.min(1, Math.max(0, lamps / LAMPS));
  const last = Math.max(0, lamps - (LAMPS - 1)); // the last lamp's own step
  return { x: FOOT.x, y: FOOT.y + (MIDDLE - FOOT.y) * Math.min(1, t * 1.6), r: 48 + 246 * t + 52 * last };
}

export const lampWords = (cranes, over = false) => {
  const lit = lampsLit(cranes);
  if (lit >= LAMPS) return `All ${LAMPS} lamps are lit.`;
  const next = nextLampAt(cranes);
  return `${lit} of ${LAMPS} lamps ${over ? 'were' : 'are'} lit${over ? '.' : `; the next one lights at ${next.toLocaleString('en-GB')}.`}`;
};
