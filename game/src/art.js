// Shared drawing helpers for The Lantern Keeper's Twins.
//
// Every picture in the game is painted procedurally on a 560x420 canvas:
// no image files, no fonts to load, nothing fetched. The same scene
// function paints the original and its twin; a boolean flag flips the
// handful of details that differ, so the two panels can never drift
// apart anywhere else. Decorative scatter (stars, lit windows, cobbles)
// comes from seeded generators built once at load, which keeps both
// panels pixel-identical outside the deliberate differences.

export const W = 560;
export const H = 420;

// Small deterministic PRNG (mulberry32) for decorative scatter.
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Pre-scattered points inside a box: stars, sparkles, flowers, cobbles.
export function scatter(seed, n, x, y, w, h) {
  const r = rng(seed);
  return Array.from({ length: n }, () => ({
    x: x + r() * w, y: y + r() * h, s: r(), t: r(),
  }));
}

export function sky(ctx, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

export function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function rect(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}

export function rrect(ctx, x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function poly(ctx, points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

export function line(ctx, x1, y1, x2, y2, stroke, width = 2) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.stroke();
}

// A soft radial halo: lamplight, moon-glow, a lit window's spill.
export function glow(ctx, x, y, r, color, alpha = 0.55) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
}

// Crescent moon (flip = horns the other way) or a full disc.
export function moon(ctx, x, y, r, kind, color = '#f7ead0') {
  glow(ctx, x, y, r * 3.2, 'rgba(247,234,208,0.85)', 0.5);
  if (kind === 'crescent' || kind === 'crescent-flip') {
    // Even-odd fill of two overlapping discs leaves a clean crescent
    // without punching a transparent hole through the sky.
    const dx = kind === 'crescent' ? r * 0.55 : -r * 0.55;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.arc(x + dx, y - r * 0.18, r * 0.86, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill('evenodd');
  } else {
    circle(ctx, x, y, r, color);
    circle(ctx, x - r * 0.3, y + r * 0.25, r * 0.16, 'rgba(190,170,140,0.35)');
    circle(ctx, x + r * 0.22, y - r * 0.34, r * 0.11, 'rgba(190,170,140,0.3)');
  }
}

// One gull: two swept arcs. `flap` lifts the wingtips.
export function gull(ctx, x, y, s, color, flap = 0.5) {
  ctx.beginPath();
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.6, s * 0.14);
  ctx.lineCap = 'round';
  ctx.moveTo(x - s, y + s * 0.28 * flap);
  ctx.quadraticCurveTo(x - s * 0.45, y - s * 0.42, x, y);
  ctx.quadraticCurveTo(x + s * 0.45, y - s * 0.42, x + s, y + s * 0.28 * flap);
  ctx.stroke();
}

// Sitting cat silhouette, tail curled around its paws.
export function cat(ctx, x, y, s, color) {
  ctx.fillStyle = color;
  ctx.beginPath(); // haunch and chest
  ctx.ellipse(x, y, s * 0.52, s * 0.62, 0, 0, Math.PI * 2);
  ctx.fill();
  circle(ctx, x + s * 0.08, y - s * 0.78, s * 0.4, color); // head
  poly(ctx, [ // ears
    [x - s * 0.28, y - s * 1.02], [x - s * 0.22, y - s * 1.34], [x + s * 0.02, y - s * 1.08],
  ], color);
  poly(ctx, [
    [x + s * 0.16, y - s * 1.1], [x + s * 0.4, y - s * 1.32], [x + s * 0.44, y - s * 1.0],
  ], color);
  ctx.beginPath(); // tail sweeping round the front
  ctx.strokeStyle = color;
  ctx.lineWidth = s * 0.2;
  ctx.lineCap = 'round';
  ctx.moveTo(x - s * 0.45, y + s * 0.35);
  ctx.quadraticCurveTo(x - s * 0.85, y + s * 0.62, x + s * 0.35, y + s * 0.58);
  ctx.stroke();
}

// A house with a pitched roof and a grid of windows. `lit` is a Set of
// "col,row" keys that glow amber; the rest stay dusk-blue.
export function house(ctx, x, y, w, h, body, roof, lit, cols = 3, rows = 3) {
  rect(ctx, x, y, w, h, body);
  poly(ctx, [[x - 5, y + 2], [x + w / 2, y - h * 0.34], [x + w + 5, y + 2]], roof);
  const ww = Math.min(11, (w - 16) / cols - 5);
  const wh = Math.min(14, (h - 18) / rows - 6);
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      const wx = x + 9 + c * ((w - 18 - ww) / Math.max(1, cols - 1 || 1));
      const wy = y + 10 + r * ((h - 20 - wh) / Math.max(1, rows - 1 || 1));
      const on = lit.has(`${c},${r}`);
      rrect(ctx, wx, wy, ww, wh, 2, on ? '#ffd98a' : '#33415e');
      if (on) glow(ctx, wx + ww / 2, wy + wh / 2, 16, 'rgba(255,205,110,0.9)', 0.35);
      line(ctx, wx + ww / 2, wy, wx + ww / 2, wy + wh, 'rgba(30,34,52,0.55)', 1.2);
    }
  }
}

// Striped market awning with a scalloped valance.
export function awning(ctx, x, y, w, h, colorA, colorB, stripes = 7) {
  const sw = w / stripes;
  for (let i = 0; i < stripes; i++) {
    poly(ctx, [
      [x + i * sw, y], [x + (i + 1) * sw, y],
      [x + (i + 1) * sw + 6, y + h], [x + i * sw + 6, y + h],
    ], i % 2 ? colorB : colorA);
    circle(ctx, x + i * sw + sw / 2 + 6, y + h, sw / 2, i % 2 ? colorB : colorA);
  }
}

// Hanging paper lantern with ribs and a tassel.
export function lantern(ctx, x, y, r, color, lit = true) {
  if (lit) glow(ctx, x, y, r * 3.4, 'rgba(255,196,96,0.95)', 0.5);
  ellipse(ctx, x, y, r, r * 0.82, color);
  ctx.save();
  ctx.strokeStyle = 'rgba(90,40,20,0.35)';
  ctx.lineWidth = 1.1;
  for (const f of [-0.62, -0.3, 0, 0.3, 0.62]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.abs(f) * r + 0.6, r * 0.82, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
  rect(ctx, x - r * 0.34, y - r * 0.92, r * 0.68, 4, '#7a4a24');
  line(ctx, x, y + r * 0.82, x, y + r * 1.45, '#c94f38', 2);
  circle(ctx, x, y + r * 1.5, 2.6, '#c94f38');
}

// Round-topped tree: trunk, layered canopy blobs, optional fruit dots.
export function tree(ctx, x, y, s, greens, fruit = null, seed = 7) {
  poly(ctx, [[x - s * 0.09, y], [x - s * 0.04, y - s * 0.55], [x + s * 0.04, y - s * 0.55], [x + s * 0.09, y]], '#4a3423');
  line(ctx, x, y - s * 0.45, x - s * 0.34, y - s * 0.78, '#4a3423', s * 0.07);
  line(ctx, x, y - s * 0.5, x + s * 0.36, y - s * 0.84, '#4a3423', s * 0.07);
  const blobs = [
    [0, -1.05, 0.52], [-0.42, -0.82, 0.4], [0.42, -0.84, 0.42],
    [-0.2, -1.28, 0.4], [0.24, -1.26, 0.38], [0, -0.78, 0.44],
  ];
  blobs.forEach(([dx, dy, r], i) => circle(ctx, x + dx * s, y + dy * s, r * s, greens[i % greens.length]));
  if (fruit) {
    for (const p of scatter(seed, 16, x - s * 0.55, y - s * 1.5, s * 1.1, s * 0.85)) {
      circle(ctx, p.x, p.y, 3.4, fruit);
    }
  }
}

// String of bunting between two points; `swapAt` recolors one flag.
export function bunting(ctx, x1, y1, x2, y2, sag, colors, swapAt = -1, swapColor = '#000') {
  const n = 11;
  ctx.beginPath();
  ctx.strokeStyle = 'rgba(60,44,30,0.8)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    const x = x1 + (x2 - x1) * t;
    const y = y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * sag;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const x = x1 + (x2 - x1) * t;
    const y = y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * sag;
    const color = i === swapAt ? swapColor : colors[i % colors.length];
    poly(ctx, [[x - 9, y], [x + 9, y], [x, y + 20]], color);
  }
}
