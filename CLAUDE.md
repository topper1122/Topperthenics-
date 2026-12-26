# Topperthenics

A calisthenics workout planner. The user types their own exercises, logs sets and keeps a streak. It is an installable, offline web app used on a phone.

## Rules

- **Never suggest exercises.** Only show the ones the user typed. No sample plans, autocomplete, or exercise names in placeholders.
- **Keep the current design and the bird mascot.** Reuse the existing styles, colors, fonts and lowercase wording in `style.css` and `app.js`.
- **Data stays on the phone.** No accounts, servers, analytics or syncing. The only way data leaves is the backup file the user saves.
- **Saved data must keep working.** Never rename the storage key or drop fields. Fill in new fields in `mig()`, and keep old backups restorable.

## The app

- **Week:** plan each day (sets x reps or a hold, rest, note). Arrows move between weeks. On past days, correct the record or mark the workout done. Copy one exercise or a whole day, then paste it on another day.
- **Today:** log sets, with rest and hold countdowns, then finish the workout.
- **Month:** calendar, streak, badges, backup and restore, theme.

## Files

Plain HTML, CSS and JavaScript: no build step, no dependencies. Open `index.html` through any static server.

- `app.js`: data, screens and all click handling (buttons use `data-a`)
- `mascot.js`: draws the bird in each mood
- `style.css`: all styles, dark and light
- `sw.js`: offline cache, network first. Add any new file to its list.

## Saved data

One `localStorage` entry, `topperthenics-v1`. Dates are local `YYYY-MM-DD`; weeks start on Monday.

- `vers`: weekly plans `{from, sched}` in date order. Each applies from its `from` date until the next.
- `once`: a list of exercises for one date only, from "this week only" edits
- `log`: what was done on a date, with a copy of that day's exercises
- `sched`: copy of the last plan in `vers`, kept so older versions and backups work
- `theme`: auto, dark or light

`exOf(date)` is the one way to read a day's exercises: `log`, then `once`, then `vers`.

Adding, editing and deleting all go through `change()`, after asking "this week only" or "this week and every week after". Exercises are matched by `id`. Plan edits never rewrite a day that has passed or been started; they start the following week. Correcting one past day's record goes through `fix()`, which changes only that date's `log`.
