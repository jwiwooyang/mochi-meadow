# Mochi's Meadow

A cozy, illustrated task planner built with plain HTML, CSS and JavaScript (no build step, no dependencies). All the artwork is SVG and CSS in soft gradients.

## Features
- A short opening: a seed drops, a leaf sprouts and Mochi pops out (tap or press a key to skip; it plays once per visit)
- Add, edit, complete and delete tasks with categories, priority, due dates and repeats (daily or weekly)
- Tasks grouped into Overdue, Today and Anytime, with one-tap "Move all to today", search and category filters
- Tap Mochi to hear which task to do next
- On phones, a tab bar shows Tasks, Calendar, Focus or Progress
- Keyboard: N for a new task, / to search
- Calendar and month folders: tap a day or a month to see everything you did or will do
- Focus: drag a seed deeper into the soil to set 5 to 60 minutes, then watch it grow up to the grass and bloom when time is up (full-screen timer with watering, a breathing guide, and rain or wave sounds). Finished flowers stay in the day's garden
- Undo for deleting and sweeping tasks
- The page is a slice of the meadow: sky and grass on top, then soil that gets browner and darker as you scroll
- Tap a task to edit or delete it
- Streaks, a weekly chart, a "Coming up" list and a category balance view
- A sky that follows Philippine time (dawn, day, dusk, night); tap the chip at the top right to preview the others
- Mochi, a small mascot that reacts to what you do
- Tasks save automatically in your browser (localStorage), with Export and Import backup buttons

## Run it
Open `index.html` in a browser. Fonts (Baloo 2 and Quicksand) load from Google Fonts, so they need internet.

## Publish with GitHub Pages
Settings → Pages → Deploy from a branch → `main` / root.

## Files
- `index.html` structure and SVG artwork
- `style.css` design tokens, the four sky palettes, layout
- `script.js` app logic, saving, sky and timer
