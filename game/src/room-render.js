// The one room, illustrated: cached fBm textures, a painted lightmap,
// additive lamp/window glow, cast shadows and rim light. Legibility first:
// big anchors, labelled locks, plain-sight clues readable at a glance.
import { textures, drawSymbol } from './textures.js';
import { CLOCK_TIMES } from './puzzle-chain.js';

export const W = 1280, H = 800;

// Clickable regions in room view (logical 1280x800 coordinates).
export const HOTSPOTS = [
  { id: 'desk', label: 'Desk — magnifier, journal, note', x: 78, y: 356, w: 404, h: 196 },
  { id: 'clocks', label: 'Four stopped clocks', x: 196, y: 66, w: 392, h: 196 },
  { id: 'grandfather', label: 'Grandfather clock', x: 596, y: 96, w: 136, h: 498 },
  { id: 'safe', label: 'Lock 1/3 — keypad safe', x: 762, y: 130, w: 196, h: 238 },
  { id: 'cabinet', label: 'Lock 2/3 — padlocked cabinet', x: 940, y: 236, w: 152, h: 358 },
  { id: 'door', label: 'Lock 3/3 — exit door & symbol dial', x: 1100, y: 76, w: 158, h: 518 },
  { id: 'rug', label: 'Rug — symbols in the border', x: 300, y: 602, w: 560, h: 92 },
  { id: 'window', label: 'Stained-glass window — dusk', x: 34, y: 104, w: 130, h: 310 },
];

export function rr(x, a, b, w, h, r) { x.beginPath(); x.roundRect(a, b, w, h, r); }

export function plaque(x, cx, cy, text, sub, w = 264) {
  rr(x, cx - w / 2, cy - 28, w, 56, 10);
  x.fillStyle = 'rgba(14,36,42,.95)'; x.fill();
  x.strokeStyle = 'rgba(217,168,78,.85)'; x.lineWidth = 1.8; x.stroke();
  x.textAlign = 'center';
  x.fillStyle = '#ffd873'; x.font = '700 20.5px Barlow';
  x.fillText(text, cx, cy - 3);
  x.fillStyle = '#e8d9ae'; x.font = '500 16px Barlow';
  x.fillText(sub, cx, cy + 19);
}

export function clockFace(x, cx, cy, r, hh, mm) {
  const g = x.createRadialGradient(cx - r * 0.3, cy - r * 0.35, r * 0.1, cx, cy, r);
  g.addColorStop(0, '#f8ecd2'); g.addColorStop(1, '#e0c996');
  x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fillStyle = g; x.fill();
  x.lineWidth = r * 0.1; x.strokeStyle = '#8a6420'; x.stroke();
  x.lineWidth = 1.8; x.strokeStyle = 'rgba(90,64,20,.45)';
  x.beginPath(); x.arc(cx, cy, r * 0.83, 0, 7); x.stroke();
  x.fillStyle = '#3a2a12'; x.font = `700 ${Math.round(r * 0.3)}px Georgia`;
  x.textAlign = 'center'; x.textBaseline = 'middle';
  const rn = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  rn.forEach((s, i) => {
    const a = i / 12 * Math.PI * 2 - Math.PI / 2;
    x.fillText(s, cx + Math.cos(a) * r * 0.65, cy + Math.sin(a) * r * 0.65);
  });
  const ha = ((hh % 12) + mm / 60) / 12 * Math.PI * 2 - Math.PI / 2;
  const ma = mm / 60 * Math.PI * 2 - Math.PI / 2;
  x.strokeStyle = '#241806'; x.lineCap = 'round';
  x.lineWidth = r * 0.11; x.beginPath(); x.moveTo(cx, cy);
  x.lineTo(cx + Math.cos(ha) * r * 0.44, cy + Math.sin(ha) * r * 0.44); x.stroke();
  x.lineWidth = r * 0.07; x.beginPath(); x.moveTo(cx, cy);
  x.lineTo(cx + Math.cos(ma) * r * 0.67, cy + Math.sin(ma) * r * 0.67); x.stroke();
  x.fillStyle = '#8a6420'; x.beginPath(); x.arc(cx, cy, r * 0.1, 0, 7); x.fill();
  x.textBaseline = 'alphabetic';
}

export function gear(x, cx, cy, r, color, rot = 0) {
  x.save(); x.translate(cx, cy); x.rotate(rot); x.fillStyle = color;
  for (let i = 0; i < 8; i++) { x.save(); x.rotate(i * Math.PI / 4); x.fillRect(-r * 0.17, -r * 1.14, r * 0.34, r * 0.44); x.restore(); }
  x.beginPath(); x.arc(0, 0, r * 0.84, 0, 7); x.fill();
  x.fillStyle = 'rgba(18,40,46,.92)'; x.beginPath(); x.arc(0, 0, r * 0.36, 0, 7); x.fill();
  x.restore();
}

function dropShadow(x, a, b, w, h, blur = 22, alpha = 0.5) {
  x.save(); x.shadowColor = `rgba(0,0,0,${alpha})`; x.shadowBlur = blur; x.shadowOffsetY = 10;
  x.fillStyle = '#000'; x.fillRect(a, b, w, h); x.restore();
}

export function drawRoom(x, state, t, hoverId) {
  const tex = textures(), f = state.flags;
  const plaques = [];
  const label = (...a) => plaques.push(a);
  // wall + damask rings
  x.drawImage(tex.wall, 0, 0, W, 562);
  x.strokeStyle = 'rgba(240,212,138,.12)'; x.lineWidth = 2;
  for (let i = 0; i < 16; i++) for (let j = 0; j < 7; j++) {
    x.beginPath(); x.arc(40 + i * 80, 42 + j * 80, 17, 0, 7); x.stroke();
    x.beginPath(); x.arc(40 + i * 80, 42 + j * 80, 6, 0, 7); x.stroke();
  }
  const wg = x.createLinearGradient(0, 0, 0, 562);
  wg.addColorStop(0, 'rgba(10,24,28,.32)'); wg.addColorStop(0.5, 'rgba(0,0,0,0)');
  wg.addColorStop(1, 'rgba(6,16,18,.42)');
  x.fillStyle = wg; x.fillRect(0, 0, W, 562);
  x.fillStyle = '#2a1a0a'; x.fillRect(0, 550, W, 15);

  // floor, perspective planks
  x.save(); x.beginPath(); x.rect(0, 565, W, H - 565); x.clip();
  x.drawImage(tex.floor, 0, 565, W, H - 565);
  x.strokeStyle = 'rgba(24,12,4,.6)'; x.lineWidth = 3;
  for (let i = 0; i <= 12; i++) {
    x.beginPath(); x.moveTo(640 + (i - 6) * 88, 565); x.lineTo(640 + (i - 6) * 196, H); x.stroke();
  }
  for (let j = 0; j < 5; j++) { const y = 565 + j * j * 12 + j * 9; x.beginPath(); x.moveTo(0, y); x.lineTo(W, y); x.stroke(); }
  x.restore();

  // rug — symbol order hidden in plain sight
  x.save(); x.translate(580, 650); x.transform(1, 0, -0.05, 0.4, 0, 0);
  x.fillStyle = '#5d2430'; rr(x, -320, -140, 640, 280, 14); x.fill();
  x.strokeStyle = '#d9a84e'; x.lineWidth = 7; rr(x, -298, -118, 596, 236, 10); x.stroke();
  x.lineWidth = 3; rr(x, -268, -90, 536, 180, 8); x.stroke();
  const border = ['moon', 'gear', 'key', 'moon', 'gear', 'key'];
  border.forEach((s, i) => {
    drawSymbol(x, s, -225 + i * 90, -104, 21, '#e8c87a');
    drawSymbol(x, s, -225 + i * 90, 104, 21, '#e8c87a');
  });
  drawSymbol(x, 'moon', -110, 0, 34, '#e8c87a');
  drawSymbol(x, 'gear', 0, 0, 34, '#e8c87a');
  drawSymbol(x, 'key', 110, 0, 34, '#e8c87a');
  x.restore();

  // stained-glass window + dusk shaft
  dropShadow(x, 42, 112, 116, 296, 24, 0.5);
  const cols = ['#e8a34e', '#c95f3a', '#3a7a8a', '#d9a84e', '#7a3a5e', '#4e9a8a'];
  for (let r = 0; r < 6; r++) for (let c = 0; c < 3; c++) {
    x.fillStyle = cols[(r * 3 + c) % 6]; x.fillRect(46 + c * 37, 116 + r * 48, 37, 48);
  }
  const sg = x.createRadialGradient(102, 240, 8, 102, 240, 210);
  sg.addColorStop(0, f.escaped ? 'rgba(255,244,200,.95)' : 'rgba(255,236,180,.88)');
  sg.addColorStop(1, 'rgba(255,180,90,0)');
  x.fillStyle = sg; x.fillRect(46, 116, 111, 288);
  x.strokeStyle = '#241806'; x.lineWidth = 6; x.strokeRect(46, 116, 111, 288);
  x.lineWidth = 4;
  for (let i = 1; i < 3; i++) { x.beginPath(); x.moveTo(46 + i * 37, 116); x.lineTo(46 + i * 37, 404); x.stroke(); }
  for (let i = 1; i < 6; i++) { x.beginPath(); x.moveTo(46, 116 + i * 48); x.lineTo(157, 116 + i * 48); x.stroke(); }
  x.save(); x.globalCompositeOperation = 'lighter';
  const shaft = x.createLinearGradient(160, 180, 780, 640);
  shaft.addColorStop(0, 'rgba(255,190,100,.17)'); shaft.addColorStop(1, 'rgba(255,190,100,0)');
  x.fillStyle = shaft;
  x.beginPath(); x.moveTo(157, 150); x.lineTo(157, 390); x.lineTo(840, 655); x.lineTo(560, 600); x.closePath(); x.fill();
  x.restore();

  // four stopped clocks — the clue in plain sight
  CLOCK_TIMES.forEach(([hh, mm], i) => {
    const cx = 248 + i * 102;
    x.beginPath(); x.arc(cx + 4, 158, 46, 0, 7); x.fillStyle = 'rgba(0,0,0,.42)'; x.fill();
    clockFace(x, cx, 152, 44, hh, mm);
    rr(x, cx - 33, 202, 66, 30, 7); x.fillStyle = 'rgba(14,36,42,.96)'; x.fill();
    x.strokeStyle = 'rgba(217,168,78,.7)'; x.lineWidth = 1.5; x.stroke();
    x.fillStyle = '#ffd873'; x.font = '700 20px Barlow'; x.textAlign = 'center';
    x.fillText(`${hh}:${String(mm).padStart(2, '0')}`, cx, 224);
  });
  label(390, 86, 'FOUR CLOCKS STOPPED', 'read the hours, left to right', 296);

  // grandfather clock, centre anchor
  dropShadow(x, 604, 118, 122, 464, 26, 0.55);
  x.drawImage(tex.wood, 604, 118, 122, 464);
  x.strokeStyle = '#2a1a0a'; x.lineWidth = 5; x.strokeRect(604, 118, 122, 464);
  x.fillStyle = '#3a2410'; x.fillRect(592, 100, 146, 32); x.fillRect(592, 566, 146, 26);
  x.strokeStyle = 'rgba(217,168,78,.6)'; x.lineWidth = 2.5; x.strokeRect(592, 100, 146, 32);
  clockFace(x, 665, 192, 50, 11, f.wound ? 59 : 58);
  x.fillStyle = 'rgba(159,216,210,.18)'; x.fillRect(627, 262, 76, 196);
  x.strokeStyle = '#c9a24d'; x.lineWidth = 3; x.strokeRect(627, 262, 76, 196);
  const swing = f.wound ? Math.sin(t * 2.4) * 0.17 : 0.14;
  x.save(); x.translate(665, 274); x.rotate(swing);
  x.strokeStyle = '#d9a84e'; x.lineWidth = 5;
  x.beginPath(); x.moveTo(0, 0); x.lineTo(0, 140); x.stroke();
  const bg = x.createConicGradient(0, 0, 158);
  bg.addColorStop(0, '#f0d48a'); bg.addColorStop(0.5, '#9a7a34'); bg.addColorStop(1, '#f0d48a');
  x.fillStyle = bg; x.beginPath(); x.arc(0, 158, 25, 0, 7); x.fill();
  x.strokeStyle = '#8a6420'; x.lineWidth = 3; x.stroke(); x.restore();
  // pendulum compartment (brass key appears once wound)
  x.fillStyle = f.wound ? 'rgba(24,12,4,.88)' : 'rgba(20,10,4,.55)';
  x.fillRect(627, 472, 76, 84);
  x.strokeStyle = '#c9a24d'; x.lineWidth = 3; x.strokeRect(627, 472, 76, 84);
  if (f.wound && !f.brassKey) {
    x.save(); x.globalCompositeOperation = 'lighter';
    const kg = x.createRadialGradient(665, 514, 4, 665, 514, 62);
    kg.addColorStop(0, 'rgba(255,216,115,.55)'); kg.addColorStop(1, 'rgba(255,216,115,0)');
    x.fillStyle = kg; x.beginPath(); x.arc(665, 514, 62, 0, 7); x.fill(); x.restore();
    drawSymbol(x, 'key', 665, 514, 26, '#ffd873');
  }
  label(672, 64, 'GRANDFATHER CLOCK', f.wound ? 'ticking — compartment open' : 'wind it — something clicks below', 276);

  // desk: journal, torn note, magnifier, lamp
  dropShadow(x, 92, 486, 392, 24, 20, 0.5);
  x.drawImage(tex.wood, 88, 468, 396, 26);
  x.strokeStyle = '#2a1a0a'; x.lineWidth = 4; x.strokeRect(88, 468, 396, 26);
  x.fillStyle = '#3a2410'; x.fillRect(108, 494, 20, 100); x.fillRect(444, 494, 20, 100);
  x.save(); x.translate(392, 450); x.rotate(-0.06);
  x.drawImage(tex.paper, -52, -38, 104, 76);
  x.strokeStyle = 'rgba(122,90,36,.7)'; x.lineWidth = 2; x.strokeRect(-52, -38, 104, 76);
  x.fillStyle = '#4a3418'; x.font = 'italic 600 15.5px Cormorant, Georgia'; x.textAlign = 'center';
  x.fillText('Four clocks', 0, -13); x.fillText('stopped at', 0, 5); x.fillText('my last hour…', 0, 23);
  x.restore();
  x.save(); x.translate(232, 454); x.rotate(0.1);
  x.fillStyle = '#7a2432'; rr(x, -68, -25, 136, 50, 6); x.fill();
  x.strokeStyle = '#d9a84e'; x.lineWidth = 2.5; rr(x, -59, -18, 118, 36, 4); x.stroke();
  x.fillStyle = '#f0d48a'; x.font = '700 19px Cinzel'; x.textAlign = 'center';
  x.fillText('JOURNAL', 0, 7); x.restore();
  if (!f.magnifier) {
    x.save(); x.translate(318, 438); x.rotate(-0.5);
    x.strokeStyle = '#5a3a16'; x.lineWidth = 11; x.lineCap = 'round';
    x.beginPath(); x.moveTo(25, 25); x.lineTo(64, 64); x.stroke();
    x.beginPath(); x.arc(0, 0, 33, 0, 7); x.fillStyle = 'rgba(190,230,230,.32)'; x.fill();
    x.lineWidth = 8; x.strokeStyle = '#c9a24d'; x.stroke();
    x.strokeStyle = 'rgba(255,255,255,.8)'; x.lineWidth = 5;
    x.beginPath(); x.arc(0, 0, 23, -2.4, -1.5); x.stroke(); x.restore();
  }
  x.fillStyle = '#8a6420'; x.fillRect(138, 402, 8, 66);
  x.beginPath(); x.ellipse(142, 470, 30, 8, 0, 0, 7); x.fill();
  x.beginPath(); x.moveTo(110, 402); x.lineTo(174, 402); x.lineTo(158, 360); x.lineTo(126, 360); x.closePath();
  x.fillStyle = '#1e6a5a'; x.fill(); x.strokeStyle = '#d9a84e'; x.lineWidth = 3; x.stroke();
  x.save(); x.globalCompositeOperation = 'lighter';
  const flick = 0.46 + Math.sin(t * 7.3) * 0.035;
  const lg = x.createRadialGradient(142, 416, 6, 142, 416, 195);
  lg.addColorStop(0, `rgba(255,214,140,${flick})`); lg.addColorStop(1, 'rgba(255,214,140,0)');
  x.fillStyle = lg; x.beginPath(); x.arc(142, 416, 195, 0, 7); x.fill(); x.restore();
  label(286, 322, 'DESK', 'magnifier · journal · torn note', 276);

  // keypad safe — LOCK 1
  dropShadow(x, 776, 196, 146, 146, 22, 0.55);
  const ig = x.createLinearGradient(776, 196, 922, 342);
  ig.addColorStop(0, '#4a5a64'); ig.addColorStop(0.5, '#33424a'); ig.addColorStop(1, '#22303a');
  x.fillStyle = ig; rr(x, 776, 196, 146, 146, 10); x.fill();
  x.strokeStyle = '#c9a24d'; x.lineWidth = 4; rr(x, 788, 208, 122, 122, 8); x.stroke();
  if (f.safeOpen) {
    // warm interior: back wall, shelf, side shading — never an empty black box
    const sg2 = x.createRadialGradient(849, 232, 8, 849, 272, 96);
    sg2.addColorStop(0, '#6e4e2e'); sg2.addColorStop(0.55, '#47321f'); sg2.addColorStop(1, '#241810');
    x.fillStyle = sg2; rr(x, 796, 216, 106, 106, 6); x.fill();
    x.fillStyle = 'rgba(0,0,0,.45)'; x.fillRect(796, 216, 106, 9); // top inner shadow
    x.fillStyle = 'rgba(255,214,140,.13)'; x.fillRect(796, 225, 7, 97); // warm rim, left jamb
    x.fillStyle = '#6a4a26'; x.fillRect(800, 272, 98, 6); // shelf plank
    x.fillStyle = '#8a6420'; x.fillRect(800, 272, 98, 2);
    x.fillStyle = 'rgba(0,0,0,.4)'; x.fillRect(800, 278, 98, 5); // shelf shadow
    if (!f.safeLooted) {
      drawSymbol(x, 'key', 849, 246, 26, '#ffd873');
      x.fillStyle = '#ead9ac'; x.fillRect(820, 288, 58, 28);
      x.fillStyle = '#4a3418'; x.font = '700 14px Barlow'; x.textAlign = 'center';
      x.fillText('NOTE', 849, 307);
    } else {
      // looted: dust ghosts where the winding key and torn note lay.
      // Kept left of x=886 — the LOCK 2 plaque overlaps the safe's right edge.
      x.save(); x.setLineDash([4, 3]); x.strokeStyle = 'rgba(240,212,138,.6)'; x.lineWidth = 1.6;
      x.beginPath(); x.arc(822, 244, 20, 0, 7); x.stroke();
      x.strokeRect(850, 226, 30, 38); x.restore();
      drawSymbol(x, 'key', 822, 244, 16, 'rgba(255,216,115,.42)');
      x.fillStyle = 'rgba(234,217,172,.2)'; x.fillRect(850, 226, 30, 38);
      x.strokeStyle = 'rgba(74,52,24,.55)'; x.lineWidth = 1.4;
      x.beginPath(); x.moveTo(855, 238); x.lineTo(875, 238);
      x.moveTo(855, 247); x.lineTo(875, 247); x.moveTo(855, 256); x.lineTo(868, 256); x.stroke();
      x.fillStyle = 'rgba(240,212,138,.85)'; x.font = '700 11px Barlow'; x.textAlign = 'center';
      x.fillText('KEY', 822, 269);
      x.fillText('NOTE', 865, 269);
      // lower shelf: spare gears beside the OPEN plate
      gear(x, 814, 300, 11, '#9a7a34', 0.4);
      gear(x, 833, 306, 7.5, '#c9a24d', 1.1);
      x.fillStyle = '#22303a'; rr(x, 844, 290, 42, 20, 5); x.fill();
      x.strokeStyle = '#c9a24d'; x.lineWidth = 1.6; rr(x, 844, 290, 42, 20, 5); x.stroke();
      x.fillStyle = '#7df0c8'; x.font = '700 12.5px Barlow';
      x.fillText('OPEN ✓', 865, 305);
    }
    x.save(); x.translate(922, 196); x.transform(0.4, 0, 0.16, 1, 0, 0);
    x.fillStyle = '#2c3c46'; x.fillRect(0, 0, 116, 146);
    x.strokeStyle = '#c9a24d'; x.lineWidth = 4; x.strokeRect(8, 8, 100, 130); x.restore();
  } else {
    x.fillStyle = '#0d1c22'; rr(x, 806, 220, 86, 34, 6); x.fill();
    x.fillStyle = '#7df0c8'; x.font = '700 25px monospace'; x.textAlign = 'center';
    x.fillText(state.keypad.padEnd(4, '_').split('').join(' '), 849, 246);
    x.font = '700 19px Barlow';
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      const bx = 806 + c * 32, by = 262 + r * 26;
      x.fillStyle = '#1d3038'; rr(x, bx, by, 27, 21, 5); x.fill();
      x.strokeStyle = 'rgba(201,162,77,.6)'; x.lineWidth = 1.5; x.stroke();
      x.fillStyle = '#f3e5c3'; x.fillText(String(r * 3 + c + 1), bx + 13.5, by + 16);
    }
  }
  label(849, 162, f.safeOpen ? 'LOCK 1/3 · SAFE OPEN ✓' : 'LOCK 1/3 · KEYPAD SAFE',
    f.safeOpen ? 'winding key + torn note inside' : 'code = the four stopped hours', 272);

  // gears shelf
  x.fillStyle = '#3a2410'; x.fillRect(758, 396, 196, 12);
  for (let i = 0; i < 5; i++) gear(x, 786 + i * 40, 374, 16 + (i % 3) * 4, i % 2 ? '#c9a24d' : '#9a7a34', i * 0.6 + (f.wound ? t * 0.4 : 0));

  // padlocked cabinet — LOCK 2
  dropShadow(x, 948, 300, 140, 292, 24, 0.55);
  x.drawImage(tex.wood, 948, 300, 140, 292);
  x.strokeStyle = '#2a1a0a'; x.lineWidth = 5; x.strokeRect(948, 300, 140, 292);
  if (f.cabinetOpen) {
    x.fillStyle = '#1c1108'; x.fillRect(962, 314, 112, 264);
    x.strokeStyle = 'rgba(217,168,78,.5)'; x.lineWidth = 3;
    x.beginPath(); x.moveTo(962, 402); x.lineTo(1074, 402); x.moveTo(962, 490); x.lineTo(1074, 490); x.stroke();
    if (!f.cabinetLooted) {
      x.fillStyle = '#b03a3a'; rr(x, 982, 348, 72, 20, 9); x.fill();
      x.fillStyle = '#cfd8dc'; x.fillRect(1050, 354, 22, 8);
      x.fillStyle = '#f3e5c3'; x.font = '700 16px Barlow'; x.textAlign = 'center';
      x.fillText('SCREWDRIVER', 1018, 392);
      x.strokeStyle = '#7df0c8'; x.lineWidth = 4; rr(x, 988, 428, 60, 30, 8); x.stroke();
      x.fillStyle = 'rgba(125,240,200,.3)'; rr(x, 988, 428, 60, 30, 8); x.fill();
      x.fillStyle = '#7df0c8'; x.fillText('FUSE', 1018, 482);
    } else {
      x.fillStyle = '#7df0c8'; x.font = '700 19px Barlow'; x.textAlign = 'center';
      x.fillText('OPEN ✓', 1018, 452);
    }
  } else {
    x.strokeStyle = 'rgba(217,168,78,.55)'; x.lineWidth = 3;
    for (let i = 0; i < 3; i++) x.strokeRect(964, 320 + i * 88, 108, 66);
    x.fillStyle = '#c9a24d'; rr(x, 995, 420, 46, 56, 8); x.fill();
    x.strokeStyle = '#8a6420'; x.lineWidth = 3; rr(x, 995, 420, 46, 56, 8); x.stroke();
    x.strokeStyle = '#39444c'; x.lineWidth = 9;
    x.beginPath(); x.arc(1018, 420, 19, Math.PI, 0); x.stroke();
    x.fillStyle = '#241806'; x.beginPath(); x.arc(1018, 444, 7, 0, 7); x.fill();
    x.fillRect(1014, 444, 8, 16);
  }
  label(1014, 264, f.cabinetOpen ? 'LOCK 2/3 · CABINET OPEN ✓' : 'LOCK 2/3 · PADLOCK',
    f.cabinetOpen ? 'fuse + screwdriver inside' : 'the brass key fits this cabinet', 252);

  // exit door + symbol dial + fuse panel — LOCK 3
  dropShadow(x, 1106, 84, 146, 508, 22, 0.5);
  if (f.escaped) {
    x.drawImage(tex.dawn, 1106, 84, 146, 508);
    const dg2 = x.createRadialGradient(1179, 300, 10, 1179, 300, 320);
    dg2.addColorStop(0, 'rgba(255,246,210,.95)'); dg2.addColorStop(1, 'rgba(255,190,100,0)');
    x.fillStyle = dg2; x.fillRect(1106, 84, 146, 508);
    x.save(); x.translate(1106, 84); x.transform(0.34, 0, -0.1, 1, 0, 0);
    x.drawImage(tex.wood, 0, 0, 146, 508);
    x.strokeStyle = '#2a1a0a'; x.lineWidth = 5; x.strokeRect(0, 0, 146, 508); x.restore();
  } else {
    x.drawImage(tex.wood, 1106, 84, 146, 508);
    x.strokeStyle = 'rgba(217,168,78,.55)'; x.lineWidth = 3;
    x.strokeRect(1118, 96, 122, 248); x.strokeRect(1122, 424, 114, 144);
  }
  x.strokeStyle = '#2a1a0a'; x.lineWidth = 5; x.strokeRect(1106, 84, 146, 508);
  // dial — enlarged so moon/gear/key read at judge scale
  const dialLit = f.fuseIn;
  x.save(); x.globalCompositeOperation = 'lighter';
  const gl = x.createRadialGradient(1179, 218, 4, 1179, 218, 150);
  gl.addColorStop(0, dialLit ? 'rgba(255,216,115,.5)' : 'rgba(255,216,115,.16)');
  gl.addColorStop(1, 'rgba(255,216,115,0)');
  x.fillStyle = gl; x.beginPath(); x.arc(1179, 218, 150, 0, 7); x.fill(); x.restore();
  const dg = x.createConicGradient(0, 1179, 218);
  dg.addColorStop(0, '#f0d48a'); dg.addColorStop(0.25, '#9a7a34'); dg.addColorStop(0.5, '#f0d48a');
  dg.addColorStop(0.75, '#9a7a34'); dg.addColorStop(1, '#f0d48a');
  x.beginPath(); x.arc(1179, 218, 63, 0, 7); x.fillStyle = dg; x.fill();
  x.strokeStyle = '#8a6420'; x.lineWidth = 3; x.stroke();
  x.beginPath(); x.arc(1179, 218, 54, 0, 7); x.fillStyle = dialLit ? '#f8ecd2' : '#d8c49a'; x.fill();
  x.strokeStyle = 'rgba(90,64,20,.5)'; x.lineWidth = 1.8; x.stroke();
  const wheelSyms = ['moon', 'gear', 'key', 'star', 'rook', 'knight'];
  wheelSyms.forEach((s, i) => {
    // ring offset half a step so no symbol hides under the pointer
    const a = i / 6 * Math.PI * 2 - Math.PI / 2 + Math.PI / 6;
    drawSymbol(x, s, 1179 + Math.cos(a) * 38, 218 + Math.sin(a) * 38, 16, '#3a2a12');
  });
  x.fillStyle = '#7a1f1f';
  x.beginPath(); x.moveTo(1179, 146); x.lineTo(1165, 168); x.lineTo(1193, 168); x.closePath(); x.fill();
  x.fillStyle = '#8a6420'; x.beginPath(); x.arc(1179, 218, 12, 0, 7); x.fill();
  x.strokeStyle = '#5a3f10'; x.lineWidth = 2; x.stroke();
  // LOCK 3 nameplate screwed to the door, directly under the dial
  x.fillStyle = 'rgba(14,36,42,.96)'; rr(x, 1112, 284, 134, 56, 8); x.fill();
  x.strokeStyle = 'rgba(217,168,78,.9)'; x.lineWidth = 2; rr(x, 1112, 284, 134, 56, 8); x.stroke();
  x.fillStyle = '#c9a24d';
  [[1120, 292], [1238, 292], [1120, 332], [1238, 332]].forEach(([sx, sy]) => {
    x.beginPath(); x.arc(sx, sy, 3, 0, 7); x.fill();
  });
  x.textAlign = 'center';
  x.fillStyle = '#ffd873'; x.font = '700 18px Barlow';
  x.fillText(f.escaped ? 'LOCK 3/3 ✓' : 'LOCK 3/3', 1179, 303);
  x.font = '700 16.5px Barlow';
  x.fillText('SYMBOL DIAL', 1179, 322);
  x.fillStyle = '#e8d9ae'; x.font = '500 12.5px Barlow';
  x.fillText(f.escaped ? 'you are out' : (dialLit ? 'moon → gear → key' : 'needs power'), 1179, 337);
  // fuse panel below the nameplate
  x.fillStyle = '#22303a'; rr(x, 1136, 346, 86, 58, 8); x.fill();
  x.strokeStyle = '#c9a24d'; x.lineWidth = 3; rr(x, 1136, 346, 86, 58, 8); x.stroke();
  if (f.fuseIn) {
    x.strokeStyle = '#7df0c8'; x.lineWidth = 3.5; rr(x, 1152, 360, 54, 30, 7); x.stroke();
    x.fillStyle = 'rgba(125,240,200,.35)'; rr(x, 1152, 360, 54, 30, 7); x.fill();
    x.fillStyle = '#7df0c8'; x.font = '700 15px Barlow'; x.textAlign = 'center';
    x.fillText('FUSE ✓', 1179, 381);
  } else if (f.panelOpen) {
    x.fillStyle = '#10181d'; rr(x, 1146, 356, 66, 38, 6); x.fill();
    x.fillStyle = '#e8d9ae'; x.font = '700 14.5px Barlow'; x.textAlign = 'center';
    x.fillText('EMPTY', 1179, 372); x.fillText('SOCKET', 1179, 389);
  } else {
    x.fillStyle = '#e8d9ae'; x.font = '700 15px Barlow'; x.textAlign = 'center';
    x.fillText('PANEL', 1179, 372); x.fillText('4 SCREWS', 1179, 390);
    x.fillStyle = '#c9a24d';
    [[1146, 356], [1212, 356], [1146, 394], [1212, 394]].forEach(([sx, sy]) => {
      x.beginPath(); x.arc(sx, sy, 4.5, 0, 7); x.fill();
    });
  }
  // door handle
  x.fillStyle = '#c9a24d'; x.beginPath(); x.arc(1232, 452, 11, 0, 7); x.fill();
  x.strokeStyle = '#8a6420'; x.lineWidth = 3; x.stroke();

  // crates + stool props
  x.drawImage(tex.wood, 46, 616, 84, 84);
  x.strokeStyle = '#2a1a0a'; x.lineWidth = 4; x.strokeRect(46, 616, 84, 84);
  x.drawImage(tex.wood, 60, 546, 64, 64); x.strokeRect(60, 546, 64, 64);
  gear(x, 92, 578, 17, '#9a7a34', 0.4);
  x.fillStyle = '#7a2432'; x.beginPath(); x.ellipse(872, 646, 44, 14, 0, 0, 7); x.fill();
  x.fillStyle = '#3a2410'; x.fillRect(864, 646, 16, 62);

  // painted lightmap (multiply) — bright centre, gentle falloff, never a dark wash
  x.save(); x.globalCompositeOperation = 'multiply';
  const lm = x.createRadialGradient(580, 330, 140, 640, 400, 920);
  lm.addColorStop(0, '#ffffff'); lm.addColorStop(0.62, '#ded8ca'); lm.addColorStop(1, '#97907e');
  x.fillStyle = lm; x.fillRect(0, 0, W, H); x.restore();

  for (const [cx, cy, text, sub, w] of plaques) plaque(x, cx, cy, text, sub, w);

  // hover highlight
  const hov = HOTSPOTS.find(h => h.id === hoverId);
  if (hov && state.view === 'room') {
    rr(x, hov.x, hov.y, hov.w, hov.h, 14);
    x.strokeStyle = 'rgba(255,216,115,.95)'; x.lineWidth = 3.5; x.stroke();
    x.fillStyle = 'rgba(255,216,115,.08)'; x.fill();
  }
}
