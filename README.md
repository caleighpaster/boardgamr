# Boardgamr

Rank the board games you play, find your next one, and meet other players. This is the **beta**.

- The website is plain HTML, CSS and JavaScript in `docs/`, served by GitHub Pages.
- Its address is https://boardgamr.co. `static/CNAME` tells GitHub Pages that, so keep that file. The domain's DNS is at Namecheap.
- Accounts and shared data are in Supabase. Emails go through Brevo.
- The Store links each game to Amazon.ca. There is no cart or checkout, and ads are placeholders.

## Change the site

Edit files in `src/`, never in `docs/`, which is rebuilt from `src/`.

```
npm install
npm run build     # makes docs/
npm test          # checks the database rules against a local Postgres
```

| Folder | What is in it |
| --- | --- |
| `src/pages` | The layout of each page |
| `src/partials` | Parts used on several pages: menu, footer, pop-ups |
| `src/js/pages` | What each page does |
| `src/js/core.js` | Shared by all pages: ranking, player types, catalogue |
| `src/js/site.js` | Reports, blocking, bug reports, expert updates |
| `src/js/live.js` | Signing in and talking to the database |
| `src/fr` | The French words (see below) |
| `supabase/setup.sql` | The whole database. Safe to run again |
| `supabase/reminders.sql` | The daily reminder emails |
| `supabase/welcome.sql` | Turns on the welcome email for new players. Its words are in `supabase/functions/welcome-email/message.ts` |
| `supabase/word-filter.sql` | Hides bad language in what players write. Run it once to turn it on |
| `supabase/templates` | The sign-in code email, in both languages. Paste it in Supabase under **Authentication > Emails**, in *Magic link* and *Confirm signup* |

Boardgamr sells nothing itself. The Store and "Where to buy" links are in `sbAmazon` and `sbBuy` in `src/js/core.js`, and the Amazon.ca Associates ID and any shop affiliate addresses go in `buyAffiliates` just above it.

## The iPhone app

The app is a copy of the site inside an Xcode project, made with [Capacitor](https://capacitorjs.com). It adds a tab bar, reminders for events you are going to, the share sheet, swipe to go back, and fonts and pages that load without a connection. It uses the same accounts and database as the site.

```
npm install          # needs Node 24
npm run build:app    # makes ios-web/ and copies it into ios/
npm run test:app     # checks the reminders and the copy
npx cap open ios     # opens Xcode 27 on a Mac, then press Run
```

| Folder | What is in it |
| --- | --- |
| `src/app` | What only the app has: settings, reminders, styles, its top bar (`top-bar.html`) and the list at the end of Profile (`more.html`) |
| `ios` | The Xcode project: icon, launch screen, app name and id |

The app has its own frame. `build.mjs --app` leaves out the site's menu and footer, and writes in the opening logo, the top bar and the tab bar. `src/app/app.css` lays the pages out for a phone. It finds some parts of a page through `PARTS` in `build.mjs`, and the app's build stops with a message if the site changes one of them.

`src/app/config.js` holds the switches for BoardGameGeek ratings and publishers' box pictures. Both are off until there is permission. The app id `com.boardgamr.app` in `capacitor.config.json` and Xcode can change until the first upload to Apple, and never after.

## French

The site is written in English, and `npm run build` makes two French copies of each script: `docs/js/fr-vous`, which says “vous”, for people who have not joined, and `docs/js/fr`, which says “tu”, for people who are signed in. The policy pages say “vous” to everyone. People see the language of their browser until they press **FR** or **EN**. For players, the choice is kept as `profile.lang` in their account, which the emails read too. What players write is never translated.

After you add or change any English text, run `npm run build`. It lists the text that has no French yet, and `npm test` fails until it has some.

| File in `src/fr` | What it is for |
| --- | --- |
| `words.json` | English: French. `{0}` stands for a part that changes, `{de 0}` for the same part after “de” or “d’” |
| `only.json` | Words with another French in one place, listed by the function or property they are in. Single lowercase words are only translated from here, since most are names in the code |
| `shown.json` | Words that are stored in English and shown in French |
| `games.json` | Tags and descriptions of games |
| `titles.json` | The French names of games. The original name is still what the site stores, and search finds both |
| `vous.json` | French that says “tu”: the same with “vous”. If you change one, change the other |
| `keep.json` | What stays in English on purpose |

The French uses Québec terms and avoids wording that assumes a gender.

## Look after the test

In Supabase, open **SQL Editor** and run any of these.

```sql
select at, note, page, device, errors from bg.bugs order by at desc;                      -- bug reports
select at, kind, reason, note, copy, target from bg.reports order by at desc;             -- reported players and posts
select at, name, email, body from bg.contact order by at desc;                            -- contact form
select bg.make_expert('Their display name');                                              -- make someone an expert
select bg.make_expert('Their display name', false);                                       -- undo it
select bg.make_team('Their display name');                                                -- let someone post as Boardgamr
select bg.make_team('Their display name', false);                                         -- undo it
insert into bg.blocked_words values ('word');                                             -- block a word in display names
delete from bg.threads where id = 'the target from a report';                             -- remove a post (also: comments, plays, guides, events)
```

To close an account, delete the person under **Authentication > Users**. Everything they added goes with it.

## Safety

- `src/config.js` holds only the project address and the *publishable* key, which are meant to be public. Never add a secret or `service_role` key to this repository. The Brevo key lives in Supabase.
- The tables are in a private `bg` schema that the website cannot open. It can only call the `public.bg_...` functions, and each one checks who is asking. Supabase's advisor lists these functions as "callable by signed-in users": that is on purpose.

## Copyright

© 2026 Boardgamr. All rights reserved. Boardgamr™ and its logo are our trademarks. The code is public so that it can be read, not reused: please ask before copying any of it. Players own what they write, and publishers own their games' names and pictures.

## Credits

Game names, logos and box pictures belong to their publishers. Sources are in `static/data/credits.json`. **Scores.** Until five players have ranked a game, it shows an averaged rating from other sites on a 5-star scale, marked with an asterisk. `outsideScores` in `src/config.js` switches that off. Sources are listed in `sbSources` in `src/js/core.js`. Today that is BoardGameGeek alone, as of December 24, 2026, through the public [bgg-ranking-historicals](https://github.com/beefsack/bgg-ranking-historicals) snapshots. BoardGameGeek's terms need a license for commercial use, so settle that before ads, affiliate links or sales go live.
