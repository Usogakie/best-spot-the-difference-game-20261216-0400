// Procedural harbour paintings for Captain Wren's Tidepool Observatory.
// Every scene is painted twice from the same code: variant A with no mutations,
// variant B with that scene's eight mutation ids switched on. A difference is
// therefore always a real painted object that vanished, changed colour,
// shifted, or appeared — never a hidden hotspot floating over empty sky.
// Panel space is 560 x 420 for both pictures.

export const PANEL_W = 560;
export const PANEL_H = 420;

const TAU = Math.PI * 2;

function rect(g, x, y, w, h, fill) { g.fillStyle = fill; g.fillRect(x, y, w, h); }
function circ(g, x, y, r, fill) {
  g.fillStyle = fill; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
}
function ell(g, x, y, rx, ry, fill) {
  g.fillStyle = fill; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fill();
}
function tri(g, x1, y1, x2, y2, x3, y3, fill) {
  g.fillStyle = fill; g.beginPath();
  g.moveTo(x1, y1); g.lineTo(x2, y2); g.lineTo(x3, y3); g.closePath(); g.fill();
}
function line(g, x1, y1, x2, y2, stroke, w = 2) {
  g.strokeStyle = stroke; g.lineWidth = w; g.lineCap = 'round';
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
}
function poly(g, pts, fill) {
  g.fillStyle = fill; g.beginPath();
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.closePath(); g.fill();
}
function sky(g, stops) {
  const grad = g.createLinearGradient(0, 0, 0, PANEL_H);
  for (const [at, col] of stops) grad.addColorStop(at, col);
  g.fillStyle = grad; g.fillRect(0, 0, PANEL_W, PANEL_H);
}
function sunDisc(g, x, y, r, col = '#ffd98a') {
  circ(g, x, y, r * 1.9, 'rgba(255,205,110,.28)');
  circ(g, x, y, r * 1.35, 'rgba(255,217,138,.45)');
  circ(g, x, y, r, col);
}
function cloud(g, x, y, s, col = 'rgba(255,244,224,.92)') {
  ell(g, x, y, 34 * s, 13 * s, col);
  ell(g, x - 24 * s, y + 4 * s, 22 * s, 10 * s, col);
  ell(g, x + 26 * s, y + 4 * s, 24 * s, 11 * s, col);
  ell(g, x + 2 * s, y - 9 * s, 20 * s, 11 * s, col);
}
function gull(g, x, y, s = 1, col = '#33415e') {
  g.strokeStyle = col; g.lineWidth = 2.2 * s; g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x - 13 * s, y); g.quadraticCurveTo(x - 5 * s, y - 8 * s, x, y - 1 * s);
  g.quadraticCurveTo(x + 5 * s, y - 8 * s, x + 13 * s, y);
  g.stroke();
}
function stars(g, seed, n, maxY = 170) {
  let s = seed;
  const rnd = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
  for (let i = 0; i < n; i++) {
    const x = rnd() * PANEL_W, y = rnd() * maxY, r = 0.8 + rnd() * 1.6;
    circ(g, x, y, r, `rgba(255,250,230,${0.35 + rnd() * 0.6})`);
  }
}
function bunting(g, x1, y1, x2, y2, sag, cols, skipIndex = -1, recolorIndex = -1, recolor = '#ffffff') {
  const n = 11;
  g.strokeStyle = 'rgba(40,45,70,.75)'; g.lineWidth = 1.6;
  g.beginPath(); g.moveTo(x1, y1);
  g.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag * 2, x2, y2); g.stroke();
  for (let i = 0; i < n; i++) {
    if (i === skipIndex) continue;
    const t = (i + 0.5) / n;
    const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
    const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + sag * 2) + t * t * y2;
    tri(g, x - 9, y, x + 9, y, x, y + 20, i === recolorIndex ? recolor : cols[i % cols.length]);
  }
}
function litWindow(g, x, y, w, h, lit = true, frame = '#4a3626') {
  rect(g, x - 2, y - 2, w + 4, h + 4, frame);
  rect(g, x, y, w, h, lit ? '#ffca6a' : '#2c3e5c');
  line(g, x + w / 2, y, x + w / 2, y + h, frame, 2);
  line(g, x, y + h / 2, x + w, y + h / 2, frame, 2);
  if (lit) rect(g, x + 2, y + 2, w / 2 - 3, h / 2 - 3, 'rgba(255,240,200,.75)');
}
function cottage(g, x, y, w, h, wall, roof, doorCol, litMask) {
  rect(g, x, y, w, h, wall);
  poly(g, [[x - 8, y], [x + w / 2, y - 34], [x + w + 8, y]], roof);
  rect(g, x + w - 26, y - 40, 14, 26, '#8a5a48');
  rect(g, x + w - 28, y - 44, 18, 6, '#6e4636');
  litWindow(g, x + 12, y + 16, 20, 24, litMask[0]);
  litWindow(g, x + w - 32, y + 16, 20, 24, litMask[1]);
  litWindow(g, x + w / 2 - 10, y + 14, 20, 22, litMask[2]);
  rect(g, x + w / 2 - 13, y + h - 46, 26, 46, doorCol);
  circ(g, x + w / 2 + 7, y + h - 23, 2.6, '#ffd98a');
  rect(g, x + w / 2 - 16, y + h - 4, 32, 4, '#7c6a55');
}
function crate(g, x, y, s = 1, col = '#a97c50') {
  rect(g, x, y, 44 * s, 32 * s, col);
  rect(g, x, y, 44 * s, 6 * s, 'rgba(0,0,0,.18)');
  line(g, x, y + 11 * s, x + 44 * s, y + 11 * s, 'rgba(70,45,25,.55)', 2);
  line(g, x, y + 22 * s, x + 44 * s, y + 22 * s, 'rgba(70,45,25,.55)', 2);
  line(g, x + 3, y, x + 3, y + 32 * s, 'rgba(70,45,25,.5)', 2.5);
  line(g, x + 41 * s, y, x + 41 * s, y + 32 * s, 'rgba(70,45,25,.5)', 2.5);
}
function barrel(g, x, y, col = '#7d5a3d') {
  ell(g, x, y + 4, 17, 6, '#96714e');
  rect(g, x - 17, y + 4, 34, 40, col);
  ell(g, x, y + 44, 17, 6, '#64452c');
  rect(g, x - 17, y + 14, 34, 4, '#3d3d46');
  rect(g, x - 17, y + 32, 34, 4, '#3d3d46');
}
function lampPost(g, x, y, lit = true, col = '#ffca6a') {
  line(g, x, y, x, y - 74, '#2e3448', 5);
  line(g, x, y - 74, x + 16, y - 74, '#2e3448', 4);
  if (lit) circ(g, x + 18, y - 66, 17, 'rgba(255,202,106,.35)');
  circ(g, x + 18, y - 66, 8, lit ? col : '#54627e');
  rect(g, x + 9, y - 78, 18, 5, '#2e3448');
  ell(g, x, y + 2, 12, 4, 'rgba(0,0,0,.25)');
}
function flowerPot(g, x, y, bloom = '#e2607a') {
  poly(g, [[x - 13, y], [x + 13, y], [x + 9, y + 22], [x - 9, y + 22]], '#b45f3c');
  rect(g, x - 14, y - 4, 28, 6, '#cf7648');
  for (const [dx, dy] of [[-9, -12], [0, -17], [9, -12], [-4, -8], [5, -8]]) {
    line(g, x, y - 2, x + dx, y + dy, '#3e7d4e', 2);
    circ(g, x + dx, y + dy, 5.5, bloom);
    circ(g, x + dx, y + dy, 2, '#ffd98a');
  }
  ell(g, x - 8, y - 6, 7, 3.5, '#4c945f');
  ell(g, x + 8, y - 6, 7, 3.5, '#4c945f');
}
function cat(g, x, y, s = 1, col = '#e8913d') {
  ell(g, x, y, 17 * s, 10 * s, col);
  circ(g, x + 15 * s, y - 8 * s, 9 * s, col);
  tri(g, x + 8 * s, y - 14 * s, x + 11 * s, y - 23 * s, x + 15 * s, y - 15 * s, col);
  tri(g, x + 16 * s, y - 15 * s, x + 21 * s, y - 23 * s, x + 23 * s, y - 13 * s, col);
  g.strokeStyle = col; g.lineWidth = 5 * s; g.lineCap = 'round';
  g.beginPath(); g.moveTo(x - 15 * s, y - 2 * s);
  g.quadraticCurveTo(x - 28 * s, y - 14 * s, x - 22 * s, y - 26 * s); g.stroke();
  circ(g, x + 18 * s, y - 9 * s, 1.6 * s, '#26304a');
  line(g, x - 4 * s, y - 9 * s, x - 4 * s, y + 4 * s, 'rgba(140,70,20,.55)', 3 * s);
  line(g, x + 4 * s, y - 10 * s, x + 4 * s, y + 4 * s, 'rgba(140,70,20,.55)', 3 * s);
  rect(g, x - 12 * s, y + 7 * s, 8 * s, 6 * s, col);
  rect(g, x + 6 * s, y + 7 * s, 8 * s, 6 * s, col);
}
function wren(g, x, y, coat = '#2e6f8e') {
  circ(g, x, y - 52, 10, '#f2c49b');
  poly(g, [[x - 13, y - 56], [x + 13, y - 56], [x + 7, y - 70], [x - 7, y - 70]], '#c94f4f');
  rect(g, x - 15, y - 58, 30, 5, '#a83e3e');
  poly(g, [[x - 12, y - 42], [x + 12, y - 42], [x + 15, y], [x - 15, y]], coat);
  line(g, x + 10, y - 36, x + 24, y - 18, coat, 7);
  circ(g, x + 26, y - 15, 6, '#ffd98a');
  circ(g, x + 26, y - 15, 11, 'rgba(255,202,106,.35)');
  line(g, x - 10, y - 36, x - 20, y - 14, coat, 7);
  rect(g, x - 13, y, 10, 12, '#33415e');
  rect(g, x + 3, y, 10, 12, '#33415e');
}
function sailboat(g, x, y, s, hull, sail, stripe = null) {
  poly(g, [[x - 34 * s, y], [x + 34 * s, y], [x + 24 * s, y + 15 * s], [x - 24 * s, y + 15 * s]], hull);
  line(g, x, y, x, y - 58 * s, '#5a4230', 3.5 * s);
  tri(g, x + 3 * s, y - 56 * s, x + 3 * s, y - 4 * s, x + 30 * s, y - 4 * s, sail);
  tri(g, x - 3 * s, y - 50 * s, x - 3 * s, y - 4 * s, x - 24 * s, y - 4 * s, sail);
  if (stripe) {
    poly(g, [[x + 3 * s, y - 34 * s], [x + 18 * s, y - 34 * s], [x + 24 * s, y - 20 * s], [x + 3 * s, y - 20 * s]], stripe);
  }
  tri(g, x, y - 58 * s, x, y - 48 * s, x + 13 * s, y - 53 * s, '#c94f4f');
  ell(g, x, y + 19 * s, 34 * s, 4 * s, 'rgba(255,255,255,.35)');
}
function waves(g, y0, rows, col = 'rgba(255,255,255,.5)') {
  g.strokeStyle = col; g.lineWidth = 2; g.lineCap = 'round';
  for (let r = 0; r < rows; r++) {
    for (let i = 0; i < 9; i++) {
      const x = 18 + i * 62 + (r % 2) * 28, y = y0 + r * 15;
      g.beginPath(); g.arc(x, y, 13, Math.PI * 1.12, Math.PI * 1.88); g.stroke();
    }
  }
}
function cobbles(g, y0, h, base) {
  rect(g, 0, y0, PANEL_W, h, base);
  for (let r = 0; r < Math.floor(h / 22); r++) {
    for (let i = 0; i < 12; i++) {
      const x = 24 + i * 47 + (r % 2) * 22, y = y0 + 13 + r * 22;
      ell(g, x, y, 20, 8, r % 2 ? 'rgba(255,255,255,.10)' : 'rgba(0,0,0,.12)');
    }
  }
}
function fishShape(g, x, y, s, col) {
  ell(g, x, y, 15 * s, 6.5 * s, col);
  tri(g, x - 13 * s, y, x - 23 * s, y - 7 * s, x - 23 * s, y + 7 * s, col);
  circ(g, x + 9 * s, y - 1.5 * s, 1.8 * s, '#26304a');
  line(g, x + 2 * s, y - 5 * s, x + 2 * s, y + 5 * s, 'rgba(255,255,255,.5)', 2);
}
function flagPole(g, x, y, h, col) {
  line(g, x, y, x, y - h, '#4a4238', 3.5);
  circ(g, x, y - h - 3, 3.5, '#ffd98a');
  poly(g, [[x, y - h], [x + 30, y - h + 7], [x, y - h + 15]], col);
}

// ---------------------------------------------------------------- scene 1
function paintLighthouse(g, M) {
  sky(g, [[0, '#7fb2dd'], [0.45, '#f6c98b'], [0.72, '#f9e3b8'], [1, '#f9e3b8']]);
  stars(g, 41, 26, 90);
  sunDisc(g, 492, 118, 26);
  cloud(g, 300, 52, 1); cloud(g, 452, 44, 0.8); cloud(g, 196, 88, 0.7, 'rgba(255,230,210,.9)');
  gull(g, 238, 58); gull(g, 356, 92, 0.85); gull(g, 150, 40, 0.8);
  if (M.has('extra-gull')) gull(g, 300, 128, 1.15, '#26304a');
  // distant headland + sea
  poly(g, [[330, 268], [430, 232], [560, 252], [560, 300], [330, 300]], '#7d9b8a');
  rect(g, 0, 330, PANEL_W, 90, '#3d7ea6');
  rect(g, 0, 330, PANEL_W, 8, '#5ea3c4');
  waves(g, 352, 4);
  sailboat(g, 492, 368, 0.8, '#8a4a3a', '#fff6e0', M.has('sail-stripe') ? '#c94f4f' : null);
  sailboat(g, 300, 382, 0.55, '#2e6f8e', '#ffe9b8');
  circ(g, 520, 384, 10, '#e2607a'); rect(g, 512, 378, 16, 5, '#fff6e0');
  circ(g, 262, 398, 8, '#e8a33d'); rect(g, 255, 393, 14, 4, '#fff6e0');
  // rocky point and lighthouse
  poly(g, [[0, 420], [0, 300], [70, 272], [180, 286], [240, 330], [250, 420]], '#6b7a72');
  poly(g, [[0, 420], [0, 340], [90, 318], [190, 340], [220, 420]], '#57665e');
  for (const [x, y, r] of [[40, 356, 16], [120, 378, 20], [190, 392, 14], [70, 398, 12]]) {
    ell(g, x, y, r, r * 0.55, '#7d8d83');
  }
  const lx = 108;
  poly(g, [[lx - 34, 300], [lx - 24, 108], [lx + 24, 108], [lx + 34, 300]], '#f4ead5');
  poly(g, [[lx - 31, 252], [lx - 28, 206], [lx + 28, 206], [lx + 31, 252]], '#c94f4f');
  poly(g, [[lx - 27, 168], [lx - 25, 132], [lx + 25, 132], [lx + 27, 168]], '#c94f4f');
  rect(g, lx - 30, 96, 60, 12, '#33415e');
  for (let i = 0; i < 7; i++) line(g, lx - 28 + i * 9.5, 96, lx - 28 + i * 9.5, 82, '#33415e', 2.5);
  rect(g, lx - 30, 79, 60, 4, '#33415e');
  const beacon = M.has('beacon-teal') ? '#2fd4c4' : '#ffca6a';
  circ(g, lx, 62, 30, M.has('beacon-teal') ? 'rgba(47,212,196,.35)' : 'rgba(255,202,106,.4)');
  rect(g, lx - 17, 44, 34, 36, '#33415e');
  rect(g, lx - 13, 48, 26, 28, beacon);
  line(g, lx, 48, lx, 76, '#33415e', 3);
  poly(g, [[lx - 22, 44], [lx, 24], [lx + 22, 44]], '#8a3b3b');
  if (!M.has('flag-gone')) flagPole(g, lx, 30, 22, '#e8a33d');
  else line(g, lx, 30, lx, 8, '#4a4238', 3.5);
  litWindow(g, lx - 8, 178, 16, 20, true);
  litWindow(g, lx - 8, 226, 16, 20, false);
  rect(g, lx - 11, 262, 22, 38, '#5a4230');
  circ(g, lx + 6, 282, 2.4, '#ffd98a');
  // keeper's cottages
  cottage(g, 196, 196, 104, 92, '#f2d8a8', '#9c4a3c', '#7a4a8e', [true, true, false]);
  cottage(g, 316, 178, 118, 110, '#f6e7c8', '#7d5a8e',
    M.has('door-green') ? '#2e8e5b' : '#2e5f9e',
    [true, !M.has('window-dark'), true]);
  cottage(g, 448, 204, 96, 84, '#eec9a0', '#4a7d8e', '#c94f4f', [false, true, true]);
  // smoke curls
  for (const [x, y] of [[282, 150], [418, 128], [530, 160]]) {
    circ(g, x, y, 7, 'rgba(255,255,255,.75)');
    circ(g, x + 7, y - 11, 9, 'rgba(255,255,255,.6)');
    circ(g, x + 16, y - 23, 11, 'rgba(255,255,255,.45)');
  }
  // stone steps down to the quay, with pots, lamps, crates
  for (let i = 0; i < 6; i++) {
    rect(g, 150 + i * 26, 300 + i * 9, 150 - i * 8, 9, i % 2 ? '#8b98a0' : '#9dabb2');
  }
  flowerPot(g, 196, 282, '#e2607a');
  flowerPot(g, 292, 300, '#7d5a8e');
  if (M.has('extra-pot')) flowerPot(g, 388, 318, '#e8a33d');
  lampPost(g, 176, 336, true);
  lampPost(g, 512, 330, true);
  crate(g, 452, 296, 0.9); crate(g, 496, 302, 0.75, '#96714e');
  barrel(g, 428, 292);
  bunting(g, 150, 120, 316, 160, 16, ['#c94f4f', '#e8a33d', '#2e8e5b', '#2e5f9e']);
  wren(g, 238, 296);
  if (!M.has('cat-gone')) cat(g, 286, 330, 0.95);
  else ell(g, 286, 336, 20, 5, 'rgba(0,0,0,.18)');
  // quay edge
  rect(g, 150, 330, 410, 10, '#7c6a55');
  for (let i = 0; i < 10; i++) rect(g, 168 + i * 40, 330, 5, 12, '#5a4a38');
}

// ---------------------------------------------------------------- scene 2
function stall(g, x, y, awning, awningAlt, goods) {
  rect(g, x, y, 150, 96, '#8a6a4a');
  rect(g, x + 6, y + 34, 138, 8, '#6e5238');
  for (let i = 0; i < 6; i++) {
    poly(g, [[x - 8 + i * 28, y], [x + 20 + i * 28, y], [x + 14 + i * 28, y - 34], [x - 2 + i * 28, y - 34]],
      i % 2 ? awningAlt : awning);
  }
  rect(g, x - 10, y - 4, 170, 7, 'rgba(0,0,0,.22)');
  line(g, x + 4, y, x + 4, y + 96, '#5a4230', 6);
  line(g, x + 146, y, x + 146, y + 96, '#5a4230', 6);
  goods(x, y);
}
function paintMarket(g, M) {
  sky(g, [[0, '#8fc3e8'], [0.5, '#f9dfae'], [1, '#f9dfae']]);
  sunDisc(g, 64, 62, 24);
  cloud(g, 250, 46, 0.95); cloud(g, 448, 66, 0.8); cloud(g, 140, 96, 0.65);
  gull(g, 330, 40); gull(g, 492, 34, 0.85); gull(g, 196, 66, 0.8);
  // harbour houses behind the stalls
  cottage(g, 8, 108, 96, 84, '#f2d8a8', '#9c4a3c', '#2e5f9e', [true, false, true]);
  cottage(g, 118, 92, 108, 100, '#e8eef4', '#4a7d8e', '#c94f4f', [false, true, true]);
  cottage(g, 240, 104, 100, 88, '#f6e7c8', '#7d5a8e', '#2e8e5b', [true, true, false]);
  cottage(g, 354, 90, 110, 102, '#f2c9a8', '#8a4a3a', '#7a4a8e', [true, false, true]);
  cottage(g, 476, 110, 84, 82, '#eef0d8', '#2e6f8e', '#b5761f', [false, true, false]);
  bunting(g, 20, 96, 280, 74, 14, ['#c94f4f', '#ffd98a', '#2e8e5b', '#2e5f9e'],
    -1, M.has('pennant-white') ? 7 : -1, '#ffffff');
  bunting(g, 280, 74, 545, 100, 14, ['#2e5f9e', '#e2607a', '#e8a33d', '#2e8e5b']);
  cobbles(g, 330, 90, '#9a8a76');
  // three stalls
  stall(g, 18, 232, '#c94f4f', '#fff6e0', (x, y) => {
    crate(g, x + 12, y + 44, 1);
    if (!M.has('fish-gone')) {
      fishShape(g, x + 34, y + 40, 1, '#7fb2dd');
      fishShape(g, x + 58, y + 44, 0.9, '#a8cbe8');
      fishShape(g, x + 44, y + 34, 0.85, '#5e93c4');
    }
    crate(g, x + 74, y + 44, 1, '#96714e');
    for (let i = 0; i < 5; i++) circ(g, x + 86 + i * 9, y + 40, 6, '#e8913d');
    for (let i = 0; i < 4; i++) circ(g, x + 90 + i * 9, y + 33, 5.5, '#f2a65a');
    rect(g, x + 52, y + 12, 46, 20, M.has('sign-crab') ? '#2e8e5b' : '#274b7d');
    if (M.has('sign-crab')) {
      circ(g, x + 75, y + 22, 7, '#e2607a');
      circ(g, x + 64, y + 16, 4.5, '#e2607a'); circ(g, x + 86, y + 16, 4.5, '#e2607a');
    } else fishShape(g, x + 75, y + 22, 0.9, '#ffd98a');
  });
  stall(g, 205, 224, M.has('awning-teal') ? '#1f9e8e' : '#e8a33d', '#fff6e0', (x, y) => {
    crate(g, x + 10, y + 46, 1.05);
    for (let i = 0; i < 6; i++) ell(g, x + 22 + i * 8, y + 42, 7, 5, '#c94f4f');
    crate(g, x + 76, y + 46, 1.05, '#96714e');
    for (let i = 0; i < 6; i++) circ(g, x + 88 + i * 8, y + 42, 6, '#7d5a8e');
    for (let i = 0; i < 5; i++) circ(g, x + 92 + i * 8, y + 34, 5.5, '#9a76b8');
    rect(g, x + 50, y + 10, 50, 22, '#8a3b3b');
    circ(g, x + 75, y + 21, 8, '#ffd98a'); circ(g, x + 75, y + 21, 3.5, '#8a3b3b');
    for (let i = 0; i < 4; i++) {
      line(g, x + 18 + i * 10, y + 4, x + 18 + i * 10, y + 18, '#5a4230', 1.6);
      circ(g, x + 18 + i * 10, y + 22, 4.5, '#e2607a');
    }
  });
  stall(g, 392, 232, '#2e5f9e', '#fff6e0', (x, y) => {
    crate(g, x + 12, y + 44, 1);
    for (let i = 0; i < 5; i++) ell(g, x + 24 + i * 9, y + 40, 7, 9, '#f2e3c8');
    crate(g, x + 74, y + 44, 1, '#96714e');
    fishShape(g, x + 96, y + 40, 1, '#8fd0c4');
    fishShape(g, x + 116, y + 45, 0.9, '#5eb8a6');
    rect(g, x + 48, y + 12, 54, 20, '#274b7d');
    for (let i = 0; i < 3; i++) circ(g, x + 62 + i * 14, y + 22, 5.5, '#ffd98a');
  });
  // hanging lanterns on a wire
  line(g, 30, 196, 545, 186, 'rgba(40,45,70,.7)', 1.8);
  const lanternCols = ['#e2607a', '#e8a33d', '#2e8e5b', '#2e5f9e', '#7d5a8e', '#c94f4f', '#e8a33d'];
  lanternCols.forEach((col, i) => {
    const x = 66 + i * 72, y = 200 - (i % 2) * 4;
    const off = M.has('lantern-off') && i === 6;
    line(g, x, y - 8, x, y, '#33415e', 2);
    if (!off) circ(g, x, y + 11, 17, 'rgba(255,202,106,.32)');
    ell(g, x, y + 11, 11, 13, off ? '#5c6a84' : col);
    rect(g, x - 6, y - 3, 12, 4, '#33415e');
    rect(g, x - 6, y + 22, 12, 4, '#33415e');
  });
  // foreground clutter
  barrel(g, 178, 336); barrel(g, 366, 342, '#6e5238');
  if (M.has('extra-barrel')) barrel(g, 512, 348, '#8a4a3a');
  crate(g, 228, 368, 0.95); crate(g, 420, 372, 0.9, '#96714e');
  const bucket = M.has('bucket-purple') ? '#7d5a8e' : '#2e8e5b';
  poly(g, [[52, 352], [86, 352], [80, 388], [58, 388]], bucket);
  ell(g, 69, 352, 17, 5, '#cfe8f4');
  g.strokeStyle = '#33415e'; g.lineWidth = 2.5;
  g.beginPath(); g.arc(69, 352, 16, Math.PI, TAU); g.stroke();
  flowerPot(g, 318, 372, '#e2607a');
  flowerPot(g, 140, 380, '#ffd98a');
  wren(g, 300, 352);
  if (M.has('cat-appears')) cat(g, 452, 356, 0.95);
  gull(g, 96, 420 - 52, 0.9, '#5a6a8a');
  ell(g, 96, 374, 13, 8, '#eef2f8'); circ(g, 108, 366, 6, '#eef2f8');
  tri(g, 113, 366, 122, 368, 113, 370, '#e8a33d');
}

// ---------------------------------------------------------------- scene 3
function hangingSail(g, x, y, w, h, col, patch, stripe) {
  line(g, x - 8, y - 14, x + w + 8, y - 14, '#5a4230', 2.5);
  poly(g, [[x, y], [x + w, y], [x + w - 14, y + h], [x + 12, y + h]], col);
  for (let i = 1; i < 4; i++) {
    line(g, x + (w / 4) * i, y + 2, x + (w / 4) * i - 3, y + h - 4, 'rgba(120,100,70,.4)', 1.6);
  }
  if (patch) rect(g, x + w * 0.36, y + h * 0.38, 30, 26, patch);
  if (stripe) rect(g, x + 8, y + h * 0.62, w - 20, 13, stripe);
  circ(g, x + 8, y + 8, 3, '#8a6a4a'); circ(g, x + w - 8, y + 8, 3, '#8a6a4a');
}
function netDrape(g, x, y, w, h, floatCol, oddFloat) {
  g.strokeStyle = 'rgba(70,90,80,.85)'; g.lineWidth = 1.5;
  for (let i = 0; i <= 6; i++) {
    g.beginPath(); g.moveTo(x + (w / 6) * i, y);
    g.quadraticCurveTo(x + (w / 6) * i + 6, y + h / 2, x + (w / 6) * i, y + h); g.stroke();
  }
  for (let i = 0; i <= 5; i++) {
    g.beginPath(); g.moveTo(x, y + (h / 5) * i);
    g.quadraticCurveTo(x + w / 2, y + (h / 5) * i + 9, x + w, y + (h / 5) * i); g.stroke();
  }
  for (let i = 0; i < 7; i++) {
    circ(g, x + (w / 6) * i, y - 2, 6, i === 3 && oddFloat ? oddFloat : floatCol);
  }
}
function ropeCoil(g, x, y, col = '#c2a06a') {
  for (let r = 20; r > 5; r -= 5) {
    g.strokeStyle = col; g.lineWidth = 4.5;
    g.beginPath(); g.ellipse(x, y, r, r * 0.45, 0, 0, TAU); g.stroke();
  }
}
function paintSailLoft(g, M) {
  sky(g, [[0, '#7fa8d4'], [0.55, '#f2cf9e'], [1, '#f2cf9e']]);
  sunDisc(g, 512, 70, 23);
  cloud(g, 130, 48, 0.9); cloud(g, 330, 38, 0.75);
  gull(g, 230, 66); gull(g, 420, 96, 0.85); gull(g, 60, 110, 0.8);
  // sea + moored boats at the back right
  rect(g, 392, 262, 168, 66, '#3d7ea6');
  waves(g, 286, 2, 'rgba(255,255,255,.45)');
  sailboat(g, 470, 282, 0.72, '#8a4a3a', '#fff6e0');
  sailboat(g, 528, 300, 0.5, '#2e6f8e', '#ffe9b8');
  // the loft building
  rect(g, 36, 130, 330, 198, '#a86a4e');
  for (let r = 0; r < 9; r++) rect(g, 36, 148 + r * 21, 330, 3, 'rgba(90,50,30,.35)');
  poly(g, [[22, 132], [201, 62], [380, 132]], '#5e4a6e');
  rect(g, 196, 44, 10, 34, '#5a4230');
  if (!M.has('mast-flag-gone')) flagPole(g, 201, 48, 34, '#2e8e5b');
  litWindow(g, 62, 156, 30, 38, true);
  litWindow(g, 126, 156, 30, 38, false);
  // shuttered window: shutters open in A, closed over the glass in B
  litWindow(g, 300, 150, 32, 40, true);
  if (M.has('shutters-closed')) {
    rect(g, 298, 148, 17, 44, '#2e6f8e'); rect(g, 317, 148, 17, 44, '#2e6f8e');
    for (let i = 0; i < 5; i++) {
      line(g, 300, 156 + i * 8, 313, 156 + i * 8, 'rgba(0,0,0,.3)', 2);
      line(g, 319, 156 + i * 8, 332, 156 + i * 8, 'rgba(0,0,0,.3)', 2);
    }
  } else {
    rect(g, 278, 148, 17, 44, '#2e6f8e'); rect(g, 337, 148, 17, 44, '#2e6f8e');
    for (let i = 0; i < 5; i++) {
      line(g, 280, 156 + i * 8, 293, 156 + i * 8, 'rgba(0,0,0,.3)', 2);
      line(g, 339, 156 + i * 8, 352, 156 + i * 8, 'rgba(0,0,0,.3)', 2);
    }
  }
  rect(g, 176, 140, 52, 26, '#274b7d');
  tri(g, 190, 160, 202, 146, 202, 160, '#ffd98a');
  tri(g, 205, 160, 205, 150, 216, 160, '#fff6e0');
  // big loft doors, one ajar
  rect(g, 150, 238, 52, 90, '#6e4a34');
  poly(g, [[202, 238], [238, 248], [238, 328], [202, 328]], '#7d563c');
  for (let i = 0; i < 4; i++) {
    line(g, 156 + i * 12, 242, 156 + i * 12, 324, 'rgba(0,0,0,.25)', 2);
  }
  circ(g, 196, 284, 3.5, '#ffd98a');
  // sails drying on lines in front of the loft
  hangingSail(g, 52, 222, 86, 92, '#fff6e0', M.has('patch-blue') ? '#2e5f9e' : '#c94f4f', null);
  hangingSail(g, 252, 216, 80, 86, '#f6e7c8', null, M.has('sail-stripe-new') ? '#1f9e8e' : null);
  // nets draped over rails
  line(g, 368, 238, 548, 238, '#5a4230', 5);
  line(g, 378, 238, 378, 330, '#5a4230', 6);
  line(g, 538, 238, 538, 330, '#5a4230', 6);
  netDrape(g, 382, 244, 152, 74, '#e8913d', M.has('float-pink') ? '#e260a8' : null);
  netDrape(g, 52, 322, 96, 52, '#ffd98a', null);
  // wall lantern by the door
  const lampCol = M.has('lantern-violet') ? '#b07fe8' : '#ffca6a';
  circ(g, 128, 232, 19, M.has('lantern-violet') ? 'rgba(176,127,232,.4)' : 'rgba(255,202,106,.4)');
  rect(g, 118, 218, 20, 28, '#33415e');
  rect(g, 122, 222, 12, 20, lampCol);
  poly(g, [[114, 218], [128, 206], [142, 218]], '#33415e');
  // quay foreground
  cobbles(g, 330, 90, '#8d7d68');
  crate(g, 236, 338, 1); crate(g, 286, 346, 0.85, '#96714e');
  if (!M.has('cat-gone')) cat(g, 258, 330, 0.95);
  barrel(g, 352, 344); barrel(g, 396, 352, '#6e5238');
  ropeCoil(g, 462, 378);
  if (M.has('extra-coil')) ropeCoil(g, 96, 388, '#a8cbe8');
  flowerPot(g, 516, 368, '#e2607a');
  lampPost(g, 24, 392, true);
  wren(g, 176, 384);
  for (let i = 0; i < 6; i++) circ(g, 420 + i * 16, 402, 5, i % 2 ? '#e8eef4' : '#f2c9a8');
}

// ---------------------------------------------------------------- scene 4
function starfish(g, x, y, r, col) {
  g.fillStyle = col; g.beginPath();
  for (let i = 0; i < 10; i++) {
    const ang = (i / 10) * TAU - Math.PI / 2;
    const rad = i % 2 ? r * 0.48 : r;
    const px = x + Math.cos(ang) * rad, py = y + Math.sin(ang) * rad;
    if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
  }
  g.closePath(); g.fill();
  circ(g, x, y, r * 0.22, 'rgba(255,255,255,.55)');
}
function crab(g, x, y, s = 1, col = '#d95436') {
  ell(g, x, y, 16 * s, 10 * s, col);
  circ(g, x - 20 * s, y - 8 * s, 8 * s, col);
  circ(g, x + 20 * s, y - 8 * s, 8 * s, col);
  circ(g, x - 5 * s, y - 10 * s, 3 * s, '#26304a');
  circ(g, x + 5 * s, y - 10 * s, 3 * s, '#26304a');
  for (let i = 0; i < 3; i++) {
    line(g, x - 13 * s, y + 4 * s, x - 24 * s, y + (10 + i * 5) * s, col, 3.5 * s);
    line(g, x + 13 * s, y + 4 * s, x + 24 * s, y + (10 + i * 5) * s, col, 3.5 * s);
  }
}
function shellFan(g, x, y, r, col) {
  g.fillStyle = col; g.beginPath();
  g.moveTo(x, y); g.arc(x, y, r, Math.PI, TAU); g.closePath(); g.fill();
  for (let i = 0; i < 5; i++) {
    const ang = Math.PI + (i / 4) * Math.PI;
    line(g, x, y, x + Math.cos(ang) * r, y + Math.sin(ang) * r, 'rgba(120,70,60,.45)', 1.6);
  }
}
function seaweed(g, x, y, h, col) {
  g.strokeStyle = col; g.lineWidth = 6; g.lineCap = 'round';
  for (const dx of [-11, 0, 11]) {
    g.beginPath(); g.moveTo(x + dx, y);
    g.quadraticCurveTo(x + dx - 9, y - h * 0.55, x + dx + 4, y - h); g.stroke();
  }
}
function paintTidepool(g, M) {
  sky(g, [[0, '#8fc3e8'], [0.42, '#f9dfae'], [0.6, '#bfe0ea'], [1, '#bfe0ea']]);
  sunDisc(g, 88, 66, 24);
  cloud(g, 300, 44, 0.9); cloud(g, 478, 58, 0.75);
  gull(g, 210, 52); gull(g, 392, 84, 0.85);
  // sea band with a far lighthouse and boats
  rect(g, 0, 148, PANEL_W, 74, '#3d7ea6');
  rect(g, 0, 148, PANEL_W, 7, '#6db3d4');
  waves(g, 168, 3);
  poly(g, [[486, 150], [496, 92], [512, 92], [522, 150]], '#f4ead5');
  poly(g, [[490, 126], [493, 108], [515, 108], [518, 126]], '#c94f4f');
  rect(g, 495, 78, 18, 15, '#ffca6a');
  poly(g, [[491, 78], [504, 64], [517, 78]], '#8a3b3b');
  sailboat(g, 150, 176, 0.66, '#8a4a3a', '#fff6e0');
  sailboat(g, 330, 188, 0.5, '#2e6f8e', '#ffe9b8');
  circ(g, 430, 202, 8, '#e2607a'); rect(g, 423, 197, 14, 4, '#fff6e0');
  // rock shelf
  poly(g, [[0, 420], [0, 238], [90, 218], [210, 232], [340, 216], [470, 230], [560, 222], [560, 420]], '#7a7f7c');
  poly(g, [[0, 420], [0, 300], [140, 282], [300, 296], [450, 284], [560, 300], [560, 420]], '#666c68');
  for (const [x, y, rx] of [[70, 262, 52], [240, 252, 62], [420, 258, 56], [520, 330, 48],
    [120, 392, 58], [330, 402, 66], [36, 340, 40]]) {
    ell(g, x, y, rx, rx * 0.34, '#8b918c');
    ell(g, x - rx * 0.3, y - 5, rx * 0.45, rx * 0.16, '#9aa39c');
  }
  // three glassy pools
  const pool = (x, y, rx, ry) => {
    ell(g, x, y, rx, ry, '#57a8c9');
    ell(g, x - rx * 0.25, y - ry * 0.3, rx * 0.5, ry * 0.42, 'rgba(255,255,255,.4)');
    g.strokeStyle = 'rgba(255,255,255,.65)'; g.lineWidth = 2;
    g.beginPath(); g.ellipse(x, y, rx * 0.72, ry * 0.68, 0, 0.3, 2.4); g.stroke();
  };
  pool(168, 300, 88, 34);
  pool(392, 322, 96, 38);
  pool(272, 382, 76, 27);
  if (M.has('pool-fish')) {
    fishShape(g, 150, 302, 0.95, '#e8913d');
    fishShape(g, 196, 312, 0.8, '#e2607a');
  }
  seaweed(g, 96, 322, 44, '#2e8e5b');
  seaweed(g, 452, 300, 38, '#3ea86b');
  seaweed(g, 232, 398, M.has('weed-tall') ? 62 : 34, '#2e8e5b');
  // shore life
  starfish(g, 86, 368, 21, M.has('star-purple') ? '#8e5fc9' : '#e8913d');
  starfish(g, 492, 384, 17, '#e2607a');
  starfish(g, 316, 262, 14, '#e8a33d');
  if (!M.has('crab-gone')) crab(g, 286, 322, 1);
  crab(g, 486, 272, 0.8, '#c94f4f');
  shellFan(g, 196, 356, 17, '#f2c9d8');
  shellFan(g, 356, 282, 14, '#f6e7c8');
  if (M.has('extra-shell')) shellFan(g, 452, 398, 19, '#a8d8ea');
  for (const [x, y, c] of [[140, 338, '#fff6e0'], [250, 286, '#f2c9a8'], [430, 356, '#fff6e0'],
    [60, 300, '#f2c9d8'], [520, 316, '#f6e7c8'], [300, 412, '#f2c9d8']]) {
    ell(g, x, y, 9, 6, c);
    line(g, x - 7, y, x + 7, y, 'rgba(150,100,80,.5)', 1.5);
  }
  // anemone cluster in the front pool
  const anem = M.has('anemone-teal') ? '#1f9e8e' : '#e260a8';
  for (let i = 0; i < 9; i++) {
    const ang = (i / 9) * TAU;
    circ(g, 272 + Math.cos(ang) * 13, 382 + Math.sin(ang) * 7, 6, anem);
  }
  circ(g, 272, 382, 7, '#ffd98a');
  // gull standing on the high rock
  if (!M.has('rock-gull-gone')) {
    ell(g, 420, 222, 17, 11, '#eef2f8');
    circ(g, 436, 211, 8, '#eef2f8');
    tri(g, 443, 211, 455, 214, 443, 216, '#e8a33d');
    circ(g, 438, 209, 1.8, '#26304a');
    poly(g, [[406, 218], [424, 212], [428, 224], [410, 228]], '#b9c8dc');
    line(g, 418, 232, 418, 242, '#e8a33d', 2.5);
    line(g, 427, 232, 427, 242, '#e8a33d', 2.5);
  }
  if (M.has('bucket-appears')) {
    poly(g, [[496, 226], [532, 226], [526, 262], [502, 262]], '#c94f4f');
    ell(g, 514, 226, 18, 5, '#a8d8ea');
    g.strokeStyle = '#33415e'; g.lineWidth = 2.5;
    g.beginPath(); g.arc(514, 226, 17, Math.PI, TAU); g.stroke();
    starfish(g, 514, 244, 9, '#ffd98a');
  }
  wren(g, 36, 300);
  cat(g, 356, 258, 0.85);
  for (let i = 0; i < 7; i++) circ(g, 36 + i * 15, 406, 4.5, i % 2 ? '#e8eef4' : '#c9b8a0');
}

// ---------------------------------------------------------------- scene 5
function suitcase(g, x, y, w, h, col) {
  rect(g, x, y, w, h, col);
  rect(g, x, y + h / 2 - 3, w, 6, 'rgba(0,0,0,.22)');
  rect(g, x + 8, y, 6, h, 'rgba(255,246,224,.65)');
  rect(g, x + w - 14, y, 6, h, 'rgba(255,246,224,.65)');
  g.strokeStyle = '#4a3626'; g.lineWidth = 3;
  g.beginPath(); g.arc(x + w / 2, y, 10, Math.PI, TAU); g.stroke();
  rect(g, x + w * 0.36, y + h * 0.18, 14, 10, '#ffd98a');
}
function paintFerry(g, M) {
  sky(g, [[0, '#86b8de'], [0.5, '#f9dfae'], [1, '#f9dfae']]);
  sunDisc(g, 70, 60, 24);
  cloud(g, 260, 44, 0.95); cloud(g, 470, 52, 0.8);
  gull(g, 180, 70); gull(g, 360, 40, 0.85); gull(g, 520, 96, 0.8);
  poly(g, [[0, 210], [90, 168], [200, 196], [300, 210], [0, 240]], '#7d9b8a');
  rect(g, 0, 238, PANEL_W, 96, '#3d7ea6');
  rect(g, 0, 238, PANEL_W, 7, '#6db3d4');
  waves(g, 262, 4);
  sailboat(g, 92, 252, 0.58, '#8a4a3a', '#fff6e0');
  circ(g, 128, 296, 10, M.has('buoy-green') ? '#2e8e5b' : '#e2607a');
  rect(g, 119, 290, 18, 5, '#fff6e0');
  // the ferry
  poly(g, [[212, 286], [540, 286], [516, 322], [240, 322]], '#274b7d');
  rect(g, 212, 276, 328, 12, '#c94f4f');
  rect(g, 238, 226, 272, 52, '#f4ead5');
  rect(g, 238, 226, 272, 9, '#d9c9a8');
  for (let i = 0; i < 8; i++) litWindow(g, 254 + i * 31, 242, 19, 22, i % 3 !== 1);
  rect(g, 282, 186, 190, 42, '#fff6e0');
  for (let i = 0; i < 6; i++) litWindow(g, 296 + i * 29, 197, 18, 20, i % 2 === 0);
  rect(g, 272, 176, 210, 11, '#8a4a3a');
  // funnel with its stripe
  rect(g, 386, 118, 40, 62, '#33415e');
  rect(g, 386, 118, 40, 16, M.has('funnel-stripe') ? '#1f9e8e' : '#c94f4f');
  circ(g, 412, 102, 10, 'rgba(255,255,255,.8)');
  circ(g, 428, 86, 13, 'rgba(255,255,255,.65)');
  circ(g, 448, 68, 16, 'rgba(255,255,255,.5)');
  line(g, 300, 186, 300, 120, '#5a4230', 4);
  flagPole(g, 300, 124, 30, '#e8a33d');
  if (!M.has('stern-flag-gone')) flagPole(g, 524, 276, 42, '#2e5f9e');
  else line(g, 524, 276, 524, 234, '#4a4238', 3.5);
  // life rings along the rail
  const ring = (x, y) => {
    circ(g, x, y, 13, '#fff6e0');
    circ(g, x, y, 7, '#f4ead5');
    for (const a of [0.4, 1.97, 3.54, 5.1]) {
      circ(g, x + Math.cos(a) * 10, y + Math.sin(a) * 10, 4.5, '#e2607a');
    }
  };
  ring(262, 262);
  if (!M.has('life-ring-gone')) ring(376, 262);
  ring(486, 262);
  for (let i = 0; i < 12; i++) line(g, 238 + i * 24, 226, 238 + i * 24, 212, '#8a6a4a', 2.5);
  line(g, 232, 212, 516, 212, '#8a6a4a', 3);
  // gangplank + dock
  poly(g, [[250, 322], [330, 322], [300, 356], [214, 356]], '#a97c50');
  for (let i = 0; i < 5; i++) line(g, 244 - i * 7, 330 + i * 6, 322 - i * 6, 330 + i * 6, 'rgba(70,45,25,.5)', 2);
  rect(g, 0, 334, PANEL_W, 86, '#8a6a4a');
  for (let i = 0; i < 4; i++) rect(g, 0, 352 + i * 20, PANEL_W, 3, 'rgba(70,45,25,.45)');
  for (let i = 0; i < 9; i++) rect(g, 30 + i * 62, 334, 3, 86, 'rgba(70,45,25,.3)');
  for (const x of [196, 356, 500]) {
    rect(g, x, 330, 16, 26, '#33415e');
    ell(g, x + 8, 330, 11, 5, '#46536e');
    ropeCoil(g, x + 34, 366);
  }
  // timetable board with its clock
  rect(g, 34, 196, 8, 142, '#5a4230');
  rect(g, 96, 196, 8, 142, '#5a4230');
  rect(g, 22, 150, 96, 84, '#274b7d');
  rect(g, 28, 156, 84, 72, '#f6e7c8');
  circ(g, 70, 182, 19, '#fff6e0');
  g.strokeStyle = '#33415e'; g.lineWidth = 2.5;
  g.beginPath(); g.arc(70, 182, 19, 0, TAU); g.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    circ(g, 70 + Math.cos(a) * 15, 182 + Math.sin(a) * 15, 1.6, '#33415e');
  }
  const hourAng = M.has('clock-late') ? -0.5 : -2.2;
  line(g, 70, 182, 70 + Math.cos(hourAng) * 10, 182 + Math.sin(hourAng) * 10, '#33415e', 3.5);
  line(g, 70, 182, 70, 168, '#c94f4f', 2.5);
  for (let i = 0; i < 3; i++) rect(g, 38, 208 + i * 8, 64 - i * 12, 4, '#8a9ab8');
  poly(g, [[16, 150], [70, 128], [124, 150]], '#8a3b3b');
  // luggage stack and crates
  suitcase(g, 128, 356, 66, 40, M.has('case-teal') ? '#1f9e8e' : '#c94f4f');
  suitcase(g, 140, 324, 54, 34, '#7d5a8e');
  suitcase(g, 420, 362, 60, 36, '#b5761f');
  crate(g, 486, 368, 0.95);
  barrel(g, 452, 330);
  if (M.has('cat-appears')) cat(g, 166, 314, 0.9);
  lampPost(g, 516, 404, !M.has('lamp-off'));
  lampPost(g, 8, 404, true);
  wren(g, 262, 392);
  flowerPot(g, 330, 386, '#e2607a');
}

// ---------------------------------------------------------------- scene 6
function paintObservatory(g, M) {
  sky(g, [[0, '#1d2f52'], [0.55, '#3d5a86'], [0.85, '#e8a37a'], [1, '#e8a37a']]);
  stars(g, 97, 90, 210);
  // the moon: crescent in A, full in B
  circ(g, 492, 64, 30, 'rgba(255,240,200,.25)');
  circ(g, 492, 64, 21, '#f6e7c8');
  if (!M.has('moon-full')) circ(g, 504, 56, 18, '#2a4066');
  else {
    circ(g, 484, 58, 4, '#ddc9a0'); circ(g, 500, 74, 5, '#ddc9a0');
    circ(g, 498, 52, 3, '#ddc9a0');
  }
  if (M.has('bright-star')) {
    circ(g, 116, 78, 16, 'rgba(255,240,200,.35)');
    g.fillStyle = '#fff3d6'; g.beginPath();
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * TAU;
      const rad = i % 2 ? 5 : 15;
      const px = 116 + Math.cos(ang) * rad, py = 78 + Math.sin(ang) * rad;
      if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.closePath(); g.fill();
  }
  cloud(g, 210, 58, 0.85, 'rgba(70,90,130,.85)');
  cloud(g, 392, 110, 0.65, 'rgba(70,90,130,.8)');
  gull(g, 300, 96, 0.9, '#16223c'); gull(g, 150, 130, 0.8, '#16223c');
  // rooftops of the harbour town
  const roofHouse = (x, y, w, h, wall, roof, mask) => {
    rect(g, x, y, w, h, wall);
    poly(g, [[x - 7, y], [x + w / 2, y - 36], [x + w + 7, y]], roof);
    litWindow(g, x + 12, y + 18, 19, 23, mask[0]);
    litWindow(g, x + w - 31, y + 18, 19, 23, mask[1]);
    litWindow(g, x + w / 2 - 9, y + 52, 19, 23, mask[2]);
  };
  roofHouse(6, 286, 104, 134, '#4a5a7d', '#33415e', [true, true, false]);
  roofHouse(122, 306, 96, 114, '#5a4a6e', '#2e3448', [!M.has('window-dark'), true, true]);
  roofHouse(428, 296, 122, 124, '#4a6e7d', '#2e4a52', [true, false, true]);
  // chimneys and smoke
  rect(g, 78, 226, 18, 34, '#6e4a42');
  rect(g, 74, 220, 26, 8, '#54382f');
  if (!M.has('smoke-gone')) {
    circ(g, 90, 206, 8, 'rgba(230,235,245,.8)');
    circ(g, 100, 190, 11, 'rgba(230,235,245,.62)');
    circ(g, 114, 172, 14, 'rgba(230,235,245,.45)');
  }
  rect(g, 492, 240, 18, 32, '#6e4a42');
  rect(g, 488, 234, 26, 8, '#54382f');
  circ(g, 504, 220, 7, 'rgba(230,235,245,.75)');
  circ(g, 514, 205, 10, 'rgba(230,235,245,.55)');
  // the observatory tower and dome
  rect(g, 232, 252, 104, 168, '#8a7a9e');
  for (let r = 0; r < 7; r++) rect(g, 232, 272 + r * 21, 104, 3, 'rgba(50,40,70,.35)');
  litWindow(g, 252, 286, 22, 28, true);
  litWindow(g, 296, 286, 22, 28, false);
  rect(g, 268, 368, 32, 52, '#4a3626');
  circ(g, 292, 394, 3, '#ffd98a');
  rect(g, 224, 238, 120, 16, '#5e4a6e');
  g.fillStyle = '#3d7ea6';
  g.beginPath(); g.arc(284, 240, 62, Math.PI, TAU); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2;
  for (const dx of [-40, -20, 0, 20, 40]) {
    g.beginPath(); g.arc(284, 240, 62, Math.PI, TAU); g.stroke();
    line(g, 284 + dx, 240 - Math.sqrt(Math.max(0, 62 * 62 - dx * dx)), 284 + dx, 240, 'rgba(255,255,255,.25)', 2);
  }
  // dome slit and telescope: raised steeply in A, lowered in B
  poly(g, [[296, 240], [312, 186], [330, 192], [318, 240]], '#16223c');
  const tip = M.has('scope-lowered') ? [372, 168] : [352, 128];
  line(g, 306, 216, tip[0], tip[1], '#d9b26a', 13);
  line(g, 306, 216, tip[0], tip[1], '#8a6a2e', 5);
  circ(g, tip[0], tip[1], 9, '#ffd98a');
  circ(g, 306, 216, 8, '#5e4a6e');
  // weather vane on the side turret
  rect(g, 368, 286, 44, 134, '#6e5a7d');
  poly(g, [[362, 288], [390, 246], [418, 288]], '#33415e');
  litWindow(g, 380, 312, 20, 26, true);
  line(g, 390, 248, 390, 206, '#d9b26a', 3.5);
  const vaneDir = M.has('vane-flipped') ? -1 : 1;
  line(g, 390 - 24 * vaneDir, 216, 390 + 24 * vaneDir, 216, '#ffd98a', 3.5);
  tri(g, 390 + 24 * vaneDir, 216, 390 + 12 * vaneDir, 208, 390 + 12 * vaneDir, 224, '#ffd98a');
  circ(g, 390 - 18 * vaneDir, 216, 6, '#e8a33d');
  circ(g, 390, 204, 4, '#ffd98a');
  // string lights across the rooftops
  const bulbCols = ['#ffd98a', '#e2607a', '#8fd0c4', '#e8a33d'];
  line(g, 30, 268, 232, 252, 'rgba(20,26,44,.8)', 1.8);
  line(g, 336, 252, 536, 276, 'rgba(20,26,44,.8)', 1.8);
  for (let i = 0; i < 9; i++) {
    const t = i / 8, x = 38 + t * 186, y = 268 - t * 16 + Math.sin(t * Math.PI) * 13;
    circ(g, x, y + 6, 9, 'rgba(255,202,106,.3)');
    circ(g, x, y + 6, 4.6, bulbCols[i % 4]);
  }
  for (let i = 0; i < 9; i++) {
    const t = i / 8, x = 344 + t * 184, y = 254 + t * 20 + Math.sin(t * Math.PI) * 13;
    const col = M.has('bulb-violet') && i === 4 ? '#b07fe8' : bulbCols[(i + 1) % 4];
    circ(g, x, y + 6, 10, M.has('bulb-violet') && i === 4 ? 'rgba(176,127,232,.45)' : 'rgba(255,202,106,.3)');
    circ(g, x, y + 6, 4.6, col);
  }
  // rooftop clutter, Wren, and Biscuit
  crate(g, 150, 384, 0.9); barrel(g, 458, 378);
  flowerPot(g, 52, 388, '#e2607a');
  lampPost(g, 214, 416, true);
  wren(g, 330, 404);
  if (!M.has('cat-gone')) cat(g, 176, 296, 0.95);
  else ell(g, 176, 302, 20, 5, 'rgba(0,0,0,.25)');
  for (let i = 0; i < 8; i++) circ(g, 24 + i * 15, 412, 4, i % 2 ? '#8fa5c9' : '#d9b26a');
}

// ---------------------------------------------------------------- catalogue
// x, y, r are the click target in panel space; kind says what sort of change
// it is; label is revealed to the player once found.
export const SCENES = [
  {
    name: 'Lighthouse Steps',
    note: 'Wren lights the lamp as the harbour wakes.',
    paint: paintLighthouse,
    diffs: [
      { id: 'beacon-teal', x: 108, y: 62, r: 34, kind: 'colour', label: 'The beacon burns teal instead of gold' },
      { id: 'flag-gone', x: 122, y: 16, r: 30, kind: 'vanished', label: 'The amber flag vanished from the lamp room' },
      { id: 'extra-gull', x: 300, y: 128, r: 30, kind: 'appeared', label: 'An extra gull swooped in over the cottages' },
      { id: 'window-dark', x: 408, y: 206, r: 30, kind: 'colour', label: 'A cottage window went dark' },
      { id: 'door-green', x: 375, y: 262, r: 34, kind: 'colour', label: 'The blue cottage door turned green' },
      { id: 'cat-gone', x: 286, y: 326, r: 34, kind: 'vanished', label: 'Biscuit slipped away from the steps' },
      { id: 'extra-pot', x: 388, y: 312, r: 32, kind: 'appeared', label: 'A pot of marigolds appeared on the quay' },
      { id: 'sail-stripe', x: 502, y: 346, r: 34, kind: 'colour', label: 'The sailboat gained a red stripe' },
    ],
  },
  {
    name: 'Fish Market Row',
    note: 'Crates, lanterns and the morning catch.',
    paint: paintMarket,
    diffs: [
      { id: 'pennant-white', x: 212, y: 92, r: 30, kind: 'colour', label: 'One bunting pennant turned white' },
      { id: 'sign-crab', x: 93, y: 254, r: 32, kind: 'changed', label: 'The fish sign became a crab sign' },
      { id: 'fish-gone', x: 62, y: 272, r: 34, kind: 'vanished', label: 'The silver fish vanished from their crate' },
      { id: 'awning-teal', x: 280, y: 206, r: 38, kind: 'colour', label: 'The middle awning turned teal' },
      { id: 'lantern-off', x: 498, y: 207, r: 30, kind: 'colour', label: 'The last lantern went out' },
      { id: 'bucket-purple', x: 69, y: 368, r: 32, kind: 'colour', label: 'The green bucket turned purple' },
      { id: 'cat-appears', x: 452, y: 352, r: 34, kind: 'appeared', label: 'Biscuit appeared, hoping for a fish' },
      { id: 'extra-barrel', x: 512, y: 366, r: 34, kind: 'appeared', label: 'An extra barrel rolled into the row' },
    ],
  },
  {
    name: 'Sail Loft & Nets',
    note: 'Canvas, rope and drying nets by the quay.',
    paint: paintSailLoft,
    diffs: [
      { id: 'mast-flag-gone', x: 216, y: 22, r: 30, kind: 'vanished', label: 'The green mast flag vanished' },
      { id: 'shutters-closed', x: 316, y: 170, r: 36, kind: 'changed', label: 'The blue shutters swung closed' },
      { id: 'patch-blue', x: 95, y: 270, r: 34, kind: 'colour', label: 'The sail patch turned blue' },
      { id: 'sail-stripe-new', x: 292, y: 272, r: 36, kind: 'appeared', label: 'A teal stripe appeared on the cream sail' },
      { id: 'lantern-violet', x: 128, y: 232, r: 30, kind: 'colour', label: 'The wall lantern glows violet' },
      { id: 'float-pink', x: 458, y: 242, r: 30, kind: 'colour', label: 'One net float turned pink' },
      { id: 'cat-gone', x: 258, y: 326, r: 34, kind: 'vanished', label: 'Biscuit left his crate perch' },
      { id: 'extra-coil', x: 96, y: 388, r: 34, kind: 'appeared', label: 'A blue rope coil appeared on the quay' },
    ],
  },
  {
    name: 'Tidepool Rocks',
    note: 'Starfish, crabs and glassy pools at low tide.',
    paint: paintTidepool,
    diffs: [
      { id: 'rock-gull-gone', x: 428, y: 218, r: 36, kind: 'vanished', label: 'The gull left its high rock' },
      { id: 'bucket-appears', x: 514, y: 242, r: 34, kind: 'appeared', label: 'A red collecting bucket appeared' },
      { id: 'pool-fish', x: 172, y: 304, r: 40, kind: 'appeared', label: 'Two fish appeared in the clear pool' },
      { id: 'crab-gone', x: 286, y: 320, r: 36, kind: 'vanished', label: 'The big crab scuttled away' },
      { id: 'star-purple', x: 86, y: 368, r: 32, kind: 'colour', label: 'The orange starfish turned purple' },
      { id: 'weed-tall', x: 232, y: 362, r: 36, kind: 'changed', label: 'The seaweed grew much taller' },
      { id: 'anemone-teal', x: 272, y: 382, r: 30, kind: 'colour', label: 'The anemone turned teal' },
      { id: 'extra-shell', x: 452, y: 390, r: 32, kind: 'appeared', label: 'A big blue shell appeared on the rocks' },
    ],
  },
  {
    name: 'Ferry Dock',
    note: 'Luggage, life rings and the sailing clock.',
    paint: paintFerry,
    diffs: [
      { id: 'funnel-stripe', x: 406, y: 126, r: 34, kind: 'colour', label: 'The funnel stripe turned teal' },
      { id: 'stern-flag-gone', x: 538, y: 242, r: 32, kind: 'vanished', label: 'The stern flag vanished' },
      { id: 'clock-late', x: 70, y: 182, r: 32, kind: 'changed', label: 'The sailing clock jumped ahead' },
      { id: 'life-ring-gone', x: 376, y: 262, r: 30, kind: 'vanished', label: 'A life ring vanished from the rail' },
      { id: 'buoy-green', x: 128, y: 296, r: 28, kind: 'colour', label: 'The harbour buoy turned green' },
      { id: 'cat-appears', x: 166, y: 310, r: 34, kind: 'appeared', label: 'Biscuit claimed the luggage stack' },
      { id: 'case-teal', x: 161, y: 376, r: 36, kind: 'colour', label: 'The red suitcase turned teal' },
      { id: 'lamp-off', x: 534, y: 338, r: 32, kind: 'colour', label: 'The dock lamp went out' },
    ],
  },
  {
    name: 'Observatory Roof',
    note: 'Above the rooftops, the last stars fade.',
    paint: paintObservatory,
    diffs: [
      { id: 'bright-star', x: 116, y: 78, r: 32, kind: 'appeared', label: 'A bright new star flared overhead' },
      { id: 'moon-full', x: 492, y: 64, r: 34, kind: 'changed', label: 'The crescent moon became full' },
      { id: 'scope-lowered', x: 340, y: 162, r: 42, kind: 'shifted', label: 'The telescope swung lower' },
      { id: 'smoke-gone', x: 100, y: 190, r: 36, kind: 'vanished', label: 'The chimney smoke vanished' },
      { id: 'vane-flipped', x: 390, y: 216, r: 34, kind: 'shifted', label: 'The weather vane flipped direction' },
      { id: 'window-dark', x: 144, y: 336, r: 30, kind: 'colour', label: 'A rooftop window went dark' },
      { id: 'cat-gone', x: 176, y: 292, r: 34, kind: 'vanished', label: 'Biscuit left the rooftop' },
      { id: 'bulb-violet', x: 436, y: 282, r: 30, kind: 'colour', label: 'One string-light bulb turned violet' },
    ],
  },
];

export function paintScene(g, sceneIndex, mutated) {
  const scene = SCENES[sceneIndex];
  const M = mutated ? new Set(scene.diffs.map((d) => d.id)) : new Set();
  g.save();
  g.beginPath(); g.rect(0, 0, PANEL_W, PANEL_H); g.clip();
  scene.paint(g, M);
  g.restore();
}
