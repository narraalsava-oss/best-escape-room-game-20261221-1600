// Deterministic screenshot states (?shot=cover|clue|keypad|escape). Each is
// a real game state reached by playing the chain that far, with the timer
// frozen so the maker's screenshots are reproducible renders of the game.
import { give, note } from './puzzle-chain.js';

export function applyShot(state, shot) {
  if (!shot) return false;
  state.shotMode = shot;
  state.startedAt = Date.now() - 252_000; // TIME 04:12 in every frame
  const f = state.flags;
  if (shot === 'cover') {
    // Mid-chain: safe open (Lock 1/3), magnifier + winding key + note found.
    f.magnifier = f.engravingRead = f.clocksRead = true;
    f.safeOpen = f.safeLooted = true;
    state.locks = 1;
    give(state, 'magnifier'); give(state, 'windingKey'); give(state, 'tornNote');
    note(state, 'Engraving: “What stopped in plain sight still tells the time — read the hours.”');
    note(state, 'Four stopped clocks: 7:05, 2:40, 9:15, 4:55 — hours 7-2-9-4 opened the safe.');
    state.view = 'room';
  } else if (shot === 'clue') {
    f.magnifier = f.engravingRead = f.clocksRead = true;
    give(state, 'magnifier');
    note(state, 'Engraving: “What stopped in plain sight still tells the time — read the hours.”');
    note(state, 'Four stopped clocks: 7:05, 2:40, 9:15, 4:55 — the hours are 7, 2, 9, 4.');
    note(state, 'A four-digit code, left to right. The keypad safe wants exactly that.');
    state.view = 'clocks';
    state.openJournal = false; // the open journal is drawn full-frame in the view
  } else if (shot === 'keypad') {
    f.magnifier = f.engravingRead = f.clocksRead = true;
    give(state, 'magnifier');
    note(state, 'Four stopped clocks: 7:05, 2:40, 9:15, 4:55 — the hours are 7, 2, 9, 4.');
    f.safeOpen = true;
    state.locks = 1;
    state.keypad = '7294';
    state.view = 'safe';
  } else if (shot === 'escape') {
    Object.assign(f, {
      magnifier: true, engravingRead: true, clocksRead: true, safeOpen: true,
      safeLooted: true, wound: true, brassKey: true, cabinetOpen: true,
      cabinetLooted: true, panelOpen: true, fuseIn: true, rugRead: true, escaped: true,
    });
    state.locks = 3;
    state.dial = [0, 1, 2]; // moon, gear, key
    ['magnifier', 'windingKey', 'tornNote', 'brassKey', 'screwdriver', 'fuse']
      .forEach((i) => give(state, i));
    state.escapedAt = state.startedAt + 252_000;
    state.view = 'escape'; // full-frame dawn door, not the room with a panel
    state.showEscape = true;
  } else {
    return false;
  }
  return true;
}
