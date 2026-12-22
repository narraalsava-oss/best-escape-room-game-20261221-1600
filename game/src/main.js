// Boot, input routing and the frame loop. Rendering lives in room-render /
// closeups; the rules of the chain live in puzzle-chain; this file wires
// clicks, keys and panels to them.
import {
  createState, give, has, note, progress, objective, hintText,
  elapsedSeconds, formatTime,
} from './puzzle-chain.js';
import { drawRoom, HOTSPOTS } from './room-render.js';
import { drawCloseup, CLOSEUP_HOTSPOTS } from './closeups.js';
import { renderInventory } from './inventory.js';
import { renderJournal } from './journal.js';
import { mountKeypad } from './keypad-lock.js';
import { mountDial } from './symbol-dial.js';
import { applyShot } from './shots.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('room');
const x = canvas.getContext('2d');
x.scale(2, 2); // 2560x1600 backing store: supersampled illustration
const $ = (id) => document.getElementById(id);

let state = createState();
const shot = new URLSearchParams(location.search).get('shot');
applyShot(state, shot);

let hoverId = null, toastTimer = null;
const keypad = mountKeypad(state,
  { panel: $('keypadPanel'), display: $('kpDisplay'), grid: $('kpGrid'), msg: $('kpMsg') },
  () => {
    state.flags.safeOpen = true; state.locks = Math.max(state.locks, 1);
    progress(state); sfx.unlock();
    toast('Lock 1/3 open. Inside: a winding key and a torn note — click to take them.');
    syncHud();
  });
const dial = mountDial(state,
  { panel: $('dialPanel'), wheels: $('dialWheels'), openBtn: $('dialOpen'), msg: $('dialMsg'), sub: $('dialSub') },
  escapeRoom);

function toast(text) {
  const el = $('toast');
  el.textContent = text; el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 4200);
}

function syncHud() {
  $('locksChip').innerHTML = `LOCKS <b>${state.locks}/3</b>`;
  $('hintsChip').innerHTML = `HINTS <b>${state.hints}</b>`;
  $('objective').textContent = objective(state);
  renderInventory(state, $('slots'), (id) => {
    state.selected = state.selected === id ? null : id;
    sfx.click(); syncHud();
    if (state.selected) toast(`Selected: ${id === 'windingKey' ? 'Winding Key' : id}. Now click where to use it.`);
  });
  renderJournal(state, $('journalEntries'));
  // panels follow the view
  if (state.view === 'safe') { keypad.show(); if (state.flags.safeOpen) $('kpMsg').textContent = 'Correct — the safe is open. Take the winding key.'; }
  else keypad.hide();
  if (state.view === 'door') dial.show(); else dial.hide();
  $('journalPanel').classList.toggle('show', !!state.openJournal);
  if (state.showEscape) {
    $('escTime').textContent = formatTime(elapsedSeconds(state));
    $('escHints').textContent = state.hints;
    $('escapePanel').classList.add('show');
  } else $('escapePanel').classList.remove('show');
}

function setView(view) {
  state.view = view;
  state.openJournal = false;
  syncHud();
}

function escapeRoom() {
  state.flags.escaped = true;
  state.locks = 3;
  state.escapedAt = Date.now();
  state.showEscape = true;
  progress(state); sfx.escape();
  setView('escape'); // full-frame dawn door view
  toast('Moon, gear, key. Dawn pours in — you are out.');
}

// ---- room actions ----
function roomClick(id) {
  const f = state.flags;
  sfx.click();
  if (id === 'desk') setView('desk');
  else if (id === 'clocks') {
    setView('clocks');
    if (!f.clocksRead) {
      f.clocksRead = true; progress(state);
      note(state, 'Four stopped clocks: 7:05, 2:40, 9:15, 4:55 — the hours are 7, 2, 9, 4.');
      syncHud();
    }
  } else if (id === 'safe') setView('safe');
  else if (id === 'grandfather') setView('grandfather');
  else if (id === 'cabinet') setView('cabinet');
  else if (id === 'door') setView('door');
  else if (id === 'rug') {
    if (!f.rugRead) {
      f.rugRead = true; progress(state); sfx.pickup();
      note(state, 'The rug border repeats three symbols: moon, gear, key.');
      toast('The rug border repeats: moon → gear → key. Noted in the journal.');
      syncHud();
    } else toast('Moon → gear → key, woven round the rug border.');
  } else if (id === 'window') {
    toast(f.escaped ? 'Dawn, at last.' : 'Dusk is thickening. The workshop holds its breath.');
  }
}

// ---- close-up actions ----
function closeupClick(id) {
  const f = state.flags;
  if (id === 'take-magnifier' && !f.magnifier) {
    f.magnifier = true; give(state, 'magnifier'); progress(state); sfx.pickup();
    toast('Magnifier taken. Now the engraving might give up its secret — click it.');
  } else if (id === 'read-engraving') {
    if (!f.magnifier) { sfx.denied(); toast('Tiny letters, unreadable unaided. Something on this desk would help.'); }
    else if (!f.engravingRead) {
      f.engravingRead = true; progress(state); sfx.pickup();
      note(state, 'Engraving: “What stopped in plain sight still tells the time — read the hours.”');
      toast('“What stopped in plain sight still tells the time — read the hours.”');
    } else toast('“Read the hours.” The four clocks on the wall, then.');
  } else if (id === 'read-note') {
    note(state, 'Torn note: “The dial sleeps until its fuse is home. The rug remembers the order.”');
    toast('“The dial sleeps until its fuse is home. The rug remembers the order.”');
    sfx.click();
  } else if (id === 'read-clocks') {
    toast('7:05 · 2:40 · 9:15 · 4:55 — hours 7, 2, 9, 4. A four-digit code.');
    sfx.click();
  } else if (id === 'loot-safe') {
    if (f.safeOpen && !f.safeLooted) {
      f.safeLooted = true; give(state, 'windingKey'); give(state, 'tornNote');
      progress(state); sfx.pickup();
      note(state, 'Safe note: “Wind the tall clock. It keeps what you need below.”');
      toast('Taken: Winding Key + Torn Note. “Wind the tall clock.”');
      setView('room');
    } else if (!f.safeOpen) toast('Locked. The keypad panel is on the right — four digits.');
  } else if (id === 'wind-clock' || id === 'take-brass-key') {
    if (f.wound && !f.brassKey) {
      f.brassKey = true; give(state, 'brassKey'); progress(state); sfx.pickup();
      toast('Brass Key taken from the pendulum compartment.');
    } else if (!f.wound) {
      if (state.selected === 'windingKey') {
        f.wound = true; state.selected = null; progress(state); sfx.wind();
        note(state, 'Winding the grandfather clock opened a compartment low in its case.');
        toast('Click… click… it ticks! A compartment opens low in the case.');
      } else if (has(state, 'windingKey')) {
        sfx.denied(); toast('Select the Winding Key in your inventory first, then click the clock.');
      } else { sfx.denied(); toast('Stopped at 11:58. It wants a winding key.'); }
    } else toast('It ticks contentedly now.');
  } else if (id === 'loot-cabinet') {
    if (f.cabinetOpen && !f.cabinetLooted) {
      f.cabinetLooted = true; give(state, 'screwdriver'); give(state, 'fuse');
      progress(state); sfx.pickup();
      toast('Taken: Screwdriver + Fuse. The door panel is next.');
      setView('room');
    } else if (!f.cabinetOpen) {
      if (state.selected === 'brassKey') {
        f.cabinetOpen = true; state.locks = Math.max(state.locks, 2);
        state.selected = null; progress(state); sfx.unlock();
        toast('Lock 2/3 open. Inside: a fuse and a screwdriver — click to take them.');
      } else if (has(state, 'brassKey')) {
        sfx.denied(); toast('Select the Brass Key in your inventory first, then click the padlock.');
      } else { sfx.denied(); toast('A heavy brass padlock. Somewhere in this room is its key.'); }
    }
  } else if (id === 'door-panel') {
    if (!f.panelOpen) {
      if (state.selected === 'screwdriver') {
        f.panelOpen = true; state.selected = null; progress(state); sfx.turn();
        toast('Four screws out. An empty fuse socket gapes behind the panel.');
      } else if (has(state, 'screwdriver')) {
        sfx.denied(); toast('Select the Screwdriver first, then click the panel.');
      } else { sfx.denied(); toast('Screwed shut. You need a screwdriver.'); }
    } else if (!f.fuseIn) {
      if (state.selected === 'fuse') {
        f.fuseIn = true; state.selected = null; progress(state); sfx.power();
        note(state, 'Fuse fitted: the symbol dial is lit. The rug gives the order.');
        toast('The fuse seats with a hum — the symbol dial lights up.');
        dial.render();
      } else if (has(state, 'fuse')) {
        sfx.denied(); toast('Select the Fuse first, then click the socket.');
      } else { sfx.denied(); toast('An empty socket. It wants a fuse.'); }
    } else toast('The fuse hums. The dial is alive.');
  }
  syncHud();
}

// ---- pointer input ----
function stagePos(ev) {
  const r = canvas.getBoundingClientRect();
  return { px: (ev.clientX - r.left) * 1280 / r.width, py: (ev.clientY - r.top) * 800 / r.height };
}
function hotspotAt(px, py) {
  const list = state.view === 'room' ? HOTSPOTS : (CLOSEUP_HOTSPOTS[state.view] || []);
  // smallest matching region wins (e.g. brass key inside the clock)
  let best = null;
  for (const h of list) {
    if (px >= h.x && px <= h.x + h.w && py >= h.y && py <= h.y + h.h) {
      if (!best || h.w * h.h < best.w * best.h) best = h;
    }
  }
  return best;
}
canvas.addEventListener('mousemove', (ev) => {
  const { px, py } = stagePos(ev);
  const h = hotspotAt(px, py);
  hoverId = h ? h.id : null;
  canvas.style.cursor = h ? 'pointer' : 'default';
  const tip = $('tooltip');
  if (h) {
    tip.textContent = h.label; tip.style.display = 'block';
    tip.style.left = `${Math.min(px + 16, 1010)}px`; tip.style.top = `${py + 18}px`;
  } else tip.style.display = 'none';
});
canvas.addEventListener('click', (ev) => {
  if (state.flags.escaped) return;
  const { px, py } = stagePos(ev);
  const h = hotspotAt(px, py);
  if (state.view === 'room') { if (h) roomClick(h.id); }
  else if (h) closeupClick(h.id);
  else setView('room'); // click outside steps back
});

// ---- buttons & keys ----
$('journalBtn').addEventListener('click', () => {
  state.openJournal = !state.openJournal; sfx.click(); syncHud();
});
$('hintBtn').addEventListener('click', () => {
  state.hints++; sfx.click(); toast(hintText(state)); syncHud();
});
function restart() {
  const keepShot = state.shotMode;
  state = createState();
  if (keepShot) applyShot(state, keepShot);
  // rebind panels to the fresh state object
  location.reload();
}
$('restartBtn').addEventListener('click', restart);
$('playAgain').addEventListener('click', () => { location.search = ''; });
document.querySelectorAll('[data-close]').forEach((b) =>
  b.addEventListener('click', () => { state.openJournal = false; setView('room'); }));

document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape') { state.openJournal = false; setView('room'); }
  else if (state.view === 'safe' && !state.flags.safeOpen && ev.key >= '0' && ev.key <= '9') {
    keypad.typeDigit(ev.key);
  } else if (state.view === 'safe' && !state.flags.safeOpen && ev.key === 'Backspace') {
    keypad.clear();
  } else if (ev.key >= '1' && ev.key <= '6') {
    const id = state.items[Number(ev.key) - 1];
    if (id) { state.selected = state.selected === id ? null : id; sfx.click(); syncHud(); }
  } else if (ev.key === 'j' || ev.key === 'J') {
    state.openJournal = !state.openJournal; syncHud();
  } else if (ev.key === 'h' || ev.key === 'H') $('hintBtn').click();
});

// ---- frame loop ----
let lastTickSecond = -1;
function frame(nowMs) {
  const t = state.shotMode ? 2.0 : nowMs / 1000; // frozen pose for screenshots
  drawRoom(x, state, t, hoverId);
  if (state.view !== 'room') drawCloseup(x, state, t);
  const secs = state.shotMode ? 252 : elapsedSeconds(state);
  if (secs !== lastTickSecond) {
    lastTickSecond = secs;
    $('timeChip').innerHTML = `TIME <b>${formatTime(secs)}</b>`;
    // a hint is offered only once the room has stalled
    const stalled = !state.flags.escaped && Date.now() - state.lastProgressAt > 45_000;
    $('hintBtn').classList.toggle('glow', stalled);
    if (stalled && !state.stallToastShown) {
      state.stallToastShown = true;
      toast('Stuck? The HINT button is glowing — a hint costs nothing but pride.');
    }
  }
  requestAnimationFrame(frame);
}

syncHud();
await document.fonts.ready;
requestAnimationFrame(frame);
window.__ready = true;
window.__game = { get state() { return state; }, roomClick, closeupClick, setView };
