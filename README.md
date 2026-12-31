# Mizan

A daily log for sleep, study, food, water, workouts, supplements, prayer, to-dos, spending and things to avoid, with points, streaks and badges. Plain HTML, CSS and JavaScript with no build step.

## Where the data goes

Entries are stored in the browser's local storage and never leave it. The page's security policy blocks requests to other servers. Never commit a backup file: this site is public.

- Each browser holds its own log. Move between devices with Settings, Backup.
- On iPhone, add the site to the Home Screen and log from there. Safari can delete site data after 7 days of use without a visit.

## Run it

    python3 -m http.server 8000

Then open http://localhost:8000. Opening index.html directly won't work, because browsers block modules loaded from a file.

## Test it

Needs Node and Playwright, which are only used for tests:

    npm install --no-save playwright && npx playwright install chromium
    python3 -m http.server 8123 &
    node tests/app.test.js a
    node tests/app.test.js b
    node tests/game.test.js
    node tests/day.test.js

`node tests/screenshots.js <existing folder>` saves a picture of every page.

## Publish on GitHub Pages

Settings, Pages, Deploy from a branch, `main`, `/ (root)`.

## Scoring

Point weights, levels, streak rules and badges are all in `js/game.js`. Points stop at the goal. A day counts towards the streak at 60 points, and one missed day in any seven is forgiven.

## The log

Six themes, one at a time: Plan, Body, Prayer, Study, Productivity, Reflect. Everything shows them all. What goes where is in `log()` in `js/app.js`.

## Editing

Every item has an Edit button that opens it in place. Changes save when you leave the box or press Done; Escape puts the old values back. Renaming keeps an item's history.

## Did you do this today?

MCAT and school studying, protein, water, sauna, light, steps, caffeine, workouts, spending, habits and tasks each ask Yes or No. The details stay hidden until you say Yes. An unanswered question is counted at the top of its section, so a missed tap never looks like a No.

## Keeping your data

Everything saves to this browser as you go, and habits, goals and lists stay until you remove them. Mizan also keeps a copy for each of the last 30 days you opened it, checks for missing days or items every time it opens, and offers to put them back. Settings shows the result under "Is my data safe?". These copies live in the same browser, so download a backup file every week too.

## Jobs and research

Its own Log tab with a task list for each. The same tasks also appear in the day's to-do list with a label, and Edit can move a task between lists.

## Dates and times

Tasks and goals take an optional date and time. A task dated ahead waits under Coming up and joins the list on its day. There are no alerts, since the site only runs while it is open.

## Reordering

Drag the dots at the start of a row, use the arrow keys on them, or tap them for up and down buttons.

## To-do list

Each task has a percentage. Anything under 100 shows up again the next day where you left it, and past days keep the figure they ended on. Only progress made that day earns points.

## Goals

Bigger goals sit on today's page with a percentage and an optional target date. They earn no points.

## Wants and needs

Two lists on today's page, each item with an optional price. Ticking one moves it to Got and adds its price to that day's Money spent. Putting it back takes the price off again.

## Productivity

Log articles, books, research, podcasts and courses with minutes and key takeaways. Unfinished titles come back as one-tap buttons for 30 days. Past takeaways are searchable. None of it earns points.

## Weekly habits

Each has a target number of days, counted Monday to Sunday. They earn no points.

## Studied habits

The Habits tab lists the lifestyle habits in `js/habits.js`, grouped by sleep, focus, body, mood and long-term health, with search. Each has steps, what the research found, how strong it is and a link to the study. Track adds it to the Body section of the log, where you mark it Yes or No. Habits that match something else in the log, such as steps, water, sleep or workouts, tick themselves (`js/links.js`). That is worked out each time and not stored. Close repeats are merged, and anyone already tracking one keeps it. Habits you write yourself stay under Plan. Stop keeps the days already marked.

## Study topics

Three lists on today's page: need to review, struggling with, doing well in. A topic stays put until you move or remove it. To-do puts a review of it on today's list.

## Journal

Six prompts. Each box has buttons for a bulleted or numbered list, and Enter carries the list on. The last entry shows beside the new one, and older ones are a button away. What you'll do differently can be sent to tomorrow's to-do list, one task per line.

## Daily report

The first tab, and the page that opens when you visit. Each report covers the day before plus last night's sleep, sorted into mood, body and chemistry. `js/report.js` works it out from the log every time, so past reports can be reread and follow any corrections. Each finding links to its study and says whether it was tested in people, is only a link, or was seen in mice. "Go deeper" adds what the study measured and its limits, from `js/deep.js`. The report also compares yesterday with the two weeks before, sets the best and hardest rated days of the week side by side, and offers up to three things to try. It opens with the three strongest points, and the rest is folded.

`js/combos.js` covers the supplements and peptides taken: how they fit with that day's training, sleep, study and caffeine, how they mix with each other, and the best times to take today's.

The second view on the tab, `#report/supplements`, covers the whole stack: what needs attention, when to take each item, a page of detail on each one with its last 30 days, and how they fit with habits and with each other.

## Supplement research

Add supplements from the box in the Log's Body tab or at the top of Supplements.

`js/evidence.js` holds what 25 common supplements do, what they have been studied for, how strong the evidence is, the dose studies used and the upper limit, each linked to PubMed, NIH or the FDA. It is a hand-written summary of those pages, checked in December 2026, and not medical advice.

`js/peptides.js` does the same for 21 peptides, with their FDA status. It gives no dose for unapproved ones, because none has been established. `js/meds.js` holds the timing directions for common medicines, from MedlinePlus and the NHS. `js/timing.js` works out the earliest, best and latest time for each item from your usual sleep, keeps items that block each other apart, and shows "no set limit" when no source gives one. It also holds the best time to take each item and how long studies or health agencies consider safe. Each item in the stack can also have a schedule (`every`, in days) and a cycle (`start`, days `on`, days `off`). Days off don't count against the score.

### Experimental peptides

`js/experimental.js` lists peptides without full FDA approval, grouped by purpose, with one or two sourced findings each. No doses are given. Approval status was checked in December 2026 and needs rechecking, since several are in late trials.

## Interaction data

Two layers, kept separate on screen:

1. A short rule list in `js/supps.js`, each with a link to its NIH, NCCIH or PubMed source.
2. Sentences mined from PubMed by SUPP.AI (Wang et al., ACL 2020), not reviewed by anyone. Papers run to 2019. Rebuild with `tools/build_data.py`.

A missing record means unknown, not safe. This is not medical advice.

## Credits

[SUPP.AI extracted data](https://github.com/lucylw/supp-ai-extracted-sdi-data) (MIT, Lucy Lu Wang), [name lists](https://github.com/allenai/supp-ai-data) (Apache 2.0, Allen Institute for AI), [adhan](https://github.com/batoulapps/adhan-js) (MIT), Archivo (SIL OFL). Substance names derive from the UMLS Metathesaurus.
