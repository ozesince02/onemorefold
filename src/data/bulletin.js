// The noren (D-040, D-058): a shop curtain under the landing page's header, hung for news and taken
// down after. In Japan a shop puts a noren out when it's open and changes it for occasions; this
// one is for occasions only, so most of the year there is none. Edit this file only.
//
// Every notice that's switched on and not past its last day hangs for a few seconds, then the next,
// in this order. Closing the noren lasts one visit. Each notice has:
//
//   show     false takes it down everywhere.
//   id       a simple name for the notice (letters, numbers, hyphens).
//   until    the last day it hangs (YYYY-MM-DD, inclusive, by the reader's own clock). Required: a
//            notice without one never hangs. What is always true belongs in the page, not here.
//   panels   one to three short phrases, one per strip of cloth (about 24 characters each).
//   link     optional { text, href }, on a strip of its own; href names one of the site's own pages.
// Fixed text written here, escaped when shown; nothing comes from storage or the address bar.

export const NOTICES = [
  {
    // Until the recap's tab closes (RECAP_CLOSES in src/config.js). It links to the patch notes, not
    // the tracker: someone new has no year to open yet.
    show: true,
    id: 'fold-your-2026',
    until: '2027-01-07',
    label: 'News from the folding table',
    panels: ['Fold your 2026', 'Your year in eight cards'],
    link: { text: "See what's new", href: 'patch-notes' },
  },
];
