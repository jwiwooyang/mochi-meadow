# Mochi's Meadow

A cozy, illustrated task planner built with plain HTML, CSS and JavaScript (no build step, no dependencies). All the artwork is SVG and CSS in soft gradients.

## Features
- Add, edit, complete and delete tasks with categories, priority, due dates and repeats (daily or weekly)
- Tasks grouped into Overdue, Today and Anytime, with one-tap "Move all to today", search and category filters
- Tap Mochi to hear which task to do next
- On phones, a tab bar shows Tasks, Calendar, Focus or Progress
- Keyboard: N for a new task, / to search
- Calendar and month folders: tap a day or a month to see everything you did or will do
- Focus garden: drag the dial to set 5 to 60 minutes, then grow a flower with Mochi in a full-screen timer (watering, breathing guide, rain or wave sounds). Finished sessions are planted in the day's garden
- Undo for deleting and sweeping tasks
- Mochi as the mouse cursor
- Streaks, a weekly chart, a "Coming up" list and a category balance view
- A sky that follows Philippine time (dawn, day, dusk, night); tap the chip at the top right to preview the others
- Mochi, a small mascot that reacts to what you do
- Tasks save automatically in your browser (localStorage), with Export and Import backup buttons

## Run it
Open `index.html` in a browser. Fonts (Baloo 2 and Quicksand) load from Google Fonts, so they need internet.

## Publish with GitHub Pages
Settings → Pages → Deploy from a branch → `main` / root.

## Files
- `index.html` structure and SVG icon sprite
- `style.css` design tokens, the four sky palettes, layout
- `script.js` app logic, saving, sky and timer
