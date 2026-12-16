// Fold your year (D-055, D-056): the year's recap as eight paper cards in an overlay, opened from
// the recap tab (15 December to 7 January) or from a year's Year page. Each tap turns the card over
// on one crease to the next. Loaded only when someone opens it.
//
// Everything typed by a person (habit names, the wish) goes through esc(). The figures come from
// yearRecap() (src/lib/recap.js); the words are here. Plan and words: docs/fold-your-year.md.
import '../styles/recap.css';
import { gsap } from 'gsap';
import { yearRecap, FUTURE, BEFORE, PERFECT, HABIT_DAYS } from '../lib/recap.js';
import { monthName, monthShort } from '../lib/dates.js';
import { esc } from '../lib/sanitize.js';
import { CRANE_GOAL, CRANE_GOAL_TEXT } from '../config.js';
import { CLOSE, DOWNLOAD } from './icons.js';
import { craneMark } from './paper.js';
import { nodeToPng, saveBlob } from './card-image.js';

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const T = { crease: 0.6, fade: 0.2, open: 0.42, close: 0.26 };

// ---------- Words ----------
const plural = (n, one, many = `${one}s`) => `${n.toLocaleString('en-GB')} ${n === 1 ? one : many}`;
const day = (x) => `${x.d} ${monthName(x.m)}`;
const pc = (x) => `${Math.round(x * 100)}%`;
const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const days = (list) => {
  const names = list.map((i) => `${WEEKDAYS[i - 1]}s`);
  return names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names[0];
};
const BOOK = '<svg class="rc-book" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 3.5C4.5 2.5 6.5 2.7 8 4c1.5-1.3 3.5-1.5 6-.5v9c-2.5-1-4.5-.8-6 .5-1.5-1.3-3.5-1.5-6-.5z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M8 4v9" stroke="currentColor" stroke-width="1.4"/></svg>';
const book = (html) => `<p class="rc-cite rc-cite--book">${BOOK}<span>${html}</span></p>`;
const study = (text) => `<p class="rc-cite">${text}</p>`;
const NEXT = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const PREV = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3L5 8l5 5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const slip = (inner, paper = 'sheet', tilt = 'l') => `<div class="rc-slip rc-slip--${paper} rc-slip--${tilt}${paper === 'sheet' ? '' : ' on-paper'}"><span class="rc-tape" aria-hidden="true"></span>${inner}</div>`;
// Long names and wishes step down in size, and break anywhere rather than run off the card.
const sizeOf = (text, short, mid) => (text.length <= short ? 'is-short' : text.length <= mid ? 'is-mid' : 'is-long');

// ---------- The cards ----------
// Each card: { paper, label, body, next } where body is the card's own HTML. A card with nothing to
// show is left out (no perfect days, no jar), and the count in the progress bar follows.
function buildCards(r, { color, foldHref }) {
  const y = r.year;
  const out = [];
  const top = r.habits[0];

  // 1. Cover
  out.push({
    paper: 'bg', label: `Your ${y}, folded`, next: 'Unfold',
    body: `<div class="rc-cover" aria-hidden="true">
        <svg class="rc-fold" viewBox="0 0 290 290"><g transform="rotate(45 145 145)">
          <rect x="45" y="45" width="200" height="200"/>
          <path class="rc-crease" d="M45 45L245 245M245 45L45 245M145 45V245M45 145H245"/>
          <path class="rc-crease rc-crease--faint" d="M95 45L45 95M195 45L245 95M45 195L95 245M245 195L195 245"/>
          <path class="rc-dogear" d="M245 45L205 45L245 85Z"/></g></svg>
        <span class="rc-seal"><small>Folded</small>${y}</span>
      </div>
      <h2 class="rc-title" data-rc-title tabindex="-1">Your ${y}, folded.</h2>
      <p class="rc-lead">The story of your year: the days you showed up, and every time you came back.</p>`,
  });

  // 2. You showed up
  const cal = r.calendar.map((row) => {
    const cells = row.map((lv) => `<i class="${lv === FUTURE ? 'is-future' : lv === BEFORE ? 'is-before' : `l${lv}`}"></i>`).join('');
    return cells + '<i class="is-none"></i>'.repeat(31 - row.length);
  }).join('');
  const late = r.through && r.through.m >= 7;
  const recent = r.lastFold && r.through && (r.through.m - r.lastFold.m) * 31 + (r.through.d - r.lastFold.d) <= 14;
  const stillLine = recent ? `It's ${monthName(r.through.m)}. You're still folding.`
    : r.lastFold && r.lastFold.m >= 7 ? `You were still folding in ${monthName(r.lastFold.m)}.` : '';
  out.push({
    paper: 'sora', label: 'You showed up',
    body: `<p class="rc-kicker">This year, ${plural(r.showedUp.days, 'time')},</p>
      <h2 class="rc-h" data-rc-title tabindex="-1">you picked up the paper when skipping was easier.</h2>
      <div class="rc-cal" role="img" aria-label="${y} as a calendar, a square a day: ${r.showedUp.days} of ${r.showedUp.of} days with a fold, ${r.perfectDays.count} with everything folded.">${cal}</div>
      <div class="rc-legend" aria-hidden="true"><span>Missed</span><i class="l0"></i><i class="l1"></i><i class="l2"></i><i class="l3"></i><i class="l4"></i><span>Everything folded</span></div>
      ${late && stillLine ? slip(`<p>Most January promises don't reach summer. When researchers followed 200 people's resolutions, only about 4 in 10 were still going six months in.</p>
        ${study('Norcross &amp; Vangarelli, 1988')}<p class="rc-say">${stillLine}</p>`) : ''}
      <p class="rc-p">One small thing done makes the next one easier.</p>
      ${book('From the book <em>Make Your Bed</em> by Admiral William H. McRaven. Worth reading.')}`,
  });

  // 3. The habit that became part of you
  if (top && top.folds > 0) {
    const list = r.habits.slice(0, 6).map((h) => `<li><span class="rc-rank-name">${esc(h.name)}</span><b>${h.folds}</b>
        <i style="--c:${color(h.id)};--w:${Math.max(2, Math.round((h.folds / top.folds) * 100))}%"></i></li>`).join('');
    const more = r.habits.length > 6 ? `<p class="rc-more">and ${plural(r.habits.length - 6, 'more habit')}</p>` : '';
    out.push({
      paper: 'bg', label: 'The habit that became part of you',
      body: `<p class="rc-kicker">The habit that became part of you</p>
        <h2 class="rc-name ${sizeOf(top.name, 12, 24)}" data-rc-title tabindex="-1">${esc(top.name)}</h2>
        <p class="rc-p">${plural(top.folds, 'fold')} this year.${top.practised ? ` In a study of everyday habits, they took a median of ${HABIT_DAYS} days of practice to become automatic, anywhere from 18 to 254. You folded ${esc(top.name)} for the ${HABIT_DAYS}th time on ${day(top.practised)}.` : ''}</p>
        ${top.practised ? study('Lally et al., 2010') : ''}
        <div class="rc-panel"><p class="rc-cap">Folds per habit, ${y}</p><ol class="rc-rank">${list}</ol>${more}</div>`,
    });
  }

  // 4. The longest stretch
  const run = r.longestRun;
  if (run && run.n >= 2) {
    const unit = run.unit;
    const shown = Math.min(run.n, 98);
    const squares = '<i></i>'.repeat(shown);
    const ended = run.ended;
    const bridge = run.going ? '' : ended?.back ? `On ${day(ended.fell)} the run ended. On ${day(ended.back)} you folded ${esc(run.name)} again.`
      : ended ? `On ${day(ended.fell)} the run ended.` : '';
    out.push({
      paper: 'sheet', label: 'Your longest stretch',
      body: `<p class="rc-kicker">Your longest stretch</p>
        <h2 class="rc-big" data-rc-title tabindex="-1">${plural(run.n, unit)}<br>in a row</h2>
        <p class="rc-p rc-muted">${esc(run.name)}, ${run.going ? `since ${day(run.from)}, and still going.` : `${day(run.from)} to ${day(run.to)}.`}</p>
        <div class="rc-run ${run.n > 49 ? 'is-many' : ''}" aria-hidden="true">${squares}</div>
        ${run.n > shown ? `<p class="rc-more">and ${plural(run.n - shown, unit)} more</p>` : ''}
        <p class="rc-p">Some of those ${unit}s you were tired, busy or not in the mood, and you folded anyway. Goggins says that's how a mind grows calluses: on exactly those ${unit}s.</p>
        ${book("From the book <em>Can't Hurt Me</em> by David Goggins. Worth reading.")}
        ${bridge ? `<p class="rc-say">${bridge}</p>` : ''}`,
    });
  }

  // 5. Fell and rose: the heart of it, in the year's voice.
  const f = r.falls;
  let head, strip;
  if (!f.count) { head = 'You didn\'t fall once this year.'; strip = 'Not one broken run.'; }
  else if (r.voice === 'quiet') { head = `You came back ${plural(f.rises, 'time')}.`; strip = 'Starting again is the hardest fold there is.'; }
  else {
    head = `You fell ${plural(f.count, 'time')} this year.`;
    strip = f.rises === f.count ? (r.voice === 'strong' ? 'You got up every time.' : `And you got up ${plural(f.rises, 'time')}.`) : `And you got up ${plural(f.rises, 'time')}.`;
  }
  const bars = r.months.map((mo) => `<i class="${r.hardest?.m === mo.m ? 'is-low' : r.afterHardest?.m === mo.m && r.afterHardest.pct > r.hardest.pct ? 'is-back' : ''}" style="--h:${mo.pct === null ? 0 : Math.round(mo.pct * 100)}%"></i>`).join('');
  const labels = r.months.map((mo) => `<span>${monthShort(mo.m)[0]}</span>`).join('');
  const hardLine = r.hardest
    ? `${monthName(r.hardest.m)} was your hardest month: <strong>${pc(r.hardest.pct)}</strong> of due days.${r.afterHardest && r.afterHardest.pct > r.hardest.pct ? ` In ${monthName(r.afterHardest.m)} you came back to <strong>${pc(r.afterHardest.pct)}</strong>.` : ''}`
    : '';
  out.push({
    paper: 'ai', label: 'You fell and you rose',
    body: `<h2 class="rc-h" data-rc-title tabindex="-1">${head}</h2>
      <p class="rc-strip">${strip}</p>
      ${f.quickRises ? `<p class="rc-p">${f.quickRises === f.rises ? (f.rises === 1 ? 'You came back' : 'Every one of those comebacks came') : `${plural(f.quickRises, 'comeback')} came`} within two days.</p>` : ''}
      ${f.count ? `<p class="rc-p">Slips are normal. A study that followed resolutions for two years found that about half of the people who succeeded had slipped along the way, 14 times on average.</p>${study('Norcross &amp; Vangarelli, 1988')}` : ''}
      ${r.hardest ? `<p class="rc-cap">% of due days folded, by month</p>
        <div class="rc-months" aria-hidden="true">${bars}</div><div class="rc-months-l" aria-hidden="true">${labels}</div>
        <p class="rc-p">${hardLine}</p>` : ''}
      <p class="rc-motto">Fall seven times, rise eight.</p>`,
  });

  // 6. The jar of perfect days
  const pd = r.perfectDays;
  if (pd.count) {
    const SPOTS = [[32, 166], [52, 170], [72, 167], [92, 170], [112, 166], [38, 148], [60, 150], [82, 147], [104, 150], [122, 154],
      [30, 131], [50, 129], [71, 131], [93, 128], [114, 133], [42, 112], [64, 110], [86, 113], [106, 109], [28, 96], [52, 92],
      [76, 95], [98, 91], [120, 97], [40, 76], [64, 73], [88, 77], [110, 74], [54, 58], [96, 57]];
    const PAPERS = ['yamabuki', 'sora', 'shu', 'matcha', 'kraft', 'ai', 'sakura'];
    const star = ([x, y], i) => {
      const pts = Array.from({ length: 10 }, (_, k) => {
        const a = ((i * 23 + k * 36 - 90) * Math.PI) / 180;
        const rr = k % 2 ? 5 : 10;
        return `${(x + rr * Math.cos(a)).toFixed(1)},${(y + rr * Math.sin(a)).toFixed(1)}`;
      }).join(' ');
      return `<polygon class="rc-star rc-star--${PAPERS[i % PAPERS.length]}" points="${pts}"/>`;
    };
    const stars = SPOTS.slice(0, Math.min(pd.count, SPOTS.length)).map(star).join('');
    const others = r.showedUp.days - pd.count;
    out.push({
      paper: 'sakura', label: 'Your jar of perfect days',
      body: `<p class="rc-kicker">Your jar of perfect days</p>
        <h2 class="rc-h" data-rc-title tabindex="-1">${plural(pd.count, 'day')} with everything folded.</h2>
        <div class="rc-jar"><svg viewBox="0 0 150 190" aria-hidden="true"><rect class="rc-lid" x="34" y="6" width="82" height="20" rx="3"/>
          <path class="rc-glass" d="M40 26h70v10c18 8 28 22 28 40v92c0 9-7 16-16 16H28c-9 0-16-7-16-16V76c0-18 10-32 28-40z"/>${stars}</svg>
          <ul><li><b>${day(pd.first)}</b>your first</li>${pd.count > 1 ? `<li><b>${day(pd.latest)}</b>your latest</li>` : ''}</ul></div>
        <p class="rc-p">Celebrate ${pd.count === 1 ? 'it' : 'them'}, then keep ${pd.count === 1 ? 'it' : 'them'} for the hard days. Next year, when a morning goes wrong, open the jar: you've had a perfect day ${pd.count === 1 ? 'before' : `${pd.count} times`}, so you know you can.</p>
        ${book("The cookie jar is from the book <em>Can't Hurt Me</em> by David Goggins. Worth reading.")}
        ${others > 0 ? `<p class="rc-say">The other ${plural(others, 'day')} you showed up count just as much. Nobody needs a perfect year.</p>` : ''}`,
    });
  }

  // 7. What your year knows about you
  if (r.bestWeekdays.length) {
    const wk = r.weekdays.map((w, i) => `<li class="${r.bestWeekdays.includes(w.weekday) ? 'is-best' : r.fallsByWeekday.most.includes(w.weekday) ? 'is-weak' : ''}" style="--h:${w.pct === null ? 0 : Math.round(w.pct * 100)}%"><b>${w.pct === null ? '–' : pc(w.pct)}</b><i></i><span>${WEEKDAYS[i].slice(0, 3)}</span></li>`).join('');
    const { morning, evening } = r.times;
    const times = morning.pct !== null && evening.pct !== null
      ? `<p class="rc-p">${morning.pct > evening.pct ? 'Mornings suit you: h' : evening.pct > morning.pct ? 'Evenings suit you: h' : 'H'}abits set before 09:00 were folded on <strong>${pc(morning.pct)}</strong> of due days, evenings on <strong>${pc(evening.pct)}</strong>.</p>` : '';
    const weak = r.fallsByWeekday.mostCount && r.falls.count >= 3 ? WEEKDAYS[r.fallsByWeekday.most[0] - 1] : '';
    out.push({
      paper: 'bg', label: 'What your year knows about you',
      body: `<p class="rc-kicker">What your year knows about you</p>
        <h2 class="rc-h" data-rc-title tabindex="-1">You're strongest on ${days(r.bestWeekdays)}.</h2>
        <div class="rc-panel"><p class="rc-cap">% of due habits folded, by weekday</p><ol class="rc-week">${wk}</ol></div>
        ${times}
        ${weak ? slip(`<p class="rc-say">${weak}s are where ${r.fallsByWeekday.mostCount} of your ${r.fallsByWeekday.of} falls began.</p>
          <p>So make a plan now: “If it's ${weak} evening, I fold before anything else.” A review of 94 studies found that if-then plans like this help people follow through.</p>
          ${study('Gollwitzer &amp; Sheeran, 2006')}`, 'kraft', 'r') : ''}`,
    });
  }

  // 8. The wish
  const c = r.cranes;
  const pace = (() => {
    if (c.reached || !r.daysSoFar) return '';
    const perDay = c.folds / r.daysSoFar + 1;
    const need = Math.ceil(CRANE_GOAL / perDay);
    if (need > 365) return `${(CRANE_GOAL - c.folds).toLocaleString('en-GB')} short of the wish this year.`;
    const at = new Date(Date.UTC(y + 1, 0, need));
    return `One more fold a day than this year gets ${y + 1} there by ${at.getUTCDate()} ${monthName(at.getUTCMonth() + 1)}.`;
  })();
  const last = foldHref
    ? `<a class="btn rc-next" href="${foldHref}" data-rc-leave>Fold ${y}</a>`
    : '<button class="btn rc-next" type="button" data-rc-close>Done</button>';
  out.push({
    paper: 'sheet', label: 'The wish', last,
    body: `${c.wish ? `<p class="rc-kicker">In January you wished for</p>
        <h2 class="rc-wish ${sizeOf(c.wish, 60, 60)}" data-rc-title tabindex="-1">“${esc(c.wish)}”</h2>`
      : `<h2 class="rc-h" data-rc-title tabindex="-1">No wish was written for ${y}.</h2>`}
      <p class="rc-cranes"><b>${c.folds.toLocaleString('en-GB')}</b> of ${CRANE_GOAL_TEXT} cranes</p>
      <div class="rc-meter" role="img" aria-label="${c.folds} of ${CRANE_GOAL_TEXT} cranes"><i style="--w:${Math.min(100, (c.folds / CRANE_GOAL) * 100).toFixed(1)}%"></i></div>
      <p class="rc-p rc-muted">${c.reached ? `A thousand cranes. ${c.wish ? 'Make the wish.' : 'Make a wish.'}` : pace}</p>
      ${slip(`<p class="rc-say">Ask for it, believe it's coming, and act as if it's already yours. Every fold this year was you acting as if.</p>
        ${book('From the book <em>The Secret</em> by Rhonda Byrne.')}`, 'sora', 'l')}
      <p class="rc-p">1 January is a clean sheet. ${c.wish ? 'Write the wish again' : `Write a wish for ${y + 1}`}, and fold toward it.</p>
      <div class="rc-shelf"><p>The books behind these cards. Read them in ${y + 1}.</p>
        <ul><li class="rc-book--ai"><b>Make Your Bed</b>William H. McRaven</li><li class="rc-book--yamabuki on-paper"><b>Can't Hurt Me</b>David Goggins</li><li class="rc-book--sakura on-paper"><b>The Secret</b>Rhonda Byrne</li></ul></div>`,
  });
  return out;
}

// ---------- The overlay ----------
let dialog = null;
let opener = null;
let cards = [];
let index = 0;
let current = null;
let tl = null;
let vertical = false;
let year = 0;

function cardEl(i) {
  const c = cards[i];
  const el = document.createElement('section');
  el.className = `rc-card rc-card--${c.paper}${['sora', 'sakura'].includes(c.paper) ? ' on-paper' : ''}`;
  el.setAttribute('aria-label', `${c.label}, card ${i + 1} of ${cards.length}`);
  const segs = cards.map((_, k) => `<span class="${k <= i ? 'is-done' : ''}"></span>`).join('');
  const next = c.last || `<button class="btn rc-next" type="button" data-rc-next>${c.next || (i === cards.length - 2 ? 'Last crease' : 'Next crease')}${NEXT}</button>`;
  el.innerHTML = `<div class="rc-top"><div class="rc-progress" aria-hidden="true">${segs}</div>
      <div class="rc-meta"><p>Crease ${i + 1} of ${cards.length}</p><div class="rc-tools"><button class="rc-x" type="button" data-rc-save aria-label="Download this card as an image">${DOWNLOAD}</button><button class="rc-x" type="button" data-rc-close aria-label="Close the recap">${CLOSE}</button></div></div></div>
    <div class="rc-body">${c.body}</div>
    <div class="rc-foot">${i ? `<button class="rc-back" type="button" data-rc-back aria-label="Previous card">${PREV}</button>` : '<span></span>'}${next}</div>
    <div class="rc-dim" aria-hidden="true"></div><div class="rc-shade" aria-hidden="true"></div>`;
  return el;
}

function show(el) {
  el.querySelector('[data-rc-title]')?.focus({ preventScroll: true });
}

function finish() {
  tl?.progress(1);
  tl = null;
}

function go(to) {
  if (to < 0 || to >= cards.length || to === index) return;
  finish();
  const slot = dialog.querySelector('.rc-slot');
  const from = current;
  const forward = to > index;
  index = to;
  current = cardEl(to);
  if (forward) slot.insertBefore(current, from); else slot.appendChild(current);
  const done = () => { from.remove(); show(current); };
  if (still() || !forward) {
    if (!forward) gsap.set(current, { opacity: 0 });
    tl = gsap.timeline({ onComplete: done })
      .to(forward ? from : current, { opacity: forward ? 0 : 1, duration: T.fade, ease: 'none' });
    return;
  }
  // The card turns over on one edge, alternately the left and the top, toward you, showing its
  // white back past ninety degrees; the next card lies underneath in its shadow.
  vertical = !vertical;
  const prop = vertical ? 'rotationY' : 'rotationX';
  from.style.transformOrigin = vertical ? '0% 50%' : '50% 0%';
  const dim = from.querySelector('.rc-dim');
  const shade = current.querySelector('.rc-shade');
  tl = gsap.timeline({ onComplete: done })
    .fromTo(from, { [prop]: 0 }, {
      [prop]: vertical ? -180 : 180, duration: T.crease, ease: 'power2.inOut',
      onUpdate: () => {
        const a = Math.abs(gsap.getProperty(from, prop));
        from.classList.toggle('is-back', a > 90);
        dim.style.opacity = String(Math.sin((a * Math.PI) / 180) * 0.55);
      },
    })
    .fromTo(shade, { opacity: 1 }, { opacity: 0, duration: T.crease, ease: 'power1.in' }, 0)
    .to(from, { opacity: 0, duration: T.crease * 0.22, ease: 'power1.in' }, T.crease * 0.5);
}

function close() {
  if (!dialog?.open) return;
  finish();
  const end = () => {
    if (dialog.open) dialog.close();
    dialog.remove();
    dialog = null;
    if (opener?.isConnected) opener.focus({ preventScroll: true });
    opener = null;
  };
  if (still()) end();
  else gsap.to(dialog, { opacity: 0, duration: T.close, ease: 'power1.in', onComplete: end });
}

// Downloads the card on screen as a PNG the size of a phone story, 1080 x 1920, drawn from the
// card itself in this paper (D-057). A card with more to say is drawn a little smaller, on the
// same paper. It stays on this device.
const EXPORT = { width: 400, height: 711, scale: 2.7 };

async function saveCard(btn) {
  if (btn.getAttribute('aria-busy') === 'true') return;
  finish();
  const say = current.querySelector('.rc-meta p');
  const was = say.textContent;
  btn.setAttribute('aria-busy', 'true');
  const stage = document.createElement('div');
  stage.className = 'rc-stage';
  stage.setAttribute('aria-hidden', 'true');
  const card = current.cloneNode(true);
  card.removeAttribute('style');
  card.removeAttribute('aria-label');
  card.classList.remove('is-back');
  card.classList.add('is-export');
  card.querySelectorAll('.rc-tools, .rc-foot, .rc-dim, .rc-shade').forEach((el) => el.remove());
  card.querySelectorAll('[tabindex]').forEach((el) => el.removeAttribute('tabindex'));
  card.insertAdjacentHTML('beforeend', `<p class="rc-mark">${craneMark('var(--shu)', 'currentColor')}<b>onemorefold</b><span>Fold your ${year}</span></p>`);
  stage.appendChild(card);
  dialog.appendChild(stage);
  try {
    const height = Math.max(EXPORT.height, Math.ceil(card.getBoundingClientRect().height));
    card.style.height = `${height}px`;
    const fill = getComputedStyle(card).backgroundColor;
    const blob = await nodeToPng(card, { width: EXPORT.width, height, scale: EXPORT.scale, fit: { width: 1080, height: 1920, fill } });
    saveBlob(blob, `fold-your-${year}-card-${index + 1}-of-${cards.length}.png`);
    say.textContent = 'Card saved as an image';
  } catch {
    say.textContent = "Couldn't make the image. Try again.";
  } finally {
    stage.remove();
    btn.removeAttribute('aria-busy');
    setTimeout(() => { if (say.isConnected) say.textContent = was; }, 2600);
  }
}

function build(label) {
  const el = document.createElement('dialog');
  el.className = 'recap';
  el.setAttribute('aria-label', label);
  el.innerHTML = '<div class="rc-slot"></div>';
  el.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
  el.addEventListener('click', (e) => {
    if (e.target === el) return close();
    if (e.target.closest('[data-rc-close]')) return close();
    if (e.target.closest('[data-rc-save]')) return saveCard(e.target.closest('[data-rc-save]'));
    if (e.target.closest('[data-rc-back]')) return go(index - 1);
    if (e.target.closest('[data-rc-next]')) return go(index + 1);
    if (e.target.closest('[data-rc-leave]')) { finish(); if (el.open) el.close(); el.remove(); dialog = null; return undefined; }
    // A tap anywhere else on the card turns to the next one, as a story would.
    if (e.target.closest('.rc-card') && !e.target.closest('a, button')) return go(index + 1);
    return undefined;
  });
  el.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(index + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(index - 1); }
  });
  return el;
}

// Opens the recap of `year`. color(id) gives each habit's paper; foldHref, when the year can still
// be folded, is where the last card's button leads.
export function openRecap({ state, year: y, now, color, foldHref = null }) {
  if (dialog?.open) return;
  const r = yearRecap(state, y, now);
  year = y;
  cards = buildCards(r, { color, foldHref });
  index = 0;
  vertical = false;
  opener = document.activeElement;
  dialog = build(`Your ${y}, folded`);
  document.body.appendChild(dialog);
  current = cardEl(0);
  dialog.querySelector('.rc-slot').appendChild(current);
  dialog.showModal();
  show(current);
  if (!still()) {
    gsap.fromTo(dialog, { opacity: 0 }, { opacity: 1, duration: T.open * 0.6, ease: 'power1.out' });
    gsap.fromTo(current, { y: 24, rotation: -1.5, opacity: 0 }, { y: 0, rotation: 0, opacity: 1, duration: T.open, ease: 'power3.out' });
  }
}
