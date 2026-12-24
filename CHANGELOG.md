# Changelog

What changed, for people using the app. Why it changed lives in [docs/decisions.md](docs/decisions.md).
Dates are when the work landed.

## Unreleased

### Added
- **A courtyard for your wish.** Every year now has a deepmala, the lamp tower that stands in the
  courtyards of temples in Maharashtra and Goa. Writing the year's wish lights the lamp at its foot,
  and every twentieth crane lights one more. The more lamps are lit, the more of the courtyard you can
  see. There is a small one under Today's crane and a big one on the Year page, and past years keep
  theirs.

### Changed
- On the Year page the wish stands beside the mountains, with the year's four figures under them.
- The yellow bar under Today's crane made room for the courtyard.
- Development tooling: a newer Wrangler, without the two pinned packages it used to need.

## 0.24.0 — 21 December 2026

### Added
- **Charts you can touch.** Point at a month on the Year page, or on Fold the year, and its mountain
  lifts off the page with its name, its percentage and its folds. On the Daily score, point at a day
  for its date and score. This month's hill has a dot on today: drag it back and the hill rolls up
  behind it, let go and it draws itself forward again. Tap on a phone, or use the arrow keys.

### Changed
- The Daily score is taller on phones, and the days under it now sit exactly under their place on
  the hill.

## 0.23.2 — 17 December 2026

### Changed
- **The curtain on the front page is back under the header,** where you can see it, and slimmer. It
  now hangs only when there's news, and comes down by itself: until 7 January it tells you about
  Fold your year. The rest of the time the page opens on its headline.

### Fixed
- "Next on the folding table" no longer promises the year in folds. It's here.

## 0.23.1 — 17 December 2026

### Added
- **Keep your cards.** A download button beside the close button in Fold your year saves the card
  you're on as an image the size of a phone story (1080 by 1920), in your paper, with the
  wordmark at the foot. It's made on your device and stays there.

## 0.23.0 — 16 December 2026

### Changed
- **A new home page.** It now says what One More Fold does for you: the six habits to fold a crane
  with, then the month on one sheet, reminders with the app closed, buddies and gangs, the year and
  the wish, and what happens to your data. Everything on it is an example, not anyone's real habits.

### Added
- **Fold your year.** From 15 December to 7 January a new tab next to Flock opens your year as a
  story, eight paper cards turned over one crease at a time: the days you showed up, the habit
  that stuck, your longest run, every fall and every time you got up, your perfect days, your
  rhythm, and the wish. After the first week of January it lives on that year's Year page, so
  every past year keeps its recap.
- **Our story** (onemorefold.com/our-story): why One More Fold exists, oze's old spreadsheet and
  real numbers, and why a thousand cranes. It used to be the home page.

### Fixed
- On phones the tracker no longer scrolls sideways once you have a hundred cranes or more: the top
  bar keeps the crane mark without the name, as it already did on the narrowest phones.
- The tracker's top bar fits on one line on tablets again: the crane count no longer wraps and the
  page no longer scrolls sideways.
- Close buttons show a drawn ✕ instead of a text character, so it looks the same on every device.
- On the home page, the タダ sound effect no longer covers "Free, private, and yours."
- The red sun on the home page is a plain disc, without rays behind it.
- The home page is calmer: drawn app pieces lie flat instead of tilting, the type sizes are fewer,
  the notice curtain hangs above the footer instead of over the headline, and a photo of crane
  strings in Kyoto sits beside the buddies and gangs.
- On Our story, oze's closing quote is sized as a quotation, two lines on a phone, and the picture
  credits wrap at a readable width.

## 0.22.0 — 2 December 2026

### Changed
- **A buddy's page is their Month and Year.** Open a buddy and switch between their Month and Year
  tabs, exactly as they see their own, to look at but not tick. Times and wishes stay theirs.
- **Two choices per buddy:** "Just buddies" or "My month and year", with a "Habit names" box that
  decides whether they see your habit names or "Habit 1", "Habit 2". Private habits still never
  show.
- **Everyone sharing before moved up** to "My month and year": "My habits" with names, "How I'm
  doing" without. If that's more than you want a buddy to see, choose "Just buddies" on their page.

### Removed
- The per-buddy habit picker and "Day by day too": a buddy now sees all but your private habits.

## 0.21.1 — 17 November 2026

### Fixed
- **"Next on the folding table" is up to date.** The landing page and the patch notes no longer
  promise buddies, gangs, closed-app reminders and the daily summary, which have all arrived. Next:
  gangs in the daily summary, tick styles, a year in folds and phone apps.

## 0.21.0 — 17 November 2026

### Changed
- **Flock is two lists.** Your gangs and your buddies, side by side, each a slip that says how it
  stands at a glance: how many in a gang folded today, a buddy's last 7 days and their trend. The
  shelves of scrolls are gone.
- **A page for every gang: a sugoroku board.** The gang's whole run is a paper board game you walk
  together, a square a day. Everyone folded and the square gets the gang's crane; some folded and
  it shows who; the piece stands on today. Nobody is ever sent back. Today's crane, the members and
  the gang's settings sit beside it.
- **A page for every buddy,** with their figures and, if they share their days, their month the way
  your own Month tab shows it, read-only, with earlier months a tap away.

### Added
- **"Day by day too".** At "My habits", you can let a buddy see which days you ticked the habits
  you picked. It's off until you turn it on, and choosing "My habits" never turns it on by itself.

## 0.20.2 — 13 November 2026

### Fixed
- **Flock's shelves keep their height.** Opening a scroll no longer stretches its roll and the
  whole shelf. The paper lays its contents out sideways, in sections side by side, and when there's
  more than the shelf has room for, it scrolls sideways inside, the scroll unrolling further.

## 0.20.1 — 13 November 2026

### Fixed
- **Goals, start days and times save every change.** Clicking the arrows on one habit's goal and
  then another's lost the second change: saving the first redrew the page under the second. Every
  step now saves at once, and the page waits to redraw until you've left those fields, so the
  time picker also stays open while you set it.

## 0.20.0 — 13 November 2026

### Added
- **Reorder habits** (D-049): a button on the Habits page switches to just the names, in order.
  Drag them into place (by the grip on a phone), or use the arrows. "Done" goes back. The up and
  down buttons on each habit's editor are gone.

## 0.19.1 — 13 November 2026

### Fixed
- **Changing a habit's time works again.** The time picker closed after every single step (the
  hour, the minutes or AM/PM), so moving a habit from 3 PM to 7 AM took many tries. The time, the
  goal, the start day and "times a week" now save once, when you leave the field or press Enter.

## 0.19.0 — 13 November 2026

### Changed
- **Flock is a room of shelves** (D-048).
  - **The scrolls:** each gang and each buddy is a big rolled scroll standing on a wooden shelf,
    a little crooked, with its name down the front and a seal saying how today stands.
  - **Opening one:** tap it and it unrolls where it stands, pushing the others to the end of the
    shelf.
  - **No room?** It's pulled out and opened on its own.
  - **Blank scrolls** at the end of each shelf start a gang or hand over your card.

## 0.18.0 — 13 November 2026

### Added
- **When a gang ends** (D-047):
  - **A certificate:** its card turns into one, with the days everyone folded and each member's
    seal and figures.
  - **Keep it on your Year:** it goes into a new stamp book on the Year view, a page per gang.
  - **Fold it again:** starts the same habit as a new gang, ready for new cards.

### Changed
- The noren on the front page now announces Flock (buddies and gangs), linking straight to it,
  and takes turns with "free for everyone". The reminders notice has come down.

### Fixed
- **Flock, tidied up.**
  - **The gang mark** beside a habit is a light outlined pill, centred, sitting close to the name.
  - **Name cards** fit what they hold, and their figures no longer wrap mid-phrase. A code of four
    or five letters fits its seal.
  - **A gang** is a sheet like a name card, folds our own crane, and uses the whole width.
  - **"Start a gang"** is a tile beside your gangs, like "Hand over your card".
  - **Both crane notes** sit in their own panels.

## 0.17.0 — 12 November 2026

### Added
- **Gangs** in Flock (D-046): a habit two to ten people take on together, each ticking their own.
  - **Starting one:** from Flock, or "Fold it with friends" on any habit. Pick a schedule and a
    week to 90 days.
  - **Joining:** hand out a one-time card. Joining adds the habit to your tracker.
  - **Each gang shows:**
    - today's crane, folded one fold per member, with who hasn't folded yet;
    - a banner of the last week's hanko stamps;
    - each member's figures so far.
  - **Members see** each other's ticks on that habit and nothing else. A gang's habit wears a small
    "gang" mark in the tracker.
  - **The person running it** can rename it, make it longer and remove people. Leaving keeps the
    habit and its ticks yours.

### Changed
- Card links are checked by the database from their secret, rather than from a hash the browser
  sends.

## 0.16.0 — 11 November 2026

### Added
- **Flock**, a fourth tab, and **buddies** in it (D-044, D-045):
  - **Your card:** a user tag like oze#1000, with its code drawn as a hanko seal. Nobody can search
    for it.
  - **Adding a buddy:** hand over your card as a one-time link (good for 7 days); they open it,
    choose what you'll see of them, and swap cards.
  - **What each buddy sees:** for each one, you choose "Just buddies", "How I'm doing" (totals over
    7 and 30 days, the trend, your longest run) or "My habits" (plus the habits you pick).
  - **Private habits:** a habit marked private on the Habits page is never shown to anyone.
  - **Removing:** either of you can remove the other at any time, and from then on neither sees
    anything.
  - **Why buddies?** A crane note explains it.

## 0.15.0 — 4 November 2026

### Changed
- **Reminders with the app closed are on by default** where they can be: on a signed-in device that
  has already allowed One More Fold's notifications, they switch on by themselves (with a note
  saying so), and stay off once you turn them off there. Everywhere else, a slip in the tracker
  offers them in one tap, with "Remind me in 3 days". Daily summaries and weekly recaps still wait
  for you to choose them. (D-043)
- The noren on the front page now takes turns between its notices (closed-app reminders until 24
  November, and "free for everyone"), changing every few seconds and pausing while you point at
  it. Closing it lasts for that visit; it hangs again the next time. (D-040, D-043)

### Fixed
- The "daily summary" and "weekly recap" boxes now fill with red when ticked, in every paper; before,
  a ticked box looked almost the same as an empty one. Empty reminder boxes get a thin outline.

## 0.14.0 — 3 November 2026

### Added
- **A daily summary and a weekly recap, with the app closed.** Under Habits → Reminders, on a
  device that gets reminders with One More Fold closed: a summary each evening ("Today: 4 of 6
  folded", your best run still going, a kind word) and a recap on Sundays (the week's folds
  against the week before, perfect days, the habit you folded most). Each is its own switch, off
  until you turn it on, at a time you choose between 17:00 and 23:30. (D-042)

### Fixed
- **Due on the month grid now shows what's left:** the habit's goal minus what's done this month
  (a goal of 20 with one fold shows 19). It used to show how many days had been due so far, which
  read as almost nothing early in the month. (D-041)
- **Days percentages count today from the start of the day.** Six daily habits on the 2nd now read
  "7 of 12", not "7 of 8": today's unticked habits are part of what's due. A day that isn't over
  still never breaks a run. (D-041)

## 0.13.0 — 1 November 2026

### Added
- **Done and Later, right on the reminder.** A reminder that arrives with One More Fold closed now
  has two buttons: Done ticks the habit for today without opening anything, and Later sends the
  reminder once more on the next round (up to three times) if it isn't done by then. Not on
  iPhone and iPad, where Safari doesn't show buttons on notifications: tap to open instead. (D-039)
- **A noren on the front page:** a little shop curtain under the header saying One More Fold is
  free for everyone, with no ads and no tracking. Close it with ✕; it comes back only when there's
  a new message. It can carry other news later. (D-040)
- **Link previews:** sharing onemorefold.com on X, LinkedIn, WhatsApp or Slack now shows a paper
  card with the crane, the name and "Free · no ads · no tracking". (D-040)

## 0.12.1 — 30 October 2026

### Fixed
- The big "onemorefold" at the foot of the landing page ran off the right edge (it was sized for
  the shorter "eightfold"). It now fits the page at any width.

## 0.12.0 — 30 October 2026

### Changed
- **Eightfold is now One More Fold.** "Eightfold" is shared by several large companies, so people
  searching for the tracker found them instead; the new name matches the address, onemorefold.com.
  The story stays: fall seven, rise eight, always one more fold. Saved folds, accounts, reminders
  and backups carry on unchanged. Backups are now saved as `onemorefold-backup-....json`. (D-038)

## 0.11.0 — 28 October 2026

### Added
- **Reminders with Eightfold closed.** Signed in, turn them on for each device under Habits →
  Reminders: a notification arrives up to 30 minutes before each habit's time, even when no
  Eightfold tab is open. On iPhone and iPad, from Eightfold added to the Home Screen. Signing out
  stops them on that device. (D-028; setup: docs/push-setup.md)
- Eightfold can be added to the Home Screen as an app (a web app manifest).

### Changed
- The checks run on an invented example year instead of oze's own log. The log stays, renamed
  `story.js`, for the landing page's story, and is kept out of the open-source licence. (D-036)
- The Privacy page says what closed-app reminders keep and that the browser's push service
  delivers them, encrypted.

### Fixed
- In Dark (and slightly in Warm), the tracker's "This month", "Daily score" and "Weeks" cards
  had dark text on a dark card. A landing-page rule for coloured zine panels was also matching the
  tracker's panels. (D-033)

### Tooling
- Docs come in two sets: public ones in git, and the owner's private ones (open security
  weaknesses, personal notes) in a `private/` folder that git ignores. (D-037)
- **`.env` is no longer in git.** It only ever held public values, but no env file belongs in the
  repository. `.env.example` lists the settings; Cloudflare and GitHub provide them to the builds
  as variables. (D-035)
- Work now reaches the live site in two steps: into `preview` first, then from `preview` into
  `main`. GitHub rulesets and a new CI check enforce it; only the owner can push to `main`
  directly. (D-034)
- The `preview` branch gets its own preview site on Cloudflare (Worker Previews), so changes can
  be tried before they go live. Other branches don't make one. (D-034)

### Docs
- Eightfold is open source under the MIT licence. The name and branding aren't part of it. (D-036)
- A new README, a contributing guide with the rules every change follows, a security policy for
  reporting problems privately, and a pull request template.

## 0.10.0 — 28 October 2026

### Added
- **Light, warm and dark papers.** Choose under **Paper** in the account chit: Auto (follows your
  device, the default), Light, Warm (sepia, with less blue, for the evening) or Dark (black washi
  for the night). Every page follows it, including the crane note and the patch notes; the choice
  is kept on this device. (D-033)

### Changed
- Colours now come from role tokens that each theme fills in, and `npm run check` checks contrast
  in all three themes and fails on stray colours. In light mode nothing should look different.

## 0.9.0 — 28 October 2026

### Added
- **Patch notes**, at /patch-notes: what's new in each version, in plain and slightly silly words,
  linked from the landing page's footer and the account chit, which marks a patch you haven't
  read yet. (D-032)
- **Crane notes**, the app's way of explaining itself: tap the little crane by a feature and a paper
  crane flies in and unfolds into a note from oze on why it exists, then folds back up and flies
  away. The first one is on the patch notes page. (D-031)

### Docs
- The plan for buddies, buddy and gang challenges, user tags, the crane note, and notifications
  with the app closed (reminders, a daily summary, a weekly recap) is agreed (D-028 to D-031).
  Nothing is built yet.
- End-to-end encryption of habit names is written up as a parked idea in the vision, with why it
  waits (one key on several devices at once).

## 0.8.0 — 25 October 2026

### Added
- **Privacy and Terms pages**, in plain words, linked from the footer and the account menu. Signing
  in now says that it means agreeing to them. (D-026)
- **Delete my account**, in the account chit: removes your account and every habit, fold and wish
  in it, from the servers and from this browser, after a confirmation with "Save a backup first".
  (D-025)
- **Sign out and remove your folds from this browser**, for a shared computer. Your folds stay in
  your account; if some changes haven't reached it yet, you're asked first.

### Changed
- **The fonts come from Eightfold itself**, not Google Fonts, so no other company sees your visits.
  The security policy no longer allows any third-party style or font origin. (D-027)

## 0.7.0 — 24 October 2026

### Changed
- Landing page: the demo is "Try it with these six", and "Your day, in order" describes the
  feature for everyone rather than the sheet's habit names. "Streaks that survive the 1st" is now
  "Habits on your schedule" (chosen days, times a week, weekly, monthly); the zine's streaks panel
  says that a run keeps counting past the 1st.
- **The landing page speaks to new visitors.** Sections sit closer together; the "What it keeps"
  cards now fit on screen while they slide. Numbers are labelled as an example from oze's own sheet
  (1 January to 22 October 2026) and habit names are everyday ones. New closing words, and a
  footer with the author's name, email and GitHub. (D-021)
- **A new visitor's tracker starts empty**, instead of showing the sheet's habits. "Reset to the
  sheet" is gone. The landing page still tells the sheet's story. (D-016, D-020)
- The backup reminder stops while you're signed in and synced.
- The landing page's "Try it with today's six" now uses six generic tasks (make your bed, walk outside,
  read ten pages...) instead of real habits. (D-016)
- The tracker opens months from your first month of habits up to next month, and the arrows stop
  at those ends. Looking at a month no longer saves an empty copy of it; it's saved once you change
  something. (D-017)

### Fixed
- **Deploying to Cloudflare works.** A `wrangler.jsonc` tells Cloudflare to serve the built site
  instead of guessing from the Vite config (which failed). The tracker lives at `/app`; old
  `/app.html` links still work. (D-014)
- Development tooling uses a patched `undici` (a dependency of Wrangler) after new security
  advisories. Nothing visitors download changed.

### Added
- **Why a thousand cranes?** The story behind the name, on a paper scroll: the crane, senbazuru,
  the 1797 folding book, Sadako Sasaki, "fall seven, rise eight", and how Eightfold folds. Open it
  from the folded note on the landing page's wish card, from the crane once you've ticked the six,
  or from "Why 1,000?" in the tracker. (D-023)
- **Your account, in the corner.** A crumpled paper ball in the header of every page: tap it to
  sign in, or to keep going on this device only. Signed in, it's folded flat with your initial and
  shows whether your folds are saved. (D-022)
- **Sign in and sync.** Sign in with Google or an emailed link from the Account panel on the
  Habits page, and your folds are saved to your account and reach your other devices. Changes made
  offline sync when you're back. Optional: signed out, everything works as before. (D-019, D-020)
- A not-found page in the paper style.
- **Fold the year.** In December and January a slip offers a look back at the year (cranes,
  perfect days, best month, longest run, most-folded habit), lets you choose which habits come into
  January, and asks for next year's wish. (D-017)
- **A wish for each year.** Crane 1,000 of 2027 can be for something new; the year view shows each
  year's wish. Your current wish stays with 2026. (D-017)

### Docs
- D-018: the accounts database (tables, limits and row-level security), ready to run in Supabase.
  Nothing changes in the app yet.
- D-015: the product keeps the name **Eightfold**; onemorefold.com is its address. Eightfold is
  one more fold after seven: "fall seven, rise eight".
- D-016: what personal data is public for now, and the accepted risk of a public repository.

## 0.6.0 — 24 October 2026

### Added
- **Habit schedules.** A habit can repeat every day, on chosen days (say Monday and Wednesday),
  a number of times a week, once a week, or once a month. Set it under Habits → Repeats; the goal
  updates to match. (D-013)
  - The month grid only puts boxes on days a habit is due; other days show a quiet dot and are
    never counted as misses.
  - Today shows what's due today, then **This week** and **This month** strips with progress like
    "1 of 3 this week".
  - Percentages, goals and runs count in the habit's own units: days, weeks or months.
  - Reminders skip rest days and stop once a weekly or monthly goal is met.
- Arrow keys in the grid hop over rest days.

### Changed
- In the Days view the grid's columns are now "Due" and "% due", since a weekly habit is counted in weeks.

### Fixed
- On phones, the habit editor squeezed Time and From day into a 40px column; it now uses three even columns.

### Docs
- `main` now changes only through pull requests ([CLAUDE.md](CLAUDE.md), D-010).

### Tooling
- GitHub Actions CI ([.github/workflows/ci.yml](.github/workflows/ci.yml)) runs `npm ci`, `npm run check`,
  `npm run build` and `npm audit` on every pull request and every push to `main`. Read-only
  permissions; actions pinned to commit SHAs.

## 0.5.0 — 24 October 2026

### Added
- **Your data is safer in the browser.** After your first tick of a visit, Eightfold asks the
  browser to keep its data permanently; the Backup panel shows whether it's protected and when you
  last saved a backup.
- **Weekly backup nudge:** a slip at the top of the month after 7 days without a backup, with
  "Remind me tomorrow". It disappears once accounts and sync exist. (D-012)
- If the browser ever refuses to save a change, you're told straight away.

### Security
- Backups are checked field by field before loading; a damaged or crafted file is refused with a
  plain reason and nothing changes. Stored data gets the same checks every time the app opens, and
  data that can't be read is kept aside instead of deleted.
- Habit names on the landing page are now escaped, so text in a name can never run as code.
- Security headers and a strict Content-Security-Policy for the hosted site (`public/_headers`).
- Links that act on a reminder only work for a reminder that actually fired.
- Development tools upgraded (Vite 8, sharp 0.35): `npm audit` reports 0 vulnerabilities.
- New [docs/security.md](docs/security.md) with the threat model, rules and audit log;
  `npm run check` now includes 25 hostile-data checks.

### Docs
- Branch conventions and the security-first rule in [CLAUDE.md](CLAUDE.md) (D-010, D-011).
- Accounts and cloud data decided (D-008, now accepted): Google and email-link sign-in, private
  accounts with opt-in buddies later, Cloudflare Pages hosting with Supabase in Mumbai.
  Details in [docs/data-storage.md](docs/data-storage.md).
- New ideas in [docs/vision.md](docs/vision.md): opt-in buddies, and weekly and monthly goals with
  habits on chosen days. The proposed schema leaves room for those schedules.

## 0.4.0 — 23 October 2026

### Added
- **Days, Goal or Both.** A switch on the Month and Year pages chooses how percentages are read:
  ticks against the days so far, against each habit's goal, or the two side by side. Days is the
  default; change it with "Make default" or on the Habits page. (D-006)
- Every percentage now says what it counts, for example "13 of 30 days" or "13 of 20 goal days".
- Docs: this changelog, [decisions](docs/decisions.md), the [design system](docs/design.md),
  the [data storage study](docs/data-storage.md) and the [vision](docs/vision.md).

### Changed
- This month's success rate counts only the days so far. Today counts once it's ticked.
- A month's goal total counts each habit at most at its goal.

### Fixed
- September's gym read 65% with no hint that it was against a 20-day goal, not 30 days.

## 0.3.0 — 23 October 2026

### Changed
- **Renamed to Eightfold** (was the working name Orizuru). New hero line, "Fall seven, rise eight",
  and the story behind the name in the Why section. (D-009)
- Data saved under the old name is picked up automatically.
- The project now lives in its own folder on the Desktop.

## 0.2.0 — 23 October 2026

### Added
- **Reminders** at each habit's time: system notifications with Done and "In 10 minutes" buttons,
  or a paper note on the page. Choose how early, and which habits. (D-007)
- "Next nudge" line under Today.

### Fixed
- Ticking a square no longer scrolls the month grid back to the 1st.

## 0.1.0 — 23 October 2026

### Added
- Landing page: the crane that folds as you tick today's habits, the story, the feature zine,
  the year as paper mountains, what's new.
- Tracker: the month grid with goals and streaks, today's checklist, daily and weekly scores,
  top habits, your day in order, the year view, a habit editor, the 1,000-crane wish, JSON backup.
- January to October 2026 imported from the Google Sheet.
