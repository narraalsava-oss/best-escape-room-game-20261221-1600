// Procedural textures: every surface is painted by this code (fBm value noise),
// cached once on offscreen canvases. No image assets anywhere in the game.
let seed = 20261221;
export function reseed(n) { seed = n; }
export function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }

function noiseCanvas(w, h, stops, scale = 4, octaves = 5) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'), img = g.createImageData(w, h);
  const grids = [];
  for (let o = 0; o < octaves; o++) {
    const n = scale * (2 ** o), a = new Float32Array((n + 1) * (n + 1));
    for (let i = 0; i < a.length; i++) a[i] = rnd();
    grids.push({ n, a });
  }
  const sample = (gr, u, v) => {
    const gx = u * gr.n, gy = v * gr.n, x0 = Math.floor(gx), y0 = Math.floor(gy);
    const fx = gx - x0, fy = gy - y0, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    const n = gr.n + 1;
    const A = gr.a[y0 * n + x0], B = gr.a[y0 * n + x0 + 1];
    const C = gr.a[(y0 + 1) * n + x0], D = gr.a[(y0 + 1) * n + x0 + 1];
    return A + (B - A) * sx + (C - A) * sy + (A - B - C + D) * sx * sy;
  };
  for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) {
    let v = 0, amp = 0.5, tot = 0;
    for (const gr of grids) { v += sample(gr, px / w, py / h) * amp; tot += amp; amp *= 0.55; }
    v /= tot;
    const t = Math.min(0.999, Math.max(0, (v - 0.18) / 0.64));
    const si = t * (stops.length - 1), i0 = Math.floor(si), f = si - i0;
    const c0 = stops[i0], c1 = stops[Math.min(i0 + 1, stops.length - 1)], o = (py * w + px) * 4;
    img.data[o] = c0[0] + (c1[0] - c0[0]) * f;
    img.data[o + 1] = c0[1] + (c1[1] - c0[1]) * f;
    img.data[o + 2] = c0[2] + (c1[2] - c0[2]) * f;
    img.data[o + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  return c;
}

let cache = null;
export function textures() {
  if (cache) return cache;
  reseed(20261221);
  cache = {
    wall: noiseCanvas(640, 400, [[23, 56, 60], [34, 83, 87], [45, 101, 101], [29, 69, 75]], 3),
    wood: noiseCanvas(640, 320, [[74, 46, 22], [105, 67, 33], [130, 88, 45], [88, 56, 28]], 5),
    floor: noiseCanvas(640, 320, [[64, 42, 21], [94, 62, 31], [118, 80, 41], [82, 54, 27]], 6),
    paper: noiseCanvas(320, 320, [[226, 205, 158], [238, 222, 180], [246, 234, 200], [232, 212, 168]], 4),
    dawn: noiseCanvas(640, 400, [[240, 170, 96], [248, 196, 120], [252, 222, 160], [244, 186, 108]], 2),
  };
  return cache;
}

// Vector symbols drawn from paths — moon, gear, key, star, rook, knight.
// Used on the rug, the dial wheels and the inventory so nothing depends on
// a font having the glyph.
export function drawSymbol(x, name, cx, cy, r, color) {
  x.save(); x.translate(cx, cy); x.fillStyle = color; x.strokeStyle = color;
  if (name === 'moon') {
    x.beginPath(); x.arc(0, 0, r, Math.PI * 0.32, Math.PI * 1.68); x.arc(r * 0.42, 0, r * 0.8, Math.PI * 1.55, Math.PI * 0.45, true);
    x.closePath(); x.fill();
  } else if (name === 'gear') {
    for (let i = 0; i < 8; i++) { x.save(); x.rotate(i * Math.PI / 4); x.fillRect(-r * 0.16, -r * 1.08, r * 0.32, r * 0.42); x.restore(); }
    x.beginPath(); x.arc(0, 0, r * 0.82, 0, 7); x.arc(0, 0, r * 0.36, 0, 7, true);
    x.fill('evenodd');
  } else if (name === 'key') {
    x.lineWidth = r * 0.3; x.beginPath(); x.arc(-r * 0.42, 0, r * 0.46, 0, 7); x.stroke();
    x.fillRect(-r * 0.05, -r * 0.14, r * 1.05, r * 0.28);
    x.fillRect(r * 0.62, r * 0.1, r * 0.24, r * 0.52);
    x.fillRect(r * 0.95, r * 0.1, r * 0.24, r * 0.38);
  } else if (name === 'star') {
    x.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? r * 0.45 : r;
      const px = Math.cos(a) * rr, py = Math.sin(a) * rr;
      i ? x.lineTo(px, py) : x.moveTo(px, py);
    }
    x.closePath(); x.fill();
  } else if (name === 'rook') {
    x.fillRect(-r * 0.62, -r, r * 1.24, r * 0.42);
    x.fillRect(-r * 0.62, -r, r * 0.34, r * 0.62); x.fillRect(-r * 0.17, -r, r * 0.34, r * 0.62);
    x.fillRect(r * 0.28, -r, r * 0.34, r * 0.62);
    x.beginPath(); x.moveTo(-r * 0.45, -r * 0.36); x.lineTo(r * 0.45, -r * 0.36);
    x.lineTo(r * 0.58, r * 0.62); x.lineTo(-r * 0.58, r * 0.62); x.closePath(); x.fill();
    x.fillRect(-r * 0.7, r * 0.62, r * 1.4, r * 0.34);
  } else if (name === 'knight') {
    x.beginPath();
    x.moveTo(-r * 0.55, r); x.lineTo(-r * 0.55, -r * 0.1); x.lineTo(-r * 0.15, -r * 0.95);
    x.lineTo(r * 0.28, -r * 0.62); x.lineTo(r * 0.72, -r * 0.05); x.lineTo(r * 0.4, r * 0.22);
    x.lineTo(r * 0.05, r * 0.05); x.lineTo(r * 0.3, r); x.closePath(); x.fill();
  }
  x.restore();
}
