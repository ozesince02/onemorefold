// Patch notes (D-032): what's new in each version, for people using One More Fold. User-facing only,
// Older patches say Eightfold, the name at the time (D-038).
// newest first; the technical record stays in CHANGELOG.md. Fixed text written here, rendered with
// esc(). The first patch is the newest, and the account chit marks it until it's been read.
// Voice: warm and a little silly, but the design rules still hold (sentence case, no exclamation
// marks outside katakana stickers, every number says what it counts).

export const PATCHES = [
  {
    version: '0.24',
    date: '2026-12-21',
    title: 'Charts that answer back',
    sticker: 'クルクル',
    notes: [
      ['Pick up a mountain.', 'On the Year page, point at a month (or tap it, on a phone) and its mountain lifts off the table to tell you how it went: the share of its days you folded, and how many folds that made.'],
      ['Ask any day.', 'Point at a day on the Daily score for its date and how many of its habits you folded. Arrow keys work too, for the keyboard people.'],
      ['Roll the month back.', 'Today wears a small dot on the hill. Drag it back and the hill rolls up behind it like a scroll; let go and it unrolls all the way to today. It changes nothing. It is just nice.'],
    ],
  },
  {
    version: '0.23.2',
    date: '2026-12-17',
    title: 'The curtain goes back up',
    sticker: 'ヒラリ',
    notes: [
      ['News at the door again.', 'We had moved the little curtain to the very bottom of the front page, where it told its news to the footer. It is back under the header, and slimmer.'],
      ['Only when there is news.', 'Each notice now has a last day and comes down by itself. Until 7 January it is about Fold your year: if you have folded a crane this year, the tab next to Flock opens yours.'],
    ],
  },
  {
    version: '0.23.1',
    date: '2026-12-17',
    title: 'Keep the cards',
    sticker: 'パシャ',
    notes: [
      ['Take your year with you.', 'In Fold your year, the new button next to the cross saves the card you are on as a picture, story-sized for your phone, in your own paper. Fridge, lock screen, group chat: we don\'t judge.'],
      ['It stays yours.', 'The picture is made on your phone or computer and saved there. Nothing gets uploaded, not even to us.'],
    ],
  },
  {
    version: '0.23',
    date: '2026-12-16',
    title: 'Your year, folded',
    sticker: 'パタパタ',
    notes: [
      ['Fold your year.', 'Until 7 January there is a new tab next to Flock with a small red square on it. Tap it and your year opens as eight paper cards, one crease at a time: the days you showed up, the habit that stuck, every fall and every time you got up, and the wish. Nobody needs a perfect year, and the cards say so.'],
      ['It stays after the party.', 'After the first week of January the tab goes home to that year\'s Year page, so every year you fold keeps its recap.'],
      ['A new front door.', 'The home page now says what One More Fold does before it tells stories, and the story moved to its own page, Our story. It still has the spreadsheet.'],
      ['Phones, straightened.', 'With a hundred cranes or more the top bar used to push the whole page sideways. It now keeps just the crane, which never needed a name tag anyway.'],
    ],
  },
  {
    version: '0.22',
    date: '2026-12-02',
    title: 'Look over a buddy’s shoulder',
    sticker: 'ノゾキ',
    notes: [
      ['A buddy is their Month and Year.', 'Open a buddy and flip between their Month and Year tabs, the same pages they see. You can look, but no ticking for them, however tempting.'],
      ['Two choices, one box.', '"Just buddies" or "My month and year", plus a Habit names box. Leave it off and they see Habit 1, Habit 2, like a spy novel with very boring code names.'],
      ['Heads up: sharing moved up.', 'If you shared "How I\'m doing" or "My habits" before, buddies now see your month and year (names hidden if you only shared totals). Too much? Pick "Just buddies" on their page. Private habits still never show.'],
      ['Tidier inside.', 'Old cards that were used or ran out are swept away now, as promised, and a pile of code nobody used went in the recycling.'],
    ],
  },
  {
    version: '0.21',
    date: '2026-11-17',
    title: 'Roll the dice (there are no dice)',
    sticker: 'スゴロク',
    notes: [
      ['Flock, tidied.', 'Your gangs and your buddies are two simple lists now, each one telling you at a glance how it stands. The shelves have gone back to the furniture shop.'],
      ['Every gang gets a board game.', 'Open a gang and its whole run is a paper sugoroku board you walk together, a square a day. Everyone folds and the square gets a crane. Nobody is ever sent back to the start, because this is a nice board game.'],
      ['Every buddy gets a page,', 'with how they are doing and, if they say so, their month the way their own Month tab shows it. Look, but no ticking for them.'],
      ['Day by day, only if you say so.', 'At "My habits" you can now let a buddy see which days you ticked the habits you picked. It stays off until you turn it on.'],
    ],
  },
  {
    version: '0.20.2',
    date: '2026-11-13',
    title: 'Scrolls that know their place',
    sticker: 'ヨコ',
    notes: [
      ['The shelves stay put.', "Opening a scroll used to make it, and the whole shelf, grow taller. Now everything keeps its height and the scroll unrolls sideways, the way scrolls have done for a thousand years."],
      ['Room for more.', 'A busy gang or buddy lays out side by side on the paper, and scrolls sideways if there is even more.'],
    ],
  },
  {
    version: '0.20.1',
    date: '2026-11-13',
    title: 'Every click counts',
    sticker: 'ナオッタ',
    notes: [
      ['Goals and start days stick.', "Nudging the arrows on one habit, then another, used to lose the second nudge. Now every click is saved the moment you make it."],
      ['The time picker stays put', "while you choose the hour, the minutes and AM or PM. Really, this time."],
    ],
  },
  {
    version: '0.20',
    date: '2026-11-13',
    title: 'Habits, in the order you like',
    sticker: 'ナラベル',
    notes: [
      ['Reorder habits.', "A new button on the Habits page tidies everything away except the names. Drag them into the order you want, then tap Done. No more pressing up seventeen times."],
      ['Phone-friendly.', 'On a phone, drag by the little grip on the left, so the list still scrolls when you swipe.'],
      ['Arrows too.', 'Prefer a keyboard? The arrows beside each name move it one place at a time.'],
    ],
  },
  {
    version: '0.19.1',
    date: '2026-11-13',
    title: 'Time travel, fixed',
    sticker: 'ナオッタ',
    notes: [
      ['Setting a time works again.', "The time picker on the Habits page closed after every single click, so 3 PM to 7 AM took a small expedition. Now it stays open until you're done, and saves when you leave the field."],
    ],
  },
  {
    version: '0.19',
    date: '2026-11-13',
    title: 'Scrolls on the shelf',
    sticker: 'マキモノ',
    notes: [
      ['Flock got furniture.', 'Your gangs and buddies now stand on wooden shelves as big rolled scrolls, a little crooked, the way scrolls stand when someone just put them down.'],
      ['Tap to unroll.', 'A scroll opens where it stands and nudges the others to the end of the shelf. Tap again and it rolls back up. Very ninja. Less running on walls.'],
      ['A seal at the foot.', 'Each scroll says how today stands before you open it: "2/3" folded, a rest day, or done.'],
      ['Small screen?', "When there's no room on the shelf, the scroll comes off it and opens on its own."],
    ],
  },
  {
    version: '0.18',
    date: '2026-11-13',
    title: 'Every gang gets a certificate',
    sticker: 'シュウリョウ',
    notes: [
      ['A proper ending.', "When a gang's last day passes, its card turns into a certificate: how many days all of you folded, and everyone's seal. Frame-worthy. We checked."],
      ['A stamp book for your Year.', 'Keep the certificate and it gets a page in a little book of seals on your Year. Pilgrims collect temple stamps; you collect gangs.'],
      ['Fold it again.', 'Liked it? One tap starts the same habit as a new gang. Bring the same people, or new ones.'],
      ['Tidier, too.', "The gang tag beside your habits lost some weight, name cards stopped stretching, and Flock's panels now match. Small things, but you'd have noticed."],
    ],
  },
  {
    version: '0.17',
    date: '2026-11-12',
    title: 'Get the gang together',
    sticker: 'ガンバレ',
    notes: [
      ['Gangs.', "Pick a habit, pick your people (up to ten), pick how long. Everyone ticks their own, and you see each other's folds on that one habit. Your other habits stay yours."],
      ['One crane, folded together.', "Each member's tick is one fold. The crane only finishes when everyone has folded, and yes, it says who hasn't yet. Not to shame anyone: so the rest of you know who could use a text."],
      ['A banner of stamps.', 'Every day leaves a little red hanko for each of you. A week of them looks rather heroic.'],
      ['Fold it with friends.', 'Any habit on the Habits page can become a gang in two taps. Your old ticks stay right where they are.'],
    ],
  },
  {
    version: '0.16',
    date: '2026-11-11',
    title: 'Bring your people',
    sticker: 'ナカマ',
    notes: [
      ['A new tab: Flock.', "Cranes fly in flocks, and now so do you. It's where your buddies live, and soon your gangs too."],
      ['Your card.', 'Pick a tag like oze#1000. The code becomes a little red hanko seal. Nobody can search for it, so nobody finds you unless you hand it over.'],
      ['Hand it over.', "One link, good for one friend and seven days. They open it, choose what you'll see of them, and you're buddies. No follower counts were harmed."],
      ['You decide what they see.', "Just buddies, how you're doing, or the habits you pick. Mark a habit private and no buddy ever sees it, not even a little."],
    ],
  },
  {
    version: '0.15',
    date: '2026-11-04',
    title: 'Reminders that find you, without asking twice',
    sticker: 'オシラセ',
    notes: [
      ['On where they can be.', "If you'd already let One More Fold send notifications, reminders now also arrive with the app closed, all by themselves. Not your thing? Habits, Reminders, off, and they stay off on that device."],
      ['One tap everywhere else.', "Signed in but never asked? A small slip in the tracker offers them. Busy? \"Remind me in 3 days\" and it waits, politely, for three days."],
      ['News on the noren.', "The curtain on the front page now takes turns: the news, then a reminder that we're free, with no ads. Close it and it's gone until your next visit."],
      ['Ticks you can see.', "The daily summary and Sunday recap boxes now go red when ticked. Before, ticked and unticked looked like twins, and only one of them was telling the truth."],
    ],
  },
  {
    version: '0.14',
    date: '2026-11-03',
    title: 'How did today go?',
    sticker: 'マトメ',
    notes: [
      ['A daily summary.', "Switch it on under Habits, Reminders, and each evening a note tells you how the day went: what you folded, the run you've got going, and something kind. Even on the days that went sideways. Especially those."],
      ['A Sunday recap.', 'Once a week: how many you folded, how it compares with the week before, your perfect days and the habit you were most loyal to.'],
      ['Due means what is left.', "The Due column on the month grid now shows how many you still have to fold to reach your goal. Before, it showed something technically true and practically useless. We're sorry, Due."],
      ['Today counts from the morning.', "Percentages now count today's habits as due from the start of the day, so \"7 of 8\" on the 2nd is now an honest \"7 of 12\". An unfinished today still never breaks a run."],
    ],
  },
  {
    version: '0.13',
    date: '2026-11-01',
    title: 'Done, from the notification',
    sticker: 'ポチッ',
    notes: [
      ['Done, without opening anything.', 'A reminder that arrives with the app closed now has a Done button. Tap it and the habit is folded, straight from the notification. Your thumb will thank you.'],
      ['Later, for when it really is later.', "Tap Later and the reminder comes back on the next round, up to three times, unless you've done it by then. It won't nag past that; it has manners."],
      ['iPhone and iPad', "don't show buttons on web notifications yet, so there a tap still opens the app. We're as disappointed as you are."],
      ['A curtain at the door.', 'The front page now hangs a little noren saying what was always true: free for everyone, no ads, no tracking. Close it if you like; it only comes back with news.'],
      ['Nicer links.', 'Share onemorefold.com and it now arrives as a proper paper card, crane and all, instead of a sad grey box.'],
    ],
  },
  {
    version: '0.12',
    date: '2026-10-30',
    title: 'One more fold',
    sticker: 'カイメイ',
    notes: [
      ['A new name.', 'Eightfold is now One More Fold. Same paper, same cranes, same folds. Search for "Eightfold" and you got a lot of very serious companies; search for us and you should now get us.'],
      ['Why this one.', 'Fall seven times, rise eight: always one more rise than fall. Every tick is one more fold, so the name was hiding in plain sight, at onemorefold.com, all along.'],
      ['Nothing to do.', "Your folds, account, reminders and backups carry on exactly as they were. Old backup files still load."],
    ],
  },
  {
    version: '0.11',
    date: '2026-10-28',
    title: 'Reminders that find you',
    sticker: 'ピンポン',
    notes: [
      ['Reminders with Eightfold closed.', 'Turn them on under Habits, Reminders, and a nudge arrives up to half an hour before each habit, even with no tab open. Your laptop no longer has to babysit a browser tab.'],
      ['Device by device.', "Each phone or laptop opts in on its own. Sign out and that device goes quiet straight away, so a shared computer won't start reminding your flatmate about your German."],
      ['iPhone and iPad too,', 'once Eightfold is on your Home Screen: Share, then Add to Home Screen. Apple insists, and we have learnt not to argue with Apple.'],
    ],
  },
  {
    version: '0.10',
    date: '2026-10-28',
    title: 'Three papers to read on',
    sticker: 'ヨル',
    notes: [
      ['Light, Warm and Dark.', 'Open the account chit in the corner and pick your paper under "Paper". Auto, the default, follows your device.'],
      ['Warm', 'is the same sheet under a desk lamp: sepia, softer, with less blue. For evenings, and for people who find white a bit much.'],
      ['Dark', 'is black washi by lamplight. Warm charcoal rather than pitch black, so it\'s gentler at night and still looks like paper. The coloured papers dim a little so nothing glares at midnight.'],
      ['It remembers.', 'Each device keeps its own choice, because your phone in bed and your laptop at noon want different things.'],
    ],
  },
  {
    version: '0.9',
    date: '2026-10-28',
    title: 'Patch notes, with notes',
    sticker: 'メモ',
    notes: [
      ['Patch notes.', "You're reading them. Every update gets one from now on: what's new, in plain words, with the occasional bad joke."],
      ['Notes that arrive by crane.', 'Tap the little crane next to "Why patch notes?" and a paper crane flies in and unfolds into a note. Close it and it folds itself back up and leaves. Very dramatic, for a sheet of paper.'],
      ['A peek at the folding table.', "The next few patches are planned: see the end of this page. No dates, because we've met ourselves."],
    ],
  },
  {
    version: '0.8',
    date: '2026-10-25',
    title: 'Privacy, folded in',
    sticker: 'ヒミツ',
    notes: [
      ['Sign out and remove my folds from this browser.', 'For shared computers, office laptops and siblings who read over your shoulder. Your folds stay safe in your account.'],
      ['Delete my account.', 'Gone means gone: your account and everything in it. There\'s a "Save a backup first" button, because we\'re not monsters.'],
      ['Privacy and Terms pages.', 'In plain words, each with a short version up top for people who, reasonably, have habits to do.'],
      ['Our own fonts.', 'The letters now come from Eightfold itself, so no other company hears about your visits.'],
    ],
  },
  {
    version: '0.7',
    date: '2026-10-24',
    title: 'Your folds, everywhere',
    sticker: 'ドコデモ',
    notes: [
      ['Sign in and sync.', 'Sign in with Google or an email link and your folds follow you from laptop to phone and back. Entirely optional: signed out, nothing leaves your device.'],
      ['The paper ball in the corner.', "That crumpled ball is your account. Tap it. Signed in, it smooths itself flat and shows whether your folds are saved."],
      ['Why a thousand cranes?', 'The story behind the name, on a paper scroll that unrolls: a 1797 folding book, a girl called Sadako, and why you get up eight times.'],
      ['Fold the year.', 'In December and January, look back at your year, choose which habits come with you, and make a wish for the next one.'],
      ['A wish for every year.', 'Crane 1,000 of each year can wish for something new.'],
      ['A fresh start for newcomers.', 'New trackers now open empty, instead of with oze\'s habits. oze was getting self-conscious.'],
      ['A proper lost page.', 'Wrong address? You now get a lost page made of paper instead of a sad grey error.'],
    ],
  },
  {
    version: '0.6',
    date: '2026-10-24',
    title: 'Habits on your schedule',
    sticker: 'ヤスミ',
    notes: [
      ['Schedules.', 'A habit can repeat every day, on chosen days, a few times a week, once a week or once a month.'],
      ['Rest days are rest.', 'Gym on Mondays and Wednesdays no longer "fails" on a Tuesday. Tuesdays everywhere are relieved.'],
      ['This week and this month.', 'Today now shows what\'s due today, then the longer goals with progress like "1 of 3 this week".'],
      ['Arrow keys skip rest days', 'in the month grid, for the keyboard people. We see you.'],
    ],
  },
  {
    version: '0.5',
    date: '2026-10-24',
    title: 'Hold on tight',
    sticker: 'ダイジ',
    notes: [
      ['Folds that stay put.', 'Eightfold asks your browser to keep your folds for good, and the Backup panel tells you whether they\'re protected.'],
      ['A weekly backup nudge.', 'A friendly slip every 7 days without a backup, with "Remind me tomorrow" for the busy weeks.'],
      ['Backups get checked at the door.', 'A damaged or odd backup file is turned away politely before it can touch your folds.'],
    ],
  },
  {
    version: '0.4',
    date: '2026-10-23',
    title: 'Numbers that explain themselves',
    sticker: 'ナルホド',
    notes: [
      ['Days, Goal or Both.', 'Choose whether percentages count against the days so far, against your goal, or show both.'],
      ['No more mystery percentages.', 'Every number now says what it\'s out of, like "13 of 20 goal days". A lonely 65% will never confuse you again.'],
    ],
  },
  {
    version: '0.3',
    date: '2026-10-23',
    title: 'A name with a story',
    sticker: 'ナナコロビ',
    notes: [
      ['Hello, Eightfold.', 'Fall seven times, rise eight. The app was called Orizuru for about a day; it has since grown up.'],
      ['Your folds moved house too,', 'automatically, without a single box to carry.'],
    ],
  },
  {
    version: '0.2',
    date: '2026-10-23',
    title: 'A tap on the shoulder',
    sticker: 'ピコン',
    notes: [
      ['Reminders.', 'Give a habit a time and Eightfold reminds you, with Done and "In 10 minutes" right on the notification. The tracker needs to be open in a tab for now; we\'re working on it.'],
      ['Paper notes.', 'When the tab is in front, the reminder arrives as a little taped note instead.'],
      ['Fixed:', 'ticking a square no longer flings the month grid back to the 1st. Sorry, the 1st.'],
    ],
  },
  {
    version: '0.1',
    date: '2026-10-23',
    title: 'The first fold',
    sticker: 'ハジメ',
    notes: [
      ['The tracker.', 'A month grid, today\'s list, goals, streaks, scores and the whole year, folded out of a Google Sheet held together with formulas and hope.'],
      ['A crane a day.', 'Tick a day\'s habits and a paper crane folds itself, in 3D. We may have got carried away.'],
      ['A thousand cranes, one wish.', 'Every tick folds a crane. Write your wish on the Habits page and start folding.'],
      ['Backups.', 'Save everything to a file whenever you like, for peace of mind.'],
    ],
  },
];

// What's being folded next (see docs/vision.md). Promises, not dates. Keep it in step with the
// "Next on the folding table" card on the landing page (index.html).
export const NEXT = [
  "Your gangs in the daily summary, and a ping when the gang's crane is done",
  "Tick styles: a target, a seal or a daruma's eye instead of a box",
  'Android and iOS apps',
];

export const LATEST = PATCHES[0].version;
