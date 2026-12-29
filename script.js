(() => {
'use strict';

// ---------- tiny helpers ----------
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
const pad = (n) => String(n).padStart(2, '0');
const key = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const parse = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const TZ = 'Asia/Manila';
const dateFmt = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' });
const timeFmt = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: 'numeric', minute: 'numeric', hour12: false });
const today = () => dateFmt.format(new Date());
const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return key(d); };
const daysBetween = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const FULLDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const DEFAULT_CATS = [
  { id: 'life', n: 'Life', c: '#f2708d' }, { id: 'study', n: 'Study', c: '#4f9be0' }, { id: 'work', n: 'Work', c: '#9274e0' },
  { id: 'care', n: 'Self-care', c: '#f0944a' }, { id: 'move', n: 'Move', c: '#3fae7e' }, { id: 'money', n: 'Money', c: '#dba51f' }
];
const CAT_COLORS = ['#f2708d', '#4f9be0', '#9274e0', '#f0944a', '#3fae7e', '#dba51f', '#d65db1', '#2fa7b8', '#8a9a3b', '#b0744a', '#6a7bd8', '#8d8794'];
const MAX_CATS = 12;
let cats = [], CATS = {}; // the list in order, and the same ones by id
const catStyle = document.head.appendChild(document.createElement('style'));
function setCats(list) {
  cats = list;
  CATS = Object.fromEntries(list.map(c => [c.id, c]));
  catStyle.textContent = list.map(c => '[data-cat="' + c.id + '"] { --cat: ' + c.c + '; }').join('\n');
}
function cleanCats(v) { // saved files and backups can hold anything, so only keep what is safe
  const seen = new Set();
  const ok = (Array.isArray(v) ? v : []).filter(c => c && /^[\w-]{1,30}$/.test(c.id) && typeof c.n === 'string' && c.n.trim() && /^#[0-9a-f]{6}$/i.test(c.c) && !seen.has(c.id) && seen.add(c.id))
    .slice(0, MAX_CATS).map(c => ({ id: c.id, n: c.n.trim().slice(0, 18), c: c.c }));
  return ok.length ? ok : DEFAULT_CATS.map(c => ({ ...c }));
}
const firstCat = () => cats[0].id;
const esc = (x) => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const PRI = { 1: 'chill', 2: 'soon', 3: 'urgent' };
const FOLDER_COLORS = ['#ffc9d6', '#bfeed3', '#ffd9b8', '#ffeaa3', '#ddd0ff', '#c4e3fa'];
const CONFETTI = ['#ff7b8d', '#ffd95e', '#8fdcb4', '#a8d8f8', '#ffc2cf', '#d9c7ff'];
const ic = (id, cls) => '<svg class="ic' + (cls ? ' ' + cls : '') + '" aria-hidden="true"><use href="#' + id + '"/></svg>';
const dotHTML = (cat) => '<i class="dot" data-cat="' + cat + '"></i>';
const PAGE_SIZE = 7;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

// ---------- elements ----------
const el = {
  form: $('#taskForm'), input: $('#taskInput'), due: $('#dueInput'), time: $('#timeInput'), note: $('#noteInput'), exam: $('#examInput'), repeat: $('#repeatInput'),
  catPicker: $('#catPicker'), addLabel: $('#addLabel'), cancelEdit: $('#cancelEdit'), composerTitle: $('#composerTitle'), skyBtn: $('#skyBtn'), skyIcon: $('#skyIcon'), skyText: $('#skyText'),
  list: $('#taskList'), empty: $('#empty'), emptyText: $('#emptyText'),
  tabs: $('#tabs'), pill: $('#pill'), catFilter: $('#catFilter'), sort: $('#sortInput'),
  search: $('#searchInput'), showMore: $('#showMore'), more: $('#moreBtn'), moreSum: $('#moreSum'), details: $('#details'), dock: $('#dock'),
  clearDone: $('#clearDone'), clearExamples: $('#clearExamples'),
  folders: $('#folders'), yearLabel: $('#yearLabel'),
  monthTitle: $('#monthTitle'), days: $('#days'), prev: $('#prevMonth'), next: $('#nextMonth'), goToday: $('#goToday'),
  week: $('#week'), ups: $('#ups'), upsEmpty: $('#upsEmpty'), mix: $('#mix'),
  progText: $('#progText'), progPct: $('#progPct'), progBar: $('#progBar'),
  saveNote: $('#saveNote'), exportBtn: $('#exportBtn'), importBtn: $('#importBtn'), importFile: $('#importFile'),
  dlg: $('#dayDialog'), dlgKicker: $('#dlgKicker'), dlgTitle: $('#dlgTitle'), dlgSum: $('#dlgSum'), dlgBar: $('#dlgBar'),
  dlgList: $('#dlgList'), dlgEmpty: $('#dlgEmpty'), dlgForm: $('#dlgForm'), dlgInput: $('#dlgInput'), dlgClose: $('#dlgClose'),
  streak: $('#statStreak'), doneToday: $('#statToday'), overdue: $('#statOverdue'), focusMin: $('#statFocus'),
  mochi: $('#mochi'), bubble: $('#bubble'), eyeL: $('#eyeL'), eyeR: $('#eyeR'), mouth: $('#mouth'),
  focusTask: $('#focusTask'), focusLen: $('#focusLen'), focusGo: $('#focusGo'), focusReset: $('#focusReset'),
  toast: $('#toast'), toastText: $('#toastText'), toastUndo: $('#toastUndo'),
  plotBox: $('#plotBox'), plot: $('#plot'), seed: $('#seed'), plant: $('#plant'), bloom: $('#bloom'), focusSheet: $('#focus'), focusLine: $('#focusLine'),
   timeText: $('#timeText'), modeText: $('#modeText')
};

// ---------- storage ----------
const STORE_KEY = 'mochi-meadow-v1';
let storageOk = true;
function readStore() {
  try { const raw = localStorage.getItem(STORE_KEY); return raw ? JSON.parse(raw) : null; } catch (e) { return null; }
}
function noteSaved(ok) {
  if (!el.saveNote) return;
  if (!ok) { el.saveNote.textContent = 'This browser is blocking saving (private mode?). Use Export backup to keep a copy.'; return; }
  const t = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  el.saveNote.textContent = 'Saved on this device at ' + t + '.';
}
function writeStore() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify({ v: 2, ...allState(), sort }));
    storageOk = true;
  } catch (e) { storageOk = false; }
  noteSaved(storageOk);
}

function seed() {
  const td = today();
  const mk = (id, text, cat, pri, off, extra = {}) => ({
    id: 'ex-' + id, text, cat, pri, due: off === null ? '' : addDays(td, off),
    done: false, doneAt: '', repeat: 'none', mins: 0, ...extra
  });
  return [
    mk(1, 'Tick me off to see the confetti', 'life', 1, 0),
    mk(2, 'Read chapter 4 and highlight', 'study', 2, 0, { mins: 25 }),
    mk(3, 'Walk around the block', 'move', 1, 0, { repeat: 'daily' }),
    mk(4, 'Send the draft to the team', 'work', 3, 1),
    mk(5, 'Pay the internet bill', 'money', 2, 3),
    mk(6, 'Sunday reset: tidy the desk', 'care', 1, 5, { repeat: 'weekly' }),
    mk(7, 'Submit the scholarship form', 'study', 3, 9, { time: '17:00', note: 'Bring two ID photos.', steps: [{ t: 'Fill in the form', d: true }, { t: 'Ask for a recommendation', d: false }, { t: 'Print and sign', d: false }] }),
    mk(8, 'Return the library book', 'life', 2, -2),
    mk(9, 'Pick a cozy playlist', 'care', 1, -1, { done: true, doneAt: addDays(td, -1) }),
    mk(10, 'Plan the week', 'work', 2, -2, { done: true, doneAt: addDays(td, -2) })
  ];
}

const saved = readStore();
let tasks = saved && Array.isArray(saved.tasks) ? saved.tasks : seed();
let focus = saved && saved.focus ? saved.focus : { [addDays(today(), -1)]: 25 };
let garden = saved && saved.garden && typeof saved.garden === 'object' ? saved.garden : {}; // finished sessions, by day
let sort = saved && saved.sort ? saved.sort : 'date';
setCats(cleanCats(saved && saved.cats));
// finished tasks per day, kept apart from the tasks so clearing the list does not erase your history
const countDone = (list) => list.reduce((o, t) => { if (t.done && t.doneAt) o[t.doneAt] = (o[t.doneAt] || 0) + 1; return o; }, {});
const cleanCounts = (o) => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([k, n]) => /^\d{4}-\d{2}-\d{2}$/.test(k) && n > 0).map(([k, n]) => [k, Math.round(n)]));
let doneLog = saved && saved.doneLog ? cleanCounts(saved.doneLog) : countDone(tasks);
// focus minutes per day, split by category: { '2026-12-29': { study: 25 } }
const cleanSplit = (o) => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([k, v]) => /^\d{4}-\d{2}-\d{2}$/.test(k) && v && typeof v === 'object')
  .map(([k, v]) => [k, Object.fromEntries(Object.entries(v).filter(([id, m]) => /^[\w-]{1,30}$/.test(id) && m > 0).map(([id, m]) => [id, Math.round(m)]))]));
let focusCats = cleanSplit(saved && saved.focusCats);
const isTime = (s) => /^([01]\d|2[0-3]):[0-5]\d$/.test(s || '');
const cleanClasses = (v) => (Array.isArray(v) ? v : []).filter(c => c && typeof c.n === 'string' && c.n.trim() && isTime(c.start) && isTime(c.end) && Array.isArray(c.days)).slice(0, 40)
  .map(c => ({ id: String(c.id || newId()), n: c.n.trim().slice(0, 40), days: c.days.filter(d => Number.isInteger(d) && d >= 0 && d < 7), start: c.start, end: c.end, room: String(c.room || '').slice(0, 30), cat: String(c.cat || '') })).filter(c => c.days.length);
let classes = cleanClasses(saved && saved.classes);
// what Mochi has unlocked, what she wears, and what stands in the meadow
const words = (v) => (Array.isArray(v) ? v : []).filter(x => typeof x === 'string' && /^[\w-]{1,20}$/.test(x));
const cleanThings = (o) => ({ got: words(o && o.got), on: words(o && o.on) });
let things = cleanThings(saved && saved.things);
const cleanPrefs = (p) => ({ lang: p && p.lang === 'tl' ? 'tl' : 'en', rain: p && ['on', 'off'].includes(p.rain) ? p.rain : 'season', hol: !(p && p.hol === false) });
let prefs = cleanPrefs(saved && saved.prefs);
let letterSeen = (saved && saved.letterSeen) || ''; // the week of the last letter that was read
const since = (saved && saved.since) || (saved ? '2026-01-01' : today()); // so new people do not get a letter about a week they were not here
function logDone(day, n) { doneLog[day] = Math.max(0, (doneLog[day] || 0) + n); if (!doneLog[day]) delete doneLog[day]; }

// everything that is saved, undone, exported and shared between tabs
function allState() { return { tasks, focus, garden, cats, doneLog, focusCats, classes, things, letterSeen, since, prefs }; }
function takeState(d) {
  tasks = d.tasks;
  focus = d.focus || {};
  garden = d.garden || {};
  setCats(cleanCats(d.cats));
  doneLog = d.doneLog ? cleanCounts(d.doneLog) : countDone(tasks);
  focusCats = cleanSplit(d.focusCats);
  classes = cleanClasses(d.classes);
  things = cleanThings(d.things);
  letterSeen = d.letterSeen || letterSeen;
  prefs = cleanPrefs(d.prefs || prefs);
  applyPrefs();
  adoptStrays();
}
function adoptStrays() { tasks.forEach(t => { if (!CATS[t.cat]) t.cat = firstCat(); }); }
adoptStrays();

// ---------- view state ----------
let tab = 'today';
let catFilter = 'all';
let query = '';
let expanded = false;
let zen = false; // full-screen focus is open
let picked = null;
let dlgState = null;
let viewY = parse(today()).getFullYear();
let viewM = parse(today()).getMonth();
let editId = null;
let freshId = null;
let talkTimer = null;

// ---------- Mochi ----------
const MOUTHS = {
  sleepy: 'M56 80h8',
  idle: 'M54 78q6 6 12 0',
  focus: 'M55 80h10',
  happy: 'M52 76q8 12 16 0z',
  cheer: 'M50 74q10 18 20 0z',
  love: 'M53 77q7 10 14 0z',
  proud: 'M53 80q7 10 14 0z',
  shy: 'M55 78q5 5 10 0',
  wink: 'M53 76q8 10 15 -1z',
  surprised: 'M60 75a5 6 0 1 0 .1 0z',
  curious: 'M57 79a3 3 0 1 0 6 0a3 3 0 1 0 -6 0',
  worried: 'M53 82q7 -7 14 0',
  dizzy: 'M50 81q3.5 -5 7 0t7 0t7 0',
  squeeze: 'M54 80q3 -4 6 0t6 0'
};
const LINES = {
  add: ['ooh, noted!', 'tucked in!', 'on the list it goes!'],
  save: ['updated!', 'all fixed up.'],
  done: ['yay, one down!', 'look at you go!', 'tiny win, big sparkle!', 'crossed off!'],
  allDone: ['the whole day is done?! treat time!', 'everything for today? wow!'],
  undo: ['back on the list it goes.', 'oops, un-done!'],
  remove: ['poof! gone.', 'swept away!'],
  poke: ['hehe, that tickles!', 'boop!', 'hi hi!'],
  pet: ['hehe, more please!', 'so cozy…', 'i like you!'],
  dizzy: ['whoa, the meadow is spinning!', 'wobble wobble…'],
  held: ['eep! i can see the whole meadow!', 'wheee, so high up!'],
  landed: ['oof! soft landing.', 'boing! again?'],
  wake: ['oh! you are back!', 'i was not napping!'],
  focusDone: ['session complete! stretch time.', 'that was a good one!']
};

function setMood(mood) {
  el.mochi.dataset.mood = mood;
  el.mouth.setAttribute('d', MOUTHS[mood]);
}
function setBubble(text, animateIt) {
  el.bubble.textContent = speak(text);
  if (animateIt && !reduceMotion.matches) {
    el.bubble.classList.remove('talk');
    void el.bubble.offsetWidth;
    el.bubble.classList.add('talk');
  }
}
function say(text, mood, hold = 2800) {
  setBubble(text, true);
  setMood(mood);
  clearTimeout(talkTimer);
  talkTimer = setTimeout(restMood, hold);
}
let meeting = false; // the guide is introducing her
function restMood() {
  if (meeting && !hand.held) { setMood('happy'); setBubble('hi, i am Mochi! play with me?'); return; }
  if (asleep || hand.held) return;
  if (timer.running) { setMood('focus'); setBubble('shh… studying with you.'); return; }
  const td = today();
  const soon = nextClass();
  if (soon && soon.mins <= 60) { setMood('curious'); setBubble(soon.c.n + (soon.mins > 0 ? ' in ' + soon.mins + ' min' : ' is starting') + (soon.c.room ? ', ' + soon.c.room : '') + '.'); return; }
  if (letterReady()) { setMood('love'); setBubble('i wrote you a letter. tap me!'); return; }
  const open = tasks.filter(t => !t.done);
  const late = open.filter(t => t.due && t.due < td).length;
  const dueToday = open.filter(t => t.due === td).length;
  if (!tasks.length) { setMood('sleepy'); setBubble('zzz… tuck something in?'); }
  else if (late) { setMood('worried'); setBubble(late === 1 ? 'psst, 1 thing is overdue.' : 'psst, ' + late + ' things are overdue.'); }
  else if (open.some(t => t.exam && t.due === td)) { setMood('proud'); setBubble('exam day! breathe. you know this.'); }
  else if (dueToday) { setMood('idle'); setBubble(dueToday + (dueToday === 1 ? ' thing' : ' things') + ' for today. you got this!'); }
  else if (!open.length) { setMood('happy'); setBubble('all clear! snack time?'); }
  else if (document.documentElement.dataset.rain === 'on') { setMood('shy'); setBubble('it is raining. cozy study day?'); }
  else { setMood('idle'); setBubble('nothing due today. peek at the calendar?'); }
}
function animate(node, cls) {
  if (reduceMotion.matches) return;
  node.classList.remove(cls);
  void node.offsetWidth;
  node.classList.add(cls);
  node.addEventListener('animationend', () => node.classList.remove(cls), { once: true });
}
// little things that float up from Mochi
const PUFFS = {
  heart: '<path d="M0 8C-11 1 -11 -7 -5.5 -7C-2.5 -7 0 -5 0 -3C0 -5 2.5 -7 5.5 -7C11 -7 11 1 0 8Z" fill="#f0436a"/>',
  star: '<path d="M0.0 -9.0L2.5 -3.4L8.6 -2.8L4.0 1.3L5.3 7.3L0.0 4.2L-5.3 7.3L-4.0 1.3L-8.6 -2.8L-2.5 -3.4Z" fill="#ffc83a"/>',
  zzz: '<path d="M-6 -6H6L-6 6H6" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>'
};
function puff(kind, n = 3) {
  if (reduceMotion.matches) return;
  const w = el.mochi.offsetWidth, h = el.mochi.offsetHeight;
  for (let i = 0; i < n; i++) {
    const box = document.createElement('span');
    box.innerHTML = '<svg class="puff" viewBox="-12 -12 24 24" aria-hidden="true">' + PUFFS[kind] + '</svg>';
    const p = box.firstChild;
    const x = w * (0.2 + 0.6 * (n === 1 ? 0.75 : i / (n - 1))) - 12, y = -h * 0.7, sway = (Math.random() - 0.5) * 40;
    el.mochi.parentNode.appendChild(p);
    p.animate([
      { transform: 'translate(' + x + 'px, ' + y + 'px) scale(.3)', opacity: 0 },
      { opacity: 1, offset: 0.25 },
      { transform: 'translate(' + (x + sway) + 'px, ' + (y - 62 - Math.random() * 24) + 'px) scale(1)', opacity: 0 }
    ], { duration: kind === 'zzz' ? 2200 : 1100, delay: i * 90, fill: 'backwards', easing: 'cubic-bezier(0.23, 1, 0.32, 1)' }).onfinish = () => p.remove();
  }
}

// ----- playing with Mochi -----
// tap: which task to do next (late things first, then today's, most pressing first)
let pokes = 0, taps = [];
function nextUp() {
  const td = today();
  return tasks.filter(t => !t.done && (!t.due || t.due <= td))
    .sort((a, b) => (b.pri - a.pri) || (a.due || '9999').localeCompare(b.due || '9999'));
}
function poke() {
  if (!meeting && !timer.running && letterReady()) { openLetter(); return; }
  const now = Date.now();
  taps = taps.filter(t => now - t < 2200).concat(now);
  played(taps.length >= 5 ? 'dizzy' : 'tap');
  if (taps.length >= 5) { taps = []; animate(el.mochi, 'wiggle'); say(pick(LINES.dizzy), 'dizzy', 2600); return; }
  animate(el.mochi, 'wiggle');
  const next = nextUp();
  if (!next.length) { say(pick(LINES.poke), pick(['happy', 'wink', 'shy']), 1800); return; }
  const t = next[pokes++ % next.length];
  say('how about “' + (t.text.length > 34 ? t.text.slice(0, 33).trim() + '…' : t.text) + '”?', pokes % 2 ? 'happy' : 'wink', 4200);
  if (tab === 'today' || tab === 'all') {
    const row = $('[data-id="' + CSS.escape(t.id) + '"]', el.list);
    if (row) animate(row, 'nudge');
  }
}
// stroke from side to side: a pet. press and hold: pick her up.
const hand = { down: false, held: false, moved: 0, swallow: false, x: 0, y: 0, lastX: null, dir: 0, run: 0, turns: 0, since: 0, shaken: 0, hold: 0 };
let lovedAt = 0;
function stroke(x) {
  const now = Date.now();
  if (now - hand.since > 700) { hand.turns = 0; hand.run = 0; hand.lastX = null; }
  hand.since = now;
  if (hand.lastX !== null) {
    const dx = x - hand.lastX, dir = Math.sign(dx);
    if (dir && dir !== hand.dir) { hand.dir = dir; hand.run = 0; }
    const before = hand.run;
    hand.run += Math.abs(dx);
    if (before < 16 && hand.run >= 16) hand.turns++; // one full stroke
  }
  hand.lastX = x;
  if (hand.turns >= 3) {
    hand.turns = 1;
    played('pet');
    if (now - lovedAt > 2400) say(pick(LINES.pet), 'love', 2600);
    lovedAt = now;
    puff('heart', 3);
  }
}
function pickUp(id) {
  hand.held = hand.swallow = true;
  hand.shaken = 0;
  played('lift');
  try { el.mochi.setPointerCapture(id); } catch (e) { /* already let go */ }
  el.mochi.classList.add('held');
  say(pick(LINES.held), 'surprised', 60000);
}
function putDown() {
  hand.held = false;
  const from = el.mochi.style.translate || '0 0';
  el.mochi.style.translate = '';
  el.mochi.classList.remove('held');
  const land = () => {
    if (hand.shaken > 1100) say(pick(LINES.dizzy), 'dizzy', 2800);
    else say(pick(LINES.landed), 'squeeze', 1500);
    animate(el.mochi, 'boing');
  };
  if (reduceMotion.matches) { land(); return; }
  el.mochi.animate([{ translate: from, easing: 'cubic-bezier(.5,0,.9,.6)' }, { translate: '0 0', offset: 0.55, easing: 'ease-out' }, { translate: '0 -16px', offset: 0.78, easing: 'ease-in' }, { translate: '0 0' }], { duration: 520 }).onfinish = land;
}
el.mochi.addEventListener('pointerdown', (e) => {
  if (e.button) return;
  Object.assign(hand, { down: true, moved: 0, swallow: false, x: e.clientX, y: e.clientY });
  clearTimeout(hand.hold);
  hand.hold = setTimeout(() => { if (hand.down && (!timer.running || meeting)) pickUp(e.pointerId); }, 380);
});
el.mochi.addEventListener('pointermove', (e) => {
  if (hand.held) {
    const dx = Math.max(-130, Math.min(130, e.clientX - hand.x)), dy = Math.max(-140, Math.min(6, e.clientY - hand.y));
    hand.shaken += Math.hypot(e.movementX, e.movementY);
    el.mochi.style.translate = dx + 'px ' + dy + 'px';
    return;
  }
  if (hand.down) {
    hand.moved = Math.max(hand.moved, Math.hypot(e.clientX - hand.x, e.clientY - hand.y));
    if (hand.moved > 10) { hand.swallow = true; clearTimeout(hand.hold); }
  }
  if (!timer.running || meeting) stroke(e.clientX);
});
['pointerup', 'pointercancel'].forEach(n => window.addEventListener(n, () => {
  hand.down = false;
  clearTimeout(hand.hold);
  if (hand.held) putDown();
}));
el.mochi.addEventListener('touchmove', (e) => { if (hand.held) e.preventDefault(); }, { passive: false });
el.mochi.addEventListener('contextmenu', (e) => e.preventDefault());
el.mochi.addEventListener('click', () => { if (hand.swallow) hand.swallow = false; else poke(); });
el.mochi.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' && e.key !== ' ') return;
  e.preventDefault();
  if (!e.repeat) poke();
});

// she looks at the pointer, or at the task you are typing
function lookAt(x, y) {
  if (reduceMotion.matches) return;
  const r = el.mochi.getBoundingClientRect();
  const dx = x - (r.left + r.width / 2), dy = y - (r.top + r.height / 2), d = Math.hypot(dx, dy) || 1;
  el.eyeL.style.translate = el.eyeR.style.translate = (dx / d) * Math.min(3, d / 60) + 'px ' + (dy / d) * Math.min(2.5, d / 80) + 'px';
}
if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
  window.addEventListener('pointermove', (e) => { if (!hand.held) lookAt(e.clientX, e.clientY); }, { passive: true });
}
el.input.addEventListener('input', () => {
  if (timer.running || !el.input.value) return;
  const r = el.input.getBoundingClientRect();
  lookAt(r.left + 40, r.top);
  setMood('curious');
  clearTimeout(talkTimer);
  talkTimer = setTimeout(restMood, 2200);
});

// left alone for a minute she dozes off, and wakes up when you come back
const NAP_AFTER = 60000;
let activeAt = Date.now(), asleep = false;
function stirred() {
  activeAt = Date.now();
  if (!asleep) return;
  asleep = false;
  animate(el.mochi, 'boing');
  say(pick(LINES.wake), 'surprised', 1800);
}
['pointermove', 'pointerdown', 'keydown', 'scroll'].forEach(n => window.addEventListener(n, stirred, { passive: true, capture: true }));
setInterval(() => {
  if (asleep) { puff('zzz', 1); return; }
  if (Date.now() - activeAt < NAP_AFTER || timer.running || hand.held || meeting) return;
  asleep = true;
  clearTimeout(talkTimer);
  setMood('sleepy');
  setBubble('zzz…', true);
  puff('zzz', 1);
}, 2500);

function burst(origin, big) {
  if (reduceMotion.matches) return;
  const r = origin.getBoundingClientRect();
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  const n = big ? 36 : 14;
  for (let i = 0; i < n; i++) {
    const bit = document.createElement('span');
    bit.className = 'bit';
    bit.style.background = CONFETTI[i % CONFETTI.length];
    bit.style.left = cx + 'px';
    bit.style.top = cy + 'px';
    if (i % 3 === 0) bit.style.borderRadius = '50%';
    document.body.appendChild(bit);
    const a = Math.random() * Math.PI * 2;
    const dist = (big ? 90 : 46) + Math.random() * (big ? 130 : 50);
    const dx = Math.cos(a) * dist, dy = Math.sin(a) * dist - (big ? 40 : 16);
    bit.animate([
      { transform: 'translate(-50%, -50%) scale(1) rotate(0deg)', opacity: 1 },
      { transform: 'translate(calc(-50% + ' + dx + 'px), calc(-50% + ' + (dy + 36) + 'px)) scale(0.4) rotate(' + Math.random() * 360 + 'deg)', opacity: 0 }
    ], { duration: 650 + Math.random() * 250, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' }).onfinish = () => bit.remove();
  }
}

// ---------- derived data ----------
const isOpen = (t) => !t.done;
// a day counts when you finish a task or a focus session. one missed day in any seven is a rest day.
const activeDay = (d) => !!doneLog[d] || (garden[d] || []).length > 0;
function streakDays() {
  let d = today(), n = 0, rest = '';
  if (!activeDay(d)) d = addDays(d, -1); // today is not over yet
  for (;;) {
    if (activeDay(d)) n++;
    else if (activeDay(addDays(d, -1)) && (!rest || daysBetween(d, rest) >= 7)) rest = d;
    else return n;
    d = addDays(d, -1);
  }
}
const timeLabel = (s) => { const [h, m] = s.split(':').map(Number); return clockLabel(h, m); };
const nowTime = () => { const n = manilaNow(); return pad(n.h) + ':' + pad(n.m); };
const timePassed = (t) => !t.done && t.time && t.due === today() && t.time < nowTime();
const byWhen = (a, b) => (a.due || '9999').localeCompare(b.due || '9999') || (a.time || '99').localeCompare(b.time || '99');
// ----- exams -----
const daysLeft = (t) => daysBetween(today(), t.due);
const canPlan = (t) => t.exam && !t.done && !t.planned && t.due && daysLeft(t) >= 2;
const STUDY_ON = [1, 2, 4, 7, 10]; // days before the exam, closest first
function planStudy(t) {
  const before = snapshot();
  const on = STUDY_ON.filter(n => n <= daysLeft(t)).slice(0, t.pri === 1 ? 2 : t.pri === 3 ? 5 : 3).reverse();
  t.planned = true;
  on.forEach((n, i) => tasks.unshift({ id: newId(), text: ('Study for ' + t.text).slice(0, 80), cat: t.cat, pri: 2, due: addDays(t.due, -n), done: false, doneAt: '', repeat: 'none', mins: 0, time: '', steps: [], days: [], dom: 0, exam: false, note: 'Study day ' + (i + 1) + ' of ' + on.length + '. Even 25 minutes helps.' }));
  persistAndRender();
  say('study days are set. we can do this!', 'proud', 3600);
  showUndo(on.length + ' study days added', before);
}

// ----- repeats -----
const REPEATS = ['none', 'daily', 'weekdays', 'weekly', 'days', 'monthly'];
const weekdayOf = (s) => parse(s).getDay();
function repeatLabel(t) {
  if (t.repeat === 'days') return [1, 2, 3, 4, 5, 6, 0].filter(d => (t.days || []).includes(d)).map(d => WEEKDAYS[d]).join(', ');
  return t.repeat;
}
function stepRepeat(t, from) { // the first matching day after "from"
  if (t.repeat === 'weekly') return addDays(from, 7);
  if (t.repeat === 'monthly') { // the 31st becomes the last day of a short month, then goes back to the 31st
    const d = parse(from), want = t.dom || d.getDate(), last = new Date(d.getFullYear(), d.getMonth() + 2, 0).getDate();
    return key(new Date(d.getFullYear(), d.getMonth() + 1, Math.min(want, last)));
  }
  const allowed = t.repeat === 'weekdays' ? [1, 2, 3, 4, 5] : t.repeat === 'days' && (t.days || []).length ? t.days : [0, 1, 2, 3, 4, 5, 6];
  let next = addDays(from, 1);
  while (!allowed.includes(weekdayOf(next))) next = addDays(next, 1);
  return next;
}
function nextDue(t) {
  let next = stepRepeat(t, t.due || today());
  while (next <= today()) next = stepRepeat(t, next);
  return next;
}
function dueInfo(t) {
  if (!t.due) return null;
  const diff = daysBetween(today(), t.due);
  const d = parse(t.due);
  const short = MONTHS[d.getMonth()].slice(0, 3) + ' ' + d.getDate();
  if (t.done) return { label: short, cls: '' };
  if (diff === 0) return { label: 'today', cls: 'today' };
  if (diff === 1) return { label: 'tomorrow', cls: '' };
  if (diff === -1) return { label: 'yesterday', cls: 'late' };
  if (diff < 0) return { label: -diff + 'd overdue', cls: 'late' };
  if (diff < 7) return { label: WEEKDAYS[d.getDay()], cls: '' };
  return { label: short, cls: '' };
}
function inView(t) {
  const td = today();
  if (tab === 'today') return !t.done && (!t.due || t.due <= td);
  if (tab === 'upcoming') return !t.done && t.due && t.due > td;
  if (tab === 'done') return t.done;
  return true;
}
function visibleTasks() {
  const list = tasks.filter(t => (query ? [t.text, t.note || '', ...(t.steps || []).map(s => s.t)].join(' ').toLowerCase().includes(query) : inView(t)) && (catFilter === 'all' || t.cat === catFilter));
  list.sort((a, b) => {
    if (a.done !== b.done) return a.done ? 1 : -1;
    if (tab === 'done' && !query) return (b.doneAt || '').localeCompare(a.doneAt || '');
    if (sort === 'priority') return (b.pri - a.pri) || byWhen(a, b);
    return byWhen(a, b) || (b.pri - a.pri);
  });
  return list;
}

// ---------- renderers ----------
function renderStats() {
  checkThings();
  const td = today();
  el.streak.textContent = streakDays();
  el.doneToday.textContent = doneLog[td] || 0;
  el.overdue.textContent = tasks.filter(t => !t.done && t.due && t.due < td).length;
  el.focusMin.textContent = focus[td] || 0;
}

// month folders nap when empty, wake up with tasks, and beam when everything is done
const face = (d) => '<svg class="face" viewBox="0 0 34 13" aria-hidden="true">' + d + '</svg>';
const FACES = {
  asleep: face('<path d="M4 5q3 3 6 0M24 5q3 3 6 0M15.500 9h3"/>'),
  awake: face('<path d="M7 4.500v1.500M27 4.500v1.500" stroke-width="4"/><path d="M14 7q3 4 6 0"/>'),
  happy: face('<path d="M4 6q3-4 6 0M24 6q3-4 6 0M14 7q3 4.500 6 0"/>')
};
function renderFolders() {
  el.yearLabel.textContent = viewY;
  const nowY = parse(today()).getFullYear(), nowM = parse(today()).getMonth();
  el.folders.replaceChildren(...MONTHS.map((name, m) => {
    const prefix = viewY + '-' + pad(m + 1);
    const inMonth = tasks.filter(t => t.due && t.due.startsWith(prefix));
    const open = inMonth.filter(isOpen);
    const cats = [];
    (open.length ? open : inMonth).forEach(t => { if (!cats.includes(t.cat) && cats.length < 3) cats.push(t.cat); });
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'folder' + (m === viewM ? ' here' : '') + (viewY === nowY && m === nowM ? ' now' : '');
    b.style.setProperty('--fc', FOLDER_COLORS[m % FOLDER_COLORS.length]);
    b.dataset.month = m;
    b.setAttribute('aria-label', name.slice(0, 3) + (open.length ? ' ' + open.length + ' to do' : inMonth.length ? ' all done' : '') + ', ' + name + ' ' + viewY);
    b.innerHTML = '<span class="body">' + (open.length ? FACES.awake : inMonth.length ? FACES.happy : FACES.asleep) + '<b></b> <small></small></span>';
    $('b', b).textContent = name.slice(0, 3);
    $('small', b).textContent = open.length ? open.length + ' to do' : inMonth.length ? 'all done' : '';
    return b;
  }));
}
function scrollFolderIntoView() {
  const f = $('.folder.here', el.folders);
  if (f) el.folders.scrollLeft = f.offsetLeft - (el.folders.clientWidth - f.offsetWidth) / 2;
}

function renderCalendar() {
  el.monthTitle.textContent = MONTHS[viewM] + ' ' + viewY;
  const td = today();
  const first = new Date(viewY, viewM, 1).getDay();
  const cells = [];
  for (let i = 0; i < 42; i++) {
    const d = new Date(viewY, viewM, 1 - first + i);
    const k = key(d);
    const here = tasks.filter(t => t.due === k);
    const open = here.filter(isOpen);
    const shown = (open.length ? open : here).slice(0, 3);
    const extra = here.length - shown.length;
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.date = k;
    b.className = 'day' + (d.getMonth() !== viewM ? ' dim' : '') + (k === td ? ' today' : '') + (k === picked ? ' sel' : '')
      + (open.length && k < td ? ' late' : '') + (here.length && !open.length ? ' clear' : '') + (holiday(k) ? ' hol' : '');
    b.setAttribute('aria-label', WEEKDAYS[d.getDay()] + ' ' + d.getDate() + ' ' + MONTHS[d.getMonth()] + ', ' + here.length + (here.length === 1 ? ' task' : ' tasks') + (holiday(k) ? ', ' + holiday(k) : ''));
    b.setAttribute('aria-pressed', k === picked ? 'true' : 'false');
    b.innerHTML = '<span class="n">' + d.getDate() + '</span><span class="st">' + shown.map(t => dotHTML(t.cat)).join('') + (extra > 0 ? '<em>+' + extra + '</em>' : '') + '</span>';
    cells.push(b);
  }
  el.days.replaceChildren(...cells);
}

const compact = window.matchMedia('(max-width: 899px)'); // phones and small tablets
let weekOff = 0, weekMode = 'tasks'; // how many weeks back, and what the bars show
const duration = (m) => (m >= 60 ? Math.floor(m / 60) + ' h ' : '') + (m % 60 || m < 60 ? m % 60 + ' min' : '').trim();
function renderWeek() {
  $('#letterBtn').hidden = since > addDays(letterWeek(), 5);
  const td = today(), from = weekMode === 'focus' ? focus : doneLog;
  const cols = Array.from({ length: 7 }, (_, i) => addDays(td, weekOff * 7 - 6 + i)).map(k => ({ k, n: from[k] || 0, label: WEEKDAYS[weekdayOf(k)] }));
  const max = Math.max(weekMode === 'focus' ? 25 : 2, ...cols.map(c => c.n)), sum = cols.reduce((n, c) => n + c.n, 0);
  $('#weekTitle').textContent = weekOff ? dayName(cols[0].k) + ' to ' + dayName(cols[6].k) : 'This week';
  $('#weekNext').disabled = !weekOff;
  $$('#weekMode button').forEach(b => { const on = b.dataset.mode === weekMode; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  el.week.replaceChildren(...cols.map(c => {
    const d = document.createElement('div');
    d.className = 'wcol' + (c.k === td ? ' is-today' : '');
    d.innerHTML = '<b>' + c.n + '</b><div class="wtrack"><div class="wbar"></div></div><span>' + c.label + '</span>';
    $('.wbar', d).style.setProperty('--h', Math.round(c.n / max * 100) + '%');
    return d;
  }));
  // which category got the time
  const by = {};
  if (weekMode === 'focus') cols.forEach(c => Object.entries(focusCats[c.k] || {}).forEach(([id, m]) => { const k = CATS[id] ? id : 'free'; by[k] = (by[k] || 0) + m; }));
  const known = Object.values(by).reduce((a, b) => a + b, 0);
  if (known && sum > known) by.free = (by.free || 0) + sum - known;
  $('#weekCats').hidden = !known;
  $('#weekCats').innerHTML = Object.entries(by).sort((a, b) => b[1] - a[1]).map(([id, m]) => '<li>' + dotHTML(id) + esc(CATS[id] ? CATS[id].n : 'No category') + ' <b>' + duration(m) + '</b></li>').join('');
  const s = streakDays();
  $('#weekNote').textContent = weekMode === 'focus' ? (sum ? duration(sum) + ' focused' + (weekOff ? ' that week.' : ' in the last 7 days.') : 'No focus sessions ' + (weekOff ? 'that week.' : 'yet this week.'))
    : weekOff ? sum + (sum === 1 ? ' task' : ' tasks') + ' done that week.'
    : s ? s + ' day streak. One rest day a week is okay.' : 'Finish one thing to start a streak.';
}
$('#weekPrev').addEventListener('click', () => { weekOff--; renderWeek(); });
$('#weekNext').addEventListener('click', () => { weekOff = Math.min(0, weekOff + 1); renderWeek(); });
$('#weekMode').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { weekMode = b.dataset.mode; renderWeek(); } });

const tick = '<svg viewBox="0 0 16 16"><path d="M3 8.5l3.2 3.2L13 5"/></svg>';

function buildTask(t) {
  const li = document.createElement('li');
  li.className = 'task' + (t.done ? ' done' : '') + (t.id === freshId ? ' enter' : '');
  li.dataset.id = t.id;
  li.dataset.cat = t.cat;
  const info = dueInfo(t);
  li.innerHTML =
    '<label class="check"><input type="checkbox"><span class="box">' + tick + '</span></label>' +
    '<div class="tbody"><span class="label"></span><div class="meta"></div></div>' +
    '<div class="acts">' +
      (t.done ? '' : '<button type="button" class="act" data-act="focus">' + ic('i-clock') + '</button>') +
      '<button type="button" class="act" data-act="edit">' + ic('i-pencil') + '</button>' +
      '<button type="button" class="act del" data-act="del">' + ic('i-trash') + '</button>' +
    '</div>';
  const box = $('input', li);
  box.checked = t.done;
  box.setAttribute('aria-label', 'Mark "' + t.text + '" as done');
  $('.label', li).textContent = t.text;
  const meta = $('.meta', li);
  const addTag = (html, cls, title) => {
    const sp = document.createElement('span');
    sp.className = 'tag ' + (cls || '');
    sp.innerHTML = html;
    if (title) sp.title = title;
    meta.appendChild(sp);
  };
  // only say what the group heading and the colored checkbox do not
  if (info && info.cls !== 'today') addTag(esc(info.label) + (t.time && !t.done ? ', ' + timeLabel(t.time) : ''), info.cls);
  else if (t.time && !t.done) addTag(timeLabel(t.time), timePassed(t) ? 'late' : '');
  if (t.exam) addTag('exam', '');
  if (t.pri === 3) addTag('urgent', 'p3');
  addTag(esc(CATS[t.cat].n), '');
  if (t.repeat !== 'none') addTag(repeatLabel(t), '');
  if (t.mins) addTag(t.mins + ' min focused', '');
  addExtra(li, t);
  $('[data-act="focus"]', li)?.setAttribute('aria-label', 'Focus on "' + t.text + '"');
  $('[data-act="edit"]', li).setAttribute('aria-label', 'Edit "' + t.text + '"');
  $('[data-act="del"]', li).setAttribute('aria-label', 'Delete "' + t.text + '"');
  return li;
}

// steps and notes: one line of text that opens them under the task
const openRows = new Set();
function peekText(t) {
  const s = t.steps || [], n = s.filter(x => x.d).length;
  return [s.length ? n + ' of ' + s.length + (s.length === 1 ? ' step' : ' steps') : '', t.note ? (/https?:\/\//.test(t.note) ? 'note with link' : 'note') : '', canPlan(t) ? 'plan study days' : ''].filter(Boolean).join(', ');
}
function addExtra(li, t) {
  if (!peekText(t)) return;
  const open = openRows.has(t.id), body = $('.tbody', li);
  li.classList.toggle('open', open);
  body.insertAdjacentHTML('beforeend', '<button type="button" class="peek" aria-expanded="' + open + '">' + peekText(t) + '</button>');
  if (!open) return;
  const box = document.createElement('div');
  box.className = 'extra';
  if ((t.steps || []).length) {
    box.innerHTML = '<ul class="steps-list">' + t.steps.map((s, i) => '<li><label class="step"><input type="checkbox" data-step="' + i + '"' + (s.d ? ' checked' : '') + '><span>' + esc(s.t) + '</span></label></li>').join('') + '</ul>';
  }
  if (t.note) {
    const p = document.createElement('p');
    p.className = 'note';
    t.note.split(/(https?:\/\/[^\s<>"]*[^\s<>".,;:!?)])/).forEach((part, i) => {
      if (i % 2 === 0) { p.append(part); return; }
      const a = document.createElement('a');
      a.href = part; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = part;
      p.append(a);
    });
    box.appendChild(p);
  }
  if (canPlan(t)) box.insertAdjacentHTML('beforeend', '<button type="button" class="btn-soft plan-btn" data-plan>Add study days before it</button>');
  body.appendChild(box);
}

// Group the list so late things stand apart from today's.
function groupOf(t) {
  const td = today();
  if (t.done) return tab === 'done' ? (t.doneAt === td ? 'Finished today' : 'Finished earlier') : 'Done';
  if (!t.due) return 'Anytime';
  if (t.due < td) return 'Overdue';
  if (t.due === td) return 'Today';
  return daysBetween(td, t.due) < 7 ? 'Next 7 days' : 'Later';
}
function renderList() {
  const all = visibleTasks();
  const shown = expanded ? all : all.slice(0, PAGE_SIZE);
  const rows = [];
  let last = null;
  shown.forEach(t => {
    const g = sort === 'date' || t.done ? groupOf(t) : 'Most pressing first';
    if (g !== last) {
      last = g;
      const h = document.createElement('li');
      h.className = 'group' + (g === 'Overdue' ? ' is-late' : '');
      h.innerHTML = '<span></span>';
      $('span', h).textContent = g;
      if (g === 'Overdue') h.insertAdjacentHTML('beforeend', '<button type="button" class="link-btn" data-act="today">Move all to today</button>');
      rows.push(h);
    }
    const row = buildTask(t);
    rows.push(row);
  });
  el.list.replaceChildren(...rows);
  freshId = null;
  el.showMore.hidden = all.length <= PAGE_SIZE;
  el.showMore.textContent = expanded ? 'Show fewer' : 'Show ' + (all.length - PAGE_SIZE) + ' more';
  el.empty.hidden = shown.length > 0;
  if (!shown.length) {
    el.emptyText.textContent =
      query ? 'No tasks match that search.' :
      !tasks.length ? 'A clean meadow. Add your first task!' :
      catFilter !== 'all' ? 'No ' + CATS[catFilter].n.toLowerCase() + ' tasks here.' :
      tab === 'today' ? 'All clear for today. Go have a snack.' :
      tab === 'upcoming' ? 'Nothing coming up. Enjoy the quiet.' :
      tab === 'done' ? 'Nothing finished yet. You got this!' : 'Nothing here yet.';
  }
  el.clearDone.hidden = !tasks.some(t => t.done);
  el.clearExamples.hidden = !tasks.some(t => t.id.startsWith('ex-'));
  balance();
}
// on wide screens, let the shorter column follow along when the list is much longer
function balance() {
  const layout = $('.layout'), side = $('.side');
  if (zen || !side.offsetHeight) return;
  layout.classList.add('loose');
  // "Coming up" goes under the shorter column, so neither side has a big hole
  const up = $('.up-sheet'), left = layout.firstElementChild, tall = (c) => [...c.children].reduce((n, x) => n + (x === up ? 0 : x.offsetHeight + 24), 0);
  const home = !compact.matches && tall(left) - tall(side) > 0 ? side : left;
  if (up.parentNode !== home) home.appendChild(up);
  const gap = layout.firstElementChild.offsetHeight - side.offsetHeight;
  side.style.setProperty('--side-h', side.offsetHeight + 'px');
  layout.classList.toggle('loose', gap > 120);
}
window.addEventListener('resize', balance);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(balance);

function renderTabs() {
  const td = today();
  $('#cToday').textContent = tasks.filter(t => !t.done && (!t.due || t.due <= td)).length;
  $('#cUp').textContent = tasks.filter(t => !t.done && t.due && t.due > td).length;
  $('#cAll').textContent = tasks.length;
  $('#cDone').textContent = tasks.filter(t => t.done).length;
  $$('.tabbtn').forEach(b => { const on = b.dataset.tab === tab && !query; b.classList.toggle('is-active', on); b.setAttribute('aria-selected', on); b.tabIndex = b.dataset.tab === tab ? 0 : -1; });
  el.pill.style.transform = 'translateX(' + (['today', 'upcoming', 'all', 'done'].indexOf(tab) * 100) + '%)';
  el.pill.style.opacity = query ? 0 : 1;
}

function renderCatFilter() {
  el.catFilter.innerHTML = '<option value="all">All categories</option>' + cats.map(c => '<option value="' + c.id + '">' + esc(c.n) + '</option>').join('');
  if (!CATS[catFilter]) catFilter = 'all';
  el.catFilter.value = catFilter;
}

function renderFocusSelect() {
  const prev = el.focusTask.value;
  const open = tasks.filter(t => !t.done || (t.id === prev && !fresh())); // a finished task stays linked until its session ends
  el.focusTask.replaceChildren(...[{ id: '', text: 'Free focus' }].concat(open).map(t => {
    const o = document.createElement('option');
    o.value = t.id;
    o.textContent = t.id ? CATS[t.cat].n + ' · ' + t.text : t.text;
    return o;
  }));
  el.focusTask.value = open.some(t => t.id === prev) ? prev : '';
}

function renderPanels() {
  const td = today();
  const open = tasks.filter(isOpen);
  const ahead = open.filter(t => t.due && t.due > td)
    .sort((a, b) => byWhen(a, b) || (b.pri - a.pri))
    .filter((t, i, all) => i < 5 || (t.exam && all.filter(x => x.exam).indexOf(t) < 3)); // the next exams always show
  el.upsEmpty.hidden = ahead.length > 0;
  el.ups.replaceChildren(...ahead.map(t => {
    const li = document.createElement('li');
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'up'; b.dataset.date = t.due;
    const info = dueInfo(t);
    b.innerHTML = dotHTML(t.cat) + '<span class="up-text"></span> <span class="tag ' + info.cls + '"></span>';
    $('.up-text', b).textContent = t.text;
    const label = t.exam && daysLeft(t) > 1 ? 'exam in ' + daysLeft(t) + ' days' : t.exam ? 'exam ' + info.label : info.label;
    $('.tag', b).textContent = label;
    $('.tag', b).classList.toggle('exam', !!t.exam);
    b.setAttribute('aria-label', t.text + ' ' + label + ', open that day');
    li.appendChild(b);
    return li;
  }));
  const done = tasks.length - open.length;
  const pct = tasks.length ? Math.round(done / tasks.length * 100) : 0;
  el.progText.textContent = done + ' of ' + tasks.length + ' done';
  el.progPct.textContent = pct + '%';
  el.progBar.style.width = pct + '%';
  const counts = cats.map(c => c.id).map(k => [k, open.filter(t => t.cat === k).length]);
  const max = Math.max(1, ...counts.map(c => c[1]));
  el.mix.replaceChildren(...counts.map(([k, n]) => {
    const row = document.createElement('div');
    row.className = 'mix-row';
    row.dataset.cat = k;
    row.innerHTML = dotHTML(k) + '<div class="mix-mid"><span>' + esc(CATS[k].n) + '</span><div class="mix-bar"><i></i></div></div><b>' + n + '</b>';
    $('.mix-bar i', row).style.setProperty('--w', Math.round(n / max * 100) + '%');
    return row;
  }));
}

// ---------- day / month pop-up ----------
function dlgTasks() {
  if (!dlgState) return [];
  const { type, key: k } = dlgState;
  const match = (d) => d && (type === 'day' ? d === k : d.startsWith(k));
  const list = tasks.filter(t => match(t.due) || (t.done && match(t.doneAt)));
  list.sort((a, b) => (a.done - b.done) || byWhen(a, b) || (b.pri - a.pri));
  return list;
}
function renderDialog() {
  if (!dlgState || !el.dlg.open) return;
  const { type, key: k } = dlgState;
  const td = today();
  const list = dlgTasks();
  const done = list.filter(t => t.done).length;
  if (type === 'day') {
    const d = parse(k), diff = daysBetween(td, k);
    el.dlgKicker.textContent = diff === 0 ? 'Today' : diff === 1 ? 'Tomorrow' : diff === -1 ? 'Yesterday' : FULLDAYS[d.getDay()];
    if (holiday(k)) el.dlgKicker.textContent += ', ' + holiday(k);
    el.dlgTitle.textContent = MONTHS[d.getMonth()] + ' ' + d.getDate() + ', ' + d.getFullYear();
  } else {
    const [y, m] = k.split('-').map(Number);
    el.dlgKicker.textContent = 'Month folder';
    el.dlgTitle.textContent = MONTHS[m - 1] + ' ' + y;
  }
  el.dlgSum.textContent = list.length ? done + ' done · ' + (list.length - done) + ' to do' : 'No tasks yet';
  el.dlgBar.style.width = (list.length ? Math.round(done / list.length * 100) : 0) + '%';
  el.dlgList.replaceChildren(...list.map(buildTask));
  el.dlgEmpty.hidden = list.length > 0;
  el.dlgEmpty.textContent = type === 'day'
    ? (k < td ? 'Nothing was logged for this day.' : 'Nothing planned yet. Add something below!')
    : 'This folder is empty. Pick a day in the calendar to fill it.';
  el.dlgForm.hidden = type !== 'day';
}
function openDialog(type, k) {
  dlgState = { type, key: k };
  if (!el.dlg.open && el.dlg.showModal) el.dlg.showModal();
  renderDialog();
}
function closeDialog() { document.body.appendChild(el.toast); if (el.dlg.open) el.dlg.close(); dlgState = null; }
el.dlgClose.addEventListener('click', closeDialog);
el.dlg.addEventListener('click', (e) => { if (e.target === el.dlg) closeDialog(); });
el.dlg.addEventListener('close', () => { document.body.appendChild(el.toast); dlgState = null; });
el.dlgForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = el.dlgInput.value.trim();
  if (!text || !dlgState || dlgState.type !== 'day') { el.dlgInput.focus(); return; }
  const t = { id: newId(), text, cat: firstCat(), pri: 2, due: dlgState.key, done: false, doneAt: '', repeat: 'none', mins: 0 };
  tasks.unshift(t);
  freshId = t.id;
  el.dlgInput.value = '';
  persistAndRender();
  animate(el.mochi, 'boing');
  say(pick(LINES.add), 'happy');
  el.dlgInput.focus();
});
el.ups.addEventListener('click', (e) => {
  const b = e.target.closest('.up');
  if (!b) return;
  const d = parse(b.dataset.date);
  viewY = d.getFullYear(); viewM = d.getMonth(); picked = b.dataset.date;
  renderFolders(); renderCalendar(); scrollFolderIntoView();
  openDialog('day', b.dataset.date);
});

function renderAll() {
  renderClasses(); renderThings();
  renderGarden(); renderStats(); renderFolders(); renderCalendar(); renderWeek(); renderPanels(); renderTabs(); renderCatFilter(); renderDialog(); renderList(); renderFocusSelect();
}
function renderSides() {
  renderStats(); renderFolders(); renderCalendar(); renderWeek(); renderPanels(); renderTabs(); renderFocusSelect();
}
function persistAndRender() { writeStore(); renderAll(); }

// ---------- composer ----------
const radio = (name) => (el.form.querySelector('input[name="' + name + '"]:checked') || {}).value;
function renderCatPicker() {
  const now = CATS[radio('cat')] ? radio('cat') : firstCat();
  el.catPicker.innerHTML = cats.map(c =>
    '<label data-cat="' + c.id + '"><input type="radio" name="cat" value="' + c.id + '"' + (c.id === now ? ' checked' : '') + '><span>' + dotHTML(c.id) + esc(c.n) + '</span></label>').join('');
}
renderCatPicker();
function pickCat(id) { const r = $('input[value="' + (CATS[id] ? id : firstCat()) + '"]', el.catPicker); if (r) r.checked = true; }

// ----- edit categories -----
const catDlg = $('#catDialog'), catRows = $('#catRows');
function renderCatRows() {
  catRows.innerHTML = cats.map(c => '<li data-cat="' + c.id + '"><button type="button" class="cat-color" aria-label="Change color of ' + esc(c.n) + '"><i class="dot"></i></button>'
    + '<input type="text" maxlength="18" aria-label="Category name" value="' + esc(c.n) + '">'
    + '<button type="button" class="icon-btn cat-del" aria-label="Delete ' + esc(c.n) + '"' + (cats.length < 2 ? ' disabled' : '') + '>' + ic('i-trash') + '</button></li>').join('');
  $('#catAdd').hidden = cats.length >= MAX_CATS;
}
function catsChanged() { setCats(cats); persistAndRender(); renderCatPicker(); syncQuickChips(); }
$('#editCats').addEventListener('click', () => { renderCatRows(); catDlg.showModal(); });
catRows.addEventListener('click', (e) => {
  const li = e.target.closest('li');
  const c = li && CATS[li.dataset.cat];
  if (!c) return;
  if (e.target.closest('.cat-color')) {
    const i = CAT_COLORS.indexOf(c.c), next = CAT_COLORS.map((_, n) => CAT_COLORS[(i + 1 + n) % CAT_COLORS.length]);
    c.c = next.find(x => !cats.some(o => o.c === x)) || next[0]; // skip colors that are taken
    catsChanged();
  } else if (e.target.closest('.cat-del') && cats.length > 1) {
    const before = snapshot();
    const n = tasks.filter(t => t.cat === c.id).length;
    setCats(cats.filter(x => x !== c));
    adoptStrays();
    catsChanged(); renderCatRows();
    showUndo(c.n + ' deleted' + (n ? '. ' + n + (n === 1 ? ' task' : ' tasks') + ' moved to ' + cats[0].n : ''), before);
  }
});
catRows.addEventListener('change', (e) => {
  const c = CATS[e.target.closest('li').dataset.cat], name = e.target.value.trim();
  if (!name) { e.target.value = c.n; return; }
  c.n = name;
  catsChanged();
});
catRows.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('input')) e.target.blur(); });
$('#catAdd').addEventListener('click', () => {
  const free = CAT_COLORS.find(x => !cats.some(c => c.c === x)) || CAT_COLORS[0];
  cats.push({ id: 'c' + newId(), n: 'New category', c: free });
  catsChanged(); renderCatRows();
  const box = $('li:last-child input', catRows);
  box.focus(); box.select();
});
$$('.cat-close').forEach(b => b.addEventListener('click', () => catDlg.close()));
catDlg.addEventListener('click', (e) => { if (e.target === catDlg) catDlg.close(); });
catDlg.addEventListener('close', () => document.body.appendChild(el.toast));

function syncQuickChips() {
  $$('[data-quick]').forEach(b => {
    const q = b.dataset.quick;
    const want = q === 'none' ? '' : addDays(today(), Number(q));
    b.classList.toggle('on', el.due.value === want);
    b.setAttribute('aria-pressed', el.due.value === want);
  });
  // the closed form still shows what a new task will get
  const cat = radio('cat') || firstCat();
  const quick = $('.chip-btn.on[data-quick]');
  const d = el.due.value && !quick ? parse(el.due.value) : null;
  el.moreSum.innerHTML = dotHTML(cat) + '<span class="cut">' + esc(CATS[cat].n) + '</span>, ' + PRI[radio('pri') || 2]
    + (d ? ', ' + MONTHS[d.getMonth()].slice(0, 3) + ' ' + d.getDate() : '')
    + (el.repeat.value !== 'none' ? ', ' + repeatLabel({ repeat: el.repeat.value, days: pickedDays() }) : '');
}
// ----- chosen days in the form -----
$('#dayPicker').innerHTML = [1, 2, 3, 4, 5, 6, 0].map(d => '<label><input type="checkbox" name="wday" value="' + d + '"><span>' + WEEKDAYS[d] + '</span></label>').join('');
const pickedDays = () => $$('#dayPicker input:checked').map(i => Number(i.value));
function showDays(days) {
  $('#dayField').hidden = el.repeat.value !== 'days';
  if (days) $$('#dayPicker input').forEach(i => { i.checked = days.includes(Number(i.value)); });
}
el.repeat.addEventListener('change', () => showDays(el.repeat.value === 'days' && !pickedDays().length ? [weekdayOf(el.due.value || today())] : null));

// ----- steps in the form -----
let draft = [];
function renderSteps(focusAt = -1) {
  $('#stepEdit').innerHTML = draft.map((s, i) => '<li><input type="text" maxlength="100" data-i="' + i + '" aria-label="Step ' + (i + 1) + '" placeholder="Step ' + (i + 1) + '" value="' + esc(s.t) + '"><button type="button" class="icon-btn" data-i="' + i + '" aria-label="Remove step ' + (i + 1) + '">' + ic('i-x') + '</button></li>').join('');
  $('#addStep').hidden = draft.length >= 20;
  if (focusAt >= 0) $('input[data-i="' + focusAt + '"]', $('#stepEdit'))?.focus();
}
$('#addStep').addEventListener('click', () => { draft.push({ t: '', d: false }); renderSteps(draft.length - 1); });
$('#stepEdit').addEventListener('input', (e) => { draft[e.target.dataset.i].t = e.target.value; });
$('#stepEdit').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { draft.splice(b.dataset.i, 1); renderSteps(); $('#addStep').focus(); } });
$('#stepEdit').addEventListener('keydown', (e) => { // Enter goes to the next step instead of saving the task
  if (e.key !== 'Enter' || !e.target.matches('input')) return;
  e.preventDefault();
  const i = Number(e.target.dataset.i);
  if (!e.target.value.trim()) return;
  if (i === draft.length - 1 && draft.length < 20) draft.push({ t: '', d: false });
  renderSteps(Math.min(i + 1, draft.length - 1));
});
function clearExtras() { el.exam.checked = false; showDays([]); el.time.value = ''; el.note.value = ''; draft = []; renderSteps(); }
$$('[data-quick]').forEach(b => b.addEventListener('click', () => {
  el.due.value = b.dataset.quick === 'none' ? '' : addDays(today(), Number(b.dataset.quick));
  syncQuickChips();
}));
el.due.addEventListener('input', syncQuickChips);
function setDetails(open) {
  el.details.hidden = !open;
  el.more.setAttribute('aria-expanded', open);
}
el.more.addEventListener('click', () => setDetails(el.details.hidden));
el.form.addEventListener('change', syncQuickChips);


// ----- dates typed in the task: "Math quiz Friday 3pm" -----
const DAY_WORDS = [['sunday', 'linggo'], ['monday', 'mon', 'lunes'], ['tuesday', 'tues', 'tue', 'martes'], ['wednesday', 'wed', 'miyerkules', 'miyerkoles'], ['thursday', 'thurs', 'thu', 'huwebes'], ['friday', 'fri', 'biyernes'], ['saturday', 'sabado']];
const dayFrom = (w) => DAY_WORDS.findIndex(l => l.includes(w.toLowerCase()));
const DAY_RE = '(?:' + DAY_WORDS.flat().sort((a, b) => b.length - a.length).join('|') + ')';
const MONTH_RE = '(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?|enero|pebrero|marso|abril|mayo|hunyo|hulyo|agosto|setyembre|oktubre|nobyembre|disyembre)';
const PH_MONTHS = ['enero', 'pebrero', 'marso', 'abril', 'mayo', 'hunyo', 'hulyo', 'agosto', 'setyembre', 'oktubre', 'nobyembre', 'disyembre'];
function readTask(raw, td) {
  let text = ' ' + raw + ' ';
  const out = { due: '', time: '', repeat: '', days: [], exam: false };
  const take = (re, use) => { // use a match once, and take it out of the title
    const m = text.match(new RegExp('(?<=\\s)' + re + '(?=[\\s,.!?])', 'i'));
    if (!m || use(m) === false) return false;
    text = text.slice(0, m.index) + ' ' + text.slice(m.index + m[0].length);
    return true;
  };
  const real = (y, m, d) => { const x = new Date(y, m, d); return x.getMonth() === m && x.getDate() === d ? key(x) : ''; };
  const upcoming = (m, d, y) => { const now = parse(td), k = real(y || now.getFullYear(), m, d); return !k ? '' : !y && k < td ? real(now.getFullYear() + 1, m, d) : k; };
  const clock = (h, m, half) => { h = Number(h); m = Number(m || 0); if (m > 59 || h > 23 || (half && (h < 1 || h > 12))) return false; if (half) h = h % 12 + (half === 'pm' ? 12 : 0); out.time = pad(h) + ':' + pad(m); };
  // repeats
  take('(?:every|each)\\s*day|araw-araw|everyday|daily', () => { out.repeat = 'daily'; })
  || take('(?:every\\s+)?weekdays?', () => { out.repeat = 'weekdays'; })
  || take('(?:every|each|tuwing)\\s+(' + DAY_RE + '(?:(?:\\s*,\\s*|\\s+(?:and|at|&)\\s+|\\s*/\\s*)' + DAY_RE + ')*)', (m) => {
    out.days = [...new Set(m[1].match(new RegExp(DAY_RE, 'gi')).map(dayFrom))];
    out.repeat = out.days.length > 1 ? 'days' : 'weekly';
  })
  || take('every\\s+week|weekly', () => { out.repeat = 'weekly'; })
  || take('every\\s+month|monthly|buwan-buwan', () => { out.repeat = 'monthly'; });
  // times
  take('(?:at\\s+|by\\s+)?(\\d{1,2})(?::(\\d{2}))?\\s?([ap])\\.?m\\.?', (m) => clock(m[1], m[2], m[3].toLowerCase() + 'm'))
  || take('(?:alas|ala)[\\s-]+(\\d{1,2})(?::(\\d{2}))?\\s+(?:ng|sa)\\s+(umaga|tanghali|hapon|gabi)', (m) => clock(m[1], m[2], m[3].toLowerCase() === 'umaga' ? 'am' : 'pm'))
  || take('at\\s+(\\d{1,2}):(\\d{2})', (m) => clock(m[1], m[2]))
  || take('(?:at\\s+)?(?:12\\s?nn|noon)', () => { out.time = '12:00'; });
  // days
  take('(?:today|ngayon(?:g araw)?)', () => { out.due = td; })
  || take('tonight|mamayang gabi', () => { out.due = td; if (!out.time) out.time = '20:00'; })
  || take('tomorrow|tmrw|tmr|bukas', () => { out.due = addDays(td, 1); })
  || take('sa makalawa', () => { out.due = addDays(td, 2); })
  || take('next week|sa susunod na linggo', () => { out.due = addDays(td, 7); })
  || take('in (\\d{1,3}) (day|week)s?', (m) => { out.due = addDays(td, Number(m[1]) * (m[2].toLowerCase() === 'week' ? 7 : 1)); })
  || take('(?:on\\s+|by\\s+|due\\s+|sa\\s+)?' + MONTH_RE + '\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?(?:,?\\s+(20\\d{2}))?', (m) => {
    const w = m[1].toLowerCase(), ph = PH_MONTHS.indexOf(w), i = ph >= 0 ? ph : MONTHS.findIndex(x => x.toLowerCase().startsWith(w.slice(0, 3)));
    out.due = upcoming(i, Number(m[2]), Number(m[3]) || 0);
    if (!out.due) return false;
  })
  || take('(?:on|by|due|sa)\\s+(\\d{1,2})/(\\d{1,2})(?:/(20\\d{2}))?', (m) => { out.due = upcoming(Number(m[1]) - 1, Number(m[2]), Number(m[3]) || 0); if (!out.due) return false; })
  || (!out.days.length && take('(?:(on|by|this|due|sa|sa darating na|next|sa susunod na)\\s+)?(' + DAY_RE + ')', (m) => {
    const w = m[2].toLowerCase(), lead = (m[1] || '').toLowerCase();
    if (w === 'linggo' && !lead) return false; // "linggo" alone usually means week
    const ahead = (dayFrom(w) - weekdayOf(td) + 7) % 7 || 7, monday = (weekdayOf(td) + 6) % 7;
    out.due = addDays(td, ahead + (/next|susunod/.test(lead) && monday + ahead < 7 ? 7 : 0));
  }));
  // a repeat starts on its first matching day
  if (out.days.length && !out.due) { let d = td; while (!out.days.includes(weekdayOf(d))) d = addDays(d, 1); out.due = d; }
  if (out.repeat === 'weekdays' && !out.due) { let d = td; while ([0, 6].includes(weekdayOf(d))) d = addDays(d, 1); out.due = d; }
  if (out.repeat === 'weekly') out.days = [];
  if (out.time && !out.due) out.due = td;
  if (/\b(exam|exams|quiz|midterms?|finals|pagsusulit)\b/i.test(raw) && !/\b(study|review|reviewer|prepare|for|para|aral|mag-aral|notes)\b/i.test(raw)) out.exam = true;
  out.text = text.replace(/\s+/g, ' ').trim().replace(/(?:\s+(?:on|at|by|due|sa|ng|every|tuwing))+$/i, '').replace(/^[\s,.-]+|[\s,-]+$/g, '');
  const mine = cats.find(c => !DEFAULT_CATS.some(d => d.n === c.n) && c.n.length > 2 && (' ' + raw.toLowerCase() + ' ').includes(' ' + c.n.toLowerCase() + ' '));
  out.cat = mine ? mine.id : '';
  return out.text && (out.due || out.repeat || out.exam || out.cat) ? out : null;
}
let ignored = ''; // text the person asked to keep as typed
const heardNow = () => (editId || el.input.value.trim() === ignored ? null : readTask(el.input.value.trim(), today()));
function renderHeard() {
  const h = heardNow(), box = $('#heard');
  box.hidden = !h;
  if (!h) { box.textContent = ''; return; }
  const d = h.due && parse(h.due), n = h.due ? daysBetween(today(), h.due) : 0;
  const when = !h.due ? '' : n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : WEEKDAYS[d.getDay()] + ', ' + dayName(h.due) + (d.getFullYear() !== parse(today()).getFullYear() ? ' ' + d.getFullYear() : '');
  const bits = [when + (h.time ? (when ? ' at ' : '') + timeLabel(h.time) : ''), h.repeat && 'repeats ' + repeatLabel(h), h.exam && 'exam', h.cat && CATS[h.cat].n].filter(Boolean).join(', ');
  box.innerHTML = '<span>' + esc(bits) + '</span><button type="button" class="link-btn">Keep as typed</button>';
}
el.input.addEventListener('input', () => { if (el.input.value.trim() !== ignored) ignored = ''; renderHeard(); });
$('#heard').addEventListener('click', (e) => { if (e.target.closest('button')) { ignored = el.input.value.trim(); renderHeard(); el.input.focus(); } });

function jumpToMonthOf(dateStr) {
  if (!dateStr) return;
  const d = parse(dateStr);
  viewY = d.getFullYear(); viewM = d.getMonth();
}

function leaveEditMode() {
  editId = null;
  el.addLabel.textContent = 'Add';
  el.composerTitle.textContent = 'New task';
  el.cancelEdit.hidden = true;
  $('#deleteTask').hidden = true;
  el.input.value = '';
  el.repeat.value = 'none';
  clearExtras();
  pickCat(firstCat());
  el.form.elements.pri.value = '2';
  el.due.value = today();
  setDetails(false);
  syncQuickChips();
}

el.form.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = el.input.value.trim();
  if (!text) { animate(el.form, 'shake'); el.input.focus(); return; }
  const heard = heardNow();
  if (heard) { // what was typed wins over the form
    if (heard.due) el.due.value = heard.due;
    if (heard.time) el.time.value = heard.time;
    if (heard.repeat) { el.repeat.value = heard.repeat; showDays(heard.days); }
    if (heard.exam) el.exam.checked = true;
    if (heard.cat) pickCat(heard.cat);
  }
  const data = { text: heard ? heard.text : text, cat: radio('cat') || firstCat(), pri: Number(radio('pri')) || 2, due: el.due.value || (el.time.value ? today() : ''), repeat: el.repeat.value,
    time: el.time.value, exam: el.exam.checked, note: el.note.value.trim(), steps: draft.map(s => ({ t: s.t.trim(), d: s.d })).filter(s => s.t) };
  data.days = data.repeat === 'days' ? pickedDays() : [];
  if (data.repeat === 'days' && !data.days.length) data.days = [weekdayOf(data.due || today())];
  const old = editId && tasks.find(x => x.id === editId);
  data.dom = data.repeat !== 'monthly' ? 0 : old && old.dom && old.due === data.due ? old.dom : Number((data.due || today()).slice(8));

  if (editId) {
    const t = tasks.find(x => x.id === editId);
    if (t) Object.assign(t, data);
    leaveEditMode();
    jumpToMonthOf(data.due);
    persistAndRender();
    animate(el.mochi, 'boing');
    say(pick(LINES.save), 'happy');
    return;
  }

  const t = { id: newId(), done: false, doneAt: '', mins: 0, ...data };
  tasks.unshift(t);
  freshId = t.id;
  ignored = '';
  if (heard && heard.due) el.due.value = today(); // the next task starts fresh
  if (canPlan(t)) openRows.add(t.id); // so the study plan button is in view
  query = ''; el.search.value = '';
  if (catFilter !== 'all' && catFilter !== t.cat) catFilter = 'all';
  if (!inView(t)) tab = t.due > today() ? 'upcoming' : 'all';
  jumpToMonthOf(t.due);
  el.input.value = '';
  el.repeat.value = 'none';
  clearExtras();
  syncQuickChips();
  persistAndRender();
  scrollFolderIntoView();
  renderHeard();
  el.input.focus();
  animate(el.mochi, 'boing');
  if (canPlan(t)) say('an exam in ' + daysLeft(t) + ' days! want to plan study days?', 'curious', 5000);
  else say(pick(LINES.add), 'happy');
});

el.cancelEdit.addEventListener('click', () => { leaveEditMode(); });
el.input.addEventListener('keydown', (e) => { if (e.key === 'Escape' && editId) leaveEditMode(); });

function startEdit(id) {
  const t = tasks.find(x => x.id === id);
  if (!t) return;
  editId = id;
  el.input.value = t.text;
  el.due.value = t.due;
  el.repeat.value = t.repeat;
  el.time.value = t.time || '';
  el.exam.checked = !!t.exam;
  el.note.value = t.note || '';
  draft = (t.steps || []).map(s => ({ ...s }));
  renderSteps();
  showDays(t.days || []);
  pickCat(t.cat);
  const p = el.form.querySelector('input[name="pri"][value="' + t.pri + '"]'); if (p) p.checked = true;
  el.addLabel.textContent = 'Save';
  el.composerTitle.textContent = 'Editing task';
  el.cancelEdit.hidden = false;
  $('#deleteTask').hidden = false;
  setDetails(true);
  renderHeard();
  setView('tasks');
  syncQuickChips();
  el.form.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'center' });
  el.input.focus();
}

// ---------- undo ----------
let toastTimer = null, undoState = null;
const snapshot = () => JSON.stringify(allState());
function hideToast() { el.toast.hidden = true; undoState = null; }
function showUndo(text, before) {
  undoState = before;
  el.toastText.textContent = text;
  // a pop-up covers the page, so the message has to live inside it
  ($('dialog[open]') || document.body).appendChild(el.toast);
  el.toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(hideToast, 7000);
}
el.toastUndo.addEventListener('click', () => {
  if (!undoState) return;
  takeState(JSON.parse(undoState));
  renderCatPicker(); renderCatRows();
  hideToast();
  persistAndRender();
  say('phew, brought back!', 'happy');
});

// ---------- list actions ----------
function onListChange(e) {
  if (!e.target.matches('input[type="checkbox"]')) return;
  const li = e.target.closest('.task');
  const t = tasks.find(x => x.id === li.dataset.id);
  if (!t) return;
  if (e.target.dataset.step) {
    t.steps[e.target.dataset.step].d = e.target.checked;
    writeStore();
    $('.peek', li).textContent = peekText(t);
    if (!t.done && t.steps.every(s => s.d)) { animate(el.mochi, 'boing'); say('all steps done! tick it off?', 'proud', 3600); }
    return;
  }
  const td = today();
  t.done = e.target.checked;
  if (t.done) logDone(td, 1); else if (t.doneAt) logDone(t.doneAt, -1);
  t.doneAt = t.done ? td : '';
  let spawned = false;
  if (t.done && t.repeat !== 'none') {
    const next = nextDue(t);
    const copy = { ...t, id: newId(), done: false, doneAt: '', due: next, mins: 0, planned: false, steps: (t.steps || []).map(s => ({ ...s, d: false })) };
    tasks.unshift(copy);
    t.nextId = copy.id;
    spawned = true;
  } else if (!t.done && t.nextId) { // unticked: take back the next one it made
    tasks = tasks.filter(x => x.id !== t.nextId || x.done);
    delete t.nextId;
    spawned = true;
  }
  writeStore();
  li.classList.toggle('done', t.done);
  animate($('.check', li), 'pop');
  renderSides(); renderThings();

  if (t.done) {
    burst($('.box', li), false);
    animate(el.mochi, 'boing');
    const leftToday = tasks.filter(x => !x.done && x.due && x.due <= td).length;
    const hadToday = tasks.some(x => x.done && x.doneAt === td);
    if (leftToday === 0 && hadToday) { burst(el.mochi, true); say(pick(LINES.allDone), 'proud', 4200); puff('star', 5); }
    else if (spawned) say('done! next one is set for ' + dueInfo(tasks[0]).label + '.', 'cheer');
    else say(pick(LINES.done), 'cheer');
  } else {
    say(pick(LINES.undo), 'wink');
  }
  if (!inView(t) || spawned || dlgState) setTimeout(renderList, 380);
  else { el.clearDone.hidden = !tasks.some(x => x.done); }
  if (dlgState) setTimeout(renderDialog, 420);
}

function onListClick(e) {
  if (e.target.closest('[data-act="today"]')) {
    const td = today();
    const before = snapshot();
    const late = tasks.filter(t => !t.done && t.due && t.due < td);
    late.forEach(t => { t.due = td; });
    persistAndRender();
    say('fresh start for those!', 'happy');
    showUndo(late.length + (late.length === 1 ? ' task' : ' tasks') + ' moved to today', before);
    return;
  }
  const peek = e.target.closest('.peek');
  if (peek) {
    const id = peek.closest('.task').dataset.id;
    if (!openRows.delete(id)) openRows.add(id);
    const list = e.currentTarget;
    if (list === el.dlgList) renderDialog(); else renderList();
    $('[data-id="' + CSS.escape(id) + '"] .peek', list)?.focus();
    return;
  }
  if (e.target.closest('[data-plan]')) { planStudy(tasks.find(t => t.id === e.target.closest('.task').dataset.id)); return; }
  if (e.target.closest('.extra')) return;
  const btn = e.target.closest('.act') || (e.target.closest('.tbody') && $('[data-act="edit"]', e.target.closest('.task'))); // tapping the text edits it
  if (!btn) return;
  const li = btn.closest('.task');
  const id = li.dataset.id;
  const act = btn.dataset.act;
  if (act === 'edit') { closeDialog(); startEdit(id); return; }
  if (act === 'focus') {
    closeDialog();
    el.focusTask.value = id;
    const t = tasks.find(x => x.id === id);
    say('ready to study "' + t.text.slice(0, 28) + '"? hit start!', 'idle', 3600);
    goTo('focus');
    return;
  }
  if (act === 'del') {
    const before = snapshot();
    tasks = tasks.filter(t => t.id !== id);
    if (editId === id) leaveEditMode();
    writeStore();
    say(pick(LINES.remove), 'surprised');
    showUndo('Task deleted', before);
    const finish = () => { renderAll(); };
    if (reduceMotion.matches) { finish(); return; }
    li.classList.add('leave');
    li.addEventListener('animationend', finish, { once: true });
  }
}
[el.list, el.dlgList].forEach(l => { l.addEventListener('change', onListChange); l.addEventListener('click', onListClick); });

el.clearDone.addEventListener('click', () => { const before = snapshot(); tasks = tasks.filter(t => !t.done); persistAndRender(); say(pick(LINES.remove), 'surprised'); showUndo('Done tasks cleared', before); });
el.clearExamples.addEventListener('click', () => {
  const before = snapshot();
  tasks.forEach(t => { if (t.id.startsWith('ex-') && t.done && t.doneAt) logDone(t.doneAt, -1); });
  tasks = tasks.filter(t => !t.id.startsWith('ex-'));
  persistAndRender();
  say('fresh start! the meadow is yours.', 'happy');
  showUndo('Example tasks removed', before);
});

// ---------- tabs, filters, sort ----------
el.tabs.addEventListener('click', (e) => {
  const b = e.target.closest('.tabbtn');
  if (!b) return;
  showTab(b.dataset.tab);
});
el.tabs.addEventListener('keydown', (e) => { // left and right arrows, Home and End
  const all = $$('.tabbtn'), i = all.indexOf(document.activeElement);
  const to = { ArrowRight: (i + 1) % all.length, ArrowLeft: (i + all.length - 1) % all.length, Home: 0, End: all.length - 1 }[e.key];
  if (i < 0 || to === undefined) return;
  e.preventDefault();
  showTab(all[to].dataset.tab);
  all[to].focus();
});
function showTab(name) {
  tab = name;
  query = ''; el.search.value = '';
  expanded = false;
  renderTabs(); renderList();
}
el.search.addEventListener('input', () => { query = el.search.value.trim().toLowerCase(); expanded = false; renderTabs(); renderList(); });
el.showMore.addEventListener('click', () => { expanded = !expanded; renderList(); });
// Phones and narrow windows show one section at a time; wide screens show everything.
const VIEWS = { tasks: 'Mochi’s Meadow', calendar: 'Calendar', focus: 'Focus', progress: 'Progress' };
const glide = (node) => node.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'start' });
function setView(name) {
  document.documentElement.dataset.view = name;
  $('#viewTitle').textContent = compact.matches ? VIEWS[name] : VIEWS.tasks;
  $$('button', el.dock).forEach(b => { if (b.dataset.view === name) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
}
function goTo(name, node) {
  setView(name);
  if (compact.matches && !node) window.scrollTo(0, 0);
  else glide(node || $('#' + name));
}
compact.addEventListener('change', () => { setView(document.documentElement.dataset.view); $('.layout').firstElementChild.appendChild($('.up-sheet')); balance(); });
el.dock.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (b) goTo(b.dataset.view);
});
$$('.stat').forEach(b => b.addEventListener('click', () => {
  const go = b.dataset.go;
  if (go === 'today' || go === 'done') { showTab(go); goTo('tasks', el.tabs); }
  else goTo(go);
}));
function shiftYear(n) { viewY += n; renderFolders(); renderCalendar(); }
$('#prevYear').addEventListener('click', () => shiftYear(-1));
$('#nextYear').addEventListener('click', () => shiftYear(1));
el.catFilter.addEventListener('change', () => { catFilter = el.catFilter.value; expanded = false; renderList(); });
el.sort.value = sort;
el.sort.addEventListener('change', () => { sort = el.sort.value; writeStore(); renderList(); });

// ---------- calendar + folders ----------
function shiftMonth(n) {
  const d = new Date(viewY, viewM + n, 1);
  viewY = d.getFullYear(); viewM = d.getMonth();
  renderFolders(); renderCalendar(); scrollFolderIntoView();
}
el.prev.addEventListener('click', () => shiftMonth(-1));
el.next.addEventListener('click', () => shiftMonth(1));
el.goToday.addEventListener('click', () => {
  const n = parse(today());
  viewY = n.getFullYear(); viewM = n.getMonth();
  picked = today();
  el.due.value = picked; syncQuickChips();
  renderFolders(); renderCalendar(); scrollFolderIntoView();
});
el.folders.addEventListener('click', (e) => {
  const b = e.target.closest('.folder');
  if (!b) return;
  viewM = Number(b.dataset.month);
  renderFolders(); renderCalendar(); scrollFolderIntoView();
  openDialog('month', viewY + '-' + pad(viewM + 1));
});
el.days.addEventListener('click', (e) => {
  const b = e.target.closest('.day');
  if (!b) return;
  const k = b.dataset.date;
  picked = k;
  const d = parse(k);
  if (d.getMonth() !== viewM || d.getFullYear() !== viewY) { viewY = d.getFullYear(); viewM = d.getMonth(); renderFolders(); }
  if (!editId) { el.due.value = k; syncQuickChips(); }
  renderCalendar();
  openDialog('day', k);
});

// ---------- focus garden ----------
// Longer sessions grow rarer flowers. Each one is drawn with its base at 0,0.
const petals = (n, d, fill) => Array.from({ length: n }, (_, i) => '<path d="' + d + '" transform="translate(0 -20) rotate(' + (i * 360 / n) + ')" fill="' + fill + '"/>').join('');
const KINDS = {
  tulip: { name: 'tulip', from: 5, art: '<path d="M-20 -26A20 24 0 0 0 0 0V-36Z" fill="url(#f-pink)"/><path d="M20 -26A20 24 0 0 1 0 0V-36Z" fill="url(#f-hot)"/><path d="M-20 -44L0 -29L20 -44V-24A20 24 0 0 1 -20 -24Z" fill="url(#f-pink)" opacity=".9"/>' },
  heart: { name: 'heart blossom', from: 25, art: petals(5, 'M0 0C-15 -8 -15 -23 -6 -24C-3 -24 -1 -22 0 -19C1 -22 3 -24 6 -24C15 -23 15 -8 0 0Z', 'url(#f-hot)') + '<circle cy="-20" r="6.5" fill="url(#f-gold)"/>' },
  star:  { name: 'starflower', from: 45, art: petals(8, 'M0 0C-7 -9 -6 -20 0 -28C6 -20 7 -9 0 0Z', 'url(#f-blue)') + petals(8, 'M0 0C-4 -6 -4 -11 0 -16C4 -11 4 -6 0 0Z', '#fff') + '<circle cy="-20" r="6" fill="url(#f-gold)"/>' }
};
const kindFor = (mins) => mins >= KINDS.star.from ? 'star' : mins >= KINDS.heart.from ? 'heart' : 'tulip';

const timer = { mode: 'focus', total: 25 * 60, left: 25 * 60, running: false, endAt: 0, id: null };
const fresh = () => !timer.running && timer.left === timer.total;


const GROW_LINES = ['Roots first. One thing at a time.', 'Look, it is getting taller!', 'You two are doing great.', 'Almost there. Petals are coming.'];
const focusText = () => speak(focusLineText());
function focusLineText() {
  const mins = timer.total / 60;
  if (timer.mode === 'break') return timer.running ? 'Stretch, sip some water, rest your eyes.' : 'It bloomed! Take a 5 minute break?';
  if (timer.running) return GROW_LINES[Math.min(3, Math.floor((1 - timer.left / timer.total) * 4))];
  return fresh() ? 'Drag the seed. ' + mins + ' minutes grows a ' + KINDS[kindFor(mins)].name + '.' : 'Paused. Your flower is waiting.';
}

// ----- the drawing: the seed sits at a depth, and the plant is redrawn for how much has grown -----
const PLANT_X = 205, SURFACE = 110, TOP = 60;
const depthOf = (mins) => 128 + mins / 60 * 140;
const clamp01 = (n) => Math.min(1, Math.max(0, n));
function drawPlant(g, seedY) { // g runs from 0 (seed) to 1 (in bloom)
  const len = (seedY - TOP) * g, tip = seedY - len;
  $('#stem').setAttribute('d', 'M' + PLANT_X + ' ' + seedY + 'c-7 ' + -len / 3 + ' 7 ' + -len * 2 / 3 + ' 0 ' + -len);
  $('#roots').setAttribute('d', [[-20, 13], [-7, 20], [8, 19], [20, 12]].map(([x, y]) => 'M' + PLANT_X + ' ' + (seedY + 6) + 'q' + x * g * 0.3 + ' ' + y * g * 0.8 + ' ' + x * g + ' ' + y * g).join(''));
  const put = (id, y, k) => $(id).setAttribute('transform', 'translate(' + PLANT_X + ' ' + y + ') scale(' + k.toFixed(3) + ')');
  put('#leafL', 103, clamp01((103 - tip) / 26));
  put('#leafR', 92, clamp01((92 - tip) / 22));
  const open = clamp01((g - 0.78) / 0.22);
  put('#bud', tip, clamp01(g * 6) * (1 - open));
  put('#bloom', tip + 3, open * 1.12);
}
function showTimer() {
  const m = Math.floor(timer.left / 60), s = timer.left % 60;
  const ready = fresh() && timer.mode === 'focus';
  const mins = timer.mode === 'focus' ? timer.total / 60 : Number(el.focusLen.value);
  // every digit gets an equal slot, so the numbers do not jiggle as they change
  el.timeText.innerHTML = (pad(m) + ':' + pad(s)).replace(/./g, c => '<i' + (c === ':' ? ' class="colon"' : '') + '>' + c + '</i>');
  const kind = kindFor(mins);
  if (el.bloom.dataset.kind !== kind) { el.bloom.dataset.kind = kind; el.bloom.innerHTML = KINDS[kind].art; }
  const y = depthOf(mins);
  el.seed.style.transform = 'translate(' + PLANT_X + 'px, ' + y + 'px)';
  drawPlant(ready || timer.mode === 'break' ? 1 : 0.04 + 0.96 * (1 - timer.left / timer.total), y);
  el.modeText.textContent = timer.running
    ? 'until ' + new Date(timer.endAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
    : timer.mode === 'break' ? 'break' : ready ? '' : 'paused';
  if (!breath) el.focusLine.textContent = focusText();
  el.focusSheet.dataset.state = timer.running ? 'on' : fresh() ? 'ready' : 'paused';
  el.focusSheet.dataset.mode = timer.mode;
  document.title = timer.running ? pad(m) + ':' + pad(s) + ' · Mochi\'s Meadow' : timer.mode === 'break' && fresh() ? "It bloomed! · Mochi's Meadow" : "Mochi's Meadow";
  el.focusGo.textContent = timer.running ? 'Pause' : !fresh() ? 'Resume' : timer.mode === 'break' ? 'Start break' : 'Start';
  el.focusReset.textContent = timer.mode === 'break' ? 'Skip' : 'End';
  el.focusReset.hidden = ready;
  $$('.mark').forEach(k => k.classList.toggle('on', Number(k.dataset.len) === mins));
}
function tickTimer() {
  const left = Math.max(0, Math.round((timer.endAt - Date.now()) / 1000));
  if (left !== timer.left) { timer.left = left; showTimer(); }
  if (left <= 0) finishTimer();
}
let wake = null;
function keepAwake(on) { // stops a phone from sleeping mid-session, where the browser allows it
  try {
    if (on && navigator.wakeLock) navigator.wakeLock.request('screen').then(w => { if (timer.running) wake = w; else w.release(); }).catch(() => {});
    else if (wake) { wake.release(); wake = null; }
  } catch (e) { /* optional */ }
}
function startTimer() {
  if (timer.mode === 'focus' && fresh()) setZen(true);
  timer.endAt = Date.now() + timer.left * 1000;
  runTimer();
  saveTimer();
  readyBell();
}
function runTimer() {
  timer.running = true;
  clearInterval(timer.id);
  timer.id = setInterval(tickTimer, 250);
  clearTimeout(talkTimer);
  keepAwake(true);
  showTimer(); restMood();
}
// a soft three-note chime, so you know it ended while you are in another tab
let bell = null;
function readyBell() { // browsers only allow sound that starts from a press
  try { bell = bell || new (window.AudioContext || window.webkitAudioContext)(); bell.resume(); } catch (e) { bell = null; }
}
// after a refresh the browser mutes the page again, so any press while a session runs brings the chime back
['click', 'pointerup', 'keydown'].forEach(n => window.addEventListener(n, () => {
  if (timer.running && (!bell || bell.state !== 'running')) readyBell();
}, true));

// optional desktop alert: unlike sound, it works even if the page is untouched since a refresh
const ALERT_KEY = 'mochi-meadow-alerts';
const alertBtn = $('#alertBtn');
let alerts = false;
const canAlert = () => 'Notification' in window && Notification.permission === 'granted';
function setAlerts(on) {
  alerts = on;
  alertBtn.textContent = on ? 'Alert on' : 'Alert off';
  alertBtn.setAttribute('aria-pressed', on);
  try { localStorage.setItem(ALERT_KEY, on ? 'on' : 'off'); } catch (e) { /* optional */ }
}
// phones do not let a page show these, so the button is only for computers
if ('Notification' in window && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
  alertBtn.hidden = false;
  try { setAlerts(localStorage.getItem(ALERT_KEY) === 'on' && canAlert()); } catch (e) { /* stays off */ }
  alertBtn.addEventListener('click', async () => {
    if (alerts) { setAlerts(false); return; }
    try { if (!canAlert()) await Notification.requestPermission(); } catch (e) { /* handled below */ }
    if (canAlert()) setAlerts(true);
    else alertBtn.textContent = 'Alerts are blocked here';
  });
}
function sendAlert(title, body) {
  if (!alerts || !canAlert()) return;
  try {
    const n = new Notification(title, { body, icon: 'favicon.svg', tag: 'mochi-focus' }); // one tag, so two tabs show one alert
    n.onclick = () => { window.focus(); n.close(); };
  } catch (e) { /* optional */ }
}
function chime() {
  if (!bell || bell.state !== 'running') return; // a muted page would play it late
  [523.25, 659.25, 783.99].forEach((hz, i) => {
    const at = bell.currentTime + i * 0.18, o = bell.createOscillator(), g = bell.createGain();
    o.frequency.value = hz;
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(0.16, at + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, at + 1.3);
    o.connect(g).connect(bell.destination);
    o.start(at); o.stop(at + 1.4);
  });
}
function stopTimer() { clearInterval(timer.id); timer.running = false; keepAwake(false); }
function pauseTimer() { stopTimer(); showTimer(); restMood(); saveTimer(); }

// the session is saved too, so a refresh or a closed tab does not lose it
const TIMER_KEY = 'mochi-meadow-timer';
function saveTimer() {
  try {
    localStorage.setItem(TIMER_KEY, JSON.stringify({ mode: timer.mode, total: timer.total, left: timer.left, running: timer.running, endAt: timer.endAt, len: Number(el.focusLen.value), task: el.focusTask.value }));
  } catch (e) { /* the timer still works, it just will not survive a refresh */ }
}
// put a task back in the list even if it was ticked during the session
function linkTask(id) {
  const t = tasks.find(x => x.id === id);
  if (t && t.done) el.focusTask.add(new Option(CATS[t.cat].n + ' · ' + t.text, t.id));
}
function readTimer() { try { return JSON.parse(localStorage.getItem(TIMER_KEY)); } catch (e) { return null; } }
function restoreTimer(onLoad) {
  const s = readTimer();
  if (!s || !(s.total > 0) || !(s.left >= 0) || !(s.len >= 5 && s.len <= 60)) return;
  stopTimer();
  el.focusLen.value = s.len;
  linkTask(s.task);
  el.focusTask.value = tasks.some(t => t.id === s.task) ? s.task : '';
  Object.assign(timer, { mode: s.mode === 'break' ? 'break' : 'focus', total: s.total, left: s.left, endAt: s.endAt });
  if (s.running && s.endAt > Date.now()) { timer.left = Math.round((s.endAt - Date.now()) / 1000); runTimer(); }
  else if (s.running) { finishTimer(true); return; } // it ended while the page was closed
  else if (timer.mode === 'break' && onLoad) toFocus(); // an old break nobody started
  showTimer();
}
function logMinutes(mins, day = today()) {
  focus[day] = (focus[day] || 0) + mins;
  const t = tasks.find(x => x.id === el.focusTask.value);
  if (t) t.mins = (t.mins || 0) + mins;
  const split = focusCats[day] = focusCats[day] || {}, id = t ? t.cat : 'free';
  split[id] = (split[id] || 0) + mins;
}
function toFocus() { timer.mode = 'focus'; timer.total = timer.left = Number(el.focusLen.value) * 60; }
function finishTimer(away) {
  const other = readTimer();
  if (other && other.endAt !== timer.endAt) { restoreTimer(); return; } // another tab already finished this one
  stopTimer();
  if (!away) {
    chime();
    if (timer.mode === 'focus') sendAlert('Your flower bloomed!', Math.round(timer.total / 60) + ' minutes done. Time for a break.');
    else sendAlert('Break over', 'Ready when you are.');
  }
  if (timer.mode === 'focus') {
    const mins = Math.round(timer.total / 60);
    const td = away ? dateFmt.format(new Date(timer.endAt)) : today();
    logMinutes(mins, td);
    (garden[td] = garden[td] || []).push({ k: kindFor(mins), m: mins });
    writeStore();
    timer.mode = 'break';
    timer.total = timer.left = 5 * 60;
    if (away) { toFocus(); say('your flower bloomed while you were away! (+' + mins + ' min)', 'proud', 6000); }
    else {
      burst(el.plotBox, true);
      animate(el.mochi, 'boing');
      say(pick(LINES.focusDone) + ' (+' + mins + ' min)', 'proud', 4200);
    }
    renderList(); renderGarden(true); renderWeek(); renderThings();
  } else {
    toFocus();
    say('break over. ready when you are!', 'happy', 3200);
  }
  timer.endAt = 0;
  showTimer(); renderStats(); saveTimer();
}
el.focusTask.addEventListener('change', saveTimer);
el.focusGo.addEventListener('click', () => (timer.running ? pauseTimer() : startTimer()));
el.focusReset.addEventListener('click', () => {
  const spent = timer.mode === 'focus' ? Math.floor((timer.total - timer.left) / 60) : 0;
  stopTimer();
  toFocus();
  setZen(false);
  timer.endAt = 0;
  showTimer(); restMood(); saveTimer();
  if (spent) { // stopping early still counts the minutes, it just does not plant a flower
    logMinutes(spent); writeStore(); renderStats(); renderList(); renderWeek();
    say(spent + (spent === 1 ? ' minute' : ' minutes') + ' still count!', 'happy');
  }
});

// setting the length: drag the ring, use the arrow keys, or pick a preset
function setLen(mins) {
  if (!fresh() || timer.mode !== 'focus') return;
  el.focusLen.value = mins;
  toFocus(); showTimer(); saveTimer();
}
el.focusLen.addEventListener('input', () => {
  if (fresh() && timer.mode === 'focus') setLen(el.focusLen.value);
  else el.focusLen.value = timer.mode === 'focus' ? timer.total / 60 : el.focusLen.value;
});
$$('.mark').forEach(k => k.addEventListener('click', (e) => { e.stopPropagation(); setLen(Number(k.dataset.len)); }));
let dragging = false;
function dragTo(e) {
  const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(el.plot.getScreenCTM().inverse());
  setLen(Math.min(60, Math.max(5, Math.round((pt.y - 128) / 140 * 12) * 5)));
}
el.seed.addEventListener('pointerdown', (e) => {
  if (!fresh() || timer.mode !== 'focus') return;
  e.preventDefault();
  dragging = true;
  el.plotBox.classList.add('dragging');
});
window.addEventListener('pointermove', (e) => { if (dragging) dragTo(e); });
['pointerup', 'pointercancel'].forEach(n => window.addEventListener(n, () => { dragging = false; el.plotBox.classList.remove('dragging'); }));

// small animated bits: shapes that fly in and tidy up after themselves
function fling(d, fill, frames, opts) {
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  p.setAttribute('d', d); p.setAttribute('fill', fill); p.style.pointerEvents = 'none';
  el.plot.appendChild(p);
  p.animate(frames, Object.assign({ fill: 'backwards' }, opts)).onfinish = () => p.remove();
}
function water() {
  if (reduceMotion.matches) return;
  for (let i = 0; i < 9; i++) {
    const x = PLANT_X + (Math.random() - 0.5) * 70;
    fling('M0 -6C3 -2 4 0 4 2A4 4 0 0 1 -4 2C-4 0 -3 -2 0 -6Z', i % 2 ? '#d8ecff' : '#7fc4ff', [
      { transform: 'translate(' + x + 'px, 8px) scale(.6)', opacity: 0 },
      { opacity: 1, offset: 0.2 },
      { transform: 'translate(' + x + 'px, ' + SURFACE + 'px) scale(1.1)', opacity: 1, offset: 0.7 },
      { transform: 'translate(' + x + 'px, ' + (SURFACE + 40) + 'px) scale(.7)', opacity: 0 } // soaks into the soil
    ], { duration: 1000, delay: i * 70, easing: 'cubic-bezier(.5,0,.9,.6)' });
  }
  animate(el.plotBox, 'watered');
}
// tap Mochi for a cuddle
function cuddle() {
  if (reduceMotion.matches) return;
  animate($('.mini-in', el.plot), 'boing');
  for (let i = 0; i < 3; i++) {
    const x = 78 + i * 22;
    fling('M0 30C-34 8 -42 -10 -34 -24C-26 -37 -8 -36 0 -20C8 -36 26 -37 34 -24C42 -10 34 8 0 30Z', 'url(#f-hot)', [
      { transform: 'translate(' + x + 'px, 50px) scale(.08)', opacity: 0 },
      { opacity: 1, offset: 0.3 },
      { transform: 'translate(' + (x + (i - 1) * 10) + 'px, 8px) scale(.22)', opacity: 0 }
    ], { duration: 1000, delay: i * 110, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' });
  }
}
$('#mini').addEventListener('click', cuddle);
// before a session, tapping the soil moves the seed there; during one, tapping waters the plant
el.plot.addEventListener('click', (e) => {
  if (e.target.closest('#mini, #seed')) return;
  if (fresh() && timer.mode === 'focus' && e.target.id === 'dirt') dragTo(e); else water();
});
$('#waterBtn').addEventListener('click', water);

// breathing guide: in 4, hold 4, out 6
let breath = null;
const STEPS = [['Breathe in…', 4000], ['Hold…', 4000], ['Breathe out…', 6000]];
function setBreath(on) {
  clearTimeout(breath); breath = null;
  $('#breatheBtn').setAttribute('aria-pressed', on);
  el.focusSheet.classList.toggle('breathing', on);
  if (!on) { el.focusLine.textContent = focusText(); return; }
  let i = 0;
  (function step() {
    el.focusLine.textContent = STEPS[i][0];
    breath = setTimeout(step, STEPS[i][1]);
    i = (i + 1) % STEPS.length;
  })();
}
$('#breatheBtn').addEventListener('click', () => setBreath(!breath));

// soft background sound, made in the browser so there is nothing to download
let audio = null, soundMode = 0;
const SOUNDS = ['Sound off', 'Rain', 'Waves'];
function setSound(n) {
  soundMode = n;
  $('#soundText').textContent = SOUNDS[n];
  $('#soundBtn').setAttribute('aria-pressed', n > 0);
  if (audio) { audio.close(); audio = null; }
  if (!n) return;
  try {
    const ctx = audio = new (window.AudioContext || window.webkitAudioContext)();
    const buf = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate), data = buf.getChannelData(0);
    let low = 0;
    for (let i = 0; i < data.length; i++) { const w = Math.random() * 2 - 1; low = (low + 0.02 * w) / 1.02; data[i] = n === 1 ? w * 0.35 + low * 2 : low * 3.5; }
    const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = n === 1 ? 2600 : 700;
    const g = ctx.createGain(); g.gain.value = 0; g.gain.linearRampToValueAtTime(n === 1 ? 0.12 : 0.3, ctx.currentTime + 1.5);
    src.connect(f).connect(g);
    if (n === 2) { // slow swell
      const swell = ctx.createGain(); swell.gain.value = 0.6;
      const lfo = ctx.createOscillator(), depth = ctx.createGain(); lfo.frequency.value = 0.09; depth.gain.value = 0.4;
      lfo.connect(depth).connect(swell.gain); lfo.start();
      g.connect(swell).connect(ctx.destination);
    } else g.connect(ctx.destination);
    src.start();
  } catch (e) { soundMode = 0; $('#soundText').textContent = 'No sound here'; $('#soundBtn').setAttribute('aria-pressed', 'false'); }
}
$('#soundBtn').addEventListener('click', () => setSound((soundMode + 1) % SOUNDS.length));

// full-screen focus
function setZen(on) {
  if (zen === on) return;
  zen = on;
  el.focusSheet.classList.toggle('zen', on);
  document.documentElement.classList.toggle('zen-open', on);
  $$('.hero, .surface, .tasks-sheet, .classes-sheet, .cal-sheet, .folders-sheet, .up-sheet, .pair, .ground, .dock').forEach(n => { n.inert = on; });
  const t = tasks.find(x => x.id === el.focusTask.value);
  $('#zenTask').textContent = t ? t.text : 'Free focus';
  if (!on) { setBreath(false); if (soundMode) setSound(0); }
  showTimer();
  if (on) el.focusGo.focus({ preventScroll: true, focusVisible: false });
}
$('#zenOpen').addEventListener('click', () => setZen(true));
$('#zenClose').addEventListener('click', () => setZen(false));
document.addEventListener('keydown', (e) => {
  if (!zen) return;
  if (e.key === 'Escape') setZen(false);
  else if (e.key === ' ' && !e.target.closest('button')) { e.preventDefault(); el.focusGo.click(); }
});

// finished flowers stand on the grass beside the plot
const BED_X = [262, 288, 314, 340, 48, 24];
const flowerArt = (k) => '<path d="M0 2V-32" stroke="#5bb98c" stroke-width="4.500" stroke-linecap="round"/><path d="M0 0C-16 -2 -20 -11 -20 -19C-8 -18 -1 -11 0 0Z" fill="url(#f-leaf)"/><g transform="translate(0 -28)">' + KINDS[k].art + '</g>';

// every flower you ever grew, one month at a time
let bedY = parse(today()).getFullYear(), bedM = parse(today()).getMonth();
const flowersIn = (prefix) => Object.keys(garden).filter(d => d.startsWith(prefix)).sort().flatMap(d => garden[d].filter(f => KINDS[f.k]).map(f => ({ ...f, d })));
const dayName = (d) => MONTHS[parse(d).getMonth()].slice(0, 3) + ' ' + parse(d).getDate();
function renderBed() {
  const list = flowersIn(bedY + '-' + pad(bedM + 1)), all = flowersIn('').length, now = parse(today());
  $('#bedMonth').textContent = MONTHS[bedM] + ' ' + bedY;
  $('#bedNext').disabled = bedY === now.getFullYear() && bedM === now.getMonth();
  $('#bed').innerHTML = list.length
    ? list.map((f, i) => '<button type="button" data-i="' + i + '" aria-label="' + dayName(f.d) + ', ' + KINDS[f.k].name + ', ' + f.m + ' minutes"><svg viewBox="-36 -82 72 90" aria-hidden="true">' + flowerArt(f.k) + '</svg></button>').join('')
    : '<p>' + (all ? 'Nothing grew this month.' : 'Finish a focus session to grow your first flower.') + '</p>';
  $('#bedNote').textContent = all ? list.length + (list.length === 1 ? ' flower' : ' flowers') + ' this month, ' + all + ' in all.' : '';
}
$('#bed').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  $$('#bed .on').forEach(x => x.classList.remove('on'));
  b.classList.add('on');
  $('#bedNote').textContent = b.getAttribute('aria-label') + '.';
});
function shiftBed(n) { const d = new Date(bedY, bedM + n, 1); bedY = d.getFullYear(); bedM = d.getMonth(); renderBed(); }
$('#bedPrev').addEventListener('click', () => shiftBed(-1));
$('#bedNext').addEventListener('click', () => shiftBed(1));

function renderGarden(justPlanted) {
  renderBed();
  const list = garden[today()] || [];
  $('#gardenText').textContent = list.length ? list.length + (list.length === 1 ? ' flower' : ' flowers') + ' grown today' : '';
  $('#beds').innerHTML = list.slice(-BED_X.length).map((f, i, a) =>
    '<g transform="translate(' + BED_X[i] + ' 106) scale(.62)"><g class="' + (justPlanted && i === a.length - 1 ? 'new' : '') + '">' + flowerArt(f.k) + '</g></g>').join('');
}

// ---------- sky (follows Philippine time) ----------
const SKY = {
  dawn:  { icon: 'i-sunrise', name: 'Dawn' },
  day:   { icon: 'i-sun', name: 'Day' },
  dusk:  { icon: 'i-sunrise', name: 'Dusk' },
  night: { icon: 'i-moon', name: 'Night' }
};
const SKY_ORDER = ['auto', 'dawn', 'day', 'dusk', 'night'];
let skyMode = 'auto';
function manilaNow() {
  const p = {};
  timeFmt.formatToParts(new Date()).forEach(x => { p[x.type] = x.value; });
  return { h: Number(p.hour) % 24, m: Number(p.minute) };
}
function phaseFor(h, m) {
  const t = h + m / 60;
  if (t >= 3 && t < 7) return 'dawn';
  if (t >= 7 && t < 16.5) return 'day';
  if (t >= 16.5 && t < 19.5) return 'dusk';
  return 'night';
}
function clockLabel(h, m) {
  return ((h % 12) || 12) + ':' + pad(m) + ' ' + (h < 12 ? 'AM' : 'PM');
}
function applySky() {
  const { h, m } = manilaNow();
  const real = phaseFor(h, m);
  const phase = skyMode === 'auto' ? real : skyMode;
  document.documentElement.dataset.time = phase;
  $('meta[name="theme-color"]').content = { dawn: '#5a66b2', day: '#8fd0f5', dusk: '#4d5aa8', night: '#131a44' }[phase]; // colors the bar of the installed app
  el.skyIcon.setAttribute('href', '#' + SKY[phase].icon);
  el.skyText.textContent = skyMode === 'auto'
    ? SKY[phase].name + ' · ' + clockLabel(h, m) + ' PH'
    : 'Previewing ' + SKY[phase].name.toLowerCase();
  el.skyBtn.setAttribute('aria-label', el.skyText.textContent + '. The sky follows Philippine time. Press to preview other times of day.');
}
el.skyBtn.addEventListener('click', () => {
  skyMode = SKY_ORDER[(SKY_ORDER.indexOf(skyMode) + 1) % SKY_ORDER.length];
  applySky();
});
let lastDay = today(), passed = 0, lastState = '';
setInterval(() => {
  applySky();
  const n = tasks.filter(timePassed).length; // a time just went by, so it turns red
  if (n !== passed) { passed = n; if (!el.list.contains(document.activeElement)) renderList(); }
  const state = classState(); // the "now" and "next" marks follow the clock
  if (state !== lastState) { lastState = state; renderClasses(); if (!asleep) restMood(); }
  const td = today();
  if (td !== lastDay) { if (!editId && el.due.value === lastDay) { el.due.value = td; syncQuickChips(); } lastDay = td; applyPrefs(); renderAll(); restMood(); }
}, 30000);

// ---------- saving: backup + safety nets ----------
window.addEventListener('pagehide', writeStore);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') writeStore(); });
window.addEventListener('storage', (e) => {
  if (e.key === TIMER_KEY && e.newValue) { restoreTimer(); return; }
  if (e.key !== STORE_KEY || !e.newValue) return;
  try {
    const d = JSON.parse(e.newValue);
    if (Array.isArray(d.tasks)) { takeState(d); renderCatPicker(); renderAll(); restMood(); }
  } catch (err) { /* ignore */ }
});
try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { /* optional */ }

el.exportBtn.addEventListener('click', () => {
  const blob = new Blob([JSON.stringify({ app: 'mochi-meadow', v: 2, ...allState() }, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'mochi-meadow-backup-' + today() + '.json';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  say('backup saved to your downloads!', 'happy');
});
el.importBtn.addEventListener('click', () => el.importFile.click());
el.importFile.addEventListener('change', () => {
  const f = el.importFile.files[0];
  if (!f) return;
  const r = new FileReader();
  r.onload = () => {
    try {
      const d = JSON.parse(r.result);
      if (!d || !Array.isArray(d.tasks)) throw new Error('bad file');
      const fileCats = cleanCats(d.cats), known = new Set(fileCats.map(c => c.id));
      const clean = d.tasks.filter(t => t && typeof t.text === 'string' && t.text.trim()).map(t => ({
        id: String(t.id || newId()), text: t.text.slice(0, 80), cat: known.has(t.cat) ? t.cat : fileCats[0].id,
        pri: [1, 2, 3].includes(Number(t.pri)) ? Number(t.pri) : 2,
        due: /^\d{4}-\d{2}-\d{2}$/.test(t.due || '') ? t.due : '', done: !!t.done,
        doneAt: /^\d{4}-\d{2}-\d{2}$/.test(t.doneAt || '') ? t.doneAt : '',
        time: /^\d{2}:\d{2}$/.test(t.time || '') ? t.time : '', note: typeof t.note === 'string' ? t.note.slice(0, 1000) : '',
        steps: (Array.isArray(t.steps) ? t.steps : []).filter(s => s && typeof s.t === 'string' && s.t.trim()).slice(0, 20).map(s => ({ t: s.t.slice(0, 100), d: !!s.d })),
        repeat: REPEATS.includes(t.repeat) ? t.repeat : 'none', days: (Array.isArray(t.days) ? t.days : []).filter(d => Number.isInteger(d) && d >= 0 && d < 7), dom: Number(t.dom) || 0, mins: Number(t.mins) || 0, exam: !!t.exam, planned: !!t.planned
      }));
      const before = snapshot();
      setCats(fileCats); renderCatPicker(); syncQuickChips();
      tasks = clean; focus = d.focus && typeof d.focus === 'object' ? d.focus : {};
      doneLog = d.doneLog ? cleanCounts(d.doneLog) : countDone(clean);
      focusCats = cleanSplit(d.focusCats);
      classes = cleanClasses(d.classes);
      things = cleanThings(d.things);
      garden = {};
      Object.entries(d.garden || {}).forEach(([k, v]) => {
        if (Array.isArray(v)) garden[k] = v.filter(x => x && KINDS[x.k]).map(x => ({ k: x.k, m: Number(x.m) || 0 }));
      });
      persistAndRender();
      say('imported ' + clean.length + (clean.length === 1 ? ' task!' : ' tasks!'), 'happy');
      showUndo('Backup imported', before);
    } catch (err) { say("hmm, that file didn't look right.", 'worried'); }
    el.importFile.value = '';
  };
  r.readAsText(f);
});

$('#deleteTask').addEventListener('click', () => {
  const before = snapshot();
  const id = editId;
  leaveEditMode();
  tasks = tasks.filter(t => t.id !== id);
  persistAndRender();
  showUndo('Task deleted', before);
});

// keyboard: N for a new task, / to search
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || $('dialog[open]') || zen || e.target.closest('input, select, textarea')) return;
  const box = e.key === 'n' || e.key === 'N' ? el.input : e.key === '/' ? el.search : null;
  if (!box) return;
  e.preventDefault(); setView('tasks'); box.focus();
});

// ---------- classes ----------
const toMins = (s) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3));
const classesOn = (day) => classes.filter(c => c.days.includes(day)).sort((a, b) => a.start.localeCompare(b.start));
function nextClass() { // the next one that starts today
  const now = toMins(nowTime()), c = classesOn(weekdayOf(today())).find(x => toMins(x.start) >= now);
  return c ? { c, mins: toMins(c.start) - now } : null;
}
function classState() { const n = nextClass(), now = nowTime(); return today() + (n ? n.c.id + (n.mins <= 60 ? n.mins : '') : '') + classesOn(weekdayOf(today())).filter(c => c.end <= now).length; }
let classMode = 'today', classId = null;
function classRow(c, live) {
  const now = nowTime(), next = nextClass();
  const mark = !live ? '' : c.start <= now && now < c.end ? '<em>now</em>' : next && next.c.id === c.id ? '<em class="soon">next</em>' : '';
  return '<li><button type="button" data-id="' + esc(c.id) + '"' + (live && c.end <= now ? ' class="past"' : '') + '><i class="dot"' + (CATS[c.cat] ? ' data-cat="' + c.cat + '"' : '') + '></i><strong>' + esc(c.n) + '</strong>' + mark
    + '<small>' + timeLabel(c.start) + ' to ' + timeLabel(c.end) + (c.room ? ', ' + esc(c.room) : '') + '</small></button></li>';
}
function renderClasses() {
  $('#classes').classList.toggle('none', !classes.length);
  $('#classMode').hidden = !classes.length;
  $$('#classMode button').forEach(b => { const on = b.dataset.mode === classMode; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  const list = (day, live) => '<ul class="classes">' + classesOn(day).map(c => classRow(c, live)).join('') + '</ul>';
  const td = weekdayOf(today());
  const off = holiday(today());
  $('#classList').innerHTML = (classes.length && off && classMode === 'today' ? '<p class="things-note" style="margin-top:0">Today is ' + off + '. Check if your classes push through.</p>' : '') + (!classes.length ? '<p class="soft-empty">Add your subjects to see them here each day.</p>'
    : classMode === 'today' ? (classesOn(td).length ? list(td, true) : '<p class="soft-empty">No classes today.</p>')
    : [1, 2, 3, 4, 5, 6, 0].filter(d => classesOn(d).length).map(d => '<h3 class="classes-day">' + FULLDAYS[d] + '</h3>' + list(d, d === td)).join(''));
}
$('#classMode').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { classMode = b.dataset.mode; renderClasses(); balance(); } });
$('#classDays').innerHTML = [1, 2, 3, 4, 5, 6, 0].map(d => '<label><input type="checkbox" value="' + d + '"><span>' + WEEKDAYS[d] + '</span></label>').join('');
const classDlg = $('#classDialog');
function openClass(id) {
  const c = classes.find(x => x.id === id);
  classId = c ? id : null;
  $('#classTitle').textContent = c ? 'Edit class' : 'New class';
  $('#className').value = c ? c.n : '';
  $('#classStart').value = c ? c.start : '';
  $('#classEnd').value = c ? c.end : '';
  $('#classRoom').value = c ? c.room : '';
  $('#classCat').innerHTML = '<option value="">None</option>' + cats.map(x => '<option value="' + x.id + '">' + esc(x.n) + '</option>').join('');
  $('#classCat').value = c && CATS[c.cat] ? c.cat : '';
  $$('#classDays input').forEach(i => { i.checked = !!c && c.days.includes(Number(i.value)); });
  $('#classDelete').hidden = !c;
  $('#classError').hidden = true;
  classDlg.showModal();
  if (!c) $('#className').focus();
}
$('#addClass').addEventListener('click', () => openClass(null));
$('#classList').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) openClass(b.dataset.id); });
$('#classForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const c = { id: classId || newId(), n: $('#className').value.trim(), days: $$('#classDays input:checked').map(i => Number(i.value)), start: $('#classStart').value, end: $('#classEnd').value, room: $('#classRoom').value.trim(), cat: $('#classCat').value };
  const wrong = !c.n ? 'Add the subject.' : !c.days.length ? 'Pick at least one day.' : !c.start || !c.end ? 'Add when it starts and ends.' : c.end <= c.start ? 'The end has to be after the start.' : '';
  $('#classError').hidden = !wrong;
  $('#classError').textContent = wrong;
  if (wrong) return;
  classes = classId ? classes.map(x => (x.id === classId ? c : x)) : classes.concat(c);
  classDlg.close();
  persistAndRender();
  say(classId ? pick(LINES.save) : c.n + ' is on your schedule!', 'happy');
});
$('#classDelete').addEventListener('click', () => {
  const before = snapshot(), c = classes.find(x => x.id === classId);
  classes = classes.filter(x => x.id !== classId);
  classDlg.close();
  persistAndRender();
  showUndo(c.n + ' deleted', before);
});
$('.class-close').addEventListener('click', () => classDlg.close());
classDlg.addEventListener('click', (e) => { if (e.target === classDlg) classDlg.close(); });

// ---------- help me start ----------
const FIRST_STEPS = [ // the smallest useful thing, by the kind of task
  [/\b(read|chapter|basahin|basa)\b/i, 'Open it and read one paragraph.'],
  [/\b(write|essay|report|draft|paper|paragraph|script|isulat|sulat)\b/i, 'Write one messy sentence. It can be bad.'],
  [/\b(study|review|exam|quiz|midterms?|finals|aral|mag-aral)\b/i, 'Open your notes and read one heading.'],
  [/\b(code|coding|website|app|program|debug|project)\b/i, 'Open the file and find where you stopped.'],
  [/\b(slides?|deck|presentation|powerpoint|canva)\b/i, 'Make one slide with only a title.'],
  [/\b(email|message|send|reply|text|call)\b/i, 'Open the message and type the greeting.'],
  [/\b(submit|form|apply|application|register|enroll)\b/i, 'Open the form and fill in your name.'],
  [/\b(pay|bill|bayad|bayaran)\b/i, 'Open the payment page.'],
  [/\b(clean|tidy|laundry|dishes|linis|laba)\b/i, 'Put away five things.'],
  [/\b(walk|run|exercise|workout|gym|stretch)\b/i, 'Put on your shoes.'],
  [/\b(buy|groceries|shop|bili|bilhin)\b/i, 'List three things to get.'],
  [/\b(return|bring|dalhin|isauli)\b/i, 'Put it in your bag now.']
];
const startDlg = $('#startDialog');
let startList = [], startAt = 0;
function tinyStep(t) {
  const next = (t.steps || []).find(s => !s.d);
  if (next) return 'First step: ' + next.t;
  const hit = FIRST_STEPS.find(([re]) => re.test(t.text));
  return hit ? hit[1] : 'Get what you need in front of you.';
}
function showStart() {
  const t = startList[startAt];
  $('#startTask').textContent = t.text;
  $('#startStep').textContent = tinyStep(t);
  $('#startOther').hidden = startList.length < 2;
}
$('#startBtn').addEventListener('click', () => {
  if (timer.running) { setZen(true); return; }
  const td = today(), now = nextUp();
  startList = now.length ? now : tasks.filter(t => !t.done && t.due > td).sort(byWhen).slice(0, 5);
  if (!startList.length) { say('nothing to start. you are free!', 'happy'); return; }
  startAt = 0;
  showStart();
  startDlg.showModal();
  $('#startGo').focus({ focusVisible: false });
});
$('#startOther').addEventListener('click', () => { startAt = (startAt + 1) % startList.length; showStart(); });
$('#startClose').addEventListener('click', () => startDlg.close());
startDlg.addEventListener('click', (e) => { if (e.target === startDlg) startDlg.close(); });
$('#startGo').addEventListener('click', () => {
  startDlg.close();
  stopTimer(); // a paused session or an unused break makes way
  const spent = timer.mode === 'focus' && !fresh() ? Math.floor((timer.total - timer.left) / 60) : 0;
  if (spent) { logMinutes(spent); writeStore(); }
  el.focusLen.value = 5;
  toFocus();
  el.focusTask.value = startList[startAt].id;
  goTo('focus');
  startTimer();
});

// ---------- Mochi's things ----------
const THINGS = [
  { id: 'bow', slot: 'head', n: 'Ribbon', need: 'tasks', of: 3, art: '<g transform="translate(86 30) rotate(24)"><path d="M0 0C-5 -13 -19 -11 -17 0C-19 11 -5 13 0 0ZM0 0C5 -13 19 -11 17 0C19 11 5 13 0 0Z" fill="#ff5f86" stroke="#d93f68" stroke-width="1.6" stroke-linejoin="round"/><circle r="4.6" fill="#ff8fab" stroke="#d93f68" stroke-width="1.6"/></g>' },
  { id: 'daisy', slot: 'head', n: 'Daisy pin', need: 'flowers', of: 1, art: '<g transform="translate(34 33) scale(1.35)"><ellipse cy="-5.6" rx="4" ry="5.4" fill="#ffffff" transform="rotate(0)"/><ellipse cy="-5.6" rx="4" ry="5.4" fill="#ffffff" transform="rotate(72)"/><ellipse cy="-5.6" rx="4" ry="5.4" fill="#ffffff" transform="rotate(144)"/><ellipse cy="-5.6" rx="4" ry="5.4" fill="#ffffff" transform="rotate(216)"/><ellipse cy="-5.6" rx="4" ry="5.4" fill="#ffffff" transform="rotate(288)"/><circle r="3.6" fill="#ffd25a"/></g>' },
  { id: 'glasses', slot: 'face', n: 'Round glasses', need: 'tasks', of: 10, art: '<g fill="#fff" fill-opacity=".22" stroke="#6b4226" stroke-width="2.8" stroke-linecap="round"><circle cx="44" cy="66" r="11.5"/><circle cx="76" cy="66" r="11.5"/><path d="M55.5 64q4.500 -4 9 0M32.500 64l-12 -5M87.500 64l12 -5" fill="none"/></g>' },
  { id: 'scarf', slot: 'neck', n: 'Blue scarf', need: 'flowers', of: 5, art: '<path d="M82 90l12 20l-13 4l-9 -18z" fill="#3f86cc"/><path d="M17 82Q60 106 103 82L104 93Q60 118 16 93Z" fill="#5fa8e6"/><path d="M34 91l-3 10M52 95l-1 11M70 95l2 11M87 91l4 9" stroke="#fff" stroke-width="3" opacity=".75" fill="none"/>' },
  { id: 'beret', slot: 'head', n: 'Beret', need: 'tasks', of: 25, art: '<path d="M62 9q0 -6 5 -8" stroke="#8f2f4e" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M22 35C16 16 46 6 68 8C94 10 106 26 97 36C80 42 42 44 22 35Z" fill="#c94f6d"/><path d="M29 36C48 43 76 42 93 36" stroke="#8f2f4e" stroke-width="4.500" stroke-linecap="round" fill="none"/><path d="M38 20q10 -7 22 -7" stroke="#fff" stroke-width="3.500" stroke-linecap="round" opacity=".35" fill="none"/>' },
  { id: 'salakot', slot: 'head', n: 'Salakot', need: 'minutes', of: 300, art: '<path d="M60 -2C74 8 96 24 108 38Q60 52 12 38C24 24 46 8 60 -2Z" fill="#e8b963"/><path d="M60 -2C52 12 40 28 34 43M60 -2C68 12 80 28 86 43M60 -2V46M33 20Q60 28 87 20M20 31Q60 42 100 31" stroke="#b07a2c" stroke-width="2" fill="none"/><path d="M12 38Q60 52 108 38" stroke="#8f5f1e" stroke-width="4" stroke-linecap="round" fill="none"/><circle cx="60" cy="-3" r="5" fill="#d9a03f" stroke="#8f5f1e" stroke-width="1.6"/>' },
  { id: 'crown', slot: 'head', n: 'Flower crown', need: 'flowers', of: 20, art: '<path d="M22 44C34 20 86 20 98 44" stroke="#5bb98c" stroke-width="5" stroke-linecap="round" fill="none"/><g transform="translate(23 43) scale(1)"><ellipse cy="-5.6" rx="4" ry="5.4" fill="#ffc2d2" transform="rotate(0)"/><ellipse cy="-5.6" rx="4" ry="5.4" fill="#ffc2d2" transform="rotate(72)"/><ellipse cy="-5.6" rx="4" ry="5.4" fill="#ffc2d2" transform="rotate(144)"/><ellipse cy="-5.6" rx="4" ry="5.4" fill="#ffc2d2" transform="rotate(216)"/><ellipse cy="-5.6" rx="4" ry="5.4" fill="#ffc2d2" transform="rotate(288)"/><circle r="3.6" fill="#ffd25a"/></g><g transform="translate(38 29) scale(1.15)"><ellipse cy="-5.6" rx="4" ry="5.4" fill="#ffffff" transform="rotate(0)"/><ellipse cy="-5.6" rx="4" ry="5.4" fill="#ffffff" transform="rotate(72)"/><ellipse cy="-5.6" rx="4" ry="5.4" fill="#ffffff" transform="rotate(144)"/><ellipse cy="-5.6" rx="4" ry="5.4" fill="#ffffff" transform="rotate(216)"/><ellipse cy="-5.6" rx="4" ry="5.4" fill="#ffffff" transform="rotate(288)"/><circle r="3.6" fill="#ffd25a"/></g><g transform="translate(60 24) scale(1.4)"><ellipse cy="-5.6" rx="4" ry="5.4" fill="#ff9fb8" transform="rotate(0)"/><ellipse cy="-5.6" rx="4" ry="5.4" fill="#ff9fb8" transform="rotate(72)"/><ellipse cy="-5.6" rx="4" ry="5.4" fill="#ff9fb8" transform="rotate(144)"/><ellipse cy="-5.6" rx="4" ry="5.4" fill="#ff9fb8" transform="rotate(216)"/><ellipse cy="-5.6" rx="4" ry="5.4" fill="#ff9fb8" transform="rotate(288)"/><circle r="3.6" fill="#ffd25a"/></g><g transform="translate(82 29) scale(1.15)"><ellipse cy="-5.6" rx="4" ry="5.4" fill="#cfe0ff" transform="rotate(0)"/><ellipse cy="-5.6" rx="4" ry="5.4" fill="#cfe0ff" transform="rotate(72)"/><ellipse cy="-5.6" rx="4" ry="5.4" fill="#cfe0ff" transform="rotate(144)"/><ellipse cy="-5.6" rx="4" ry="5.4" fill="#cfe0ff" transform="rotate(216)"/><ellipse cy="-5.6" rx="4" ry="5.4" fill="#cfe0ff" transform="rotate(288)"/><circle r="3.6" fill="#ffd25a"/></g><g transform="translate(97 43) scale(1)"><ellipse cy="-5.6" rx="4" ry="5.4" fill="#ffe3a6" transform="rotate(0)"/><ellipse cy="-5.6" rx="4" ry="5.4" fill="#ffe3a6" transform="rotate(72)"/><ellipse cy="-5.6" rx="4" ry="5.4" fill="#ffe3a6" transform="rotate(144)"/><ellipse cy="-5.6" rx="4" ry="5.4" fill="#ffe3a6" transform="rotate(216)"/><ellipse cy="-5.6" rx="4" ry="5.4" fill="#ffe3a6" transform="rotate(288)"/><circle r="3.6" fill="#f0944a"/></g>' },
  { id: 'cap', slot: 'head', n: 'Graduation cap', need: 'tasks', of: 100, art: '<path d="M34 24V38Q60 50 86 38V24Z" fill="#2c3050"/><path d="M60 0L108 18L60 36L12 18Z" fill="#434a7a"/><path d="M60 18L98 24V42" stroke="#ffd25a" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M94 42h8l2 13h-12z" fill="#ffd25a"/><circle cx="60" cy="18" r="3" fill="#ffd25a"/>' },
  { id: 'picnic', slot: 'land', n: 'Picnic', need: 'tasks', of: 5, at: 'translate(300 372) scale(0.95)', art: '<path d="M-46 0L-26 -13H40L52 0Z" fill="#fff"/><path d="M-36 -6.500H46M-46 0L-26 -13H40L52 0ZM-22 0L-6 -13M4 0L14 -13M30 0L30 -13" stroke="#f2708d" stroke-width="3" fill="none"/><path d="M-8 -8q0 -16 14 -16t14 16" stroke="#9b6a3a" stroke-width="3" fill="none"/><path d="M-12 -14H24L20 -1H-8Z" fill="#c98f52"/><path d="M-11 -9H23" stroke="#9b6a3a" stroke-width="2"/>' },
  { id: 'kite', slot: 'sky', n: 'Kite', need: 'minutes', of: 50, at: 'translate(700 170) scale(0.8)', art: '<path d="M0 26q-14 12 -4 24t-6 26" stroke="#fff" stroke-width="2" fill="none"/><path d="M-8 42l8 3l-7 5zM-2 60l8 2l-6 6z" fill="#ffd25a"/><g transform="rotate(14)"><path d="M0 -28L20 -4L0 28L-20 -4Z" fill="#ff8fab"/><path d="M0 -28L20 -4H0Z" fill="#ffd25a"/><path d="M0 28L-20 -4H0Z" fill="#7fc4ff"/><path d="M0 -28V28M-20 -4H20" stroke="#fff" stroke-width="2"/></g>' },
  { id: 'parol', slot: 'land', n: 'Parol', need: 'flowers', of: 3, at: 'translate(262 322) scale(0.85)', art: '<path d="M0 0V-66" stroke="#b98a4e" stroke-width="5" stroke-linecap="round"/><path d="M0 -64h20v7" stroke="#b98a4e" stroke-width="4" stroke-linecap="round" fill="none"/><g transform="translate(20 -36)"><circle r="26" fill="#ffd25a" opacity=".22"/><path d="M-9 15l-5 17M9 15l5 17" stroke="#ff7b8d" stroke-width="4" stroke-linecap="round"/><path d="M0.0 -20.0L5.0 -6.9L19.0 -6.2L8.1 2.6L11.8 16.2L0.0 8.5L-11.8 16.2L-8.1 2.6L-19.0 -6.2L-5.0 -6.9Z" fill="#ffd25a" stroke="#f0554a" stroke-width="3" stroke-linejoin="round"/><path d="M0.0 -10.0L2.6 -3.6L9.5 -3.1L4.3 1.4L5.9 8.1L0.0 4.5L-5.9 8.1L-4.3 1.4L-9.5 -3.1L-2.6 -3.6Z" fill="#3fae7e"/><circle r="3" fill="#fff"/></g>' },
  { id: 'bench', slot: 'land', n: 'Bench', need: 'tasks', of: 15, at: 'translate(668 332) scale(0.7)', art: '<path d="M-26 0v-16M26 0v-16M-22 -16v-18M22 -16v-18" stroke="#8a5a3a" stroke-width="5" stroke-linecap="round"/><rect x="-34" y="-19" width="68" height="7" rx="3.500" fill="#c98f5e"/><rect x="-32" y="-31" width="64" height="6" rx="3" fill="#d9a26f"/><rect x="-32" y="-41" width="64" height="6" rx="3" fill="#d9a26f"/>' },
  { id: 'pond', slot: 'land', n: 'Duck pond', need: 'flowers', of: 10, at: 'translate(600 364) scale(1)', art: '<ellipse rx="58" ry="12" fill="#5fb2dc"/><ellipse cy="-1.500" rx="51" ry="9" fill="#8fd3f0"/><path d="M-34 -3h16M10 3h20" stroke="#fff" stroke-width="2.500" stroke-linecap="round" opacity=".7"/><ellipse cx="-24" cy="4" rx="9" ry="3" fill="#5bb98c"/><path d="M4 -6q14 7 26 -4q-1 -7 -8 -6q-1 -9 -9 -9q-8 0 -8 8q0 4 -1 11z" fill="#fff"/><path d="M5 -20l-8 2l8 3z" fill="#f79a3a"/><circle cx="11" cy="-19" r="1.500" fill="#3b2a2a"/>' },
  { id: 'balloon', slot: 'sky', n: 'Hot air balloon', need: 'tasks', of: 50, at: 'translate(286 150) scale(0.72)', art: '<path d="M-15 16L-7 36M15 16L7 36" stroke="#8a5a3a" stroke-width="2"/><path d="M0 -44C26 -44 36 -24 32 -8C28 6 16 14 10 20H-10C-16 14 -28 6 -32 -8C-36 -24 -26 -44 0 -44Z" fill="#ff9fb8"/><path d="M0 -44C12 -44 15 -24 13 -8C11 6 7 14 4 20H-4C-7 14 -11 6 -13 -8C-15 -24 -12 -44 0 -44Z" fill="#fff3e0"/><path d="M-9 34H9L7 46H-7Z" fill="#c98f52"/>' }
];
const sumOf = (o) => Object.values(o).reduce((a, b) => a + b, 0);
const progress = () => ({ tasks: sumOf(doneLog), flowers: flowersIn('').length, minutes: sumOf(focus) });
let newThings = [];
function checkThings() { // once unlocked it stays, even if tasks are unticked later
  const p = progress(), won = THINGS.filter(x => p[x.need] >= x.of && !things.got.includes(x.id));
  if (!won.length) return;
  things.got.push(...won.map(x => x.id));
  newThings.push(...won.map(x => x.id));
  writeStore(); renderThings();
  setTimeout(() => { if (!timer.running) { say(won.length === 1 ? 'you unlocked the ' + won[0].n.toLowerCase() + '!' : 'you unlocked ' + won.length + ' things for me!', 'proud', 4200); puff('star', 4); } }, 2900);
}
function renderThings() {
  const p = progress(), on = THINGS.filter(x => things.on.includes(x.id) && things.got.includes(x.id));
  $('#wear').innerHTML = on.filter(x => ['neck', 'face', 'head'].includes(x.slot)).map(x => x.art).join('');
  ['Sky', 'Land'].forEach(k => { $('#decor' + k).innerHTML = on.filter(x => x.slot === k.toLowerCase()).map(x => '<g transform="' + x.at + '"><g class="' + x.id + '">' + x.art + '</g></g>').join(''); });
  $('#things').innerHTML = THINGS.map(x => {
    const got = things.got.includes(x.id), worn = on.includes(x), decor = !!x.at;
    const art = decor ? '<svg viewBox="-60 -72 120 108" aria-hidden="true"><g transform="translate(0 ' + (x.slot === 'sky' ? -14 : 14) + ')">' + x.art + '</g></svg>' : '<svg viewBox="0 -4 120 110" aria-hidden="true"><use href="#mochi-art"/>' + x.art + '</svg>';
    const unit = { tasks: ' tasks', flowers: x.of === 1 ? ' flower' : ' flowers', minutes: ' focus min' }[x.need];
    const note = got ? (worn ? (decor ? 'in the meadow' : 'wearing') : newThings.includes(x.id) ? 'new!' : decor ? 'tap to place' : 'tap to wear') : Math.min(p[x.need], x.of) + ' of ' + x.of + unit;
    return '<button type="button" data-id="' + x.id + '"' + (got ? ' aria-pressed="' + worn + '"' : ' class="locked" aria-disabled="true"') + '>' + art + '<span>' + x.n + '</span> <small>' + note + '</small></button>';
  }).join('');
}
$('#things').addEventListener('click', (e) => {
  const b = e.target.closest('button'), x = b && THINGS.find(i => i.id === b.dataset.id);
  if (!x) return;
  if (!things.got.includes(x.id)) { animate(b, 'shake'); return; }
  newThings = newThings.filter(i => i !== x.id);
  if (things.on.includes(x.id)) things.on = things.on.filter(i => i !== x.id);
  else things.on = things.on.filter(i => x.at || THINGS.find(t => t.id === i)?.slot !== x.slot).concat(x.id); // one thing per place on her
  writeStore(); renderThings();
  $('[data-id="' + x.id + '"]', $('#things')).focus({ focusVisible: false });
  if (things.on.includes(x.id)) { animate(el.mochi, 'boing'); say(x.at ? 'ooh, that looks nice there!' : 'how do i look?', x.at ? 'happy' : 'shy', 2600); }
});

// ---------- calendar file (.ics) for Google, Apple and Outlook ----------
const ICS_DAY = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
function icsText() {
  const flat = (s) => s.replace(/-/g, ''), at = (d, t) => flat(d) + 'T' + t.replace(':', '') + '00';
  const clean = (s) => String(s).replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/([,;])/g, '\\$1');
  const later = (d, t, mins) => { const n = toMins(t) + mins; return n < 1440 ? [d, pad(Math.floor(n / 60)) + ':' + pad(n % 60)] : [addDays(d, 1), pad(Math.floor((n - 1440) / 60)) + ':' + pad(n % 60)]; };
  const stamp = new Date().toISOString().replace(/[-:]|\.\d+/g, '');
  const rule = (t) => {
    const dom = t.dom || Number(t.due.slice(8));
    return { daily: 'FREQ=DAILY', weekdays: 'FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR', weekly: 'FREQ=WEEKLY', days: 'FREQ=WEEKLY;BYDAY=' + (t.days || []).map(d => ICS_DAY[d]).join(','),
      monthly: 'FREQ=MONTHLY;' + (dom > 28 ? 'BYMONTHDAY=' + Array.from({ length: dom - 27 }, (_, i) => 28 + i).join(',') + ';BYSETPOS=-1' : 'BYMONTHDAY=' + dom) }[t.repeat];
  };
  const out = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Mochis Meadow//Planner//EN', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:Mochi\'s Meadow',
    'BEGIN:VTIMEZONE', 'TZID:' + TZ, 'BEGIN:STANDARD', 'DTSTART:19700101T000000', 'TZOFFSETFROM:+0800', 'TZOFFSETTO:+0800', 'TZNAME:PST', 'END:STANDARD', 'END:VTIMEZONE'];
  const add = (id, title, day, time, mins, rrule, extra, warn) => {
    out.push('BEGIN:VEVENT', 'UID:' + id + '@mochi-meadow', 'DTSTAMP:' + stamp, 'SUMMARY:' + clean(title));
    if (time) { const [d2, t2] = later(day, time, mins); out.push('DTSTART;TZID=' + TZ + ':' + at(day, time), 'DTEND;TZID=' + TZ + ':' + at(d2, t2)); }
    else out.push('DTSTART;VALUE=DATE:' + flat(day), 'DTEND;VALUE=DATE:' + flat(addDays(day, 1)));
    if (rrule) out.push('RRULE:' + rrule);
    out.push(...extra);
    if (warn) out.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + clean(title), 'TRIGGER:-PT' + warn + 'M', 'END:VALARM');
    out.push('END:VEVENT');
  };
  tasks.filter(t => !t.done && t.due).forEach(t => {
    const note = [t.note || '', ...(t.steps || []).map(s => (s.d ? '[x] ' : '[ ] ') + s.t)].filter(Boolean).join('\n');
    add(t.id, (t.exam ? 'Exam: ' : '') + t.text, t.due, t.time, t.exam ? 60 : 30, t.repeat !== 'none' && rule(t), note ? ['DESCRIPTION:' + clean(note)] : [], t.time ? 30 : 0);
  });
  classes.forEach(c => {
    let d = today();
    while (!c.days.includes(weekdayOf(d))) d = addDays(d, 1);
    add('class-' + c.id, c.n, d, c.start, toMins(c.end) - toMins(c.start), 'FREQ=WEEKLY;BYDAY=' + c.days.map(x => ICS_DAY[x]).join(','), c.room ? ['LOCATION:' + clean(c.room)] : [], 10);
  });
  out.push('END:VCALENDAR');
  // the format allows 75 bytes a line, so longer ones continue on the next
  const enc = new TextEncoder();
  return out.map(line => {
    let rows = '', row = '';
    for (const ch of line) { if (enc.encode(row + ch).length > 73) { rows += row + '\r\n '; row = ''; } row += ch; }
    return rows + row;
  }).join('\r\n') + '\r\n';
}
function download(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
$('#icsBtn').addEventListener('click', () => {
  const help = $('#installHelp');
  help.hidden = false;
  if (!classes.length && !tasks.some(t => !t.done && t.due)) { help.textContent = 'Add a task with a date or a class first.'; return; }
  download(new Blob([icsText()], { type: 'text/calendar;charset=utf-8' }), 'mochi-meadow.ics');
  help.textContent = 'On a phone or Mac, open the file to add it. For Google Calendar, use Settings, then Import, on a computer. It is a copy, so make a new file after big changes.';
});

// ---------- weekly letter ----------
const mondayOf = (d) => addDays(d, -((weekdayOf(d) + 6) % 7));
function letterWeek() { // Monday to Sunday; the letter comes on Sunday at 5 PM
  const td = today(), mon = mondayOf(td);
  return weekdayOf(td) === 0 && manilaNow().h >= 17 ? mon : addDays(mon, -7);
}
const letterReady = () => { const w = letterWeek(); return letterSeen !== w && since <= addDays(w, 5); };
function weekStats(mon) {
  const days = Array.from({ length: 7 }, (_, i) => addDays(mon, i)), by = {};
  days.forEach(d => Object.entries(focusCats[d] || {}).forEach(([id, m]) => { if (CATS[id]) by[id] = (by[id] || 0) + m; }));
  const best = days.reduce((a, d) => ((doneLog[d] || 0) > (doneLog[a] || 0) ? d : a), days[0]), top = Object.entries(by).sort((a, b) => b[1] - a[1])[0];
  return { done: days.reduce((n, d) => n + (doneLog[d] || 0), 0), mins: days.reduce((n, d) => n + (focus[d] || 0), 0), flowers: days.flatMap(d => garden[d] || []).filter(f => KINDS[f.k]), active: days.filter(activeDay).length, best, top: top ? CATS[top[0]].n : '' };
}
const plural = (n, one, many) => n + ' ' + (n === 1 ? one : many);
function letterLines(mon) {
  const s = weekStats(mon), last = weekStats(addDays(mon, -7)), out = [];
  if (!s.done && !s.mins) return ['It was a quiet week, and that is okay. Rest counts too.', 'When you are ready, we can start with one tiny thing. I will be right here.'];
  if (s.done) out.push('You finished ' + plural(s.done, 'task', 'tasks') + ' this week' + (s.done > 2 ? ', and ' + FULLDAYS[weekdayOf(s.best)] + ' was your busiest day' : '') + '.' + (s.done > last.done && last.done ? ' That is more than last week!' : ''));
  if (s.mins) out.push('We focused for ' + duration(s.mins) + (s.top ? ', mostly on ' + s.top : '') + (s.flowers.length ? ', and grew ' + plural(s.flowers.length, 'flower', 'flowers') : '') + '.');
  out.push(s.active >= 5 ? 'You showed up on ' + s.active + ' days. Please rest a little too.' : s.active > 1 ? 'You showed up on ' + s.active + ' days. I noticed every one.' : 'One good day still counts. I am proud of you.');
  return out;
}
const letterDlg = $('#letterDialog');
function openLetter() {
  const w = letterWeek();
  letterSeen = w;
  writeStore();
  $('#letterDates').textContent = dayName(w) + ' to ' + dayName(addDays(w, 6));
  $('#letterTitle').textContent = 'A letter for you';
  $('#letterBody').replaceChildren(...(prefs.lang === 'tl' ? letterTaglish(w) : letterLines(w)).map(t => { const p = document.createElement('p'); p.textContent = t; return p; }));
  letterDlg.showModal();
  restMood();
}
$('#letterBtn').addEventListener('click', openLetter);
$('#letterClose').addEventListener('click', () => letterDlg.close());
letterDlg.addEventListener('click', (e) => { if (e.target === letterDlg) letterDlg.close(); });

// the picture has totals only, so it is safe to share
async function letterImage(mon) {
  const s = weekStats(mon), W = 1080, H = 1350, c = document.createElement('canvas'), g = c.getContext('2d');
  c.width = W; c.height = H;
  const css = getComputedStyle(document.documentElement), v = (n) => css.getPropertyValue(n).trim();
  const defs = ['m-body', 'm-leaf', 'm-blush', 'f-gold', 'f-pink', 'f-hot', 'f-blue', 'f-leaf'].map(id => document.getElementById(id)).filter(Boolean).map(n => n.outerHTML).join('');
  const draw = (inner, box, x, y, w, h) => new Promise((ok) => {
    const i = new Image();
    i.onload = () => { g.drawImage(i, x, y, w, h); ok(); };
    i.onerror = ok;
    i.src = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="' + box + '"><defs>' + defs + '</defs>' + inner + '</svg>');
  });
  const fill = (y0, y1, stops) => { const l = g.createLinearGradient(0, y0, 0, y1); stops.forEach((x, i) => l.addColorStop(i / (stops.length - 1), x)); return l; };
  g.fillStyle = fill(0, 900, [v('--sky-1'), v('--sky-2'), v('--sky-3')]); g.fillRect(0, 0, W, 960);
  g.fillStyle = v('--hill-mid'); g.beginPath(); g.moveTo(0, 850); g.bezierCurveTo(260, 740, 620, 780, W, 870); g.lineTo(W, 1000); g.lineTo(0, 1000); g.fill();
  g.fillStyle = fill(960, H, [v('--soil-1'), v('--soil-3')]); g.fillRect(0, 940, W, H - 940);
  g.fillStyle = v('--grass'); g.beginPath(); g.moveTo(0, 880); g.lineTo(W, 880); g.lineTo(W, 950);
  for (let x = W; x > 0; x -= 40) g.quadraticCurveTo(x - 20, 1012, x - 40, 950);
  g.fill();
  await document.fonts.load('800 90px "Baloo 2"'); await document.fonts.load('700 40px "Quicksand"');
  g.textAlign = 'center';
  g.fillStyle = v('--title'); g.font = '800 92px "Baloo 2"'; g.fillText('My week in the meadow', W / 2, 150);
  g.font = '700 42px "Quicksand"'; g.fillText(dayName(mon) + ' to ' + dayName(addDays(mon, 6)), W / 2, 218);
  const row = s.flowers.slice(-14), step = Math.min(104, 290 / Math.ceil(row.length / 2)); // half on each side of Mochi
  for (let i = 0; i < row.length; i++) { const n = Math.floor(i / 2), x = i % 2 ? 790 + n * step : 290 - n * step; await draw(flowerArt(row[i].k), '-36 -82 72 90', x - 58, 762, 116, 145); }
  await draw($('#mochi-art').innerHTML + $('#wear').innerHTML, '0 -10 120 125', W / 2 - 210, 482, 420, 437);
  const cells = [[s.done, s.done === 1 ? 'task done' : 'tasks done'], [s.mins >= 60 ? (s.mins / 60).toFixed(1).replace('.0', '') : s.mins, s.mins >= 60 ? 'hours focused' : 'minutes focused'], [s.flowers.length, s.flowers.length === 1 ? 'flower grown' : 'flowers grown']];
  g.fillStyle = v('--on-soil');
  cells.forEach(([n, t], i) => { const x = W / 6 * (i * 2 + 1); g.font = '800 120px "Baloo 2"'; g.fillText(n, x, 1160); g.font = '700 36px "Quicksand"'; g.fillText(t, x, 1212); });
  g.globalAlpha = 0.85; g.font = '700 34px "Quicksand"'; g.fillText('Mochi’s Meadow', W / 2, 1306);
  return new Promise(ok => c.toBlob(ok, 'image/png'));
}
$('#letterSave').addEventListener('click', async () => {
  const w = letterWeek(), blob = await letterImage(w), name = 'my-week-' + w + '.png', file = new File([blob], name, { type: 'image/png' });
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  download(blob, name);
});

// ---------- Philippine holidays ----------
// Proclamation No. 1006 (rest of 2026) and No. 1427 (2027). Eid'l Fitr and Eid'l Adha are proclaimed later.
const HOLIDAYS = {
  '2026-12-24': 'Christmas Eve', '2026-12-25': 'Christmas Day', '2026-12-30': 'Rizal Day', '2026-12-31': 'Last Day of the Year',
  '2027-01-01': 'New Year’s Day', '2027-02-06': 'Chinese New Year', '2027-03-25': 'Maundy Thursday', '2027-03-26': 'Good Friday', '2027-03-27': 'Black Saturday', '2027-04-09': 'Araw ng Kagitingan',
  '2027-05-01': 'Labor Day', '2027-06-12': 'Independence Day', '2027-08-21': 'Ninoy Aquino Day', '2027-08-30': 'National Heroes Day', '2027-11-01': 'All Saints’ Day', '2027-11-02': 'All Souls’ Day',
  '2027-11-30': 'Bonifacio Day', '2027-12-08': 'Immaculate Conception', '2027-12-24': 'Christmas Eve', '2027-12-25': 'Christmas Day', '2027-12-30': 'Rizal Day', '2027-12-31': 'Last Day of the Year'
};
const holiday = (d) => (prefs.hol && HOLIDAYS[d]) || '';

// ---------- Taglish ----------
const TAGLISH = {
  'ooh, noted!': 'uy, noted!', 'tucked in!': 'ayan, nakalista na!', 'on the list it goes!': 'sa listahan na ’yan!', 'updated!': 'updated na!', 'all fixed up.': 'ayos na ulit.',
  'yay, one down!': 'yay, isa na ang tapos!', 'look at you go!': 'galing mo naman!', 'tiny win, big sparkle!': 'maliit na panalo, malaking saya!', 'crossed off!': 'tapos na ’yan!',
  'the whole day is done?! treat time!': 'tapos lahat today?! deserve mo ng treat!', 'everything for today? wow!': 'lahat for today? wow!', 'back on the list it goes.': 'balik muna sa listahan.', 'oops, un-done!': 'ay, hindi pa pala!',
  'poof! gone.': 'poof! wala na.', 'swept away!': 'nawalis na!', 'hehe, that tickles!': 'hehe, nakikiliti ako!', 'hehe, more please!': 'hehe, isa pa please!', 'so cozy…': 'ang sarap naman…', 'i like you!': 'ang bait mo!',
  'whoa, the meadow is spinning!': 'hala, umiikot ang meadow!', 'wobble wobble…': 'nahihilo ako…', 'eep! i can see the whole meadow!': 'eep! kita ko ang buong meadow!', 'wheee, so high up!': 'wheee, ang taas!',
  'oof! soft landing.': 'oof! buti malambot.', 'boing! again?': 'boing! isa pa?', 'oh! you are back!': 'uy! nandito ka na ulit!', 'i was not napping!': 'hindi ako tulog ha!',
  'shh… studying with you.': 'shh… sabay tayong mag-aral.', 'zzz… tuck something in?': 'zzz… may ilalagay ka ba?', 'psst, 1 thing is overdue.': 'psst, may 1 na overdue.', '1 thing for today. you got this!': '1 lang ang gagawin today. kaya mo ’yan!',
  'all clear! snack time?': 'wala nang gagawin! snack muna?', 'nothing due today. peek at the calendar?': 'walang due today. silip tayo sa calendar?', 'it is raining. cozy study day?': 'umuulan. sarap mag-aral nang naka-kumot?',
  'exam day! breathe. you know this.': 'exam day! hinga muna. kaya mo ’yan.', 'study days are set. we can do this!': 'set na ang review days. kaya natin ’to!', 'all steps done! tick it off?': 'tapos lahat ng steps! i-check mo na?',
  'phew, brought back!': 'phew, naibalik ko!', 'fresh start for those!': 'bagong simula ulit!', 'fresh start! the meadow is yours.': 'bagong simula! sa ’yo na ang meadow.', 'nothing to start. you are free!': 'walang kailangang simulan. free ka!',
  'break over. ready when you are!': 'tapos na ang break. ready ka na?', 'i wrote you a letter. tap me!': 'may sulat ako sa ’yo. i-tap mo ako!', 'how do i look?': 'bagay ba sa ’kin?', 'ooh, that looks nice there!': 'uy, bagay diyan!',
  'hi, i am Mochi! play with me?': 'hi, ako si Mochi! laro tayo?', 'we are best friends now!': 'best friends na tayo!',
  'Roots first. One thing at a time.': 'Ugat muna. Isa-isa lang.', 'Look, it is getting taller!': 'Tingnan mo, tumatangkad na!', 'You two are doing great.': 'Ang galing ninyong dalawa.', 'Almost there. Petals are coming.': 'Malapit na. Parating na ang petals.',
  'Paused. Your flower is waiting.': 'Naka-pause. Naghihintay ang bulaklak mo.', 'It bloomed! Take a 5 minute break?': 'Namulaklak na! Break muna ng 5 minutes?', 'Stretch, sip some water, rest your eyes.': 'Mag-stretch, uminom ng tubig, ipahinga ang mata.'
};
const TAGLISH_FORMS = [
  [/^psst, (\d+) things are overdue\.$/, 'psst, may $1 na overdue.'], [/^(\d+) things for today\. you got this!$/, '$1 ang gagawin today. kaya mo ’yan!'], [/^how about “(.+)”\?$/, 'try natin ’tong “$1”?'],
  [/^an exam in (\d+) days! want to plan study days\?$/, 'exam na in $1 days! mag-plan tayo ng review?'], [/^done! next one is set for (.+)\.$/, 'tapos na! ang susunod: $1.'], [/^(.+) is starting(, .+)?\.$/, 'magsisimula na ang $1$2.'],
  [/^session complete! stretch time\.(.*)$/, 'tapos ang session! stretch muna.$1'], [/^that was a good one!(.*)$/, 'ang galing ng focus mo!$1'], [/^(\d+) minutes? still counts?!$/, 'counted pa rin ang $1 min!'], [/^your flower bloomed while you were away!(.*)$/, 'namulaklak ang bulaklak mo habang wala ka!$1'],
  [/^you unlocked the (.+)!$/, 'na-unlock mo ang $1!'], [/^you unlocked (\d+) things for me!$/, 'na-unlock mo ang $1 na gamit para sa ’kin!'], [/^(.+) is on your schedule!$/, 'nasa schedule mo na ang $1!'],
  [/^Drag the seed\. (\d+) minutes grows a (.+)\.$/, 'I-drag ang seed. $2 ang tutubo sa $1 minutes.']
];
function speak(s) {
  if (prefs.lang !== 'tl') return s;
  if (TAGLISH[s]) return TAGLISH[s];
  const f = TAGLISH_FORMS.find(([re]) => re.test(s));
  return f ? s.replace(f[0], f[1]) : s;
}
const LABELS = { 'To-do pile': 'Mga gagawin', 'Coming up': 'Malapit na', 'Classes': 'Mga klase', 'Your garden': 'Garden mo', 'Your balance': 'Balanse mo', 'Your year': 'Taon mo', 'Mochi\'s things': 'Mga gamit ni Mochi', 'Help me start': 'Tulungan mo akong magsimula', 'Add a class': 'Magdagdag ng klase',
  'your tiny planner': 'ang maliit mong planner', 'Made for tiny wins.': 'Para sa maliliit na panalo.', 'Finish tasks and focus sessions to unlock more. What you unlock is yours for good.': 'Tapusin ang tasks at focus sessions para may ma-unlock. Sa ’yo na ang mga ito habambuhay.' };
function letterTaglish(mon) {
  const s = weekStats(mon), last = weekStats(addDays(mon, -7)), out = [];
  if (!s.done && !s.mins) return ['Tahimik ang linggong ito, at okay lang ’yon. Kasama rin ang pahinga.', 'Kapag ready ka na, magsimula tayo sa isang maliit na bagay. Nandito lang ako.'];
  if (s.done) out.push('Natapos mo ang ' + plural(s.done, 'task', 'tasks') + ' this week' + (s.done > 2 ? ', at ' + FULLDAYS[weekdayOf(s.best)] + ' ang pinaka-busy mong araw' : '') + '.' + (s.done > last.done && last.done ? ' Mas marami kaysa last week!' : ''));
  if (s.mins) out.push('Nag-focus tayo nang ' + duration(s.mins) + (s.top ? ', karamihan sa ' + s.top : '') + (s.flowers.length ? ', at may tumubong ' + plural(s.flowers.length, 'flower', 'flowers') : '') + '.');
  out.push(s.active >= 5 ? s.active + ' days kang kumilos. Magpahinga ka rin ha.' : s.active > 1 ? s.active + ' days kang kumilos. Napansin ko lahat ’yon.' : 'Isang magandang araw, counted pa rin. Proud ako sa ’yo.');
  return out;
}

// ---------- settings ----------
function rainyToday() { // June to November, on a bit under half of the days
  const td = today(), m = Number(td.slice(5, 7));
  let n = 0;
  for (const ch of td) n = (n * 31 + ch.charCodeAt(0)) % 9973;
  return m >= 6 && m <= 11 && n % 100 < 45;
}
function applyPrefs() {
  document.documentElement.dataset.rain = prefs.rain === 'on' || (prefs.rain === 'season' && rainyToday()) ? 'on' : 'off';
  $('#holLegend').hidden = !prefs.hol;
  $$('h2, .eyebrow, .ground > p, #startBtn, #addClass, .things-note').forEach(n => {
    const text = [...n.childNodes].find(x => x.nodeType === 3 && x.textContent.trim());
    if (!text) return;
    const en = n.dataset.en || text.textContent.trim();
    if (!LABELS[en]) return;
    n.dataset.en = en;
    text.textContent = (prefs.lang === 'tl' ? LABELS[en] : en) + (n.children.length ? ' ' : '');
  });
  el.input.placeholder = prefs.lang === 'tl' ? 'May gagawin ka ba?' : 'Tuck in a task…';
  el.bubble.lang = prefs.lang === 'tl' ? 'fil' : 'en';
}
const prefsDlg = $('#prefsDialog');
$('#prefsBtn').addEventListener('click', () => {
  const now = { lang: prefs.lang, rain: prefs.rain, hol: prefs.hol ? 'on' : 'off' };
  Object.keys(now).forEach(k => { $('input[name="' + k + '"][value="' + now[k] + '"]', prefsDlg).checked = true; });
  prefsDlg.showModal();
});
prefsDlg.addEventListener('change', (e) => {
  prefs[e.target.name] = e.target.name === 'hol' ? e.target.value === 'on' : e.target.value;
  applyPrefs(); persistAndRender(); showTimer(); restMood();
});
$$('.prefs-close').forEach(b => b.addEventListener('click', () => prefsDlg.close()));
prefsDlg.addEventListener('click', (e) => { if (e.target === prefsDlg) prefsDlg.close(); });

// ---------- how to use ----------
const GUIDE = [
  { title: 'Welcome to Mochi’s Meadow', text: 'A cozy place to keep your tasks. Here is a quick look around.' },
  { view: 'tasks', meet: true, at: () => el.mochi, title: 'This is Mochi', text: 'She gives you task ideas and keeps you company. Go on, try these on her:' },
  { view: 'tasks', at: () => el.form, title: 'Add a task', text: 'Type it, pick a day, then press Add. You can also type the day, like “Math quiz Friday 3pm”. Open the menu beside the days for a category, time, steps, notes or repeat.' },
  { view: 'tasks', at: () => $('.task', el.list) || el.tabs, title: 'Finish or change it', text: 'Tap the circle when it is done. Tap the words to edit or delete.' },
  { view: 'calendar', padY: 2, at: () => el.days, title: 'See your days', text: 'Tap a day to see its tasks or add one. Each dot is a task, and a red number means something is overdue.' },
  { view: 'focus', at: () => el.plotBox, title: 'Plant a seed to focus', text: 'Drag the seed deeper for a longer session, then press Start. It blooms when time is up.' },
  { view: 'progress', at: () => $('.week-sheet'), title: 'Watch your week grow', text: 'See what you finished each day, and what is left in each category.' },
  { at: () => $('.ground-btns'), title: 'Keep your tasks safe', text: 'Tasks are saved in this browser only. Export a backup before you change devices or clear your browser.' }
];
const GUIDE_KEY = 'mochi-meadow-guide';
const guide = $('#guide'), spot = $('#spot'), guideCard = $('#guideCard');
let step = 0;
// the page behind the guide cannot be touched, so Mochi and her bubble step into the guide, in the same spot
const mochiWrap = $('.mochi-wrap'), mochiHome = mochiWrap.parentNode, stage = $('#guideStage');
function meet(on) {
  if (on === meeting) return;
  meeting = on;
  if (hand.held) putDown();
  $('#tries').hidden = !on;
  guideCard.classList.toggle('meeting', on);
  if (on) $$('#tries li').forEach(li => { li.className = ''; li.removeAttribute('aria-label'); });
  (on ? stage : mochiHome).appendChild(mochiWrap);
  clearTimeout(talkTimer);
  asleep = false;
  restMood();
}
function played(what) { // checks off the list in the guide
  if (!meeting) return;
  const li = $('#tries [data-try="' + what + '"]');
  if (li.className) return;
  li.className = 'did';
  li.setAttribute('aria-label', li.textContent + ', done');
  if (!$('#tries li:not(.did)')) setTimeout(() => { if (meeting && !hand.held) { say('we are best friends now!', 'love', 4000); puff('heart', 5); } }, 1700);
}
function showStep(n) {
  step = n;
  meet(!!GUIDE[n].meet);
  const s = GUIDE[n];
  $('#guideTitle').textContent = s.title;
  $('#guideText').textContent = s.text;
  $('#guideCount').textContent = (n + 1) + ' of ' + GUIDE.length;
  $('#guideBack').hidden = n === 0;
  $('#guideSkip').hidden = n === GUIDE.length - 1;
  $('#guideNext').textContent = n === 0 ? 'Show me' : n === GUIDE.length - 1 ? 'Done' : 'Next';
  if (s.view) setView(s.view);
  placeStep(true);
}
function placeStep(scroll) {
  const s = GUIDE[step], W = document.documentElement.clientWidth, H = window.innerHeight;
  const cw = guideCard.offsetWidth, ch = guideCard.offsetHeight, short = H <= 500, gap = short ? 20 : 40, pad = 10; // the gap leaves room for Mochi on top of the card
  spot.classList.toggle('none', !s.at);
  $('.guide-mochi').style.display = s.meet ? 'none' : ''; // the real one is right there
  if (!s.at) {
    Object.assign(spot.style, { left: W / 2 + 'px', top: H / 2 + 'px', width: 0, height: 0 });
    Object.assign(guideCard.style, { left: (W - cw) / 2 + 'px', top: (H - ch) / 2 + 'px' });
    return;
  }
  const node = s.at();
  const seat = () => {
    const h = mochiHome.getBoundingClientRect();
    Object.assign(stage.style, { left: h.left + 'px', top: h.top + 'px', width: h.width + 'px', height: h.height + 'px' });
  };
  seat();
  let r = node.getBoundingClientRect();
  if (scroll) {
    window.scrollBy(0, r.top - Math.max(20, (H - r.height - ch - gap) / 2));
    seat();
    r = node.getBoundingClientRect();
  }
  let top = r.bottom + pad + gap - 6;
  if (top + ch > H - 12) top = r.top - pad - 14 - ch > (short ? 6 : 34) ? r.top - pad - 14 - ch : H - ch - 12;
  const left = Math.max(6, r.left - pad), right = Math.min(W - 6, r.right + pad), y = Math.max(6, r.top - (s.padY || pad));
  const end = Math.min(r.bottom + pad, top > r.top ? top - 14 : H - 6);
  Object.assign(spot.style, { left: left + 'px', top: y + 'px', width: right - left + 'px', height: Math.max(0, end - y) + 'px' });
  Object.assign(guideCard.style, { left: Math.min(W - cw - 12, Math.max(12, (r.left + r.right - cw) / 2)) + 'px', top: top + 'px' });
}
function openGuide() {
  if (guide.open || !guide.showModal) return;
  if (el.dlg.open) closeDialog();
  guide.showModal();
  showStep(0);
  $('#guideNext').focus({ focusVisible: false });
}
guide.addEventListener('close', () => {
  meet(false);
  try { localStorage.setItem(GUIDE_KEY, 'seen'); } catch (e) { /* it opens again next time */ }
  setView('tasks');
  window.scrollTo(0, 0);
});
$('#guideNext').addEventListener('click', () => (step < GUIDE.length - 1 ? showStep(step + 1) : guide.close()));
$('#guideBack').addEventListener('click', () => { showStep(step - 1); if (step === 0) $('#guideNext').focus(); });
$('#guideSkip').addEventListener('click', () => guide.close());
guide.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight' && step < GUIDE.length - 1) showStep(step + 1);
  if (e.key === 'ArrowLeft' && step > 0) showStep(step - 1);
});
$('#guideBtn').addEventListener('click', openGuide);
window.addEventListener('resize', () => { if (guide.open) placeStep(true); });
function firstVisit() {
  try { return !localStorage.getItem(GUIDE_KEY); } catch (e) { return true; }
}

// ---------- install as an app ----------
const installBtn = $('#installBtn');
const installed = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isApple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
let installAsk = null;
window.addEventListener('beforeinstallprompt', (e) => { // Chrome, Edge and Android
  e.preventDefault();
  installAsk = e;
  installBtn.hidden = false;
});
window.addEventListener('appinstalled', () => { installBtn.hidden = true; say('yay, i live on your device now!', 'love', 4000); puff('heart', 3); });
if (isApple && !installed && window.top === window) installBtn.hidden = false; // iPhones have no install pop-up, so explain it
installBtn.addEventListener('click', async () => {
  if (installAsk) {
    installAsk.prompt();
    await installAsk.userChoice;
    installAsk = null; // each one works once; the browser sends another if it was dismissed
    installBtn.hidden = true;
    return;
  }
  const help = $('#installHelp');
  help.hidden = false;
  help.textContent = 'Tap Share, then Add to Home Screen. The app starts with its own empty list, so export a backup first and import it there.';
});
// a saved copy for offline use
if ('serviceWorker' in navigator && window.isSecureContext && window.top === window) {
  navigator.serviceWorker.register('sw.js').catch(() => { /* it still works online */ });
}

// ---------- opening ----------
function playOpening(then) {
  const intro = $('#intro');
  let over = false;
  const finish = () => {
    if (over) return;
    over = true;
    intro.remove();
    delete document.documentElement.dataset.intro;
    document.removeEventListener('keydown', skip, true);
    then();
  };
  const skip = (e) => { // jump straight to the part where the meadow opens
    if (e.type === 'keydown') e.preventDefault();
    intro.getAnimations({ subtree: true }).forEach(a => { if (a.currentTime < 2500) a.currentTime = 2500; });
  };
  if (document.documentElement.dataset.intro !== 'on') { finish(); return; }
  try { sessionStorage.setItem('mochi-meadow-opened', '1'); } catch (e) { /* plays again next time */ }
  intro.addEventListener('click', skip);
  document.addEventListener('keydown', skip, true);
  $('.intro-ground').addEventListener('animationend', (e) => { if (e.target.matches('.intro-ground')) finish(); });
  setTimeout(finish, 4500); // never leave the page covered
}

// ---------- go ----------
applySky();
applyPrefs();
el.due.value = today();
syncQuickChips();
renderAll();
showTimer();
restMood();
scrollFolderIntoView();
restoreTimer(true);
writeStore();
playOpening(() => { if (firstVisit()) openGuide(); });
})();
