// The puzzle chain, planned backwards from the exit door. Every solution
// earns the next clue, key or code; there are no dead ends and nothing
// needed is outside the one room.
//
//   magnifier -> engraving -> four stopped clocks (plain sight)
//   -> keypad safe [LOCK 1] -> winding key -> grandfather clock
//   -> brass key -> padlocked cabinet [LOCK 2] -> fuse + screwdriver
//   -> door panel + fuse powers the dial -> rug symbol order (plain sight)
//   -> symbol dial [LOCK 3] -> dawn

export const CLOCK_TIMES = [[7, 5], [2, 40], [9, 15], [4, 55]];
export const SAFE_CODE = CLOCK_TIMES.map(([h]) => h).join(''); // "7294"
export const DIAL_ORDER = ['moon', 'gear', 'key'];
export const DIAL_SYMBOLS = ['moon', 'gear', 'key', 'star', 'rook', 'knight'];

export function createState() {
  return {
    view: 'room',            // room | desk | clocks | safe | grandfather | cabinet | door | escape
    items: [],               // inventory item ids, in found order
    selected: null,
    locks: 0,
    hints: 0,
    startedAt: Date.now(),
    escapedAt: null,
    flags: {
      magnifier: false, engravingRead: false, clocksRead: false,
      safeOpen: false, safeLooted: false, wound: false, brassKey: false,
      cabinetOpen: false, cabinetLooted: false,
      panelOpen: false, fuseIn: false, rugRead: false, escaped: false,
    },
    journal: [],
    dial: [3, 4, 5],         // wheel positions into DIAL_SYMBOLS (star, rook, knight)
    keypad: '',
    lastProgressAt: Date.now(),
    toast: '',
  };
}

export function has(state, item) { return state.items.includes(item); }

export function give(state, item) {
  if (!has(state, item)) state.items.push(item);
}

export function note(state, text) {
  if (!state.journal.includes(text)) state.journal.push(text);
}

export function progress(state) { state.lastProgressAt = Date.now(); }

// The current objective, derived from the furthest chain link reached.
export function objective(state) {
  const f = state.flags;
  if (f.escaped) return 'Objective: you are out — dawn';
  if (!f.magnifier) return 'Objective: search the desk';
  if (!f.engravingRead) return 'Objective: examine the desk with the magnifier';
  if (!f.safeOpen) return 'Objective: open the keypad safe (Lock 1/3)';
  if (!f.safeLooted) return 'Objective: take what the safe was hiding';
  if (!f.wound) return 'Objective: wind the grandfather clock';
  if (!f.brassKey) return 'Objective: take the brass key from the clock';
  if (!f.cabinetOpen) return 'Objective: open the padlocked cabinet (Lock 2/3)';
  if (!f.cabinetLooted) return 'Objective: take the fuse and screwdriver';
  if (!f.panelOpen) return 'Objective: unscrew the door panel';
  if (!f.fuseIn) return 'Objective: fit the fuse to power the dial';
  return 'Objective: turn the symbol dial (Lock 3/3)';
}

export function hintText(state) {
  const f = state.flags;
  if (!f.magnifier) return 'Hint: the desk on the left is hiding something small and round.';
  if (!f.engravingRead) return 'Hint: select the Magnifier, then look closely at the desk.';
  if (!f.safeOpen) return 'Hint: four clocks stopped in plain sight. Their hours, left to right, are four digits.';
  if (!f.safeLooted) return 'Hint: click inside the open safe.';
  if (!f.wound) return 'Hint: select the Winding Key and use it on the grandfather clock.';
  if (!f.brassKey) return 'Hint: winding opened a compartment low in the clock. Click it.';
  if (!f.cabinetOpen) return 'Hint: select the Brass Key and use it on the padlock.';
  if (!f.cabinetLooted) return 'Hint: click inside the open cabinet.';
  if (!f.panelOpen) return 'Hint: select the Screwdriver and use it on the panel beside the door dial.';
  if (!f.fuseIn) return 'Hint: select the Fuse and fit it into the open panel.';
  if (!f.rugRead) return 'Hint: the rug has been showing you an order all along. Look down.';
  return 'Hint: moon, then gear, then key — as the rug border reads.';
}

export function elapsedSeconds(state, now = Date.now()) {
  const end = state.escapedAt || now;
  return Math.max(0, Math.floor((end - state.startedAt) / 1000));
}

export function formatTime(totalSeconds) {
  const m = Math.floor(totalSeconds / 60), s = totalSeconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
