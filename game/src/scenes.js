// The three pictures of The Lantern Keeper's Twins.
//
// Each scene is one paint function called twice: once for the original,
// once for its twin with `twin = true`. Inside, a short list of guarded
// details flips when the twin is painted — a flag changes colour, a cat
// vanishes, a clock gains half an hour. Everything else is shared code
// and shared seeded scatter, so the pair is identical except for the
// differences listed in `diffs`, whose coordinates (560x420 space) are
// what the player clicks. Differences are chosen to be fair: big enough
// to see once noticed, spread across the whole picture, and never
// hidden behind another element.

import {
  W, H, scatter, sky, circle, ellipse, rect, rrect, poly, line, glow,
  moon, gull, cat, house, awning, lantern, tree, bunting,
} from './art.js';

// ---------------------------------------------------------------------
// Scene 1 — Harbour at Dusk. The keeper lights the lighthouse; somewhere
// between the two paintings, eight details quietly changed.
// ---------------------------------------------------------------------

const harbourStars = scatter(11, 46, 8, 6, 430, 130);
const harbourSparkle = scatter(23, 90, 6, 268, 548, 140);

function paintHarbour(ctx, twin) {
  sky(ctx, [[0, '#2c3a67'], [0.42, '#7a5a7e'], [0.68, '#e08a5a'], [0.8, '#f2b879']]);
  for (const s of harbourStars) {
    ctx.globalAlpha = 0.25 + s.s * 0.6;
    circle(ctx, s.x, s.y, 0.8 + s.t * 1.3, '#ffeecf');
  }
  ctx.globalAlpha = 1;
  // Difference: crescent moon in the original, full moon in the twin.
  moon(ctx, 76, 60, 19, twin ? 'full' : 'crescent');
  // Low sun glow on the horizon.
  glow(ctx, 300, 252, 150, 'rgba(255,170,90,0.95)', 0.55);
  circle(ctx, 300, 254, 26, '#ffb066');

  // Gulls. Difference: the middle gull of the trio is gone in the twin.
  gull(ctx, 196, 74, 15, '#2e3350', 0.7);
  if (!twin) gull(ctx, 246, 96, 12, '#2e3350', 0.2);
  gull(ctx, 292, 66, 17, '#2e3350', 0.9);
  gull(ctx, 150, 118, 10, '#3a4066', 0.4);
  gull(ctx, 352, 110, 11, '#3a4066', 0.6);

  // Far headland and the town along the shore.
  poly(ctx, [[0, 252], [0, 208], [90, 188], [180, 214], [250, 252]], '#4a4470');
  poly(ctx, [[330, 252], [420, 216], [520, 232], [560, 244], [560, 252]], '#55496e');
  house(ctx, 96, 196, 52, 58, '#6b5570', '#463a5c', new Set(['0,0', '2,1', '1,2']), 3, 3);
  // Difference: one harbour-house window is lit here, dark in the twin.
  const lit = new Set(['0,1', '2,0', '2,2']);
  if (!twin) lit.add('1,0');
  house(ctx, 158, 182, 58, 72, '#7a5f6e', '#4e3f5e', lit, 3, 3);
  house(ctx, 226, 200, 48, 54, '#655273', '#433a5a', new Set(['1,1', '0,2']), 3, 2);
  house(ctx, 356, 198, 50, 56, '#715a6c', '#4a3e5c', new Set(['0,0', '1,2', '2,1']), 3, 3);
  house(ctx, 414, 208, 42, 46, '#5f4f70', '#403757', new Set(['2,0', '0,1']), 3, 2);

  // The sea, with the sun's glitter path.
  const sea = ctx.createLinearGradient(0, 252, 0, H);
  sea.addColorStop(0, '#c97a5e');
  sea.addColorStop(0.25, '#7a5a7e');
  sea.addColorStop(1, '#2e3a63');
  rect(ctx, 0, 252, W, H - 252, sea);
  for (const s of harbourSparkle) {
    const nearSun = Math.max(0, 1 - Math.abs(s.x - 300) / 190);
    ctx.globalAlpha = 0.12 + nearSun * 0.5 * s.s;
    rect(ctx, s.x, s.y, 6 + s.t * 16, 2, nearSun > 0.4 ? '#ffd9a0' : '#aebadd');
  }
  ctx.globalAlpha = 1;

  // Sailboat crossing the glitter. Difference: its sail loses the
  // crimson stripe in the twin.
  line(ctx, 186, 238, 186, 322, '#3a2c28', 3.4);
  poly(ctx, [[190, 244], [190, 316], [238, 316]], '#f6ecd8');
  poly(ctx, [[182, 252], [182, 316], [146, 316]], '#e9dcc2');
  if (!twin) poly(ctx, [[190, 282], [214, 316], [190, 316]], '#c94f38');
  poly(ctx, [[186, 238], [206, 246], [186, 254]], '#e8b13c');
  poly(ctx, [[138, 320], [242, 320], [226, 338], [154, 338]], '#7a4632');
  rect(ctx, 138, 318, 104, 5, '#96603f');
  ellipse(ctx, 190, 348, 52, 5, 'rgba(20,26,52,0.35)');

  // Fishing boat. Difference: its stern lantern burns here, dark there.
  poly(ctx, [[306, 312], [392, 312], [376, 330], [320, 330]], '#4e5e7a');
  rect(ctx, 306, 308, 86, 6, '#68799a');
  rect(ctx, 330, 288, 34, 22, '#e8ddc8');
  rect(ctx, 336, 293, 9, 9, '#ffd98a');
  rect(ctx, 350, 293, 9, 9, '#33415e');
  line(ctx, 384, 312, 384, 278, '#3a2c28', 3);
  lantern(ctx, 384, 270, 9, twin ? '#8a7a68' : '#ffb84d', !twin);
  ellipse(ctx, 350, 338, 44, 4.5, 'rgba(20,26,52,0.35)');

  // Buoy. Difference: harbour-red here, mustard-yellow in the twin.
  poly(ctx, [[420, 372], [434, 342], [448, 372]], twin ? '#e0a92e' : '#c94f38');
  rect(ctx, 428, 354, 12, 7, '#f6ecd8');
  circle(ctx, 434, 338, 5, twin ? '#e0a92e' : '#c94f38');
  ellipse(ctx, 434, 376, 26, 4, 'rgba(20,26,52,0.4)');

  // Rocky point and the lighthouse.
  poly(ctx, [[438, 420], [452, 348], [492, 330], [536, 352], [560, 380], [560, 420]], '#3c3a58');
  poly(ctx, [[452, 348], [492, 330], [512, 356], [470, 368]], '#4c4a6c');
  for (let i = 0; i < 6; i++) { // striped tower, tapering
    const y = 318 - i * 34;
    const wTop = 40 - i * 2.4;
    const wBot = 40 - (i - 1) * 2.4;
    poly(ctx, [
      [492 - wBot / 2, y + 34], [492 - wTop / 2, y],
      [492 + wTop / 2, y], [492 + wBot / 2, y + 34],
    ], i % 2 ? '#c94f38' : '#f2e7d3');
  }
  rect(ctx, 484, 292, 16, 26, '#463a34'); // door
  circle(ctx, 492, 306, 2.2, '#e8b13c');
  rrect(ctx, 486, 214, 12, 16, 5, '#ffd98a'); // tower window
  rect(ctx, 468, 140, 48, 10, '#33415e'); // gallery
  for (let i = 0; i < 7; i++) line(ctx, 472 + i * 7, 140, 472 + i * 7, 128, '#33415e', 2.4);
  rect(ctx, 478, 104, 28, 26, '#ffd98a'); // lamp room
  glow(ctx, 492, 117, 58, 'rgba(255,214,120,0.95)', 0.65);
  poly(ctx, [[472, 104], [492, 82], [512, 104]], '#33415e');
  // Difference: the keeper's flag is crimson here, teal in the twin.
  line(ctx, 492, 82, 492, 44, '#2c2c44', 2.6);
  poly(ctx, [[492, 44], [522, 52], [492, 62]], twin ? '#2e8f86' : '#c94f38');

  // Foreground pier with crates, rope and the harbour cat.
  poly(ctx, [[0, 420], [0, 372], [196, 388], [214, 420]], '#4a3628');
  for (let i = 0; i < 6; i++) line(ctx, 4 + i * 34, 374 + i * 2.4, 22 + i * 34, 420, 'rgba(20,14,8,0.5)', 2.4);
  rect(ctx, 18, 338, 40, 34, '#8a6238');
  rect(ctx, 18, 338, 40, 7, '#a87c48');
  line(ctx, 18, 338, 58, 372, 'rgba(60,40,20,0.55)', 2.4);
  line(ctx, 58, 338, 18, 372, 'rgba(60,40,20,0.55)', 2.4);
  rect(ctx, 30, 308, 32, 30, '#966c3e');
  rect(ctx, 30, 308, 32, 6, '#b0824e');
  ctx.beginPath(); // coiled rope
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 3.4;
  ctx.ellipse(158, 398, 20, 7, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(158, 398, 12, 4.4, 0, 0, Math.PI * 2);
  ctx.stroke();
  // Difference: the harbour cat watches from the pier — or doesn't.
  if (!twin) cat(ctx, 112, 376, 17, '#26243c');
}

// ---------------------------------------------------------------------
// Scene 2 — Market Lane. Morning stalls, bunting overhead, and eight
// things the stallholders swear were different yesterday.
// ---------------------------------------------------------------------

const marketCobbles = scatter(41, 130, 30, 336, 500, 76);

function paintMarket(ctx, twin) {
  sky(ctx, [[0, '#a8d4e8'], [0.55, '#dcefd8'], [0.78, '#f7e8c0']]);
  glow(ctx, 500, 52, 110, 'rgba(255,230,160,0.95)', 0.7);
  circle(ctx, 500, 52, 24, '#ffdf8a');
  for (const [x, y, s] of [[90, 52, 1], [210, 36, 0.7], [390, 66, 0.85]]) {
    ellipse(ctx, x, y, 34 * s, 12 * s, 'rgba(255,255,255,0.92)');
    ellipse(ctx, x + 22 * s, y + 4 * s, 26 * s, 10 * s, 'rgba(255,255,255,0.85)');
    ellipse(ctx, x - 24 * s, y + 5 * s, 22 * s, 9 * s, 'rgba(255,255,255,0.8)');
  }
  gull(ctx, 150, 96, 11, '#5a6a7e', 0.5);
  gull(ctx, 330, 84, 9, '#5a6a7e', 0.2);

  // Church tower closing the lane. Difference: its clock reads a
  // different hour in the twin.
  rect(ctx, 248, 108, 64, 170, '#cbb59a');
  rect(ctx, 248, 108, 64, 10, '#b39a7c');
  poly(ctx, [[240, 110], [280, 44], [320, 110]], '#5e7a8a');
  circle(ctx, 280, 40, 5, '#e8b13c');
  line(ctx, 280, 44, 280, 30, '#5e7a8a', 3);
  circle(ctx, 280, 148, 24, '#f7efdc');
  ctx.beginPath();
  ctx.arc(280, 148, 24, 0, Math.PI * 2);
  ctx.strokeStyle = '#7a6248';
  ctx.lineWidth = 3.4;
  ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    line(ctx, 280 + Math.sin(a) * 19, 148 - Math.cos(a) * 19,
      280 + Math.sin(a) * 22, 148 - Math.cos(a) * 22, '#7a6248', 2);
  }
  const minute = twin ? 2.6 : 0.55; // radians-ish hand angles
  line(ctx, 280, 148, 280 + Math.sin(5.6) * 13, 148 - Math.cos(5.6) * 13, '#3c3428', 3.6);
  line(ctx, 280, 148, 280 + Math.sin(minute) * 19, 148 - Math.cos(minute) * 19, '#3c3428', 2.6);
  circle(ctx, 280, 148, 3, '#3c3428');
  rrect(ctx, 266, 206, 28, 44, 13, '#6a5138'); // arched door
  rrect(ctx, 268, 180, 10, 18, 5, '#8fb8c8');
  rrect(ctx, 284, 180, 10, 18, 5, '#8fb8c8');

  // Buildings leaning over the lane.
  house(ctx, -14, 128, 96, 168, '#e8c9a0', '#a85f3c', new Set(['0,0', '1,2', '2,1']), 3, 3);
  house(ctx, 78, 156, 74, 140, '#dba98a', '#8f4f38', new Set(['1,0', '0,2']), 2, 3);
  house(ctx, 408, 150, 76, 146, '#e4d2ac', '#9a6a42', new Set(['0,1', '1,0']), 2, 3);
  house(ctx, 480, 120, 94, 176, '#d8b48e', '#7e4a34', new Set(['2,0', '0,2', '1,1']), 3, 3);

  // Bunting overhead. Difference: one flag swaps colour in the twin.
  const flagColors = ['#c94f38', '#e8b13c', '#2e8f86', '#e8e0cc'];
  bunting(ctx, 30, 96, 280, 70, 30, flagColors, twin ? 5 : -1, '#7a4a9e');
  bunting(ctx, 280, 70, 536, 100, 30, flagColors);

  // Cobbles.
  poly(ctx, [[0, 420], [120, 296], [440, 296], [560, 420]], '#b8a58c');
  for (const s of marketCobbles) {
    ellipse(ctx, s.x, s.y, 9 + s.s * 10, 3.4 + s.t * 2.6,
      s.t > 0.5 ? 'rgba(140,120,96,0.55)' : 'rgba(214,198,168,0.6)');
  }
  rect(ctx, 0, 292, W, 8, 'rgba(120,96,70,0.35)');

  // Left stall. Difference: its awning stripes turn blue in the twin.
  rect(ctx, 34, 268, 150, 74, '#8a6238');
  rect(ctx, 34, 268, 150, 10, '#a87c48');
  line(ctx, 44, 342, 44, 216, '#6a4a2c', 5);
  line(ctx, 174, 342, 174, 216, '#6a4a2c', 5);
  awning(ctx, 26, 196, 166, 26, twin ? '#3c6ea8' : '#c94f38', '#f6ecd8');
  // Crates of fruit. Difference: the apples are green in the twin.
  const crate = (x, y, fruit) => {
    rect(ctx, x, y, 44, 26, '#966c3e');
    rect(ctx, x, y, 44, 5, '#b0824e');
    for (let i = 0; i < 6; i++) circle(ctx, x + 8 + i * 6.4, y - 2 - (i % 2) * 4, 5.4, fruit);
  };
  crate(46, 300, twin ? '#7ab648' : '#c93a30');
  crate(98, 300, '#e89a2e');
  crate(72, 330, '#7a4a9e');
  crate(124, 330, '#e8d44d');
  // Hanging scale and sacks.
  line(ctx, 160, 226, 160, 248, '#5a4630', 2);
  poly(ctx, [[142, 262], [178, 262], [160, 246]], '#b89a5e');
  ellipse(ctx, 52, 362, 20, 15, '#c9b18a');
  ellipse(ctx, 88, 368, 17, 12, '#bfa67e');

  // Right stall: bread and flowers.
  rect(ctx, 382, 272, 146, 70, '#7e5a34');
  rect(ctx, 382, 272, 146, 10, '#966c3e');
  line(ctx, 392, 342, 392, 222, '#5f4226', 5);
  line(ctx, 518, 342, 518, 222, '#5f4226', 5);
  awning(ctx, 374, 202, 162, 26, '#2e8f86', '#f6ecd8');
  for (let i = 0; i < 5; i++) { // loaves
    ellipse(ctx, 402 + i * 24, 262, 12, 7.5, i % 2 ? '#d8a45e' : '#c98f46');
    line(ctx, 396 + i * 24, 258, 408 + i * 24, 262, 'rgba(120,74,32,0.6)', 1.8);
  }
  // Difference: the flower buckets bloom white in the twin, pink here.
  const bucket = (x, y, bloom) => {
    poly(ctx, [[x, y], [x + 30, y], [x + 25, y + 34], [x + 5, y + 34]], '#68799a');
    for (let i = 0; i < 7; i++) {
      const fx = x + 4 + i * 4;
      line(ctx, fx, y, fx + (i - 3) * 1.6, y - 14 - (i % 3) * 4, '#4a7a3c', 1.8);
      circle(ctx, fx + (i - 3) * 1.6, y - 16 - (i % 3) * 4, 4.6, bloom);
      circle(ctx, fx + (i - 3) * 1.6, y - 16 - (i % 3) * 4, 1.8, '#f2c14e');
    }
  };
  bucket(396, 322, twin ? '#f2eee2' : '#e87aa0');
  bucket(438, 330, '#e87a4a');
  bucket(482, 322, '#c95a8a');

  // Bakery sign. Difference: the pretzel sign is round here, and the
  // board behind it turns plum in the twin.
  line(ctx, 452, 176, 452, 196, '#5a4630', 3);
  rrect(ctx, 424, 196, 56, 44, 8, twin ? '#7a4a9e' : '#8a6238');
  ctx.beginPath();
  ctx.strokeStyle = '#f2d8a0';
  ctx.lineWidth = 5;
  ctx.arc(452, 218, 12, 0, Math.PI * 2);
  ctx.stroke();
  line(ctx, 443, 210, 461, 226, '#f2d8a0', 4);
  line(ctx, 461, 210, 443, 226, '#f2d8a0', 4);

  // Lantern string across the lane. Difference: one lantern is missing
  // from the twin.
  ctx.beginPath();
  ctx.strokeStyle = 'rgba(90,70,48,0.85)';
  ctx.lineWidth = 1.8;
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    const x = 120 + 320 * t;
    const y = 150 + Math.sin(t * Math.PI) * 26;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  const lanternColors = ['#e86a4a', '#e8b13c', '#2e8f86', '#e87aa0', '#e86a4a', '#e8b13c'];
  lanternColors.forEach((color, i) => {
    if (twin && i === 3) return; // the missing lantern
    const t = (i + 0.5) / 6;
    lantern(ctx, 120 + 320 * t, 158 + Math.sin(t * Math.PI) * 26, 11, color, false);
  });

  // Bicycle leaning by the left stall. Difference: its basket of
  // flowers is empty in the twin.
  const wheel = (x, y) => {
    ctx.beginPath();
    ctx.arc(x, y, 17, 0, Math.PI * 2);
    ctx.strokeStyle = '#3c3c48';
    ctx.lineWidth = 3;
    ctx.stroke();
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI;
      line(ctx, x - Math.cos(a) * 16, y - Math.sin(a) * 16,
        x + Math.cos(a) * 16, y + Math.sin(a) * 16, 'rgba(90,90,110,0.7)', 1.2);
    }
  };
  wheel(216, 382);
  wheel(268, 382);
  line(ctx, 216, 382, 240, 348, '#a83a30', 3.4);
  line(ctx, 240, 348, 268, 382, '#a83a30', 3.4);
  line(ctx, 216, 382, 244, 382, '#a83a30', 3);
  line(ctx, 240, 348, 236, 340, '#3c3c48', 3);
  line(ctx, 228, 338, 246, 338, '#3c3c48', 3.4);
  line(ctx, 264, 352, 268, 382, '#3c3c48', 3);
  poly(ctx, [[252, 336], [282, 336], [276, 354], [258, 354]], '#b0824e');
  if (!twin) {
    for (let i = 0; i < 5; i++) circle(ctx, 257 + i * 5.4, 332 - (i % 2) * 3, 4.2, '#e87aa0');
  }

  // Pigeons pecking the cobbles. Difference: the third pigeon has flown.
  const pigeon = (x, y, flip) => {
    ellipse(ctx, x, y, 11, 7.5, '#8a94a8');
    circle(ctx, x + 10 * flip, y - 6, 5, '#5e7a8a');
    poly(ctx, [[x + 14 * flip, y - 6], [x + 19 * flip, y - 4.4], [x + 14 * flip, y - 3]], '#e89a2e');
    poly(ctx, [[x - 10 * flip, y - 2], [x - 20 * flip, y - 8], [x - 18 * flip, y + 2]], '#6a768e');
    line(ctx, x - 2, y + 7, x - 2, y + 12, '#c96a4a', 1.8);
    line(ctx, x + 3, y + 7, x + 3, y + 12, '#c96a4a', 1.8);
  };
  pigeon(318, 392, 1);
  pigeon(352, 404, -1);
  if (!twin) pigeon(300, 368, 1);
}

// ---------------------------------------------------------------------
// Scene 3 — The Clocktower Garden. Night, nine differences, and an owl
// who may or may not be watching.
// ---------------------------------------------------------------------

const gardenStars = scatter(67, 110, 6, 4, 548, 210);
const gardenFireflies = scatter(83, 26, 20, 268, 520, 130);

function paintGarden(ctx, twin) {
  sky(ctx, [[0, '#141c3c'], [0.55, '#26305e'], [0.82, '#3c4478']]);
  for (const s of gardenStars) {
    ctx.globalAlpha = 0.3 + s.s * 0.7;
    circle(ctx, s.x, s.y, 0.7 + s.t * 1.4, '#e8ecff');
  }
  ctx.globalAlpha = 1;
  // Difference: the moon is a crescent here, full in the twin — and one
  // bright star of the little constellation is missing there.
  moon(ctx, 492, 56, 21, twin ? 'full' : 'crescent-flip');
  const constellation = [[66, 58], [96, 40], [128, 62], [104, 88], [140, 96]];
  ctx.beginPath();
  ctx.strokeStyle = 'rgba(190,200,240,0.4)';
  ctx.lineWidth = 1.2;
  constellation.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.stroke();
  constellation.forEach(([x, y], i) => {
    if (twin && i === 2) return; // the missing star
    glow(ctx, x, y, 12, 'rgba(220,228,255,0.9)', 0.6);
    circle(ctx, x, y, 2.8, '#ffffff');
  });

  // Distant rooftops and chimneys.
  poly(ctx, [[0, 300], [0, 252], [60, 232], [120, 252], [170, 238], [210, 262], [210, 300]], '#1e2748');
  poly(ctx, [[360, 300], [360, 258], [430, 238], [500, 256], [560, 244], [560, 300]], '#1e2748');
  for (const [x, y] of [[44, 238], [128, 244], [452, 246]]) {
    rect(ctx, x, y - 20, 12, 22, '#232e52');
    ellipse(ctx, x + 6, y - 30, 9, 6, 'rgba(200,208,235,0.28)');
    ellipse(ctx, x + 14, y - 42, 12, 7.5, 'rgba(200,208,235,0.2)');
  }
  for (const [x, y] of [[30, 268], [86, 276], [150, 264], [396, 272], [478, 266], [528, 276]]) {
    rrect(ctx, x, y, 9, 12, 2, '#ffd98a');
  }

  // The clocktower. Difference: its hands, and one lit window.
  rect(ctx, 222, 150, 116, 196, '#4a4470');
  rect(ctx, 222, 150, 14, 196, 'rgba(255,255,255,0.07)');
  for (let i = 0; i < 6; i++) rect(ctx, 222, 178 + i * 30, 116, 2.4, 'rgba(20,20,44,0.4)');
  poly(ctx, [[210, 152], [280, 74], [350, 152]], '#2c3a63');
  poly(ctx, [[280, 74], [350, 152], [318, 152]], 'rgba(255,255,255,0.06)');
  line(ctx, 280, 74, 280, 46, '#e8b13c', 3);
  circle(ctx, 280, 42, 5.5, '#e8b13c');
  // Difference: the tower banner is crimson here, teal in the twin.
  poly(ctx, [[280, 48], [310, 54], [280, 62]], twin ? '#2e8f86' : '#c94f38');
  circle(ctx, 280, 196, 37, '#f2e7d3');
  glow(ctx, 280, 196, 66, 'rgba(255,226,160,0.9)', 0.4);
  ctx.beginPath();
  ctx.arc(280, 196, 37, 0, Math.PI * 2);
  ctx.strokeStyle = '#8a6a3c';
  ctx.lineWidth = 5;
  ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const big = i % 3 === 0;
    line(ctx, 280 + Math.sin(a) * (big ? 27 : 30), 196 - Math.cos(a) * (big ? 27 : 30),
      280 + Math.sin(a) * 34, 196 - Math.cos(a) * 34, '#5a4630', big ? 3.4 : 2);
  }
  const minute = twin ? 3.65 : 0.55;
  line(ctx, 280, 196, 280 + Math.sin(5.35) * 20, 196 - Math.cos(5.35) * 20, '#33291c', 5);
  line(ctx, 280, 196, 280 + Math.sin(minute) * 29, 196 - Math.cos(minute) * 29, '#33291c', 3.6);
  circle(ctx, 280, 196, 4.4, '#8a6a3c');
  // Difference: the keeper's window burns here, dark in the twin.
  rrect(ctx, 268, 252, 24, 34, 11, twin ? '#232e52' : '#ffd98a');
  if (!twin) glow(ctx, 280, 269, 34, 'rgba(255,205,110,0.95)', 0.5);
  line(ctx, 280, 252, 280, 286, 'rgba(40,36,60,0.6)', 2);
  rrect(ctx, 260, 304, 40, 42, 18, '#33291c'); // tower door
  circle(ctx, 292, 326, 2.6, '#e8b13c');

  // Garden ground, path and hedges.
  rect(ctx, 0, 346, W, H - 346, '#24382e');
  poly(ctx, [[248, 420], [272, 346], [292, 346], [330, 420]], '#5a5a6e');
  for (let i = 0; i < 5; i++) {
    ellipse(ctx, 282 + i * 3, 358 + i * 14, 13 + i * 2.4, 4.4, 'rgba(210,208,224,0.35)');
  }
  const hedge = (x, y, w) => {
    rrect(ctx, x, y, w, 40, 16, '#2e5238');
    for (const p of scatter(x, 22, x + 6, y + 4, w - 12, 30)) {
      circle(ctx, p.x, p.y, 5 + p.s * 5, p.t > 0.5 ? '#38634a' : '#274a32');
    }
  };
  hedge(8, 352, 150);
  hedge(352, 356, 118);
  // Difference: the rose hedge blooms red here, white in the twin.
  for (const p of scatter(99, 18, 16, 360, 104, 26)) {
    circle(ctx, p.x, p.y, 4.2, twin ? '#f2eee2' : '#d84a5e');
    circle(ctx, p.x, p.y, 1.7, '#f2c14e');
  }
  for (const p of scatter(101, 14, 362, 364, 96, 24)) {
    circle(ctx, p.x, p.y, 3.8, '#e87aa0');
  }

  // Old oak on the right. Difference: the owl on its branch.
  tree(ctx, 498, 356, 118, ['#24402e', '#2c4e38', '#1e3828']);
  line(ctx, 498, 300, 448, 262, '#3a2a1c', 7);
  if (!twin) {
    ellipse(ctx, 452, 244, 13, 17, '#8a6a48');
    ellipse(ctx, 452, 250, 8.5, 11, '#cbb59a');
    circle(ctx, 447, 236, 5.4, '#f2e7d3');
    circle(ctx, 457, 236, 5.4, '#f2e7d3');
    circle(ctx, 447, 236, 2.6, '#26243c');
    circle(ctx, 457, 236, 2.6, '#26243c');
    poly(ctx, [[449, 242], [455, 242], [452, 247]], '#e89a2e');
    poly(ctx, [[440, 226], [444, 216], [448, 226]], '#8a6a48');
    poly(ctx, [[456, 226], [460, 216], [464, 226]], '#8a6a48');
  }
  tree(ctx, 52, 350, 92, ['#24402e', '#2c4e38', '#1e3828'], '#d84a5e', 55);

  // Fountain. Difference: its underwater light is teal here, violet
  // in the twin.
  ellipse(ctx, 150, 392, 66, 17, '#3c4478');
  ellipse(ctx, 150, 388, 60, 14, twin ? '#7a4a9e' : '#2e8f9e');
  glow(ctx, 150, 386, 62, twin ? 'rgba(150,100,220,0.9)' : 'rgba(80,200,210,0.9)', 0.45);
  rect(ctx, 143, 344, 14, 44, '#5a5a7e');
  ellipse(ctx, 150, 346, 30, 8, '#6a6a8e');
  ellipse(ctx, 150, 343, 25, 6, twin ? '#8a5aae' : '#3ca8b8');
  circle(ctx, 150, 332, 7, '#6a6a8e');
  ctx.beginPath(); // water arcs
  ctx.strokeStyle = 'rgba(190,228,245,0.85)';
  ctx.lineWidth = 2.6;
  for (const dx of [-38, -20, 20, 38]) {
    ctx.moveTo(150, 330);
    ctx.quadraticCurveTo(150 + dx * 0.7, 306, 150 + dx, 384);
  }
  ctx.moveTo(150, 330);
  ctx.quadraticCurveTo(150, 300, 150, 342);
  ctx.stroke();
  for (const s of scatter(107, 20, 96, 376, 108, 18)) {
    circle(ctx, s.x, s.y, 1.6 + s.s * 1.6, 'rgba(220,242,252,0.8)');
  }

  // Bench with a sleeping cat. Difference: the cat is gone in the twin.
  for (let i = 0; i < 3; i++) rect(ctx, 372, 330 + i * 9, 86, 5.4, '#6a4a2c');
  rect(ctx, 372, 360, 86, 6, '#7e5a34');
  line(ctx, 380, 366, 378, 386, '#3c3c48', 4);
  line(ctx, 450, 366, 452, 386, '#3c3c48', 4);
  if (!twin) {
    ellipse(ctx, 414, 354, 21, 8.5, '#453e63'); // curled asleep
    circle(ctx, 432, 350, 8, '#453e63');
    poly(ctx, [[427, 344], [429, 336], [433, 343]], '#453e63');
    poly(ctx, [[434, 343], [438, 336], [440, 344]], '#453e63');
    ctx.beginPath();
    ctx.strokeStyle = '#453e63';
    ctx.lineWidth = 4.4;
    ctx.arc(414, 354, 22, 0.3, 2.4);
    ctx.stroke();
  }

  // Lamp posts. Difference: the left lamp burns warm here, cool blue
  // in the twin.
  const lampPost = (x, color, halo) => {
    line(ctx, x, 392, x, 300, '#26243c', 5);
    poly(ctx, [[x - 11, 300], [x, 282], [x + 11, 300]], '#26243c');
    rrect(ctx, x - 8, 298, 16, 20, 4, color);
    glow(ctx, x, 308, 52, halo, 0.55);
    ellipse(ctx, x, 396, 26, 5, 'rgba(255,220,150,0.16)');
  };
  lampPost(96, twin ? '#7ab8e8' : '#ffd98a',
    twin ? 'rgba(140,190,240,0.95)' : 'rgba(255,205,110,0.95)');
  lampPost(528, '#ffd98a', 'rgba(255,205,110,0.95)');

  // Fireflies drifting over the hedges.
  for (const s of gardenFireflies) {
    ctx.globalAlpha = 0.35 + s.s * 0.6;
    glow(ctx, s.x, s.y, 9, 'rgba(230,255,170,0.95)', 0.7);
    circle(ctx, s.x, s.y, 1.9, '#f2ffb8');
  }
  ctx.globalAlpha = 1;
}

// ---------------------------------------------------------------------

export const SCENES = [
  {
    id: 'harbour',
    name: 'Harbour at Dusk',
    keeper: 'Maren lights the lighthouse at dusk — but the twin painting was made an hour later, and eight details drifted.',
    paint: paintHarbour,
    diffs: [
      { x: 76, y: 60, r: 30, label: 'the moon filled in' },
      { x: 246, y: 96, r: 26, label: 'a gull flew away' },
      { x: 187, y: 200, r: 26, label: 'a harbour window went dark' },
      { x: 205, y: 298, r: 34, label: 'the sail lost its stripe' },
      { x: 384, y: 270, r: 28, label: 'the fishing lantern went out' },
      { x: 434, y: 356, r: 32, label: 'the buoy changed colour' },
      { x: 506, y: 52, r: 30, label: "the keeper's flag turned teal" },
      { x: 112, y: 368, r: 32, label: 'the harbour cat left the pier' },
    ],
  },
  {
    id: 'market',
    name: 'Market Lane',
    keeper: 'Market morning in the lane. The stallholders swear eight things were different yesterday.',
    paint: paintMarket,
    diffs: [
      { x: 155, y: 122, r: 30, label: 'a bunting flag turned plum' },
      { x: 280, y: 148, r: 34, label: 'the tower clock jumped ahead' },
      { x: 109, y: 210, r: 40, label: 'the awning stripes turned blue' },
      { x: 68, y: 298, r: 34, label: 'the apples turned green' },
      { x: 307, y: 183, r: 30, label: 'a paper lantern is missing' },
      { x: 452, y: 218, r: 36, label: 'the bakery sign turned plum' },
      { x: 267, y: 340, r: 30, label: 'the bicycle basket emptied' },
      { x: 411, y: 316, r: 38, label: 'the flowers bloomed white' },
      { x: 300, y: 368, r: 30, label: 'a pigeon flew off' },
    ],
  },
  {
    id: 'garden',
    name: 'The Clocktower Garden',
    keeper: 'Night in the keeper\u2019s garden. Ten differences hide among the hedges — the owl saw them all.',
    paint: paintGarden,
    diffs: [
      { x: 128, y: 62, r: 28, label: 'a star went out' },
      { x: 492, y: 56, r: 34, label: 'the moon filled in' },
      { x: 295, y: 54, r: 28, label: 'the tower banner turned teal' },
      { x: 280, y: 196, r: 44, label: 'the clock hands moved' },
      { x: 280, y: 269, r: 30, label: "the keeper's window went dark" },
      { x: 452, y: 240, r: 32, label: 'the owl left its branch' },
      { x: 96, y: 308, r: 34, label: 'the lamp burns blue now' },
      { x: 150, y: 372, r: 48, label: 'the fountain light turned violet' },
      { x: 414, y: 350, r: 36, label: 'the bench cat slipped away' },
      { x: 62, y: 374, r: 42, label: 'the roses bloomed white' },
    ],
  },
];

export { W, H };
