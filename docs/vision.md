# Vision

Where One More Fold could go. These are ideas, not promises: add freely, date them, and move one into
[decisions.md](decisions.md) and the [CHANGELOG](../CHANGELOG.md) when it gets built.

## North star

A habit tracker for people who have started over many times. It should make showing up feel like
making something (folds, cranes, a year of paper) rather than filling a spreadsheet, and treat a
missed day as a fall to get up from, never a failure.

## Ideas

### A home page for someone deciding, and the story on its own page (13 Nov 2026, from the owner)
The landing page tells the owner's story more than it shows the product. Today it runs: the hero
and "try it with these six", "Seven falls, then a spreadsheet", "The whole sheet, minus the
formulas", the owner's year so far, "Things a spreadsheet can't do", then the close. Someone who
has never heard of One More Fold has to read a life story before learning what it does for them.
- **Rebuild the home page for a potential user:** what it is in one line, what a day with it
  looks like (tick, crane, month grid), what's in it (reminders with the app closed, summaries,
  Flock: buddies and gangs, the year and the wish), that it's free with no ads or tracking, and
  how to start. Real screens, in the paper style.
- **Keep the story separate:** move "Seven falls, then a spreadsheet" and the owner's year to their
  own page (an "Our story" page, linked from the home page and the footer), alongside the cranes
  story scroll (D-023). The landing's real figures (D-016) can go with it.
- **To settle when we start:** what stays above the fold; whether "try it with these six" (the
  demo) stays on the home page; the new page's name and address.

### A month you fold into an origami (23 Oct 2026, from the owner)
As you tick habits through the month, a 3D origami model assembles in the Month view: each tick a
fold, each week a stage, the full model at month end. How full it is shows how the month went.
- Let people pick their origami from a set (crane, frog, lotus, fox, boat, butterfly), or cycle
  through them so every month gets a different one.
- At year end, a shelf of twelve models: the year at a glance, in paper.
- A perfect month could earn a special paper (gold, patterned washi).
- Builds on the existing fold engine in `src/three/crane.js`, which already folds a model in
  stages from a flat crease pattern. Each new model is a new set of triangles and fold stages.

### Reminders that arrive with the app closed (planned 27 Oct 2026)
Web Push from a job that runs every 30 minutes, plus a daily summary and a weekly recap, each
switched on or off separately. Native notifications in the phone app later. Design:
[buddies-and-notifications.md](buddies-and-notifications.md).

### Phone apps (Android and iOS)
Wrap the web app with Capacitor: same code, native notifications, home-screen widget for today's
habits.

### Accounts and sync for family and friends
Sign in with an email link or Google; the same data on phone and laptop. Plan in
[data-storage.md](data-storage.md).

### Opt-in buddies and challenges (23 Oct 2026, from the owner; planned 27 Oct 2026)
Accounts start private. Add several buddies you know in real life, by invite link (no search, no
community, no chat), and choose for each how much they see: nothing, how consistent you are, or
chosen habits by name. A buddy who sees you struggling can reach out in person. Remove a buddy at
any time. **Challenges:** a habit two people, or a group of up to ten, take on together for a
week, a month or a year, each ticking their own. Design:
[buddies-and-notifications.md](buddies-and-notifications.md).
- Later still: a family circle with one shared thousand-crane wish.

### Gangs in the summaries, and a push when the crane is done (13 Nov 2026, from the owner; later)
The two parts of gangs left for later (D-046, D-047):
- **Gangs in the daily summary:** a line per gang, such as "Run club: 4 of 5 folded today". Still
  to decide: should it name who hasn't folded yet, as the gang in Flock does, or give only the
  count? The suggestion was the count only: something you go and look at in Flock shouldn't
  arrive uninvited at night.
- **A push when the gang's crane is done:** "Run club: everyone folded today", off by default like
  the summaries. The send-reminders job would need the gang's ticks, through a function like
  `my_gangs()` but for the service role.

### Release emails, for people who ask for them (17 Nov 2026, from the owner; later)
An email to existing users when something new ships. The privacy page says email is used only to
sign in, so it has to be asked for first:
- **An opt-in:** "Email me when something new ships" in the account chit, off by default, stored
  with the account. Announced through the noren and the patch notes.
- **Sending:** Claude drafts each email from the patch notes; the owner sends it by hand to those
  who said yes, with an unsubscribe link in every email.
- **To settle when we start:** which email service (it holds the addresses, so the privacy page
  names it), and the sending domain's SPF and DKIM so it doesn't land in spam.

### Nudges between buddies (27 Oct 2026, from the owner; not in the first version)
A buddy could send a nudge when a habit isn't ticked yet. Left out for now: the other person may
already be doing it and just hasn't ticked, and repeated nudges would irritate more than help.
Buddies know each other and can reach out directly.

### Weekly and monthly goals, and habits on chosen days (23 Oct 2026, from the owner) — built 24 Oct 2026, D-013
Daily habits are short-term goals; weekly and monthly ones are the long-term goals. And some habits
only belong on certain days.
- **Habit cadence:**
  - **Daily** (today's kind).
  - **On chosen weekdays:** for example only Monday and Wednesday. The month grid shows boxes
    only on those days; other days are blank, not misses.
  - **N times a week**, any days: for example gym 3 times a week. One box per day, and the week
    counts as done at 3.
  - **Weekly task:** one thing to finish once in a week ("plan the week", "long run").
    Shown as one box per week.
  - **Monthly task:** one thing to finish once in a month ("read one book", "review finances").
    One box for the month.
- **In the UI:** a short-term / long-term split. Today's checklist shows only what's due today;
  a "This week" and "This month" strip holds the longer goals. The grid only draws boxes where a
  habit is due, so a Monday-and-Wednesday habit never looks like it failed on a Tuesday.
- **In the numbers:** "days so far" becomes "due days so far" (D-006 already counts only tracked
  days, so this extends it). Streaks count consecutive *due* days, or consecutive weeks for weekly
  goals. The goal view's default goal becomes the number of due days in the month.
- **In the data:** each habit-month gets a `cadence` and a schedule; ticks stay one row per day,
  with weekly and monthly tasks ticked on the day they're done. See
  [data-storage.md](data-storage.md), data model.
- Reminders follow the schedule: no nudge on a day the habit isn't due.

### Private names: end-to-end encryption (25 Oct 2026, from the owner) — parked 26 Oct 2026
Habit names, wishes and times encrypted in the browser before they sync, so nobody with database
access, the owner included, can read them. Until then the Privacy page says plainly that the owner
can technically reach the data and looks only on request.
- **How:** the browser's own AES-256-GCM (WebCrypto), with a key made on the device that never
  reaches the server. Encoding (Base64) or encrypting on the server with a key we hold were ruled
  out: neither stops the person who runs the service.
- **Why parked:** people use One More Fold on several devices at once, and every device needs the same
  key without the server ever having it (a recovery code, scanning a QR code from a signed-in
  device, or later passkeys). That's too much for now.
- **Costs to settle when it comes back:** a lost key and lost devices mean lost names (ticks
  survive); closed-app reminders can't name the habit unless the device decrypts them; buddies
  would need a shared key; existing names must be encrypted in place; dates of ticks stay visible.
- **Design before buddies and closed-app reminders**, since both change once names are encrypted.

### Kintsugi days
A missed day inside a long run is mended with a gold seam instead of breaking the streak, at most
once a week. Fall seven times, rise eight, as a mechanic.

### Weekly recap
A paper card every Sunday: folds made, best habit, the week's crane, ready to save or share.
Announced by the weekly recap notification ([buddies-and-notifications.md](buddies-and-notifications.md)).

### Year in folds: a recap, and years side by side (24 Oct 2026, from the owner)
A year-end recap in the spirit of Spotify Wrapped, made of paper: a short sequence of cards to tap
through in December, ending on the wish. Ideas for cards: total cranes and what that is in paper
(a stack as tall as...), the habit you folded most, the longest run and when it happened, the best
month and the hardest one you came back from, your most consistent hour, perfect days, the day of
the week you never missed. Saved as images to share, with habit names optional (privacy first).
Plus **comparisons between years**: 2027 against 2026 per habit, month by month, as two mountain
ranges laid over each other. "Fold the year" (D-017) is the first step and already shows a short
look back; the data is ready for this (habit ids stay the same across years).
- **15 Dec 2026:** the recap is now planned in [fold-your-year.md](fold-your-year.md) (D-055):
  eight cards that open crease by crease, three voices (strong, steady, quiet) and a quote bank.
  Comparisons between years stay an idea here.

### A daruma for the wish (15 Dec 2026)
On 1 January, paint one eye on a paper daruma as you write the year's wish; paint the second when
crane 1,000 is folded. It could close the recap ("Fold 2027") and fits the daruma tick style.

### A star from the jar (15 Dec 2026)
The recap's jar of perfect days stays with you. On a hard day next year, the tracker offers one:
"14 March: you folded all six." Last year's wins, kept for when they're needed.

### Charts you can touch (17 Dec 2026, from the owner)
The charts are pictures today: you look at them and that's all. They should answer when you reach
for them, wherever we draw one. Two to start with.

**The mountains, on the Year page and on Fold the year.** Point at a month and its mountain lifts
off the page a little, like a card picked up from the table. A stroke draws itself around its edge,
and a small label gives the month's name, its percentage and what you did that month ("October, 82%
of its days, 143 folds").

**The Daily score on the Month page.**
- **Hover:** the same idea, a day at a time. The day under the pointer is marked on the hill, with
  its date and score.
- **Drag today's dot back:** the dot on today (white in Dark, ink on the lighter papers) becomes a
  handle. On 17 December the hill runs from the 1st to the 17th. Pull the dot back and the hill
  rolls up behind it, so at the 9th only the 1st to the 9th is left. Let go and it draws itself
  forward again from the 9th to today.

To keep in mind when building:
- **Percentages say what they count (D-006).** The label follows the Days, Goal or Both choice.
  Fold the year always shows days.
- **No hover on phones.** A tap lifts a mountain or marks a day, and a tap elsewhere puts it back.
  Dragging the dot sideways must not stop the page scrolling up and down, and the dot is small,
  so it needs a much bigger invisible area to grab.
- **Keyboard and screen readers:** arrow keys move from month to month and day to day, and each one
  is read out. Fold the year's mountains are hidden from screen readers today, so they need names.
- **Reduced motion:** no lift and no redraw. The stroke and the label simply appear, and the hill
  is simply back when the dot is let go.
- **The mountains overlap**, so choose the month by its twelfth of the width, not by the shape under
  the pointer. Otherwise a tall month steals its neighbour's hover.
- **The mountain drawings are stretched to fit**, which would stretch a stroke or text drawn inside
  them. Use a stroke that doesn't scale, and make the label HTML on top.
- **Uncover the hill, don't redraw it:** hide the part past the dot with a clip. It moves
  smoothly between days, and the torn edge stays exactly as it was.
- **The days under the Daily score don't line up with the hill:** 1, 5, 10 and so on are spaced
  evenly, so 5 sits a little right of day 5. Nobody notices in a picture, but they would while
  dragging. Fix it first.
- The same views draw a buddy's Month and Year (D-052), so they get this too, read-only as now.
- Months not reached yet stay dashed outlines: no lift, no 0%.

**Decided (17 Dec 2026):**
- **Only the current month has a dot to drag.** A finished month has no dot, as now; it still
  answers to hover.
- **The other charts get something of their own**, not necessarily the lift or the drag: the weeks,
  the habit bars, the rings, the recap's day calendar, and the charts on the home page and Our
  story. What each one does is still open. Some starting points: a week's bar fills again and
  shows its dates, a ring winds round to its figure, a calendar square turns up its corner to
  show the day.

### Wish at 1,000
When crane 1,000 is folded, the wish written on the Habits page is revealed on a big paper scroll.

### A quote for the day (27 Oct 2026, from the owner)
A motivating quote, phrase or statement on the tracker, each with a small picture of what it
stands for, in paper art or pixel art.
- **A finite, hand-picked list.** The words already in D-015 are a natural start: "thoughts become
  things", "one bite at a time", "to lose patience is to lose the battle", *Make Your Bed*,
  *Ikigai*, "fall seven, rise eight".
- **Your own words too:** people can add quotes they believe in, the ones that work for them.
- **To decide later:** a new quote each visit, or one per day (a quote of the day); where it sits
  on the page; paper art or pixel art, or both.
- **15 Dec 2026:** Pulkit's own collection is sorted into the quote bank in
  [fold-your-year.md](fold-your-year.md), with attributions checked. One way to show a daily
  quote: an omikuji, a folded paper fortune drawn once a day, with the quote inside.

### Tick styles: more than boxes (11 Nov 2026, from the owner)
A person looked at the month grid and asked "what is this, so many boxes? I want to get rid of
them." So: a choice of how a tick looks and feels, with two or three styles besides the box, picked
in the account chit next to Paper.
- **Kyudo (the owner's idea):** each empty day is a small black-and-white target (a mato, from
  Japanese archery). Over a target the pointer becomes an arrow; a click looses it, the arrow flies
  in and lands, and the target fills with the habit's colour.
- **Hanko:** an empty day is a faint dotted circle; a tick stamps a seal in the habit's colour,
  tilted a little differently each time, like a real stamp. It pairs with the hanko of Flock (D-044).
- **Daruma:** each empty day is a daruma's blank eye; a tick paints it in. The daruma is the doll of
  "fall seven times, rise eight", so this one carries the whole idea of One More Fold.
- **Fold:** a flat square of washi; a tick folds its corner over (or into a tiny crane), the most
  literal "every tick is a fold".

The complaint is partly about how many there are, not only their shape, so pair the styles with a
**quiet grid** option: days to come drawn as faint dots rather than boxes, or hidden; rest days
blank; only the days so far fully drawn. That halves what's on screen early in a month, whatever
the style.

To keep in mind when building:
- the box stays the default, and the style is per device, like Paper;
- every style works with a keyboard and a screen reader exactly as the box does (a button with
  aria-pressed); the arrow cursor is decoration, and on touch, where there's no pointer, the arrow
  flies in from the edge;
- with reduced motion, nothing flies: the target, seal or eye simply fills;
- empty states still need 3:1 contrast in Light, Warm and Dark;
- animate only the tapped cell, so a month of 30 habits stays smooth;
- a custom cursor as an SVG data URI is allowed by the current CSP (`img-src data:`).

### Groups of habits (17 Nov 2026, from the owner; later)
The owner trains on a different thing each day: Gym on Monday and Friday, Easy runs on Wednesday
and Thursday, a PR run on Saturday, a walk on Sunday. That's four rows in the grid, each mostly
rest-day dots, for what is really one habit, "train every day". The idea: put them under one parent,
**Training**, shown collapsed as one row. Ticking a child fills the parent's day; only the children
are counted.

**Worth doing, but only as a way of showing habits, not as a new kind of habit.**
- **The case for it:** schedules that take turns are common (gym and runs, a language course and
  its review day, DSA and system design). Four sparse rows are noisier than one full one, and the
  same complaint as the tick styles above: too many boxes.
- **What makes it a bad idea if built as a real parent:** a parent with its own ticks, goal or
  streak would touch everything that counts. Daily scores and cranes would count the day twice,
  "% due" would need a new meaning, and gangs, buddy sharing, private habits, reminders, backups
  and sync all work per habit and would each need rules for parents. That's a lot of risk for a
  tidier grid.
- **The light version:** a group is only a label on habits (a name and an order, per month, like
  the Habits page's order), and only the grid uses it.
  - **Collapsed:** one row. A day's cell is the habit due that day, ticked or not; days nothing is
    due are rest dots. Its figures add up the children's ("8 of 13 due") and say so (D-006).
  - **Ticking on the collapsed row** works when exactly one child is due that day, which is every
    day in the owner's case. When two or none are due, a tap opens the group instead, so there's
    never a guess about which habit was ticked.
  - **Everything else stays per habit:** stats, cranes, runs, reminders (Gym still at 19:00), the
    Today panel, gangs (the Sunday walk stays a gang habit inside the group), buddies and privacy.
  - **Expanded:** the children as they are now, with the group's name as a small header.
- **To decide when building:** whether a group's run counts days any child was done (the "train
  every day" run, which is the point for the owner), and whether groups also tidy the Today panel.

### Habit templates
Start a new month or a new person from a template: "morning routine", "DSA prep", "language".
