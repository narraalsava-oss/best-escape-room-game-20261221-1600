// Close-up views, full-frame: stepping up to a lock or clue replaces the
// room view entirely — the four clocks and the open journal, the brass safe
// door, the dawn exit with its three dial wheels each fill the frame, so
// hours, keypad digits and symbols read even in a small contact-sheet cell.
import { textures, drawSymbol } from './textures.js';
import { clockFace, gear, plaque, rr } from './room-render.js';
import { CLOCK_TIMES } from './puzzle-chain.js';

// Clickable regions inside close-up views (logical 1280x800 coordinates).
export const CLOSEUP_HOTSPOTS = {
  desk: [
    { id: 'take-magnifier', label: 'Take the Magnifier', x: 300, y: 430, w: 220, h: 190 },
    { id: 'read-engraving', label: 'Engraving under the magnifier', x: 560, y: 150, w: 420, h: 210 },
    { id: 'read-note', label: 'Torn note', x: 600, y: 400, w: 340, h: 210 },
  ],
  clocks: [{ id: 'read-clocks', label: 'Read the four stopped clocks', x: 48, y: 170, w: 1184, h: 340 }],
  safe: [{ id: 'loot-safe', label: 'Take the winding key and torn note', x: 28, y: 88, w: 764, h: 592 }],
  grandfather: [
    { id: 'wind-clock', label: 'Wind the grandfather clock', x: 430, y: 110, w: 420, h: 560 },
    { id: 'take-brass-key', label: 'Take the Brass Key', x: 520, y: 500, w: 240, h: 170 },
  ],
  cabinet: [{ id: 'loot-cabinet', label: 'Take the fuse and screwdriver', x: 330, y: 120, w: 620, h: 560 }],
  door: [{ id: 'door-panel', label: 'Fuse panel beside the dial', x: 284, y: 378, w: 348, h: 220 }],
  escape: [],
};

function caption(x, text, cx = 640, w = 680) {
  rr(x, cx - w / 2, 640, w, 50, 12);
  x.fillStyle = 'rgba(10,24,30,.96)'; x.fill();
  x.strokeStyle = '#d9a84e'; x.lineWidth = 2; x.stroke();
  x.fillStyle = '#f7ead0'; x.font = '500 21px Barlow'; x.textAlign = 'center';
  x.fillText(text, cx, 672);
}
function backHint(x) {
  rr(x, 16, 74, 168, 34, 9);
  x.fillStyle = 'rgba(10,24,30,.88)'; x.fill();
  x.strokeStyle = 'rgba(217,168,78,.6)'; x.lineWidth = 1.5; x.stroke();
  x.fillStyle = 'rgba(243,229,195,.95)'; x.font = '700 17px Barlow'; x.textAlign = 'left';
  x.fillText('← Esc: step back', 30, 97);
}
// Engraved brass title plate, screwed to the wall/object it names.
function titlePlate(x, cx, cy, w, title, sub) {
  x.save();
  x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 12; x.shadowOffsetY = 4;
  rr(x, cx - w / 2, cy - 34, w, 68, 11);
  const g = x.createLinearGradient(cx, cy - 34, cx, cy + 34);
  g.addColorStop(0, '#3d2c14'); g.addColorStop(0.5, '#17323c'); g.addColorStop(1, '#0f262e');
  x.fillStyle = g; x.fill();
  x.shadowColor = 'transparent';
  x.strokeStyle = 'rgba(232,200,122,.95)'; x.lineWidth = 2.5; x.stroke();
  rr(x, cx - w / 2 + 7, cy - 27, w - 14, 54, 8);
  x.strokeStyle = 'rgba(217,168,78,.4)'; x.lineWidth = 1.5; x.stroke();
  x.fillStyle = '#c9a24d';
  for (const sx of [-1, 1]) {
    x.beginPath(); x.arc(cx + sx * (w / 2 - 16), cy, 4, 0, 7); x.fill();
  }
  x.textAlign = 'center';
  x.fillStyle = '#ffd873'; x.font = '700 29px Cinzel';
  x.fillText(title, cx, cy - 2);
  x.fillStyle = '#e8d9ae'; x.font = '500 19px Barlow';
  x.fillText(sub, cx, cy + 24);
  x.restore();
}
// The wall you have stepped up to: teal plaster, wainscot, warm centre pool.
function backdrop(x, tex, warm = '255,205,120') {
  x.drawImage(tex.wall, 0, 0, 1280, 800);
  x.fillStyle = 'rgba(10,32,38,.38)'; x.fillRect(0, 0, 1280, 800);
  x.drawImage(tex.wood, 0, 612, 1280, 188);
  x.fillStyle = 'rgba(20,10,4,.42)'; x.fillRect(0, 612, 1280, 188);
  x.fillStyle = '#c9a24d'; x.fillRect(0, 608, 1280, 4);
  x.save(); x.globalCompositeOperation = 'lighter';
  const g = x.createRadialGradient(640, 360, 60, 640, 380, 760);
  g.addColorStop(0, `rgba(${warm},.26)`); g.addColorStop(1, `rgba(${warm},0)`);
  x.fillStyle = g; x.fillRect(0, 0, 1280, 800); x.restore();
  const vg = x.createRadialGradient(640, 380, 460, 640, 400, 1020);
  vg.addColorStop(0, 'rgba(4,10,12,0)'); vg.addColorStop(1, 'rgba(4,10,12,.42)');
  x.fillStyle = vg; x.fillRect(0, 0, 1280, 800);
}

export function drawCloseup(x, state, t) {
  const tex = textures(), f = state.flags, view = state.view;
  backdrop(x, tex);
  // safe/door panels carry their own close button; escape is the end state
  if (!['escape', 'safe', 'door'].includes(view)) backHint(x);

  if (view === 'clocks') {
    // Four stopped clocks fill the wall; the open journal fills the bottom.
    titlePlate(x, 640, 118, 860, 'CLUE IN PLAIN SIGHT — FOUR CLOCKS STOPPED',
      'the hours, left to right, are four digits');
    x.fillStyle = '#241408'; x.fillRect(24, 164, 1232, 18);
    x.fillStyle = '#c9a24d'; x.fillRect(24, 180, 1232, 3);
    CLOCK_TIMES.forEach(([hh, mm], i) => {
      const cx = 185 + i * 287, cy = 316, r = 104;
      x.strokeStyle = 'rgba(201,162,77,.85)'; x.lineWidth = 4;
      x.beginPath(); x.moveTo(cx, 182); x.lineTo(cx, cy - r - 12); x.stroke();
      x.beginPath(); x.arc(cx + 9, cy + 12, r + 13, 0, 7);
      x.fillStyle = 'rgba(0,0,0,.48)'; x.fill();
      x.beginPath(); x.arc(cx, cy, r + 13, 0, 7); x.fillStyle = '#4a2c12'; x.fill();
      x.strokeStyle = '#c9a24d'; x.lineWidth = 4; x.stroke();
      clockFace(x, cx, cy, r, hh, mm);
      x.save(); x.translate(cx - r * 0.34, cy - r * 0.52); x.rotate(-0.6);
      x.beginPath(); x.ellipse(0, 0, r * 0.36, r * 0.13, 0, 0, 7);
      x.fillStyle = 'rgba(255,255,255,.20)'; x.fill(); x.restore();
      // brass time tag riveted under each clock
      rr(x, cx - 84, 438, 168, 74, 11);
      const tg = x.createLinearGradient(cx, 438, cx, 512);
      tg.addColorStop(0, '#1d3d46'); tg.addColorStop(1, '#0f262e');
      x.fillStyle = tg; x.fill();
      x.strokeStyle = '#d9a84e'; x.lineWidth = 2.5; x.stroke();
      x.textAlign = 'center';
      x.fillStyle = '#ffd873'; x.font = '700 42px Barlow';
      x.fillText(`${hh}:${String(mm).padStart(2, '0')}`, cx, 480);
      x.fillStyle = '#e8d9ae'; x.font = '700 18px Barlow';
      x.fillText(`HOUR = ${hh}`, cx, 503);
    });
    // open journal, wide across the bottom of the frame
    x.save(); x.translate(640, 600);
    x.fillStyle = 'rgba(0,0,0,.5)'; rr(x, -438, -78, 876, 168, 12); x.fill();
    x.fillStyle = '#7a2432'; rr(x, -444, -86, 888, 172, 12); x.fill();
    x.strokeStyle = '#d9a84e'; x.lineWidth = 3; x.stroke();
    x.drawImage(tex.paper, -428, -72, 420, 144);
    x.drawImage(tex.paper, 8, -72, 420, 144);
    x.strokeStyle = 'rgba(122,90,36,.85)'; x.lineWidth = 3;
    x.strokeRect(-428, -72, 420, 144); x.strokeRect(8, -72, 420, 144);
    x.fillStyle = 'rgba(90,58,16,.55)'; x.fillRect(-6, -72, 12, 144);
    x.textAlign = 'center';
    x.fillStyle = '#5a3a10'; x.font = '700 21px Cinzel';
    x.fillText("THE CLOCKMAKER'S JOURNAL", -218, -38);
    x.fillStyle = '#4a3418'; x.font = 'italic 600 29px Cormorant, Georgia';
    x.fillText('“What stopped in plain sight', -218, 2);
    x.fillText('still tells the time.”', -218, 40);
    x.fillStyle = '#7a1f1f'; x.font = '700 45px Barlow';
    x.fillText('7 → 2 → 9 → 4', 218, 8);
    x.fillStyle = '#4a3418'; x.font = 'italic 700 28px Cormorant, Georgia';
    x.fillText('the first digits open the safe', 218, 48);
    x.restore();
  }

  if (view === 'desk') {
    plaque(x, 640, 104, 'THE DESK', 'magnifier · journal · torn note · brass engraving', 560);
    // open journal
    x.save(); x.translate(330, 330); x.rotate(-0.03);
    x.drawImage(tex.paper, -190, -150, 380, 300);
    x.strokeStyle = 'rgba(122,90,36,.8)'; x.lineWidth = 3; x.strokeRect(-190, -150, 380, 300);
    x.strokeStyle = 'rgba(122,90,36,.5)'; x.beginPath(); x.moveTo(0, -150); x.lineTo(0, 150); x.stroke();
    x.fillStyle = '#4a3418'; x.font = 'italic 600 27px Cormorant, Georgia'; x.textAlign = 'center';
    x.fillText('My last hour.', -95, -96);
    x.fillText('Four clocks', -95, -44); x.fillText('stopped when', -95, -8); x.fillText('I wound down.', -95, 28);
    x.fillText('Read them', 95, -96); x.fillText('left to right —', 95, -60);
    x.fillStyle = '#7a1f1f'; x.font = 'italic 700 29px Cormorant, Georgia';
    x.fillText('the first digits', 95, -12); x.fillText('open the safe.', 95, 26);
    x.restore();
    // engraving plate
    const eg = x.createLinearGradient(560, 150, 980, 360);
    eg.addColorStop(0, '#c9a24d'); eg.addColorStop(0.5, '#a8823a'); eg.addColorStop(1, '#c9a24d');
    x.fillStyle = eg; rr(x, 560, 150, 420, 210, 14); x.fill();
    x.strokeStyle = '#6a4a10'; x.lineWidth = 4; rr(x, 574, 164, 392, 182, 10); x.stroke();
    x.fillStyle = '#3a2806'; x.font = '700 25px Cinzel'; x.textAlign = 'center';
    x.fillText('✦ ENGRAVING ✦', 770, 208);
    x.font = 'italic 600 30px Cormorant, Georgia';
    if (f.magnifier) {
      x.fillText('“What stopped in plain sight', 770, 262);
      x.fillText('still tells the time —', 770, 300);
      x.fillText('read the hours.”', 770, 338);
    } else {
      x.fillText('tiny letters — too small', 770, 268);
      x.fillText('to read unaided…', 770, 308);
    }
    // torn note
    x.save(); x.translate(770, 505); x.rotate(0.04);
    x.drawImage(tex.paper, -170, -105, 340, 210);
    x.strokeStyle = 'rgba(122,90,36,.8)'; x.lineWidth = 3; x.strokeRect(-170, -105, 340, 210);
    x.fillStyle = '#4a3418'; x.font = 'italic 600 29px Cormorant, Georgia'; x.textAlign = 'center';
    x.fillText('The dial sleeps until', 0, -44);
    x.fillText('its fuse is home.', 0, -6);
    x.fillText('The rug remembers', 0, 40);
    x.fillStyle = '#7a1f1f'; x.font = 'italic 700 31px Cormorant, Georgia';
    x.fillText('the order of symbols.', 0, 80);
    x.restore();
    // magnifier (until taken)
    if (!f.magnifier) {
      x.save(); x.translate(400, 520); x.rotate(-0.5);
      x.strokeStyle = '#5a3a16'; x.lineWidth = 22; x.lineCap = 'round';
      x.beginPath(); x.moveTo(52, 52); x.lineTo(132, 132); x.stroke();
      x.beginPath(); x.arc(0, 0, 72, 0, 7); x.fillStyle = 'rgba(190,230,230,.32)'; x.fill();
      x.lineWidth = 15; x.strokeStyle = '#c9a24d'; x.stroke();
      x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 9;
      x.beginPath(); x.arc(0, 0, 52, -2.4, -1.5); x.stroke(); x.restore();
      plaque(x, 400, 662, 'TAKE THE MAGNIFIER', 'click it', 300);
    }
    caption(x, f.magnifier
      ? 'Through the magnifier, the engraving is clear: read the hours of what stopped.'
      : 'A journal, a torn note, a brass engraving — and a magnifier waiting to be taken.');
  }

  if (view === 'safe') {
    // The safe door itself fills the left of the frame; the keypad panel
    // (DOM, right) is its other half. One lock, edge to edge.
    x.save();
    x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 26; x.shadowOffsetY = 10;
    const ig = x.createLinearGradient(28, 88, 792, 680);
    ig.addColorStop(0, '#54646e'); ig.addColorStop(0.5, '#33424a'); ig.addColorStop(1, '#1e2c34');
    rr(x, 28, 88, 764, 592, 26); x.fillStyle = ig; x.fill();
    x.restore();
    x.strokeStyle = '#141e24'; x.lineWidth = 5; rr(x, 28, 88, 764, 592, 26); x.stroke();
    x.strokeStyle = '#c9a24d'; x.lineWidth = 6; rr(x, 52, 112, 716, 544, 20); x.stroke();
    x.fillStyle = '#c9a24d';
    for (let i = 0; i < 9; i++) {
      x.beginPath(); x.arc(92 + i * 79, 128, 5, 0, 7); x.fill();
      x.beginPath(); x.arc(92 + i * 79, 640, 5, 0, 7); x.fill();
    }
    titlePlate(x, 410, 176, 600, f.safeOpen ? 'LOCK 1/3 · SAFE OPEN ✓' : 'LOCK 1/3 · KEYPAD SAFE',
      f.safeOpen ? 'the winding key and a torn note — click to take both' : 'four digits — the stopped hours');
    if (f.safeOpen) {
      // lit interior with depth: back wall, side jambs, shelf, velvet tray
      const sg = x.createRadialGradient(410, 330, 40, 410, 430, 420);
      sg.addColorStop(0, '#8a683c'); sg.addColorStop(0.55, '#4a3520'); sg.addColorStop(1, '#20140c');
      rr(x, 84, 232, 652, 400, 16); x.fillStyle = sg; x.fill();
      x.beginPath(); x.moveTo(84, 232); x.lineTo(140, 284); x.lineTo(140, 580); x.lineTo(84, 632);
      x.closePath(); x.fillStyle = 'rgba(255,214,140,.20)'; x.fill();
      x.beginPath(); x.moveTo(736, 232); x.lineTo(680, 284); x.lineTo(680, 580); x.lineTo(736, 632);
      x.closePath(); x.fillStyle = 'rgba(0,0,0,.45)'; x.fill();
      x.beginPath(); x.moveTo(84, 232); x.lineTo(736, 232); x.lineTo(680, 284); x.lineTo(140, 284);
      x.closePath(); x.fillStyle = 'rgba(0,0,0,.52)'; x.fill();
      x.fillStyle = '#6a4a26'; x.fillRect(132, 470, 556, 16);
      x.fillStyle = '#a87f42'; x.fillRect(132, 470, 556, 5);
      x.fillStyle = 'rgba(0,0,0,.4)'; x.fillRect(132, 486, 556, 14);
      gear(x, 168, 562, 34, '#9a7a34', 0.4); gear(x, 186, 600, 22, '#c9a24d', 1.1);
      gear(x, 656, 562, 27, '#9a7a34', 0.8);
      x.fillStyle = '#f0d48a';
      for (let i = 0; i < 5; i++) { x.beginPath(); x.ellipse(640, 604 - i * 12, 30, 10, 0, 0, 7); x.fill(); }
      if (!f.safeLooted) {
        x.save(); x.globalCompositeOperation = 'lighter';
        const kg = x.createRadialGradient(410, 356, 10, 410, 356, 300);
        kg.addColorStop(0, 'rgba(255,216,115,.55)'); kg.addColorStop(1, 'rgba(255,216,115,0)');
        x.fillStyle = kg; x.beginPath(); x.arc(410, 356, 300, 0, 7); x.fill(); x.restore();
        drawSymbol(x, 'key', 414, 362, 118, 'rgba(90,58,10,.55)');
        drawSymbol(x, 'key', 410, 356, 118, '#f5b93e');
        x.fillStyle = '#5d2430'; rr(x, 200, 436, 420, 60, 14); x.fill();
        x.strokeStyle = 'rgba(217,168,78,.85)'; x.lineWidth = 3; x.stroke();
        x.fillStyle = '#f3e5c3'; x.font = '700 38px Barlow'; x.textAlign = 'center';
        x.fillText('WINDING KEY', 410, 478);
        x.save(); x.translate(410, 562); x.rotate(-0.02);
        x.drawImage(tex.paper, -172, -52, 344, 104);
        x.strokeStyle = 'rgba(122,90,36,.8)'; x.lineWidth = 3; x.strokeRect(-172, -52, 344, 104);
        x.fillStyle = '#4a3418'; x.font = 'italic 700 30px Cormorant, Georgia';
        x.fillText('Torn note:', 0, -10);
        x.fillText('“wind the tall clock”', 0, 28);
        x.restore();
      } else {
        x.fillStyle = '#5d2430'; rr(x, 200, 436, 420, 60, 14); x.fill();
        x.strokeStyle = 'rgba(217,168,78,.85)'; x.lineWidth = 3; x.stroke();
        gear(x, 330, 466, 26, '#e8c87a', 0.4); gear(x, 410, 470, 19, '#c9a24d', 1.1);
        gear(x, 484, 466, 23, '#9a7a34', 0.8);
        x.fillStyle = '#7df0c8'; x.font = '700 52px Barlow'; x.textAlign = 'center';
        x.fillText('OPEN ✓ — KEY TAKEN', 410, 372);
      }
    } else {
      // closed door face: the code display and keys, big
      x.fillStyle = '#0d1c22'; rr(x, 150, 238, 520, 108, 16); x.fill();
      x.strokeStyle = '#c9a24d'; x.lineWidth = 4; rr(x, 150, 238, 520, 108, 16); x.stroke();
      x.fillStyle = '#7df0c8'; x.font = '700 76px monospace'; x.textAlign = 'center';
      x.fillText(state.keypad.padEnd(4, '_').split('').join(' '), 410, 316);
      x.font = '700 52px Barlow';
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
        const bx = 160 + c * 176, by = 372 + r * 94;
        x.fillStyle = '#1d3038'; rr(x, bx, by, 152, 80, 15); x.fill();
        x.strokeStyle = 'rgba(201,162,77,.75)'; x.lineWidth = 3; x.stroke();
        x.fillStyle = '#f3e5c3'; x.fillText(String(r * 3 + c + 1), bx + 76, by + 58);
      }
    }
  }

  if (view === 'grandfather') {
    plaque(x, 640, 92, 'GRANDFATHER CLOCK', f.wound ? 'ticking — the pendulum compartment is open' : 'stopped at 11:58 — it wants winding', 560);
    x.drawImage(tex.wood, 500, 130, 280, 540);
    x.strokeStyle = '#2a1a0a'; x.lineWidth = 7; x.strokeRect(500, 130, 280, 540);
    x.fillStyle = '#3a2410'; x.fillRect(478, 104, 324, 40);
    clockFace(x, 640, 238, 88, 11, f.wound ? 59 : 58);
    x.fillStyle = 'rgba(159,216,210,.16)'; x.fillRect(556, 348, 168, 210);
    x.strokeStyle = '#c9a24d'; x.lineWidth = 4; x.strokeRect(556, 348, 168, 210);
    const swing = f.wound ? Math.sin(t * 2.4) * 0.2 : 0.14;
    x.save(); x.translate(640, 362); x.rotate(swing);
    x.strokeStyle = '#d9a84e'; x.lineWidth = 8;
    x.beginPath(); x.moveTo(0, 0); x.lineTo(0, 128); x.stroke();
    const bg = x.createConicGradient(0, 0, 150);
    bg.addColorStop(0, '#f0d48a'); bg.addColorStop(0.5, '#9a7a34'); bg.addColorStop(1, '#f0d48a');
    x.fillStyle = bg; x.beginPath(); x.arc(0, 150, 42, 0, 7); x.fill();
    x.strokeStyle = '#8a6420'; x.lineWidth = 4; x.stroke(); x.restore();
    x.fillStyle = '#22303a'; rr(x, 606, 292, 68, 44, 8); x.fill();
    x.strokeStyle = '#c9a24d'; x.lineWidth = 3; rr(x, 606, 292, 68, 44, 8); x.stroke();
    x.fillStyle = '#ffd873'; x.font = '700 17px Barlow'; x.textAlign = 'center';
    x.fillText('WIND', 640, 320);
    x.fillStyle = f.wound ? 'rgba(24,12,4,.92)' : 'rgba(20,10,4,.6)';
    x.fillRect(556, 570, 168, 86);
    x.strokeStyle = '#c9a24d'; x.strokeRect(556, 570, 168, 86);
    if (f.wound && !f.brassKey) {
      x.save(); x.globalCompositeOperation = 'lighter';
      const kg = x.createRadialGradient(640, 613, 6, 640, 613, 110);
      kg.addColorStop(0, 'rgba(255,216,115,.6)'); kg.addColorStop(1, 'rgba(255,216,115,0)');
      x.fillStyle = kg; x.beginPath(); x.arc(640, 613, 110, 0, 7); x.fill(); x.restore();
      drawSymbol(x, 'key', 640, 613, 44, '#ffd873');
      x.fillStyle = '#ffd873'; x.font = '700 22px Barlow';
      x.fillText('BRASS KEY — CLICK TO TAKE', 640, 686);
    }
    caption(x, f.wound
      ? 'It ticks. Low in the case, a compartment clicked open.'
      : 'Select the Winding Key in your inventory, then click this clock.');
  }

  if (view === 'cabinet') {
    plaque(x, 640, 92, f.cabinetOpen ? 'LOCK 2/3 · CABINET OPEN ✓' : 'LOCK 2/3 · PADLOCKED CABINET',
      f.cabinetOpen ? 'a fuse and a screwdriver' : 'a heavy brass padlock — the brass key fits', 600);
    x.drawImage(tex.wood, 430, 130, 420, 540);
    x.strokeStyle = '#2a1a0a'; x.lineWidth = 7; x.strokeRect(430, 130, 420, 540);
    if (f.cabinetOpen) {
      x.fillStyle = '#1c1108'; x.fillRect(462, 162, 356, 476);
      x.strokeStyle = 'rgba(217,168,78,.55)'; x.lineWidth = 4;
      x.beginPath(); x.moveTo(462, 320); x.lineTo(818, 320); x.moveTo(462, 480); x.lineTo(818, 480); x.stroke();
      if (!f.cabinetLooted) {
        x.fillStyle = '#b03a3a'; rr(x, 520, 228, 190, 42, 20); x.fill();
        x.fillStyle = '#cfd8dc'; x.fillRect(706, 240, 84, 17);
        x.fillStyle = '#f3e5c3'; x.font = '700 28px Barlow'; x.textAlign = 'center';
        x.fillText('SCREWDRIVER', 640, 306);
        x.strokeStyle = '#7df0c8'; x.lineWidth = 6; rr(x, 556, 384, 168, 62, 14); x.stroke();
        x.fillStyle = 'rgba(125,240,200,.3)'; rr(x, 556, 384, 168, 62, 14); x.fill();
        x.fillStyle = '#9aa7ad'; x.fillRect(540, 396, 18, 38); x.fillRect(722, 396, 18, 38);
        x.fillStyle = '#7df0c8'; x.fillText('FUSE', 640, 468);
        x.fillStyle = '#e8d9ae'; x.font = '500 23px Barlow';
        x.fillText('click to take both', 640, 560);
      } else {
        x.fillStyle = '#7df0c8'; x.font = '700 40px Barlow'; x.textAlign = 'center';
        x.fillText('EMPTY — OPEN ✓', 640, 420);
      }
    } else {
      x.strokeStyle = 'rgba(217,168,78,.55)'; x.lineWidth = 4;
      for (let i = 0; i < 3; i++) x.strokeRect(462, 162 + i * 162, 356, 130);
      const pg = x.createLinearGradient(560, 330, 720, 500);
      pg.addColorStop(0, '#e8c87a'); pg.addColorStop(0.5, '#c9a24d'); pg.addColorStop(1, '#9a7a34');
      x.fillStyle = pg; rr(x, 566, 356, 148, 168, 18); x.fill();
      x.strokeStyle = '#8a6420'; x.lineWidth = 5; rr(x, 566, 356, 148, 168, 18); x.stroke();
      x.strokeStyle = '#39444c'; x.lineWidth = 26;
      x.beginPath(); x.arc(640, 356, 58, Math.PI, 0); x.stroke();
      x.fillStyle = '#241806'; x.beginPath(); x.arc(640, 424, 21, 0, 7); x.fill();
      x.fillRect(629, 424, 22, 52);
    }
    caption(x, f.cabinetOpen
      ? 'Inside: a fuse and a screwdriver. Click to take both.'
      : 'Select the Brass Key in your inventory, then click the padlock.');
  }

  if (view === 'door') {
    // the exit door stepped up to: leaf, dial and fuse panel fill the left,
    // the three dial wheels (DOM panel) fill the right
    x.save();
    x.transform(1.16, 0, 0, 1.16, 400 * (1 - 1.16), 684 * (1 - 1.16));
    x.drawImage(tex.wood, 210, 130, 380, 540);
    x.strokeStyle = '#2a1a0a'; x.lineWidth = 7; x.strokeRect(210, 130, 380, 540);
    x.strokeStyle = 'rgba(217,168,78,.55)'; x.lineWidth = 4;
    x.strokeRect(238, 158, 324, 190); x.strokeRect(238, 470, 324, 172);
    const dg = x.createConicGradient(0, 400, 252);
    dg.addColorStop(0, '#f0d48a'); dg.addColorStop(0.25, '#9a7a34'); dg.addColorStop(0.5, '#f0d48a');
    dg.addColorStop(0.75, '#9a7a34'); dg.addColorStop(1, '#f0d48a');
    x.beginPath(); x.arc(400, 252, 104, 0, 7); x.fillStyle = dg; x.fill();
    x.beginPath(); x.arc(400, 252, 88, 0, 7);
    x.fillStyle = f.fuseIn ? '#f8ecd2' : '#d8c49a'; x.fill();
    ['moon', 'gear', 'key', 'star', 'rook', 'knight'].forEach((s, i) => {
      const a = i / 6 * Math.PI * 2 - Math.PI / 2;
      drawSymbol(x, s, 400 + Math.cos(a) * 60, 252 + Math.sin(a) * 60, 24, '#3a2a12');
    });
    x.fillStyle = '#7a1f1f';
    x.beginPath(); x.moveTo(400, 136); x.lineTo(380, 168); x.lineTo(420, 168); x.closePath(); x.fill();
    x.fillStyle = '#8a6420'; x.beginPath(); x.arc(400, 252, 20, 0, 7); x.fill();
    // fuse panel screwed to the leaf
    x.fillStyle = '#22303a'; rr(x, 300, 420, 200, 130, 14); x.fill();
    x.strokeStyle = '#c9a24d'; x.lineWidth = 4; rr(x, 300, 420, 200, 130, 14); x.stroke();
    x.textAlign = 'center';
    if (f.fuseIn) {
      x.strokeStyle = '#7df0c8'; x.lineWidth = 5; rr(x, 338, 452, 124, 54, 12); x.stroke();
      x.fillStyle = 'rgba(125,240,200,.35)'; rr(x, 338, 452, 124, 54, 12); x.fill();
      x.fillStyle = '#7df0c8'; x.font = '700 27px Barlow'; x.fillText('FUSE ✓', 400, 488);
      x.fillStyle = '#e8d9ae'; x.font = '500 20px Barlow'; x.fillText('the dial has power', 400, 534);
    } else if (f.panelOpen) {
      x.fillStyle = '#10181d'; rr(x, 322, 442, 156, 74, 10); x.fill();
      x.fillStyle = '#e8d9ae'; x.font = '700 24px Barlow';
      x.fillText('EMPTY SOCKET', 400, 474);
      x.font = '500 20px Barlow'; x.fillText('fit the Fuse here', 400, 504);
    } else {
      x.fillStyle = '#e8d9ae'; x.font = '700 25px Barlow';
      x.fillText('FUSE PANEL', 400, 474);
      x.font = '500 20px Barlow'; x.fillText('held by 4 screws', 400, 504);
      x.fillStyle = '#c9a24d';
      [[322, 442], [478, 442], [322, 528], [478, 528]].forEach(([sx, sy]) => {
        x.beginPath(); x.arc(sx, sy, 8, 0, 7); x.fill();
        x.strokeStyle = '#6a4a10'; x.lineWidth = 2.5;
        x.beginPath(); x.moveTo(sx - 5, sy); x.lineTo(sx + 5, sy); x.stroke();
      });
    }
    x.fillStyle = '#c9a24d'; x.beginPath(); x.arc(548, 560, 17, 0, 7); x.fill();
    x.restore();
    titlePlate(x, 400, 118, 640, 'LOCK 3/3 · EXIT DOOR & SYMBOL DIAL',
      f.fuseIn ? 'the dial is lit — three wheels wait' : 'the dial is dark — it needs power');
  }

  if (view === 'escape') {
    // Full-frame dawn: the open arched door fills the right, the three
    // aligned dial wheels fill the lower left under the results panel.
    const cx = 940, x0 = 712, x1 = 1168, archY = 300, baseY = 688;
    x.save(); x.globalCompositeOperation = 'lighter';
    const spill = x.createLinearGradient(940, 688, 300, 800);
    spill.addColorStop(0, 'rgba(255,205,120,.34)'); spill.addColorStop(1, 'rgba(255,205,120,0)');
    x.beginPath(); x.moveTo(730, baseY); x.lineTo(1150, baseY);
    x.lineTo(1240, 800); x.lineTo(240, 800); x.closePath();
    x.fillStyle = spill; x.fill(); x.restore();
    // stone arch surround
    x.beginPath();
    x.moveTo(x0 - 24, baseY); x.lineTo(x0 - 24, archY);
    x.arc(cx, archY, (x1 - x0) / 2 + 24, Math.PI, 0);
    x.lineTo(x1 + 24, baseY); x.closePath();
    const stone = x.createLinearGradient(x0, 0, x1, 0);
    stone.addColorStop(0, '#3d4a4c'); stone.addColorStop(0.5, '#5f716c'); stone.addColorStop(1, '#33403f');
    x.fillStyle = stone; x.fill();
    x.strokeStyle = '#1c2624'; x.lineWidth = 5; x.stroke();
    x.strokeStyle = 'rgba(20,28,26,.6)'; x.lineWidth = 3.5;
    for (let i = 1; i < 10; i++) {
      const a = Math.PI + i / 10 * Math.PI;
      x.beginPath();
      x.moveTo(cx + Math.cos(a) * 232, archY + Math.sin(a) * 232);
      x.lineTo(cx + Math.cos(a) * 254, archY + Math.sin(a) * 254);
      x.stroke();
    }
    gear(x, cx, archY - 238, 24, '#e8c87a', t * 0.4);
    // dawn beyond the open door
    x.save();
    x.beginPath();
    x.moveTo(x0, baseY); x.lineTo(x0, archY);
    x.arc(cx, archY, (x1 - x0) / 2, Math.PI, 0);
    x.lineTo(x1, baseY); x.closePath(); x.clip();
    x.drawImage(tex.dawn, x0, archY - 230, x1 - x0, baseY - archY + 230);
    const skyG = x.createLinearGradient(0, archY - 230, 0, baseY);
    skyG.addColorStop(0, 'rgba(248,196,120,.25)'); skyG.addColorStop(0.6, 'rgba(244,160,90,.35)');
    skyG.addColorStop(1, 'rgba(196,96,58,.55)');
    x.fillStyle = skyG; x.fillRect(x0, archY - 230, x1 - x0, baseY - archY + 230);
    const dg = x.createRadialGradient(880, 330, 20, 880, 330, 460);
    dg.addColorStop(0, 'rgba(255,248,216,.95)'); dg.addColorStop(1, 'rgba(255,190,100,0)');
    x.fillStyle = dg; x.fillRect(x0, archY - 230, x1 - x0, baseY - archY + 230);
    x.beginPath(); x.arc(880, 330, 56, 0, 7); x.fillStyle = '#fff0b8'; x.fill();
    x.strokeStyle = 'rgba(217,140,60,.8)'; x.lineWidth = 4; x.stroke();
    x.strokeStyle = 'rgba(122,58,40,.85)'; x.lineWidth = 4; x.lineCap = 'round';
    for (const [bx, by] of [[790, 210], [852, 178], [912, 228], [828, 262]]) {
      x.beginPath(); x.moveTo(bx - 16, by); x.quadraticCurveTo(bx - 6, by - 10, bx, by);
      x.quadraticCurveTo(bx + 6, by - 10, bx + 16, by); x.stroke();
    }
    // layered rooftops, chimneys and the workshop's own clock tower
    x.fillStyle = 'rgba(150,84,54,.75)';
    x.beginPath(); x.moveTo(x0, 620); x.lineTo(790, 540); x.lineTo(880, 606);
    x.lineTo(962, 534); x.lineTo(x1, 606); x.lineTo(x1, baseY); x.lineTo(x0, baseY);
    x.closePath(); x.fill();
    x.fillStyle = 'rgba(96,44,30,.92)';
    x.beginPath(); x.moveTo(x0, 640); x.lineTo(772, 566); x.lineTo(812, 566); x.lineTo(812, 540);
    x.lineTo(836, 540); x.lineTo(836, 584); x.lineTo(902, 616); x.lineTo(972, 556);
    x.lineTo(x1, 624); x.lineTo(x1, baseY); x.lineTo(x0, baseY);
    x.closePath(); x.fill();
    x.fillRect(986, 448, 54, 240);
    x.beginPath(); x.moveTo(978, 448); x.lineTo(1013, 398); x.lineTo(1048, 448);
    x.closePath(); x.fill();
    x.beginPath(); x.arc(1013, 492, 19, 0, 7); x.fillStyle = '#f8ecd2'; x.fill();
    x.strokeStyle = '#3a2a12'; x.lineWidth = 3.5;
    x.beginPath(); x.moveTo(1013, 492); x.lineTo(1013, 479);
    x.moveTo(1013, 492); x.lineTo(1024, 497); x.stroke();
    x.fillStyle = 'rgba(255,236,180,.95)';
    for (const [wx, wy] of [[782, 606], [838, 624], [908, 600], [970, 630]]) x.fillRect(wx, wy, 16, 22);
    // leaf swung open against the right jamb
    x.drawImage(tex.wood, 1076, 150, 92, baseY - 150);
    x.fillStyle = 'rgba(24,12,4,.38)'; x.fillRect(1076, 150, 92, baseY - 150);
    x.strokeStyle = '#1c1006'; x.lineWidth = 5; x.strokeRect(1076, 150, 92, baseY - 150);
    x.strokeStyle = '#e8c87a'; x.lineWidth = 7;
    x.beginPath(); x.arc(1106, 470, 22, 0, 7); x.stroke();
    x.restore();
    x.beginPath();
    x.moveTo(x0, baseY); x.lineTo(x0, archY);
    x.arc(cx, archY, (x1 - x0) / 2, Math.PI, 0);
    x.lineTo(x1, baseY); x.closePath();
    x.strokeStyle = '#1c1006'; x.lineWidth = 6; x.stroke();
    titlePlate(x, cx - 40, 168, 380, 'LOCK 3/3 ✓ OPEN', 'moon · gear · key');
    // the three dial wheels, aligned — the answer, large
    x.fillStyle = '#2a1a0a'; rr(x, 56, 566, 560, 26, 12); x.fill();
    x.fillStyle = '#c9a24d'; x.fillRect(56, 566, 560, 4);
    [['moon', 'MOON'], ['gear', 'GEAR'], ['key', 'KEY']].forEach(([sym, name], i) => {
      const wx = 150 + i * 186, wy = 580, r = 70;
      x.save(); x.globalCompositeOperation = 'lighter';
      const wg = x.createRadialGradient(wx, wy, 8, wx, wy, 130);
      wg.addColorStop(0, 'rgba(255,216,115,.4)'); wg.addColorStop(1, 'rgba(255,216,115,0)');
      x.fillStyle = wg; x.beginPath(); x.arc(wx, wy, 130, 0, 7); x.fill(); x.restore();
      const ring = x.createConicGradient(0, wx, wy);
      ring.addColorStop(0, '#f0d48a'); ring.addColorStop(0.25, '#9a7a34');
      ring.addColorStop(0.5, '#f0d48a'); ring.addColorStop(0.75, '#9a7a34'); ring.addColorStop(1, '#f0d48a');
      x.beginPath(); x.arc(wx, wy, r, 0, 7); x.fillStyle = ring; x.fill();
      x.strokeStyle = '#8a6420'; x.lineWidth = 4; x.stroke();
      x.beginPath(); x.arc(wx, wy, r * 0.82, 0, 7); x.fillStyle = '#f8ecd2'; x.fill();
      x.strokeStyle = 'rgba(90,64,20,.5)'; x.lineWidth = 2.5; x.stroke();
      drawSymbol(x, sym, wx, wy, 40, '#3a2a12');
      x.fillStyle = '#7a1f1f';
      x.beginPath(); x.moveTo(wx, wy - r - 20); x.lineTo(wx - 16, wy - r + 6);
      x.lineTo(wx + 16, wy - r + 6); x.closePath(); x.fill();
      x.fillStyle = '#ffd873'; x.font = '700 25px Barlow'; x.textAlign = 'center';
      x.fillText(name, wx, wy + r + 34);
      if (i < 2) {
        x.fillStyle = '#f0d48a'; x.font = '700 40px Barlow';
        x.fillText('→', wx + 93, wy + 14);
      }
    });
    // foreground gear silhouette, bottom-right corner
    gear(x, 1252, 724, 62, 'rgba(42,28,12,.92)', 0.5);
    gear(x, 1252, 724, 62, 'rgba(232,200,122,.28)', 0.5);
  }
}
