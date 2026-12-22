// The one room as a 2.5D one-point-perspective interior: side walls and
// floorboards converge on a vanishing point, ceiling beams and a hanging
// lantern frame the foreground, and every lock is built into its object —
// no floating labels. Cached fBm textures, painted light pools, window
// light shaft with dust, cast shadows and corner AO carry the depth.
import { textures, drawSymbol } from './textures.js';
import { CLOCK_TIMES } from './puzzle-chain.js';

export const W = 1280, H = 800;

// Clickable regions in room view (logical 1280x800 coordinates).
export const HOTSPOTS = [
  { id: 'desk', label: 'Desk — magnifier, journal, note', x: 24, y: 420, w: 348, h: 196 },
  { id: 'clocks', label: 'Four stopped clocks', x: 24, y: 104, w: 352, h: 224 },
  { id: 'grandfather', label: 'Grandfather clock', x: 348, y: 76, w: 196, h: 500 },
  { id: 'safe', label: 'Lock 1/3 — keypad safe', x: 518, y: 256, w: 224, h: 224 },
  { id: 'cabinet', label: 'Lock 2/3 — padlocked cabinet', x: 1002, y: 306, w: 262, h: 356 },
  { id: 'door', label: 'Lock 3/3 — exit door & symbol dial', x: 726, y: 66, w: 262, h: 510 },
  { id: 'rug', label: 'Rug — symbols in the border', x: 330, y: 592, w: 620, h: 104 },
  { id: 'window', label: 'Arched moon window — dusk', x: 1002, y: 66, w: 262, h: 276 },
];

export function rr(x, a, b, w, h, r) { x.beginPath(); x.roundRect(a, b, w, h, r); }

// Brass nameplate screwed onto an object: the lock's label lives on the lock.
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

function plate(x, cx, cy, w, h, lines) {
  x.save();
  x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 8; x.shadowOffsetY = 3;
  rr(x, cx - w / 2, cy - h / 2, w, h, 7);
  const g = x.createLinearGradient(cx, cy - h / 2, cx, cy + h / 2);
  g.addColorStop(0, '#3d2c14'); g.addColorStop(0.45, '#1d3d46'); g.addColorStop(1, '#0f262e');
  x.fillStyle = g; x.fill();
  x.shadowColor = 'transparent';
  x.strokeStyle = 'rgba(232,200,122,.95)'; x.lineWidth = 2; x.stroke();
  rr(x, cx - w / 2 + 5, cy - h / 2 + 5, w - 10, h - 10, 5);
  x.strokeStyle = 'rgba(217,168,78,.38)'; x.lineWidth = 1.2; x.stroke();
  x.fillStyle = '#c9a24d';
  for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    x.beginPath(); x.arc(cx + sx * (w / 2 - 9), cy + sy * (h / 2 - 9), 3, 0, 7); x.fill();
  }
  x.textAlign = 'center'; x.textBaseline = 'middle';
  const step = h / (lines.length + 0.35);
  lines.forEach(([text, size, color, weight = 700], i) => {
    x.fillStyle = color; x.font = `${weight} ${size}px Barlow`;
    x.fillText(text, cx, cy - h / 2 + step * (i + 0.72));
  });
  x.textBaseline = 'alphabetic';
  x.restore();
}

export function clockFace(x, cx, cy, r, hh, mm) {
  const g = x.createRadialGradient(cx - r * 0.3, cy - r * 0.35, r * 0.1, cx, cy, r);
  g.addColorStop(0, '#fbf0d4'); g.addColorStop(1, '#dfc48e');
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

// ---- perspective helpers ----
function poly(x, pts) {
  x.beginPath();
  pts.forEach(([px, py], i) => (i ? x.lineTo(px, py) : x.moveTo(px, py)));
  x.closePath();
}
function fillPoly(x, pts, fill, stroke, lw = 3) {
  poly(x, pts); x.fillStyle = fill; x.fill();
  if (stroke) { x.strokeStyle = stroke; x.lineWidth = lw; x.stroke(); }
}
// Texture painted into a perspective quad, then shaded for its plane.
function texQuad(x, tex, pts, shade) {
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  const bx = Math.min(...xs), by = Math.min(...ys);
  x.save(); poly(x, pts); x.clip();
  x.drawImage(tex, bx, by, Math.max(...xs) - bx, Math.max(...ys) - by);
  if (shade) { x.fillStyle = shade; x.fillRect(bx, by, Math.max(...xs) - bx, Math.max(...ys) - by); }
  x.restore();
  poly(x, pts); x.strokeStyle = 'rgba(20,10,4,.65)'; x.lineWidth = 3; x.stroke();
}
// Bilinear point inside a quad (TL, TR, BR, BL) for pane/panel grids.
function qp(pts, u, v) {
  const top = [pts[0][0] + (pts[1][0] - pts[0][0]) * u, pts[0][1] + (pts[1][1] - pts[0][1]) * u];
  const bot = [pts[3][0] + (pts[2][0] - pts[3][0]) * u, pts[3][1] + (pts[2][1] - pts[3][1]) * u];
  return [top[0] + (bot[0] - top[0]) * v, top[1] + (bot[1] - top[1]) * v];
}
function castShadow(x, pts, alpha = 0.34) {
  x.save(); poly(x, pts); x.fillStyle = `rgba(8,4,2,${alpha})`;
  x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 18; x.fill(); x.restore();
}
function glowPool(x, cx, cy, r, rgb, alpha) {
  x.save(); x.globalCompositeOperation = 'lighter';
  const g = x.createRadialGradient(cx, cy, 4, cx, cy, r);
  g.addColorStop(0, `rgba(${rgb},${alpha})`); g.addColorStop(1, `rgba(${rgb},0)`);
  x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); x.restore();
}

// Room shell geometry: back wall, vanishing point near its centre.
const BACK = { x0: 322, x1: 966, y0: 106, y1: 570 };
const VP = [644, 338];

function drawShell(x, tex, f) {
  // ceiling with converging beams
  texQuad(x, tex.wood, [[0, 40], [W, 40], [BACK.x1, BACK.y0], [BACK.x0, BACK.y0]], 'rgba(16,8,4,.62)');
  x.strokeStyle = 'rgba(10,5,2,.85)';
  for (const bx of [-260, 60, 380, 700, 1020, 1340]) {
    x.lineWidth = 17; x.beginPath();
    x.moveTo(bx, 36);
    x.lineTo(BACK.x0 + (bx + 260) / 1600 * (BACK.x1 - BACK.x0), BACK.y0);
    x.stroke();
    x.strokeStyle = 'rgba(217,168,78,.20)'; x.lineWidth = 2.5;
    x.beginPath(); x.moveTo(bx + 9, 36);
    x.lineTo(BACK.x0 + (bx + 260) / 1600 * (BACK.x1 - BACK.x0) + 5, BACK.y0); x.stroke();
    x.strokeStyle = 'rgba(10,5,2,.85)';
  }
  // side walls, darker toward the viewer (AO) with wainscot rails to the VP
  texQuad(x, tex.wall, [[0, 40], [BACK.x0, BACK.y0], [BACK.x0, BACK.y1], [0, 712]], 'rgba(8,26,30,.34)');
  texQuad(x, tex.wall, [[W, 40], [BACK.x1, BACK.y0], [BACK.x1, BACK.y1], [W, 712]], 'rgba(8,26,30,.30)');
  for (const side of [0, 1]) {
    const edgeX = side ? W : 0, backX = side ? BACK.x1 : BACK.x0;
    for (const t of [0.3, 0.55, 0.8]) { // vertical panel seams receding
      const px = edgeX + (backX - edgeX) * t;
      const topY = 40 + (BACK.y0 - 40) * t, botY = 712 + (BACK.y1 - 712) * t;
      x.strokeStyle = 'rgba(240,212,138,.13)'; x.lineWidth = 3;
      x.beginPath(); x.moveTo(px, topY); x.lineTo(px, botY); x.stroke();
    }
    // wainscot: wood lower wall + brass rail converging
    const wTopEdge = 512, wTopBack = 452;
    texQuad(x, tex.wood,
      [[edgeX, wTopEdge], [backX, wTopBack], [backX, BACK.y1], [edgeX, 712]],
      'rgba(20,10,4,.38)');
    x.strokeStyle = '#c9a24d'; x.lineWidth = 4;
    x.beginPath(); x.moveTo(edgeX, wTopEdge); x.lineTo(backX, wTopBack); x.stroke();
    // baseboard shadow where wall meets floor
    fillPoly(x, [[edgeX, 700], [backX, BACK.y1 - 4], [backX, BACK.y1 + 8], [edgeX, 722]], 'rgba(6,3,1,.55)');
  }
  // back wall: brighter teal, damask rings, wainscot, crown moulding
  x.save(); x.beginPath(); x.rect(BACK.x0, BACK.y0, BACK.x1 - BACK.x0, BACK.y1 - BACK.y0); x.clip();
  x.drawImage(tex.wall, BACK.x0, BACK.y0, BACK.x1 - BACK.x0, BACK.y1 - BACK.y0);
  x.fillStyle = 'rgba(70,150,148,.16)'; x.fillRect(BACK.x0, BACK.y0, BACK.x1 - BACK.x0, BACK.y1 - BACK.y0);
  x.strokeStyle = 'rgba(240,212,138,.14)'; x.lineWidth = 2;
  for (let i = 0; i < 9; i++) for (let j = 0; j < 6; j++) {
    x.beginPath(); x.arc(BACK.x0 + 42 + i * 76, BACK.y0 + 40 + j * 76, 16, 0, 7); x.stroke();
    x.beginPath(); x.arc(BACK.x0 + 42 + i * 76, BACK.y0 + 40 + j * 76, 6, 0, 7); x.stroke();
  }
  x.drawImage(tex.wood, BACK.x0, 452, BACK.x1 - BACK.x0, BACK.y1 - 452);
  x.fillStyle = 'rgba(20,10,4,.30)'; x.fillRect(BACK.x0, 452, BACK.x1 - BACK.x0, BACK.y1 - 452);
  x.strokeStyle = 'rgba(217,168,78,.4)'; x.lineWidth = 3;
  for (let i = 0; i < 6; i++) x.strokeRect(BACK.x0 + 24 + i * 104, 470, 84, 84);
  x.restore();
  x.fillStyle = '#241408'; x.fillRect(BACK.x0 - 6, BACK.y0 - 8, BACK.x1 - BACK.x0 + 12, 14);
  x.fillStyle = '#c9a24d'; x.fillRect(BACK.x0 - 6, BACK.y0 + 4, BACK.x1 - BACK.x0 + 12, 3);
  x.fillStyle = '#c9a24d'; x.fillRect(BACK.x0, 449, BACK.x1 - BACK.x0, 4);
  // corner AO where back wall meets side walls
  for (const cx of [BACK.x0, BACK.x1]) {
    const g = x.createLinearGradient(cx - 46, 0, cx + 46, 0);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.5, 'rgba(0,0,0,.42)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g; x.fillRect(cx - 46, BACK.y0, 92, BACK.y1 - BACK.y0);
  }
  // floor: planks converging on the VP, board ends spacing out toward us
  texQuad(x, tex.floor, [[0, 712], [BACK.x0, BACK.y1], [BACK.x1, BACK.y1], [W, 712], [W, H], [0, H]], 'rgba(30,16,6,.12)');
  x.save(); x.beginPath();
  x.moveTo(0, 712); x.lineTo(BACK.x0, BACK.y1); x.lineTo(BACK.x1, BACK.y1);
  x.lineTo(W, 712); x.lineTo(W, H); x.lineTo(0, H); x.closePath(); x.clip();
  x.strokeStyle = 'rgba(22,11,3,.62)'; x.lineWidth = 3;
  for (let i = -7; i <= 7; i++) {
    x.beginPath();
    x.moveTo(VP[0] + i * 46, BACK.y1);
    x.lineTo(VP[0] + i * 215, H + 40);
    x.stroke();
  }
  for (let j = 0; j < 6; j++) {
    const t = j / 5, y = BACK.y1 + (712 - BACK.y1) * t * t * 1.15;
    const inset = (BACK.x0) * (1 - t * t * 1.15);
    x.beginPath(); x.moveTo(Math.max(0, inset - 60), y); x.lineTo(W - Math.max(0, inset - 60), y); x.stroke();
  }
  // warm reflection pool where window light lands
  const rp = x.createRadialGradient(700, 648, 20, 700, 648, 380);
  rp.addColorStop(0, 'rgba(255,190,105,.30)'); rp.addColorStop(1, 'rgba(255,190,105,0)');
  x.fillStyle = rp; x.fillRect(280, 560, 860, 240);
  x.restore();
  if (f.escaped) glowPool(x, 852, 360, 460, '255,214,140', 0.34);
}

function drawRug(x) {
  const pts = [[438, 598], [862, 598], [1006, 700], [294, 700]];
  castShadow(x, [[310, 706], [1022, 706], [880, 606], [452, 606]], 0.4);
  fillPoly(x, pts, '#5d2430', '#3a121c', 4);
  const inner = [[462, 610], [838, 610], [958, 688], [342, 688]];
  poly(x, inner); x.strokeStyle = '#d9a84e'; x.lineWidth = 5; x.stroke();
  const inner2 = [[486, 620], [814, 620], [916, 678], [384, 678]];
  poly(x, inner2); x.lineWidth = 2.5; x.stroke();
  // border order repeated along both long edges — plain sight
  const border = ['moon', 'gear', 'key', 'moon', 'gear', 'key'];
  border.forEach((s, i) => {
    const u = 0.1 + i * 0.16;
    const top = qp(pts, u, 0.14), bot = qp(pts, u, 0.9);
    drawSymbol(x, s, top[0], top[1], 14, 'rgba(232,200,122,.9)');
    drawSymbol(x, s, bot[0], bot[1], 20, '#e8c87a');
  });
  // hero trio across the middle, squashed by the floor plane
  x.save(); x.translate(650, 650); x.scale(1, 0.62);
  drawSymbol(x, 'moon', -138, 0, 41, '#f0d48a');
  drawSymbol(x, 'gear', 0, 0, 41, '#f0d48a');
  drawSymbol(x, 'key', 138, 0, 41, '#f0d48a');
  x.restore();
}

function drawWindow(x, f) {
  // Tall arched moon window on the right wall: deep teal night glass, one
  // big crescent, a few stars, dark mullions — a single quiet shape instead
  // of a coloured checkerboard fighting the door for attention.
  castShadow(x, [[1006, 344], [1258, 308], [1258, 330], [1006, 368]], 0.3);
  const arch = () => {
    x.beginPath();
    x.moveTo(1030, 330);
    x.lineTo(1030, 190);
    x.quadraticCurveTo(1030, 96, 1132, 88);
    x.quadraticCurveTo(1236, 82, 1236, 172);
    x.lineTo(1236, 306);
    x.quadraticCurveTo(1132, 322, 1030, 330);
    x.closePath();
  };
  x.save(); arch(); x.clip();
  const sky = x.createLinearGradient(1030, 330, 1236, 82);
  if (f.escaped) {
    sky.addColorStop(0, '#c97e4e'); sky.addColorStop(0.55, '#e8b478'); sky.addColorStop(1, '#f8e2ae');
  } else {
    sky.addColorStop(0, '#12333e'); sky.addColorStop(0.55, '#1d4a56'); sky.addColorStop(1, '#2c6470');
  }
  x.fillStyle = sky; x.fillRect(1024, 76, 220, 262);
  // crescent moon, upper right of the arch, with a soft halo
  x.save(); x.globalCompositeOperation = 'lighter';
  const halo = x.createRadialGradient(1182, 152, 6, 1182, 152, 92);
  halo.addColorStop(0, f.escaped ? 'rgba(255,240,190,.75)' : 'rgba(255,233,176,.5)');
  halo.addColorStop(1, 'rgba(255,233,176,0)');
  x.fillStyle = halo; x.beginPath(); x.arc(1182, 152, 92, 0, 7); x.fill(); x.restore();
  drawSymbol(x, 'moon', 1182, 152, 42, f.escaped ? '#fff3c8' : '#f0d48a');
  // stars, deterministic scatter
  x.fillStyle = 'rgba(255,243,200,.9)';
  let ss = 424243;
  for (let i = 0; i < 30; i++) {
    ss = (ss * 16807) % 2147483647; const u = ss / 2147483647;
    ss = (ss * 16807) % 2147483647; const v = ss / 2147483647;
    const px = 1044 + u * 178, py = 96 + v * 218;
    if (Math.hypot(px - 1182, py - 152) < 56) continue;
    x.beginPath(); x.arc(px, py, 1.3 + v * 1.7, 0, 7); x.fill();
  }
  // rooftops silhouette along the sill
  x.fillStyle = 'rgba(10,26,32,.88)';
  x.beginPath(); x.moveTo(1024, 338); x.lineTo(1024, 300); x.lineTo(1078, 272);
  x.lineTo(1128, 302); x.lineTo(1176, 278); x.lineTo(1244, 308); x.lineTo(1244, 338);
  x.closePath(); x.fill();
  x.fillStyle = 'rgba(255,214,140,.9)';
  for (const [wx, wy] of [[1064, 306], [1112, 314], [1160, 304], [1204, 314]]) x.fillRect(wx, wy, 8, 11);
  // mullions: one vertical, two horizontal, following the wall's recession
  x.strokeStyle = 'rgba(24,16,6,.92)'; x.lineWidth = 9;
  x.beginPath(); x.moveTo(1133, 84); x.lineTo(1133, 322); x.stroke();
  x.lineWidth = 7;
  x.beginPath(); x.moveTo(1028, 196); x.lineTo(1238, 178); x.stroke();
  x.beginPath(); x.moveTo(1028, 266); x.lineTo(1238, 248); x.stroke();
  // glass glint
  fillPoly(x, [[1052, 330], [1148, 92], [1184, 88], [1104, 326]], 'rgba(210,240,240,.10)');
  x.restore();
  arch(); x.strokeStyle = '#241806'; x.lineWidth = 11; x.stroke();
  arch(); x.strokeStyle = 'rgba(217,168,78,.6)'; x.lineWidth = 3; x.stroke();
  // sill
  fillPoly(x, [[1018, 332], [1248, 306], [1258, 322], [1026, 350]], '#3a2410', '#1c1006', 3);
  // soft moonlight shaft raking down-left across the room, dust hanging in it
  x.save(); x.globalCompositeOperation = 'lighter';
  const shaft = x.createLinearGradient(1120, 200, 480, 660);
  shaft.addColorStop(0, f.escaped ? 'rgba(255,226,160,.30)' : 'rgba(190,224,220,.16)');
  shaft.addColorStop(1, 'rgba(190,224,220,0)');
  fillPoly(x, [[1018, 150], [1246, 110], [760, 690], [420, 640]], shaft);
  fillPoly(x, [[1018, 300], [1246, 272], [980, 700], [700, 676]], shaft);
  x.fillStyle = 'rgba(255,236,190,.75)';
  let s = 987654;
  for (let i = 0; i < 46; i++) {
    s = (s * 16807) % 2147483647; const u = s / 2147483647;
    s = (s * 16807) % 2147483647; const v = s / 2147483647;
    const px = 1010 - u * 520 + v * 130, py = 170 + u * 430 + (v - 0.5) * 90;
    x.beginPath(); x.arc(px, py, 1.4 + v * 1.8, 0, 7); x.fill();
  }
  x.restore();
}

function drawWallClocks(x) {
  // four stopped clocks on the left wall — faces stay near-round (only the
  // slightest perspective squeeze), brass time tags horizontal and readable
  const spots = [[66, 192, 47], [158, 186, 43], [244, 182, 39], [320, 178, 34]];
  CLOCK_TIMES.forEach(([hh, mm], i) => {
    const [cx, cy, r] = spots[i];
    x.save(); x.translate(cx + 7, cy + 8); x.scale(0.9, 1);
    x.beginPath(); x.arc(0, 0, r, 0, 7); x.fillStyle = 'rgba(0,0,0,.45)'; x.fill(); x.restore();
    // wooden case ring behind the face
    x.save(); x.translate(cx, cy); x.scale(0.9, 1);
    x.beginPath(); x.arc(0, 0, r * 1.14, 0, 7); x.fillStyle = '#4a2c12'; x.fill();
    x.strokeStyle = '#c9a24d'; x.lineWidth = 3; x.stroke(); x.restore();
    x.save(); x.translate(cx, cy); x.scale(0.9, 1); x.translate(-cx, -cy);
    clockFace(x, cx, cy, r, hh, mm); x.restore();
    // glass glint
    x.save(); x.translate(cx - r * 0.22, cy - r * 0.34); x.rotate(-0.6); x.scale(0.9, 1);
    x.beginPath(); x.ellipse(0, 0, r * 0.34, r * 0.13, 0, 0, 7);
    x.fillStyle = 'rgba(255,255,255,.20)'; x.fill(); x.restore();
    plate(x, cx, cy + r + 24, 74, 32, [[`${hh}:${String(mm).padStart(2, '0')}`, 20, '#ffd873']]);
  });
  // small wooden sign hung under the row, chains to the wall
  x.strokeStyle = 'rgba(201,162,77,.8)'; x.lineWidth = 2.5;
  x.beginPath(); x.moveTo(84, 292); x.lineTo(108, 268); x.moveTo(318, 292); x.lineTo(298, 262); x.stroke();
  x.save();
  x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 10; x.shadowOffsetY = 4;
  rr(x, 60, 290, 282, 44, 8); x.fillStyle = '#3a2410'; x.fill();
  x.shadowColor = 'transparent';
  x.strokeStyle = '#c9a24d'; x.lineWidth = 2.5; x.stroke();
  x.textAlign = 'center'; x.fillStyle = '#f0d48a'; x.font = '700 20px Cinzel';
  x.fillText('FOUR CLOCKS STOPPED', 201, 319);
  x.restore();
}

function drawDesk(x, tex, f, t) {
  castShadow(x, [[40, 640], [380, 606], [372, 560], [70, 578]], 0.42);
  // legs + drawer front receding to the back corner
  fillPoly(x, [[58, 548], [86, 544], [92, 648], [62, 652]], '#2e1c0c', '#1c1006', 3);
  fillPoly(x, [[330, 508], [356, 504], [362, 596], [334, 600]], '#2e1c0c', '#1c1006', 3);
  texQuad(x, tex.wood, [[62, 540], [358, 500], [360, 548], [66, 592]], 'rgba(24,12,4,.34)');
  x.strokeStyle = 'rgba(217,168,78,.55)'; x.lineWidth = 3;
  poly(x, [[86, 544], [212, 528], [214, 562], [88, 578]]); x.stroke();
  poly(x, [[228, 526], [338, 512], [340, 544], [230, 558]]); x.stroke();
  x.fillStyle = '#e8c87a';
  x.beginPath(); x.arc(150, 553, 6, 0, 7); x.arc(284, 536, 6, 0, 7); x.fill();
  // tabletop in perspective
  texQuad(x, tex.wood, [[24, 492], [330, 446], [366, 502], [64, 554]], 'rgba(255,214,140,.10)');
  poly(x, [[24, 492], [330, 446], [366, 502], [64, 554]]);
  x.strokeStyle = '#1c1006'; x.lineWidth = 4; x.stroke();
  // green banker's lamp, foreground left, warm pool over the desk
  glowPool(x, 108, 452, 215, '255,214,140', 0.42 + Math.sin(t * 7.3) * 0.03);
  x.fillStyle = '#8a6420';
  x.beginPath(); x.ellipse(104, 522, 34, 10, 0, 0, 7); x.fill();
  x.fillRect(99, 452, 9, 68);
  x.beginPath(); x.moveTo(58, 452); x.lineTo(152, 452); x.lineTo(132, 404); x.lineTo(78, 404);
  x.closePath(); x.fillStyle = '#1e7a62'; x.fill();
  x.strokeStyle = '#d9a84e'; x.lineWidth = 3.5; x.stroke();
  x.beginPath(); x.ellipse(105, 452, 47, 9, 0, 0, 7);
  x.fillStyle = 'rgba(255,236,180,.95)'; x.fill();
  // journal lying on the top plane
  x.save(); x.translate(188, 514); x.transform(1, -0.1, -0.28, 0.58, 0, 0);
  x.fillStyle = 'rgba(0,0,0,.4)'; rr(x, -74, -44, 152, 96, 7); x.fill();
  x.fillStyle = '#7a2432'; rr(x, -78, -50, 152, 96, 7); x.fill();
  x.strokeStyle = '#d9a84e'; x.lineWidth = 3; rr(x, -66, -39, 128, 74, 5); x.stroke();
  x.fillStyle = '#f0d48a'; x.font = '700 25px Cinzel'; x.textAlign = 'center';
  x.fillText('JOURNAL', -2, 8); x.restore();
  // torn note beside it
  x.save(); x.translate(336, 470); x.transform(1, -0.08, -0.3, 0.6, 0, 0);
  x.drawImage(tex.paper, -46, -36, 92, 72);
  x.strokeStyle = 'rgba(122,90,36,.8)'; x.lineWidth = 2.5; x.strokeRect(-46, -36, 92, 72);
  x.fillStyle = '#4a3418'; x.font = 'italic 600 16px Cormorant, Georgia'; x.textAlign = 'center';
  x.fillText('Four clocks', 0, -12); x.fillText('stopped at', 0, 8); x.fillText('my last hour…', 0, 28);
  x.restore();
  // scattered gears + tools on the top
  gear(x, 288, 534, 15, '#c9a24d', 0.4); gear(x, 314, 542, 10, '#9a7a34', 1.2);
  x.strokeStyle = '#cfd8dc'; x.lineWidth = 5; x.lineCap = 'round';
  x.beginPath(); x.moveTo(292, 516); x.lineTo(336, 502); x.stroke();
  if (!f.magnifier) {
    x.save(); x.translate(196, 478); x.rotate(-0.5);
    x.strokeStyle = '#5a3a16'; x.lineWidth = 12; x.lineCap = 'round';
    x.beginPath(); x.moveTo(26, 26); x.lineTo(66, 66); x.stroke();
    x.beginPath(); x.arc(0, 0, 34, 0, 7); x.fillStyle = 'rgba(190,230,230,.34)'; x.fill();
    x.lineWidth = 8; x.strokeStyle = '#c9a24d'; x.stroke();
    x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 5;
    x.beginPath(); x.arc(0, 0, 23, -2.4, -1.5); x.stroke(); x.restore();
    glowPool(x, 196, 478, 80, '255,216,115', 0.3);
  }
  // crate stack under the desk's near end
  texQuad(x, tex.wood, [[16, 600], [104, 588], [108, 676], [20, 690]], 'rgba(20,10,4,.3)');
  gear(x, 62, 636, 19, '#9a7a34', 0.4);
}

function drawGrandfather(x, tex, f, t) {
  // hero scale: the tall clock anchors the left-centre of the recompose
  x.save();
  x.translate(6, 0);
  x.transform(1.08, 0, 0, 1.08, 427 * (1 - 1.08), 570 * (1 - 1.08));
  castShadow(x, [[330, 592], [560, 592], [528, 570], [356, 570]], 0.45);
  // side face (depth) then the tall front
  texQuad(x, tex.wood, [[498, 158], [532, 182], [532, 570], [498, 570]], 'rgba(16,8,3,.5)');
  texQuad(x, tex.wood, [[356, 158], [498, 158], [498, 570], [356, 570]], 'rgba(255,214,140,.06)');
  // arched pediment + brass finials
  x.beginPath(); x.arc(427, 162, 74, Math.PI, 0); x.closePath();
  x.fillStyle = '#3a2410'; x.fill(); x.strokeStyle = '#c9a24d'; x.lineWidth = 3; x.stroke();
  x.beginPath(); x.arc(427, 162, 58, Math.PI, 0); x.closePath();
  x.fillStyle = '#54350f'; x.fill();
  gear(x, 427, 128, 21, '#e8c87a', f.wound ? t * 0.5 : 0.4);
  for (const fx of [362, 427, 492]) {
    const fg = x.createRadialGradient(fx - 3, 96, 2, fx, 100, 13);
    fg.addColorStop(0, '#ffe9b0'); fg.addColorStop(1, '#9a7a34');
    x.beginPath(); x.arc(fx, fx === 427 ? 82 : 102, fx === 427 ? 13 : 10, 0, 7);
    x.fillStyle = fg; x.fill();
  }
  x.fillStyle = '#2a1a0a'; x.fillRect(344, 152, 166, 18);
  x.fillStyle = '#c9a24d'; x.fillRect(344, 168, 166, 3);
  clockFace(x, 427, 232, 56, 11, f.wound ? 59 : 58);
  // glass pendulum door with diagonal reflection
  x.fillStyle = 'rgba(16,34,38,.88)'; x.fillRect(382, 304, 90, 178);
  const swing = f.wound ? Math.sin(t * 2.4) * 0.17 : 0.14;
  x.save(); x.translate(427, 318); x.rotate(swing);
  x.strokeStyle = '#d9a84e'; x.lineWidth = 5;
  x.beginPath(); x.moveTo(0, 0); x.lineTo(0, 118); x.stroke();
  const bg = x.createConicGradient(0, 0, 136);
  bg.addColorStop(0, '#f0d48a'); bg.addColorStop(0.5, '#9a7a34'); bg.addColorStop(1, '#f0d48a');
  x.fillStyle = bg; x.beginPath(); x.arc(0, 136, 26, 0, 7); x.fill();
  x.strokeStyle = '#8a6420'; x.lineWidth = 3; x.stroke(); x.restore();
  // hanging weights
  for (const wx of [396, 458]) {
    x.strokeStyle = 'rgba(217,168,78,.7)'; x.lineWidth = 2.5;
    x.beginPath(); x.moveTo(wx, 310); x.lineTo(wx, 392); x.stroke();
    const wg2 = x.createLinearGradient(wx - 8, 0, wx + 8, 0);
    wg2.addColorStop(0, '#9a7a34'); wg2.addColorStop(0.5, '#f0d48a'); wg2.addColorStop(1, '#8a6420');
    x.fillStyle = wg2; rr(x, wx - 8, 392, 16, 52, 7); x.fill();
  }
  fillPoly(x, [[382, 482], [430, 304], [452, 304], [404, 482]], 'rgba(210,240,240,.13)');
  x.strokeStyle = '#c9a24d'; x.lineWidth = 3.5; x.strokeRect(382, 304, 90, 178);
  // compartment low in the case
  x.fillStyle = f.wound ? 'rgba(24,12,4,.92)' : 'rgba(20,10,4,.6)';
  x.fillRect(382, 492, 90, 62);
  x.strokeStyle = '#c9a24d'; x.strokeRect(382, 492, 90, 62);
  if (f.wound && !f.brassKey) {
    glowPool(x, 427, 523, 66, '255,216,115', 0.55);
    drawSymbol(x, 'key', 427, 523, 27, '#ffd873');
  } else if (!f.wound) {
    x.fillStyle = 'rgba(232,217,174,.85)'; x.font = '700 15px Barlow'; x.textAlign = 'center';
    x.fillText('WIND ME', 427, 528);
  }
  // plinth
  x.fillStyle = '#2a1a0a'; x.fillRect(344, 554, 188, 22);
  x.fillStyle = '#c9a24d'; x.fillRect(344, 554, 188, 3);
  glowPool(x, 427, 300, 210, '255,214,140', 0.16);
  x.restore();
}

function drawSafe(x, tex, state) {
  const f = state.flags;
  x.save(); x.translate(-20, 0); // keep the swung keypad door clear of the arch
  x.transform(1.1, 0, 0, 1.1, 626 * (1 - 1.1), 466 * (1 - 1.1));
  // shelf above: jars, books, gears — the workshop answers itself
  x.fillStyle = '#2a1a0a'; x.fillRect(536, 278, 196, 10);
  x.fillStyle = '#c9a24d'; x.fillRect(536, 278, 196, 2.5);
  const bookCols = ['#7a2432', '#1e5a6a', '#6a4a1c', '#3a5a2e'];
  bookCols.forEach((c, i) => {
    x.fillStyle = c; x.fillRect(548 + i * 17, 240 - (i % 2) * 5, 14, 38 + (i % 2) * 5);
    x.fillStyle = 'rgba(240,212,138,.8)'; x.fillRect(548 + i * 17, 248 - (i % 2) * 5, 14, 3);
  });
  for (const jx of [636, 664]) {
    x.fillStyle = 'rgba(159,216,210,.35)'; rr(x, jx, 238, 22, 40, 5); x.fill();
    x.strokeStyle = 'rgba(201,162,77,.8)'; x.lineWidth = 2; x.stroke();
    gear(x, jx + 11, 260, 8, '#c9a24d', jx);
  }
  gear(x, 706, 258, 17, '#c9a24d', 0.6); gear(x, 726, 266, 12, '#9a7a34', 1.4);
  castShadow(x, [[540, 486], [748, 486], [724, 466], [552, 466]], 0.45);
  // steel body: top + side faces give it depth in the wall
  fillPoly(x, [[548, 306], [574, 288], [730, 288], [704, 306]], '#54646e', '#22303a', 3);
  fillPoly(x, [[704, 306], [730, 288], [730, 448], [704, 466]], '#2c3c46', '#1a262e', 3);
  const ig = x.createLinearGradient(548, 306, 704, 466);
  ig.addColorStop(0, '#4a5a64'); ig.addColorStop(0.5, '#33424a'); ig.addColorStop(1, '#22303a');
  rr(x, 548, 306, 156, 160, 10); x.fillStyle = ig; x.fill();
  x.strokeStyle = '#141e24'; x.lineWidth = 4; x.stroke();
  // rivets round the frame
  x.fillStyle = '#c9a24d';
  for (let i = 0; i < 6; i++) {
    x.beginPath(); x.arc(562 + i * 26, 316, 3.2, 0, 7); x.fill();
    x.beginPath(); x.arc(562 + i * 26, 456, 3.2, 0, 7); x.fill();
  }
  if (f.safeOpen) {
    // lit interior with depth: back wall, side jambs, shelf, contents
    const sg = x.createRadialGradient(626, 352, 10, 626, 388, 110);
    sg.addColorStop(0, '#7a5a34'); sg.addColorStop(0.55, '#4a3520'); sg.addColorStop(1, '#241810');
    rr(x, 562, 320, 128, 132, 7); x.fillStyle = sg; x.fill();
    fillPoly(x, [[562, 320], [578, 334], [578, 438], [562, 452]], 'rgba(255,214,140,.20)');
    fillPoly(x, [[690, 320], [674, 334], [674, 438], [690, 452]], 'rgba(0,0,0,.42)');
    fillPoly(x, [[562, 320], [690, 320], [674, 334], [578, 334]], 'rgba(0,0,0,.5)');
    x.fillStyle = '#6a4a26'; x.fillRect(572, 388, 108, 7);
    x.fillStyle = '#a87f42'; x.fillRect(572, 388, 108, 2.5);
    glowPool(x, 626, 362, 92, '255,214,140', 0.4);
    if (!f.safeLooted) {
      drawSymbol(x, 'key', 610, 362, 30, '#ffd873');
      x.save(); x.translate(656, 360); x.rotate(0.05);
      x.drawImage(tex.paper, -24, -30, 48, 60);
      x.strokeStyle = 'rgba(122,90,36,.8)'; x.lineWidth = 2; x.strokeRect(-24, -30, 48, 60);
      x.fillStyle = '#4a3418'; x.font = '700 13px Barlow'; x.textAlign = 'center';
      x.fillText('NOTE', 0, 5); x.restore();
    } else {
      // looted but lived-in: velvet tray, spare gears, coin stack, note stub
      x.fillStyle = '#5d2430'; rr(x, 580, 356, 92, 30, 6); x.fill();
      x.strokeStyle = 'rgba(217,168,78,.7)'; x.lineWidth = 2; x.stroke();
      gear(x, 604, 371, 13, '#e8c87a', 0.4); gear(x, 630, 374, 9.5, '#c9a24d', 1.1);
      x.fillStyle = '#f0d48a';
      for (let i = 0; i < 4; i++) { x.beginPath(); x.ellipse(656, 380 - i * 5, 11, 4, 0, 0, 7); x.fill(); }
      x.save(); x.translate(614, 422); x.rotate(-0.04);
      x.drawImage(tex.paper, -44, -25, 88, 50);
      x.strokeStyle = 'rgba(122,90,36,.8)'; x.lineWidth = 2; x.strokeRect(-44, -25, 88, 50);
      x.fillStyle = '#4a3418'; x.font = 'italic 700 17px Cormorant, Georgia'; x.textAlign = 'center';
      x.fillText('wind it…', 0, 6); x.restore();
    }
    // open door swung toward the viewer on the right, keypad on its face
    const doorPts = [[704, 312], [738, 334], [738, 486], [704, 460]];
    fillPoly(x, doorPts, '#3a4c58', '#1a262e', 3.5);
    const inner = [qp(doorPts, 0.14, 0.07), qp(doorPts, 0.86, 0.07), qp(doorPts, 0.86, 0.93), qp(doorPts, 0.14, 0.93)];
    fillPoly(x, inner, '#2c3c46', 'rgba(201,162,77,.8)', 2.5);
    const disp = qp(doorPts, 0.5, 0.2);
    x.fillStyle = '#0d1c22'; rr(x, disp[0] - 15, disp[1] - 12, 30, 24, 5); x.fill();
    x.fillStyle = '#7df0c8'; x.font = '700 13px monospace'; x.textAlign = 'center';
    x.fillText('7294', disp[0], disp[1] + 6);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      const p = qp(doorPts, 0.27 + c * 0.19, 0.42 + r * 0.17);
      x.fillStyle = '#1d3038'; rr(x, p[0] - 5.5, p[1] - 7.5, 11, 15, 4); x.fill();
      x.fillStyle = '#f3e5c3'; x.font = '700 10.5px Barlow';
      x.fillText(String(r * 3 + c + 1), p[0], p[1] + 4.5);
    }
  } else {
    // closed: keypad built into the door face
    rr(x, 562, 320, 128, 132, 7); x.fillStyle = '#2c3c46'; x.fill();
    x.strokeStyle = 'rgba(201,162,77,.85)'; x.lineWidth = 3; x.stroke();
    x.fillStyle = '#0d1c22'; rr(x, 578, 334, 96, 38, 7); x.fill();
    x.fillStyle = '#7df0c8'; x.font = '700 27px monospace'; x.textAlign = 'center';
    x.fillText(state.keypad.padEnd(4, '_').split('').join(' '), 626, 362);
    x.font = '700 20px Barlow';
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      const bx = 582 + c * 34, by = 382 + r * 24;
      x.fillStyle = '#1d3038'; rr(x, bx, by, 29, 20, 5); x.fill();
      x.strokeStyle = 'rgba(201,162,77,.6)'; x.lineWidth = 1.5; x.stroke();
      x.fillStyle = '#f3e5c3'; x.fillText(String(r * 3 + c + 1), bx + 14.5, by + 15.5);
    }
  }
  plate(x, 626, 300, 196, 40, [
    [f.safeOpen ? 'LOCK 1/3 · SAFE OPEN ✓' : 'LOCK 1/3 · KEYPAD SAFE', 16.5, '#ffd873'],
  ]);
  x.restore();
}

function drawDoor(x, tex, f, t) {
  // hero scale: arched door + dial are the cover's right-hand anchor
  x.save();
  x.translate(14, 0);
  x.transform(1.07, 0, 0, 1.07, 852 * (1 - 1.07), 570 * (1 - 1.07));
  castShadow(x, [[736, 592], [972, 592], [956, 570], [752, 570]], 0.45);
  const cx = 852, x0 = 748, x1 = 956, archY = 196, baseY = 570;
  // stone arch surround
  x.beginPath();
  x.moveTo(x0 - 16, baseY); x.lineTo(x0 - 16, archY);
  x.arc(cx, archY, (x1 - x0) / 2 + 16, Math.PI, 0);
  x.lineTo(x1 + 16, baseY); x.closePath();
  const stone = x.createLinearGradient(x0, 0, x1, 0);
  stone.addColorStop(0, '#3d4a4c'); stone.addColorStop(0.5, '#5a6a68'); stone.addColorStop(1, '#33403f');
  x.fillStyle = stone; x.fill();
  x.strokeStyle = '#1c2624'; x.lineWidth = 4; x.stroke();
  // voussoir seams round the arch + keystone gear
  x.strokeStyle = 'rgba(20,28,26,.6)'; x.lineWidth = 3;
  for (let i = 1; i < 8; i++) {
    const a = Math.PI + i / 8 * Math.PI;
    x.beginPath();
    x.moveTo(cx + Math.cos(a) * 104, archY + Math.sin(a) * 104);
    x.lineTo(cx + Math.cos(a) * 122, archY + Math.sin(a) * 122);
    x.stroke();
  }
  gear(x, cx, archY - 112, 17, '#e8c87a', f.escaped ? t * 0.4 : 0.3);
  // door leaf (or dawn beyond it)
  x.save();
  x.beginPath();
  x.moveTo(x0, baseY); x.lineTo(x0, archY);
  x.arc(cx, archY, (x1 - x0) / 2, Math.PI, 0);
  x.lineTo(x1, baseY); x.closePath(); x.clip();
  if (f.escaped) {
    x.drawImage(tex.dawn, x0, archY - 110, x1 - x0, baseY - archY + 110);
    const dg = x.createRadialGradient(cx, 330, 16, cx, 330, 340);
    dg.addColorStop(0, 'rgba(255,248,216,.98)'); dg.addColorStop(1, 'rgba(255,190,100,0)');
    x.fillStyle = dg; x.fillRect(x0, archY - 110, x1 - x0, baseY - archY + 110);
    // sun disc + rooftops silhouette in the dawn
    glowPool(x, 812, 292, 150, '255,240,190', 0.65);
    x.beginPath(); x.arc(812, 292, 32, 0, 7); x.fillStyle = '#fff3c8'; x.fill();
    x.strokeStyle = 'rgba(122,58,40,.8)'; x.lineWidth = 3; x.lineCap = 'round';
    for (const [bx2, by2] of [[782, 216], [826, 196], [858, 230]]) {
      x.beginPath(); x.moveTo(bx2 - 11, by2); x.quadraticCurveTo(bx2 - 4, by2 - 7, bx2, by2);
      x.quadraticCurveTo(bx2 + 4, by2 - 7, bx2 + 11, by2); x.stroke();
    }
    x.fillStyle = 'rgba(122,58,40,.78)';
    x.beginPath(); x.moveTo(x0, 512); x.lineTo(792, 458); x.lineTo(838, 500);
    x.lineTo(884, 452); x.lineTo(x1, 500); x.lineTo(x1, baseY); x.lineTo(x0, baseY);
    x.closePath(); x.fill();
    x.fillStyle = 'rgba(255,236,180,.9)';
    for (const [wx2, wy2] of [[786, 516], [822, 528], [862, 512]]) x.fillRect(wx2, wy2, 11, 15);
    // leaf swung open against the right jamb, dial still on it
    texQuad(x, tex.wood, [[884, 150], [956, 196], [956, baseY], [884, baseY]], 'rgba(24,12,4,.34)');
  } else {
    x.drawImage(tex.wood, x0, archY - 110, x1 - x0, baseY - archY + 110);
    x.fillStyle = 'rgba(255,214,140,.07)'; x.fillRect(x0, archY - 110, x1 - x0, baseY - archY + 110);
    // plank seams + iron straps
    x.strokeStyle = 'rgba(24,12,4,.55)'; x.lineWidth = 3;
    for (let i = 1; i < 5; i++) {
      x.beginPath(); x.moveTo(x0 + i * 42, archY - 100); x.lineTo(x0 + i * 42, baseY); x.stroke();
    }
    for (const sy of [330, 500]) {
      x.fillStyle = '#26313a'; x.fillRect(x0 + 6, sy, x1 - x0 - 12, 17);
      x.fillStyle = '#c9a24d';
      for (let i = 0; i < 6; i++) { x.beginPath(); x.arc(x0 + 24 + i * 34, sy + 8.5, 3.4, 0, 7); x.fill(); }
    }
    x.strokeStyle = 'rgba(217,168,78,.5)'; x.lineWidth = 3;
    x.strokeRect(x0 + 18, 392, x1 - x0 - 36, 92);
  }
  x.restore();
  x.beginPath();
  x.moveTo(x0, baseY); x.lineTo(x0, archY);
  x.arc(cx, archY, (x1 - x0) / 2, Math.PI, 0);
  x.lineTo(x1, baseY); x.closePath();
  x.strokeStyle = '#1c1006'; x.lineWidth = 5; x.stroke();

  // symbol dial built into the leaf, big enough to read at judge scale
  const dialCx = f.escaped ? 920 : cx, dialCy = f.escaped ? 268 : 258;
  const dialR = f.escaped ? 40 : 73;
  glowPool(x, dialCx, dialCy, dialR * 2.4, '255,216,115', f.fuseIn ? 0.5 : 0.18);
  const dg2 = x.createConicGradient(0, dialCx, dialCy);
  dg2.addColorStop(0, '#f0d48a'); dg2.addColorStop(0.25, '#9a7a34');
  dg2.addColorStop(0.5, '#f0d48a'); dg2.addColorStop(0.75, '#9a7a34'); dg2.addColorStop(1, '#f0d48a');
  x.beginPath(); x.arc(dialCx, dialCy, dialR, 0, 7); x.fillStyle = dg2; x.fill();
  x.strokeStyle = '#8a6420'; x.lineWidth = 3.5; x.stroke();
  x.beginPath(); x.arc(dialCx, dialCy, dialR * 0.85, 0, 7);
  x.fillStyle = f.fuseIn ? '#f8ecd2' : '#d8c49a'; x.fill();
  x.strokeStyle = 'rgba(90,64,20,.5)'; x.lineWidth = 2; x.stroke();
  const wheelSyms = ['moon', 'gear', 'key', 'star', 'rook', 'knight'];
  wheelSyms.forEach((s, i) => {
    const a = i / 6 * Math.PI * 2 - Math.PI / 2 + Math.PI / 6;
    drawSymbol(x, s, dialCx + Math.cos(a) * dialR * 0.6, dialCy + Math.sin(a) * dialR * 0.6,
      dialR * 0.26, '#3a2a12');
  });
  x.fillStyle = '#7a1f1f';
  x.beginPath();
  x.moveTo(dialCx, dialCy - dialR - 16);
  x.lineTo(dialCx - 14, dialCy - dialR + 8);
  x.lineTo(dialCx + 14, dialCy - dialR + 8);
  x.closePath(); x.fill();
  x.fillStyle = '#8a6420'; x.beginPath(); x.arc(dialCx, dialCy, dialR * 0.19, 0, 7); x.fill();
  x.strokeStyle = '#5a3f10'; x.lineWidth = 2; x.stroke();

  if (!f.escaped) {
    plate(x, cx, 356, 192, 54, [
      ['LOCK 3/3 · SYMBOL DIAL', 17, '#ffd873'],
      [f.fuseIn ? 'moon → gear → key' : 'dark — it needs power', 15, '#e8d9ae', 500],
    ]);
    // fuse panel screwed to the leaf below the plate
    x.fillStyle = '#22303a'; rr(x, cx - 52, 402, 104, 66, 9); x.fill();
    x.strokeStyle = '#c9a24d'; x.lineWidth = 3; x.stroke();
    x.textAlign = 'center';
    if (f.fuseIn) {
      x.strokeStyle = '#7df0c8'; x.lineWidth = 3.5; rr(x, cx - 34, 416, 68, 36, 8); x.stroke();
      x.fillStyle = 'rgba(125,240,200,.35)'; rr(x, cx - 34, 416, 68, 36, 8); x.fill();
      x.fillStyle = '#7df0c8'; x.font = '700 17px Barlow'; x.fillText('FUSE ✓', cx, 440);
    } else if (f.panelOpen) {
      x.fillStyle = '#10181d'; rr(x, cx - 40, 412, 80, 46, 7); x.fill();
      x.fillStyle = '#e8d9ae'; x.font = '700 15px Barlow';
      x.fillText('EMPTY', cx, 432); x.fillText('SOCKET', cx, 450);
    } else {
      x.fillStyle = '#e8d9ae'; x.font = '700 16px Barlow';
      x.fillText('FUSE PANEL', cx, 432);
      x.font = '500 14.5px Barlow'; x.fillText('4 screws', cx, 452);
      x.fillStyle = '#c9a24d';
      for (const [sx, sy] of [[-42, 412], [42, 412], [-42, 458], [42, 458]]) {
        x.beginPath(); x.arc(cx + sx, sy, 4.5, 0, 7); x.fill();
      }
    }
    // ring handle
    x.strokeStyle = '#e8c87a'; x.lineWidth = 6;
    x.beginPath(); x.arc(922, 442, 17, 0, 7); x.stroke();
    x.fillStyle = '#8a6420'; x.beginPath(); x.arc(922, 420, 8, 0, 7); x.fill();
  } else {
    plate(x, cx - 8, 392, 164, 50, [
      ['LOCK 3/3 ✓ OPEN', 18, '#ffd873'],
      ['moon · gear · key', 15, '#e8d9ae', 500],
    ]);
    // dawn spilling across the floor toward the viewer
    x.save(); x.globalCompositeOperation = 'lighter';
    fillPoly(x, [[768, 570], [940, 570], [1060, 712], [640, 712]], 'rgba(255,205,120,.20)');
    x.restore();
  }
  x.restore();
}

function drawCabinet(x, tex, f) {
  // tall cabinet on the right wall, front plane receding to the corner
  const pts = [[1008, 348], [1254, 314], [1254, 656], [1008, 622]];
  castShadow(x, [[996, 640], [1266, 674], [1266, 700], [996, 664]], 0.4);
  // top face
  fillPoly(x, [[1008, 348], [1032, 326], [1272, 296], [1254, 314]], '#54350f', '#2a1a0a', 3);
  texQuad(x, tex.wood, pts, 'rgba(255,214,140,.05)');
  const frame = [qp(pts, 0.07, 0.05), qp(pts, 0.93, 0.05), qp(pts, 0.93, 0.95), qp(pts, 0.07, 0.95)];
  poly(x, frame); x.strokeStyle = 'rgba(217,168,78,.6)'; x.lineWidth = 3.5; x.stroke();
  const mid = qp(pts, 0.5, 0.5);
  if (f.cabinetOpen) {
    const inner = [qp(pts, 0.1, 0.08), qp(pts, 0.9, 0.08), qp(pts, 0.9, 0.92), qp(pts, 0.1, 0.92)];
    fillPoly(x, inner, '#1c1108', 'rgba(217,168,78,.5)', 3);
    for (const v of [0.38, 0.66]) {
      const a = qp(pts, 0.1, v), b = qp(pts, 0.9, v);
      x.strokeStyle = 'rgba(217,168,78,.55)'; x.lineWidth = 4;
      x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke();
    }
    if (!f.cabinetLooted) {
      const sd = qp(pts, 0.5, 0.24);
      x.fillStyle = '#b03a3a'; rr(x, sd[0] - 52, sd[1] - 12, 84, 24, 12); x.fill();
      x.fillStyle = '#cfd8dc'; x.fillRect(sd[0] + 30, sd[1] - 5, 34, 10);
      x.fillStyle = '#f3e5c3'; x.font = '700 17px Barlow'; x.textAlign = 'center';
      x.fillText('SCREWDRIVER', sd[0], sd[1] + 38);
      const fu = qp(pts, 0.5, 0.53);
      glowPool(x, fu[0], fu[1], 80, '125,240,200', 0.35);
      x.strokeStyle = '#7df0c8'; x.lineWidth = 4.5; rr(x, fu[0] - 40, fu[1] - 19, 80, 38, 9); x.stroke();
      x.fillStyle = 'rgba(125,240,200,.3)'; rr(x, fu[0] - 40, fu[1] - 19, 80, 38, 9); x.fill();
      x.fillStyle = '#7df0c8'; x.fillText('FUSE', fu[0], fu[1] + 46);
    } else {
      // looted shelves still hold the workshop's spare parts
      const jarCols = ['#7a2432', '#1e5a6a', '#6a4a1c'];
      jarCols.forEach((c, i) => {
        const p = qp(pts, 0.28 + i * 0.22, 0.24);
        x.fillStyle = c; rr(x, p[0] - 15, p[1] - 26, 30, 52, 6); x.fill();
        x.fillStyle = 'rgba(240,212,138,.85)'; x.fillRect(p[0] - 15, p[1] - 12, 30, 4);
      });
      const g1 = qp(pts, 0.34, 0.53), g2 = qp(pts, 0.62, 0.53);
      gear(x, g1[0], g1[1], 21, '#c9a24d', 0.4); gear(x, g2[0], g2[1], 15, '#9a7a34', 1.2);
      const bk = qp(pts, 0.5, 0.8);
      x.fillStyle = '#7a2432'; rr(x, bk[0] - 46, bk[1] - 13, 92, 26, 5); x.fill();
      x.fillStyle = '#1e5a6a'; rr(x, bk[0] - 38, bk[1] - 36, 76, 23, 5); x.fill();
      x.fillStyle = '#7df0c8'; x.font = '700 19px Barlow'; x.textAlign = 'center';
      x.fillText('OPEN ✓', mid[0], qp(pts, 0.5, 0.66)[1]);
    }
  } else {
    // two panelled doors meeting at the padlock
    for (const u0 of [0.1, 0.53]) {
      for (const v0 of [0.1, 0.42, 0.72]) {
        const cell = [qp(pts, u0, v0), qp(pts, u0 + 0.37, v0),
          qp(pts, u0 + 0.37, v0 + 0.24), qp(pts, u0, v0 + 0.24)];
        poly(x, cell); x.strokeStyle = 'rgba(217,168,78,.45)'; x.lineWidth = 3; x.stroke();
      }
    }
    const seamTop = qp(pts, 0.5, 0.05), seamBot = qp(pts, 0.5, 0.95);
    x.strokeStyle = 'rgba(20,10,4,.8)'; x.lineWidth = 5;
    x.beginPath(); x.moveTo(seamTop[0], seamTop[1]); x.lineTo(seamBot[0], seamBot[1]); x.stroke();
    // hasp + big brass padlock
    const lock = qp(pts, 0.5, 0.52);
    x.fillStyle = '#26313a'; rr(x, lock[0] - 46, lock[1] - 66, 92, 26, 7); x.fill();
    x.strokeStyle = '#c9a24d'; x.lineWidth = 2.5; x.stroke();
    x.strokeStyle = '#39444c'; x.lineWidth = 16;
    x.beginPath(); x.arc(lock[0], lock[1] - 40, 33, Math.PI, 0); x.stroke();
    const pg = x.createLinearGradient(lock[0] - 42, lock[1], lock[0] + 42, lock[1] + 86);
    pg.addColorStop(0, '#e8c87a'); pg.addColorStop(0.5, '#c9a24d'); pg.addColorStop(1, '#9a7a34');
    x.save();
    x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 14; x.shadowOffsetY = 6;
    rr(x, lock[0] - 42, lock[1] - 40, 84, 94, 13); x.fillStyle = pg; x.fill();
    x.restore();
    x.strokeStyle = '#8a6420'; x.lineWidth = 4; rr(x, lock[0] - 42, lock[1] - 40, 84, 94, 13); x.stroke();
    x.fillStyle = '#241806'; x.beginPath(); x.arc(lock[0], lock[1] + 2, 11, 0, 7); x.fill();
    x.fillRect(lock[0] - 6, lock[1] + 2, 12, 30);
    glowPool(x, lock[0], lock[1], 125, '255,216,115', 0.3);
  }
  const platePos = qp(pts, 0.5, 0.13);
  plate(x, platePos[0], platePos[1], 228, 46, [
    [f.cabinetOpen ? 'LOCK 2/3 · OPEN ✓' : 'LOCK 2/3 · PADLOCK', 19.5, '#ffd873'],
  ]);
}

function drawProps(x, tex, f) {
  // gear cluster + hanging keys on the back wall, right of the lantern
  gear(x, 700, 162, 24, '#9a7a34', 0.4); gear(x, 726, 190, 16, '#c9a24d', 1.1);
  gear(x, 686, 204, 14, '#7a5f28', 0.9);
  x.strokeStyle = 'rgba(20,12,4,.8)'; x.lineWidth = 3;
  x.beginPath(); x.moveTo(556, 148); x.lineTo(556, 192); x.stroke();
  drawSymbol(x, 'key', 556, 210, 16, '#c9a24d');
  // book pile + toolbox on the floor left of the rug
  castShadow(x, [[168, 682], [318, 682], [300, 660], [188, 660]], 0.4);
  x.fillStyle = '#1e5a6a'; rr(x, 196, 648, 104, 26, 5); x.fill();
  x.fillStyle = '#7a2432'; rr(x, 206, 624, 88, 24, 5); x.fill();
  x.fillStyle = '#ead9ac'; x.fillRect(206, 630, 88, 5); x.fillRect(196, 655, 104, 5);
  gear(x, 268, 606, 19, '#c9a24d', 0.7);
  // stool with a cushion right of the rug, before the cabinet
  castShadow(x, [[924, 690], [1036, 690], [1018, 668], [942, 668]], 0.4);
  x.fillStyle = '#3a2410';
  fillPoly(x, [[946, 632], [960, 632], [956, 688], [942, 688]], '#3a2410');
  fillPoly(x, [[1000, 632], [1014, 632], [1020, 688], [1006, 688]], '#3a2410');
  x.beginPath(); x.ellipse(980, 626, 52, 17, 0, 0, 7);
  x.fillStyle = '#7a2432'; x.fill();
  x.strokeStyle = '#d9a84e'; x.lineWidth = 2.5; x.stroke();
  x.beginPath(); x.ellipse(980, 620, 44, 13, 0, 0, 7);
  x.fillStyle = '#93303f'; x.fill();
}

function drawForeground(x, tex, f, t) {
  // hanging lantern, near the viewer — the depth cue that sells the room
  const lx = 644, ly = 150 + Math.sin(t * 1.3) * 3;
  x.strokeStyle = 'rgba(20,12,4,.9)'; x.lineWidth = 4;
  x.beginPath(); x.moveTo(lx, 40); x.lineTo(lx, ly - 44); x.stroke();
  glowPool(x, lx, ly, 290, '255,205,120', 0.46 + Math.sin(t * 6.1) * 0.03);
  x.fillStyle = '#26313a';
  x.beginPath(); x.moveTo(lx - 34, ly - 30); x.lineTo(lx + 34, ly - 30);
  x.lineTo(lx + 16, ly - 52); x.lineTo(lx - 16, ly - 52); x.closePath(); x.fill();
  x.strokeStyle = '#c9a24d'; x.lineWidth = 2.5; x.stroke();
  const glass = x.createRadialGradient(lx, ly, 4, lx, ly, 40);
  glass.addColorStop(0, '#fff3c8'); glass.addColorStop(0.55, '#ffd873'); glass.addColorStop(1, '#c97e2e');
  fillPoly(x, [[lx - 30, ly - 30], [lx + 30, ly - 30], [lx + 24, ly + 34], [lx - 24, ly + 34]], glass, '#26313a', 3.5);
  x.strokeStyle = 'rgba(38,49,58,.85)'; x.lineWidth = 3;
  x.beginPath(); x.moveTo(lx, ly - 30); x.lineTo(lx, ly + 34); x.stroke();
  x.fillStyle = '#26313a'; x.fillRect(lx - 28, ly + 34, 56, 10);
  x.beginPath(); x.arc(lx, ly + 52, 7, 0, 7); x.strokeStyle = '#c9a24d'; x.lineWidth = 3; x.stroke();
  // foreground framing silhouettes: a big gear cropped by the bottom-right
  // corner and the near edge of a workbench bottom-left — depth in front of
  // the room, kept clear of every hotspot and label
  gear(x, 1246, 716, 84, 'rgba(38,26,12,.94)', 0.5);
  gear(x, 1246, 716, 84, 'rgba(232,200,122,.30)', 0.5);
  gear(x, 1168, 676, 38, 'rgba(38,26,12,.88)', 1.1);
  fillPoly(x, [[0, 648], [168, 630], [186, 712], [0, 736]], 'rgba(26,16,7,.94)');
  fillPoly(x, [[0, 648], [168, 630], [174, 646], [0, 666]], 'rgba(122,84,40,.85)');
  gear(x, 34, 706, 52, 'rgba(38,26,12,.92)', 0.9);
  gear(x, 34, 706, 52, 'rgba(232,200,122,.26)', 0.9);
  // hanging gear silhouettes in the top corners, cropped by the frame
  gear(x, 8, 58, 54, 'rgba(30,20,10,.85)', 0.4);
  gear(x, 1274, 52, 48, 'rgba(30,20,10,.85)', 1.0);
  texQuad(x, tex.wood, [[0, 652], [128, 638], [134, 726], [0, 742]], 'rgba(16,8,3,.42)');
  glowPool(x, 66, 624, 120, '255,205,120', 0.4);
  x.fillStyle = '#ead9ac'; rr(x, 56, 616, 20, 30, 4); x.fill();
  x.beginPath(); x.ellipse(66, 606, 7, 13, 0, 0, 7);
  x.fillStyle = '#ffd873'; x.fill();
  x.beginPath(); x.ellipse(66, 610, 3.5, 7, 0, 0, 7);
  x.fillStyle = '#fff3c8'; x.fill();
  // vignette: gentle, corners only — never a dark wash
  const vg = x.createRadialGradient(640, 380, 420, 640, 400, 980);
  vg.addColorStop(0, 'rgba(4,10,12,0)'); vg.addColorStop(1, 'rgba(4,10,12,.38)');
  x.fillStyle = vg; x.fillRect(0, 0, W, H);
}

export function drawRoom(x, state, t, hoverId) {
  const tex = textures(), f = state.flags;
  drawShell(x, tex, f);
  drawRug(x);
  drawWindow(x, f);
  drawWallClocks(x);
  drawGrandfather(x, tex, f, t);
  drawSafe(x, tex, state);
  drawDoor(x, tex, f, t);
  drawCabinet(x, tex, f);
  drawDesk(x, tex, f, t);
  drawProps(x, tex, f);
  // painted lightmap (multiply) — bright centre, gentle falloff
  x.save(); x.globalCompositeOperation = 'multiply';
  const lm = x.createRadialGradient(620, 330, 180, 640, 400, 980);
  lm.addColorStop(0, '#ffffff'); lm.addColorStop(0.66, '#e6e0d2'); lm.addColorStop(1, '#a89f8c');
  x.fillStyle = lm; x.fillRect(0, 0, W, H); x.restore();
  drawForeground(x, tex, f, t);
  // hover highlight
  const hov = HOTSPOTS.find(h => h.id === hoverId);
  if (hov && state.view === 'room') {
    rr(x, hov.x, hov.y, hov.w, hov.h, 14);
    x.strokeStyle = 'rgba(255,216,115,.95)'; x.lineWidth = 3.5; x.stroke();
    x.fillStyle = 'rgba(255,216,115,.08)'; x.fill();
  }
}
