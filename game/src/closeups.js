// Close-up views: the room dims behind and the lock or clue fills the frame,
// so keypad digits, clock hours and dial symbols are readable at a glance.
import { textures, drawSymbol } from './textures.js';
import { clockFace, gear, plaque, rr } from './room-render.js';
import { CLOCK_TIMES } from './puzzle-chain.js';

// Clickable regions inside close-up views.
export const CLOSEUP_HOTSPOTS = {
  desk: [
    { id: 'take-magnifier', label: 'Take the Magnifier', x: 300, y: 430, w: 220, h: 190 },
    { id: 'read-engraving', label: 'Engraving under the magnifier', x: 560, y: 150, w: 420, h: 210 },
    { id: 'read-note', label: 'Torn note', x: 600, y: 400, w: 340, h: 210 },
  ],
  clocks: [{ id: 'read-clocks', label: 'Read the four stopped clocks', x: 120, y: 130, w: 1040, h: 380 }],
  safe: [{ id: 'loot-safe', label: 'Take the winding key and torn note', x: 150, y: 140, w: 520, h: 520 }],
  grandfather: [
    { id: 'wind-clock', label: 'Wind the grandfather clock', x: 430, y: 110, w: 420, h: 560 },
    { id: 'take-brass-key', label: 'Take the Brass Key', x: 520, y: 500, w: 240, h: 170 },
  ],
  cabinet: [{ id: 'loot-cabinet', label: 'Take the fuse and screwdriver', x: 330, y: 120, w: 620, h: 560 }],
  door: [{ id: 'door-panel', label: 'Fuse panel beside the dial', x: 300, y: 420, w: 300, h: 190 }],
};

function caption(x, text, cx = 640, w = 680) {
  rr(x, cx - w / 2, 640, w, 50, 12);
  x.fillStyle = 'rgba(10,24,30,.96)'; x.fill();
  x.strokeStyle = '#d9a84e'; x.lineWidth = 2; x.stroke();
  x.fillStyle = '#f7ead0'; x.font = '500 21px Barlow'; x.textAlign = 'center';
  x.fillText(text, cx, 672);
}
function backHint(x) {
  x.fillStyle = 'rgba(243,229,195,.9)'; x.font = '700 17px Barlow'; x.textAlign = 'left';
  x.fillText('← Esc: step back', 20, 672);
}

export function drawCloseup(x, state, t) {
  const tex = textures(), f = state.flags, view = state.view;
  x.fillStyle = 'rgba(6,14,18,.72)'; x.fillRect(0, 0, 1280, 800);
  backHint(x);

  if (view === 'clocks') {
    // timber beam the clocks hang from, so the close-up sits in the room
    x.drawImage(tex.wood, 56, 196, 812, 392);
    x.fillStyle = 'rgba(16,8,3,.42)'; x.fillRect(56, 196, 812, 392);
    x.strokeStyle = '#c9a24d'; x.lineWidth = 3; x.strokeRect(56, 196, 812, 392);
    x.fillStyle = '#241408'; x.fillRect(44, 182, 836, 20);
    x.fillStyle = '#c9a24d'; x.fillRect(44, 200, 836, 3);
    plaque(x, 462, 118, 'CLUE IN PLAIN SIGHT — FOUR CLOCKS STOPPED', 'the hours, left to right, are four digits', 600);
    CLOCK_TIMES.forEach(([hh, mm], i) => {
      const cx = 178 + i * 196;
      x.beginPath(); x.arc(cx + 6, 336, 92, 0, 7); x.fillStyle = 'rgba(0,0,0,.45)'; x.fill();
      clockFace(x, cx, 328, 88, hh, mm);
      rr(x, cx - 62, 448, 124, 52, 10); x.fillStyle = 'rgba(14,36,42,.97)'; x.fill();
      x.strokeStyle = '#d9a84e'; x.lineWidth = 2; x.stroke();
      x.fillStyle = '#ffd873'; x.font = '700 34px Barlow'; x.textAlign = 'center';
      x.fillText(`${hh}:${String(mm).padStart(2, '0')}`, cx, 484);
      x.fillStyle = '#e8d9ae'; x.font = '700 19px Barlow';
      x.fillText(`HOUR = ${hh}`, cx, 534);
    });
    x.fillStyle = '#f7ead0'; x.font = '700 30px Barlow'; x.textAlign = 'center';
    x.fillText('7  →  2  →  9  →  4', 462, 612);
    caption(x, 'Four clocks, four hours: 7, 2, 9, 4. A four-digit code, hiding in plain sight.');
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
    plaque(x, 400, 104, f.safeOpen ? 'LOCK 1/3 · SAFE OPEN ✓' : 'LOCK 1/3 · KEYPAD SAFE',
      f.safeOpen ? 'the winding key and a torn note' : 'four digits — the stopped hours', 520);
    const ig = x.createLinearGradient(150, 140, 670, 660);
    ig.addColorStop(0, '#4a5a64'); ig.addColorStop(0.5, '#33424a'); ig.addColorStop(1, '#22303a');
    x.fillStyle = ig; rr(x, 150, 140, 520, 520, 22); x.fill();
    x.strokeStyle = '#c9a24d'; x.lineWidth = 7; rr(x, 176, 166, 468, 468, 16); x.stroke();
    if (f.safeOpen) {
      // interior with depth: lit back wall, side jambs, shelf, velvet tray
      const sg3 = x.createRadialGradient(410, 300, 30, 410, 400, 330);
      sg3.addColorStop(0, '#7a5a34'); sg3.addColorStop(0.55, '#4a3520'); sg3.addColorStop(1, '#20140c');
      rr(x, 206, 196, 408, 408, 12); x.fillStyle = sg3; x.fill();
      x.beginPath(); x.moveTo(206, 196); x.lineTo(252, 240); x.lineTo(252, 560); x.lineTo(206, 604);
      x.closePath(); x.fillStyle = 'rgba(255,214,140,.20)'; x.fill();
      x.beginPath(); x.moveTo(614, 196); x.lineTo(568, 240); x.lineTo(568, 560); x.lineTo(614, 604);
      x.closePath(); x.fillStyle = 'rgba(0,0,0,.45)'; x.fill();
      x.beginPath(); x.moveTo(206, 196); x.lineTo(614, 196); x.lineTo(568, 240); x.lineTo(252, 240);
      x.closePath(); x.fillStyle = 'rgba(0,0,0,.52)'; x.fill();
      x.fillStyle = '#6a4a26'; x.fillRect(240, 452, 340, 14);
      x.fillStyle = '#a87f42'; x.fillRect(240, 452, 340, 4);
      x.fillStyle = 'rgba(0,0,0,.4)'; x.fillRect(240, 466, 340, 12);
      gear(x, 292, 528, 26, '#9a7a34', 0.4); gear(x, 342, 542, 18, '#c9a24d', 1.1);
      x.fillStyle = '#f0d48a';
      for (let i = 0; i < 5; i++) { x.beginPath(); x.ellipse(520, 548 - i * 9, 24, 8, 0, 0, 7); x.fill(); }
      if (!f.safeLooted) {
        x.save(); x.globalCompositeOperation = 'lighter';
        const kg = x.createRadialGradient(410, 330, 8, 410, 330, 210);
        kg.addColorStop(0, 'rgba(255,216,115,.55)'); kg.addColorStop(1, 'rgba(255,216,115,0)');
        x.fillStyle = kg; x.beginPath(); x.arc(410, 330, 210, 0, 7); x.fill(); x.restore();
        x.fillStyle = '#5d2430'; rr(x, 272, 392, 276, 52, 12); x.fill();
        x.strokeStyle = 'rgba(217,168,78,.8)'; x.lineWidth = 3; x.stroke();
        drawSymbol(x, 'key', 410, 332, 80, '#ffd873');
        x.fillStyle = '#f3e5c3'; x.font = '700 27px Barlow'; x.textAlign = 'center';
        x.fillText('WINDING KEY', 410, 428);
        x.save(); x.translate(410, 518); x.rotate(-0.02);
        x.drawImage(tex.paper, -118, -40, 236, 80);
        x.strokeStyle = 'rgba(122,90,36,.8)'; x.lineWidth = 3; x.strokeRect(-118, -40, 236, 80);
        x.fillStyle = '#4a3418'; x.font = 'italic 700 25px Cormorant, Georgia';
        x.fillText('Torn note:', 0, -6);
        x.font = 'italic 600 24px Cormorant, Georgia';
        x.fillText('“wind the tall clock”', 0, 26);
        x.restore();
      } else {
        x.fillStyle = '#5d2430'; rr(x, 272, 392, 276, 52, 12); x.fill();
        x.strokeStyle = 'rgba(217,168,78,.8)'; x.lineWidth = 3; x.stroke();
        gear(x, 356, 418, 20, '#e8c87a', 0.4); gear(x, 408, 422, 14, '#c9a24d', 1.1);
        x.fillStyle = '#7df0c8'; x.font = '700 34px Barlow'; x.textAlign = 'center';
        x.fillText('OPEN ✓ — KEY TAKEN', 410, 340);
      }
    } else {
      x.fillStyle = '#0d1c22'; rr(x, 246, 210, 328, 92, 14); x.fill();
      x.strokeStyle = '#c9a24d'; x.lineWidth = 4; rr(x, 246, 210, 328, 92, 14); x.stroke();
      x.fillStyle = '#7df0c8'; x.font = '700 62px monospace'; x.textAlign = 'center';
      x.fillText(state.keypad.padEnd(4, '_').split('').join(' '), 410, 274);
      x.font = '700 44px Barlow';
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
        const bx = 246 + c * 116, by = 330 + r * 96;
        x.fillStyle = '#1d3038'; rr(x, bx, by, 96, 78, 14); x.fill();
        x.strokeStyle = 'rgba(201,162,77,.75)'; x.lineWidth = 3; x.stroke();
        x.fillStyle = '#f3e5c3'; x.fillText(String(r * 3 + c + 1), bx + 48, by + 54);
      }
    }
    caption(x, f.safeOpen
      ? 'Inside: a winding key and a torn note. Click to take both.'
      : 'The keypad wants 4 digits — the stopped clocks told you them.', 452, 620);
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
    // winding square + compartment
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
    plaque(x, 400, 96, 'LOCK 3/3 · EXIT DOOR & SYMBOL DIAL',
      f.fuseIn ? 'the dial is lit — three wheels wait' : 'the dial is dark — it needs power', 600);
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
    // fuse panel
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
    caption(x, f.fuseIn
      ? 'Power hums through the dial. The rug remembers the order.'
      : 'A dead dial, a screwed-shut panel. Tools first, symbols after.', 452, 620);
  }
}
