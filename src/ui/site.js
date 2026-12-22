// What the home page and Our story share (D-053): the crane mark in the header, the footer, the
// account paper, sign-in after the page has loaded, nudges while the page is open, and the way
// sections come in as you scroll.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { store, STORE_KEY } from '../lib/store.js';
import { AUTHOR, PRIVACY_PATH, TERMS_PATH, PATCH_NOTES_PATH, OUR_STORY_PATH } from '../config.js';
import { craneMark } from './paper.js';
import { esc } from '../lib/sanitize.js';
import { createAccountMenu } from './account-menu.js';
import { startAuth } from '../lib/auth.js';
import { watchTheme } from '../lib/theme.js';
import { startReminders } from './reminders.js';

gsap.registerPlugin(ScrollTrigger);
export { gsap, ScrollTrigger };

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// The shell of either page. Call it first: it tells boot.js the script arrived.
export function startSite() {
  window.__oz = true;
  watchTheme();
  $$('[data-mark]').forEach((el) => { el.innerHTML = craneMark(); });
  $$('[data-story-link]').forEach((a) => { a.href = OUR_STORY_PATH; });
  $$('[data-patch-link]').forEach((a) => { a.href = PATCH_NOTES_PATH; });

  // Who made this (config.js): plain text and fixed link shapes, nothing from outside.
  const author = $('[data-author]');
  if (author) author.innerHTML = `Made by ${esc(AUTHOR.nickname)} (${esc(AUTHOR.name)}), folded out of ${esc(AUTHOR.nickname)}'s Habit Tracker v2.`;
  const links = $('[data-author-links]');
  if (links) links.innerHTML = `<a href="mailto:${esc(AUTHOR.email)}">${esc(AUTHOR.email)}</a><a href="${esc(AUTHOR.github)}" rel="noopener">GitHub</a><a href="${OUR_STORY_PATH}">Our story</a><a href="${PATCH_NOTES_PATH}">Patch notes</a><a href="${PRIVACY_PATH}">Privacy</a><a href="${TERMS_PATH}">Terms</a>`;

  // The account paper in the header (D-022). Sign-in is loaded after the page, never before it.
  const menu = createAccountMenu($('[data-account]'), { page: 'landing' });
  window.addEventListener('load', () => {
    startAuth((account) => menu.update({ account }));
    ScrollTrigger.refresh();
  });

  // Nudges also arrive while only this page is open.
  startReminders();
  window.addEventListener('storage', (e) => { if (e.key === STORE_KEY) store.reloadFromStorage(); });
}

// Section entrances: heading, then text, then pictures, 80ms apart, once each. Pictures drift a
// little against the page as it scrolls. Hovering a collage piece lifts it like a sheet picked up.
export function revealSections({ drift = '', lift = '' } = {}) {
  if (reduced) {
    gsap.set('.reveal', { opacity: 1 });
    return;
  }
  gsap.fromTo('main > section:first-child .reveal', { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.09, ease: 'power3.out', delay: 0.1 });
  $$('main > section:not(:first-child)').forEach((sec) => {
    const items = $$('.reveal', sec);
    if (!items.length) return;
    gsap.fromTo(items, { opacity: 0, y: 26 }, {
      opacity: 1, y: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out',
      scrollTrigger: { trigger: sec, start: 'top 78%', once: true },
    });
  });
  if (drift) {
    $$(drift).forEach((el) => {
      const img = el.querySelector('img');
      if (!img) return;
      el.style.overflow = 'hidden';
      img.style.scale = '1.1';
      gsap.fromTo(img, { yPercent: -4 }, {
        yPercent: 4, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true },
      });
    });
  }
  if (lift) {
    $$(lift).forEach((el) => {
      el.addEventListener('pointerenter', () => gsap.to(el, { y: -6, rotate: '+=0.6', duration: 0.3, ease: 'power2.out' }));
      el.addEventListener('pointerleave', () => gsap.to(el, { y: 0, rotate: '-=0.6', duration: 0.4, ease: 'power2.out' }));
    });
  }
}

// The thousand cranes story (D-023): one scroll, loaded on first use. A door that comes into view
// starts loading it, so it opens without a wait.
export const loadStory = () => import('./crane-story.js');
export const openStory = (onClose) => loadStory().then((m) => m.openCraneStory({ page: 'landing', onClose }));

// The folded note sealed with 千: it wiggles once when it comes into view and unfolds into the
// story when tapped, then folds itself back up once the story is closed.
export function wireFoldNote(note) {
  if (!note) return;
  note.addEventListener('click', () => {
    if (note.classList.contains('is-open')) return;
    note.classList.add('is-open');
    const refold = () => setTimeout(() => note.classList.remove('is-open'), 250);
    setTimeout(() => openStory(refold).catch(refold), reduced ? 0 : 480);
  });
  new IntersectionObserver((entries, io) => {
    if (!entries[0].isIntersecting) return;
    io.disconnect();
    loadStory();
    note.classList.add('is-seen');
  }, { threshold: 0.9 }).observe(note);
}
