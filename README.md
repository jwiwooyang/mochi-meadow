# Mochi's Meadow

A cozy, illustrated task planner built with plain HTML, CSS and JavaScript (no build step, no dependencies). All the artwork is SVG and CSS in soft gradients.

## Features
- Installs like an app and works offline
- A short opening: a seed drops, a leaf sprouts and Mochi pops out (tap or press a key to skip; it plays once per visit)
- A guide that points at each part of the page and lets you play with Mochi. It opens on your first visit, and "How to use" at the top opens it again
- Add, edit, complete and delete tasks with categories, priority, due dates and repeats (every day, weekdays, chosen days, weekly or monthly)
- Tasks grouped into Overdue, Today and Anytime, with one-tap "Move all to today", search and category filters
- Play with Mochi: tap her for a task idea, pet her, hold to pick her up, or tap her many times. She has 14 emotes and also reacts to typing, overdue tasks, finishing your day and being left alone
- On phones, a tab bar shows Tasks, Calendar, Focus or Progress
- Keyboard: N for a new task, / to search
- Calendar and month folders: tap a day or a month to see everything you did or will do
- Focus: drag a seed deeper into the soil to set 5 to 60 minutes, then watch it grow up to the grass and bloom when time is up (full-screen timer with watering, a breathing guide, rain or wave sounds, and an optional desktop alert). A chime plays when it ends. Every finished flower stays in your garden, month by month
- Undo for deleting and sweeping tasks
- The page is a slice of the meadow: sky and grass on top, then soil that gets browner and darker as you scroll
- A weekly class schedule with rooms, showing what is on now and what is next
- Exam countdowns, with one button that adds study days before the exam
- Type the day in the task: "Math quiz Friday 3pm", "every Mon and Wed", "bukas", "sa Lunes"
- "Help me start": Mochi picks a task, gives one tiny first step and starts 5 minutes
- Mochi's things: tasks, flowers and focus minutes unlock hats and meadow decorations. Nothing is for sale
- A calendar file of your tasks and classes for Google, Apple or Outlook calendars
- A letter from Mochi every Sunday evening, with a picture of your week that has totals only
- For the Philippines: Mochi can speak Taglish, holidays show in the calendar, and it rains in the meadow on some days from June to November (all in Settings)
- Steps, notes with links, and an optional time on any task
- Your own categories: rename, recolor, add or delete them (up to 12)
- Tap a task to edit or delete it
- Kind streaks: finish a task or a focus session each day, with one rest day a week
- A chart of tasks or focus minutes for any week, with focus split by category, a "Coming up" list and a category balance view
- A sky that follows Philippine time (dawn, day, dusk, night); tap the chip at the top right to preview the others
- Tasks save automatically in your browser (localStorage), with Export and Import backup buttons

## How to use
1. **Add a task:** type it, pick a day, then press Add. The menu beside the days sets the category, time, steps, notes, priority and repeat.
2. **Finish or change it:** tap the circle when it is done. Tap the words to edit or delete.
3. **Calendar:** tap a day to see its tasks or add one. A red number means something is overdue.
4. **Focus:** drag the seed deeper for a longer session, then press Start.
5. **Progress:** see what you finished this week and what is left in each category.
6. **Backup:** tasks are saved in your browser only, so export a backup before you change devices.

## Run it
Open `index.html` in a browser. Installing and offline use need a web address (GitHub Pages, or `python -m http.server` on your computer).

## Install it as an app
- **Android or computer (Chrome, Edge):** press "Install app" at the bottom of the page.
- **iPhone or iPad (Safari):** tap Share, then Add to Home Screen. The app starts with its own empty list, so export a backup first and import it there.

After the first visit it also opens with no internet. New versions arrive when it is opened online.

## Publish with GitHub Pages
Settings → Pages → Deploy from a branch → `main` / root.

## Files
- `index.html` structure and SVG artwork
- `style.css` design tokens, the four sky palettes, layout
- `manifest.json`, `icons/` app name, colors and icons
- `sw.js` keeps a copy for offline use
- `fonts/` Baloo 2 and Quicksand (SIL Open Font License)
- `favicon.svg` tab icon
- `script.js` app logic, saving, sky and timer
