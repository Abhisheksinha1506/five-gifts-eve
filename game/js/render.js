// Five Gifts Eve — canvas renderer.
// A cosy living room on Christmas Eve: snow falling past the window, a
// crackling fireplace with Benji's stocking on the mantel, and a big tree
// that lights up as presents go under it. While wrapping, a wrapping table
// shows paper rolls, bows and the present in progress; in the tree stage
// the wrapped presents wait on the rug; at the end the stocking glows.
// Every control is drawn inside the area game.js reads clicks from. Reads
// the state and draws it; it never changes the rules.
//
// Positions are fractions of the window, as before, because game.js finds
// the swatch, present or stocking under the mouse from window fractions.
(function () {
'use strict';
const D = window.XM_DATA;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const TAU = Math.PI * 2;
const FONT = "Georgia,'Times New Roman',serif";
const INK = '#1e1414';
const MAX_RATIO = 2;
// Click areas from game.js, as window fractions.
const PAPER = i => ({ x0: 0.28 + i * 0.09, x1: 0.28 + i * 0.09 + 0.055, y0: 0.78, y1: 0.86 });
const BOW = i => ({ x0: 0.315 + i * 0.12, x1: 0.315 + i * 0.12 + 0.05, y0: 0.855, y1: 0.895 });
const WRAP_LIVE = { x0: 0.515, x1: 0.54, y0: 0.79, y1: 0.84 };   // the part of game.js's WRAP area not taken by the gold paper
const WAIT = i => ({ x: 0.15 + (i % 3) * 0.07, y: 0.80 - Math.floor(i / 3) * 0.06 });
const STOCKING = { x: 0.77, y: 0.28 };
const TREE = { x: 0.5, base: 0.72, top: 0.2 };
const calmQuery = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
const look = { last: 0 };

/** Kept for game.js; the canvas is sized every frame in draw(). */
function resize() {}

function begin() {
  const ratio = Math.min(MAX_RATIO, window.devicePixelRatio || 1);
  const cw = canvas.clientWidth, ch = canvas.clientHeight;
  const pw = Math.max(1, Math.round(cw * ratio)), ph = Math.max(1, Math.round(ch * ratio));
  if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph; }
  const v = FX.view, now = performance.now() / 1000;
  v.dt = Math.min(0.05, look.last ? now - look.last : 0); look.last = now;
  v.t += v.dt; v.calm = calmQuery.matches;
  v.k = ratio; v.x = 0; v.y = 0; v.w = cw; v.h = ch;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  return { v, cw, ch, k: Math.min(cw / 1280, ch / 760) };
}
const fill = (c, lw) => FX.ink(ctx, c, lw == null ? 2.5 : lw, INK);
const paperOf = id => D.PAPERS.find(p => p.id === id);
const bowOf = id => D.BOWS.find(b => b.id === id);

// ---------- pieces ----------
function snow(x0, y0, w, h, t, n) {
  ctx.fillStyle = 'rgba(255,255,255,.85)';
  for (let i = 0; i < n; i++) {
    const fx = (FX.rnd(i) * w + (FX.view.calm ? 0 : Math.sin(t + i) * 10)) % w, fy = (FX.rnd(i * 3) * h + (FX.view.calm ? 0 : t * (18 + FX.rnd(i * 5) * 22))) % h;
    FX.disc(ctx, x0 + fx, y0 + fy, 1 + FX.rnd(i * 7) * 2); ctx.fill();
  }
}
function present(x, y, s, paperId, bowId, glow) {
  const paper = paperOf(paperId), bow = bowOf(bowId), w = 56 * s, h = 44 * s;
  if (glow) FX.glow(ctx, x, y, 60 * s, '#fff59d', 0.5);
  FX.shadow(ctx, x, y + h / 2 + 3 * s, w * 0.6, 6 * s, 0.35);
  FX.box(ctx, x - w / 2, y - h / 2, w, h, 4 * s); fill(paper ? FX.fade(ctx, x - w / 2, 0, x + w / 2, 0, [paper.color, paper.color, '#00000044']) : '#c8a27a', 2);
  if (!paper) { ctx.strokeStyle = 'rgba(0,0,0,.15)'; ctx.lineWidth = 1; for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x - w / 2, y - h / 2 + i * h / 4); ctx.lineTo(x + w / 2, y - h / 2 + i * h / 4); ctx.stroke(); } }
  if (paper) {
    ctx.fillStyle = 'rgba(255,255,255,.18)'; for (let i = 0; i < 4; i++) { FX.disc(ctx, x - w / 3 + i * w / 4.5, y - h / 4 + (i % 2) * h / 2.5, 3 * s); ctx.fill(); }
    ctx.fillStyle = paper.trim; ctx.fillRect(x - 4 * s, y - h / 2, 8 * s, h); ctx.fillRect(x - w / 2, y - 4 * s, w, 8 * s);
    ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.strokeRect(x - 4 * s, y - h / 2, 8 * s, h); ctx.strokeRect(x - w / 2, y - 4 * s, w, 8 * s);
  }
  if (bow) bowShape(x, y - h / 2 - 3 * s, s, bow);
}
function bowShape(x, y, s, bow) {
  if (bow.id === 'star') { const p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = (i % 2 ? 5 : 12) * s; p.push(x + Math.cos(a) * r, y - 4 * s + Math.sin(a) * r); } FX.poly(ctx, p); fill(bow.color, 2); return; }
  if (bow.id === 'heart') { ctx.beginPath(); ctx.moveTo(x, y + 4 * s); ctx.bezierCurveTo(x - 16 * s, y - 6 * s, x - 6 * s, y - 18 * s, x, y - 8 * s); ctx.bezierCurveTo(x + 6 * s, y - 18 * s, x + 16 * s, y - 6 * s, x, y + 4 * s); fill(bow.color, 2); return; }
  ctx.strokeStyle = INK; ctx.lineWidth = 5 * s; for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; ctx.beginPath(); ctx.moveTo(x - Math.cos(a) * 11 * s, y - 5 * s - Math.sin(a) * 11 * s); ctx.lineTo(x + Math.cos(a) * 11 * s, y - 5 * s + Math.sin(a) * 11 * s); ctx.stroke(); }
  ctx.strokeStyle = bow.color; ctx.lineWidth = 2.5 * s; ctx.stroke();
  for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; ctx.beginPath(); ctx.moveTo(x - Math.cos(a) * 11 * s, y - 5 * s - Math.sin(a) * 11 * s); ctx.lineTo(x + Math.cos(a) * 11 * s, y - 5 * s + Math.sin(a) * 11 * s); ctx.stroke(); }
}
function benji(x, y, s, t, happy) {
  const bob = FX.view.calm ? 0 : Math.sin(t * 2.5) * 2 * s;
  ctx.save(); ctx.translate(x, y + bob); ctx.scale(s, s);
  FX.shadow(ctx, 0, 54, 26, 6, 0.35);
  for (const d of [-1, 1]) { FX.box(ctx, d * 8 - 5, 24, 10, 28, 4); fill('#37474f', 2); }
  FX.box(ctx, -18, -14, 36, 42, 12); fill(FX.fade(ctx, 0, -14, 0, 28, ['#43a047', '#2e7d32']));                // jumper
  ctx.fillStyle = '#fafafa'; for (let i = 0; i < 4; i++) FX.text(ctx, '❄', -12 + i * 8, 10, { size: 7, weight: 900, font: FONT, color: '#fafafa' });
  for (const d of [-1, 1]) { const up = happy ? -0.9 : 0.2; ctx.save(); ctx.translate(d * 18, -8); ctx.rotate(d * up); FX.box(ctx, -5, 0, 10, 28, 5); fill('#43a047', 2); FX.disc(ctx, 0, 30, 5); fill('#f1c9a5', 1.8); ctx.restore(); }
  FX.disc(ctx, 0, -30, 17); fill('#f1c9a5');
  for (const d of [-1, 1]) { FX.disc(ctx, d * 6, -31, 2.2, happy ? 1.2 : 2.6); ctx.fillStyle = INK; ctx.fill(); }
  ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, -25, happy ? 6 : 4, 0.2, Math.PI - 0.2); ctx.stroke();
  ctx.fillStyle = 'rgba(229,115,115,.5)'; FX.disc(ctx, -11, -25, 3, 2); ctx.fill(); FX.disc(ctx, 11, -25, 3, 2); ctx.fill();
  FX.poly(ctx, [-17, -38, 17, -38, 8, -62, 22, -56]); fill('#c62828');                                                   // santa hat
  FX.box(ctx, -19, -42, 38, 8, 4); fill('#fafafa', 2); FX.disc(ctx, 23, -55, 5); fill('#fafafa', 2);
  ctx.restore();
}

// ---------- the room ----------
function room(s, cw, ch, k, t) {
  ctx.fillStyle = FX.fade(ctx, 0, 0, 0, ch * 0.62, ['#7a2e22', '#8e3a2a']); ctx.fillRect(0, 0, cw, ch * 0.62);   // wallpaper
  ctx.strokeStyle = 'rgba(255,214,160,.08)'; ctx.lineWidth = 6 * k;
  for (let x = 0; x < cw; x += 40 * k) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, ch * 0.62); ctx.stroke(); }
  ctx.fillStyle = '#4a2418'; ctx.fillRect(0, ch * 0.55, cw, ch * 0.07);                                         // wainscot
  ctx.fillStyle = '#6a3424'; ctx.fillRect(0, ch * 0.55, cw, 4);
  ctx.fillStyle = FX.fade(ctx, 0, ch * 0.62, 0, ch, ['#7a4a2a', '#5a3418']); ctx.fillRect(0, ch * 0.62, cw, ch * 0.38);   // floor
  ctx.strokeStyle = 'rgba(0,0,0,.2)'; ctx.lineWidth = 1.5;
  for (let i = 1; i < 8; i++) { const y = ch * 0.62 + (ch * 0.38) * (i / 8) ** 1.3; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(cw, y); ctx.stroke(); }
  FX.disc(ctx, cw * 0.5, ch * 0.8, cw * 0.36, ch * 0.12); fill('#8e2a2a', 3);                                    // big rug
  ctx.strokeStyle = '#d4a637'; ctx.lineWidth = 2; FX.disc(ctx, cw * 0.5, ch * 0.8, cw * 0.32, ch * 0.1); ctx.stroke();
  // window
  const wx = cw * 0.06, wy = ch * 0.12, ww = cw * 0.2, wh = ch * 0.34;
  FX.box(ctx, wx - 10, wy - 10, ww + 20, wh + 20, 6); fill('#f3e5d0');
  ctx.save(); FX.box(ctx, wx, wy, ww, wh, 3); ctx.clip();
  ctx.fillStyle = FX.fade(ctx, 0, wy, 0, wy + wh, ['#0f1a3a', '#2a3a6a']); ctx.fillRect(wx, wy, ww, wh);
  FX.disc(ctx, wx + ww * 0.75, wy + wh * 0.2, 14 * k); ctx.fillStyle = '#fffde7'; ctx.fill();
  ctx.fillStyle = '#eef4fb'; FX.disc(ctx, wx + ww * 0.3, wy + wh * 1.05, ww * 0.7, wh * 0.25); ctx.fill(); FX.disc(ctx, wx + ww * 0.9, wy + wh * 1.1, ww * 0.5, wh * 0.25); ctx.fill();
  for (let i = 0; i < 4; i++) { const px = wx + ww * (0.15 + i * 0.22); FX.poly(ctx, [px, wy + wh * 0.62, px + 12 * k, wy + wh * 0.86, px - 12 * k, wy + wh * 0.86]); ctx.fillStyle = '#1b3a2a'; ctx.fill(); }
  snow(wx, wy, ww, wh, t, 40);
  ctx.restore();
  ctx.strokeStyle = '#f3e5d0'; ctx.lineWidth = 6 * k; ctx.beginPath(); ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh); ctx.moveTo(wx, wy + wh / 2); ctx.lineTo(wx + ww, wy + wh / 2); ctx.stroke();
  ctx.fillStyle = '#c62828'; FX.box(ctx, wx - 16, wy - 18, ww + 32, 14, 6); ctx.fill();                       // garland over the window
  for (let i = 0; i < 8; i++) { FX.disc(ctx, wx + i * ww / 7, wy - 4, 5 * k); fill(['#ffd54f', '#42a5f5', '#66bb6a'][i % 3], 1.5); }
  // fireplace
  const fx = cw * 0.66, fw = cw * 0.22, mantel = ch * 0.21;
  FX.box(ctx, fx, mantel + 10, fw, ch * 0.62 - mantel - 10, 4); fill(FX.fade(ctx, fx, 0, fx + fw, 0, ['#8d6e63', '#a1887f', '#8d6e63']));
  ctx.strokeStyle = 'rgba(0,0,0,.18)'; ctx.lineWidth = 2;
  for (let y = mantel + 24; y < ch * 0.62; y += 18 * k) { ctx.beginPath(); ctx.moveTo(fx, y); ctx.lineTo(fx + fw, y); ctx.stroke(); }
  FX.box(ctx, fx - 14, mantel, fw + 28, 16, 4); fill('#5d4037');
  const ox = fx + fw * 0.2, ow = fw * 0.6, oy = ch * 0.38;
  FX.box(ctx, ox, oy, ow, ch * 0.62 - oy, 8); fill('#1a0f0a');
  const fl = FX.view.calm ? 0 : Math.sin(t * 9) * 0.15;
  FX.glow(ctx, ox + ow / 2, ch * 0.58, ow * 0.8, '#ff9800', 0.6 + fl);
  for (let i = 0; i < 5; i++) { const x = ox + ow * (0.2 + i * 0.15), h = ch * (0.1 + FX.rnd(i) * 0.06) * (1 + (FX.view.calm ? 0 : Math.sin(t * 10 + i * 2) * 0.15)); FX.poly(ctx, [x - 14 * k, ch * 0.6, x, ch * 0.6 - h, x + 14 * k, ch * 0.6]); ctx.fillStyle = i % 2 ? '#ffb300' : '#ff7043'; ctx.fill(); }
  FX.box(ctx, ox + ow * 0.15, ch * 0.585, ow * 0.7, 10 * k, 4); fill('#4e342e', 2);
  for (const dx of [0.08, 0.92]) { FX.box(ctx, fx + fw * dx - 6, mantel - 34 * k, 12, 34 * k, 3); fill('#fafafa', 2); FX.glow(ctx, fx + fw * dx, mantel - 42 * k, 16 * k, '#ffb300', 0.6); }
  // stocking (the deliver target)
  const sx = cw * STOCKING.x, sy = ch * STOCKING.y, ready = s && s.stage === 'deliver';
  if (ready) FX.glow(ctx, sx, sy, 70 * k + (FX.view.calm ? 0 : Math.sin(t * 4) * 8), '#fff59d', 0.7);
  ctx.save(); ctx.translate(sx, sy); ctx.scale(k, k);
  FX.poly(ctx, [-16, -34, 16, -34, 16, 12, 30, 24, 28, 38, 0, 38, -16, 24]); fill('#c62828', 3);
  FX.box(ctx, -20, -42, 40, 14, 5); fill('#fafafa', 2.5);
  FX.text(ctx, 'BENJI', 0, -31, { size: 9, weight: 900, font: FONT, color: '#c62828' });
  if (ready || (s && s.scene === 'ending')) { for (const [dx, c] of [[-8, '#ffd54f'], [6, '#42a5f5']]) { FX.box(ctx, dx - 6, -56, 12, 14, 2); fill(c, 2); } }
  ctx.restore();
}
function tree(s, cw, ch, k, t) {
  const tx = cw * TREE.x, base = ch * TREE.base, top = ch * TREE.top, h = base - top;
  const lit = s ? Object.keys(s.placed || {}).length / D.TOTAL_PRESENDS : 1, sw = Math.min(h, cw * 0.55);   // width scale, narrower on phones
  FX.box(ctx, tx - 14 * k, base - 20 * k, 28 * k, 34 * k, 4); fill('#6d4c41');
  FX.box(ctx, tx - 34 * k, base + 6 * k, 68 * k, 26 * k, 6); fill('#c62828');                                    // tree pot
  for (let i = 0; i < 4; i++) {
    const f = i / 4, w = sw * (0.32 + f * 0.26), yTop = top + h * f * 0.72, yBot = yTop + h * 0.36;
    FX.poly(ctx, [tx, yTop, tx + w, yBot, tx + w * 0.6, yBot - 8 * k, tx + w * 0.3, yBot + 6 * k, tx, yBot - 6 * k, tx - w * 0.3, yBot + 6 * k, tx - w * 0.6, yBot - 8 * k, tx - w, yBot]);
    fill(FX.fade(ctx, tx - w, 0, tx + w, 0, ['#1b5e20', '#2e7d32', '#1b5e20']));
    ctx.fillStyle = 'rgba(255,255,255,.55)'; FX.poly(ctx, [tx, yTop + 4 * k, tx + w * 0.35, yTop + h * 0.16, tx - w * 0.35, yTop + h * 0.16]); ctx.fill();
  }
  ctx.strokeStyle = '#ffd54f'; ctx.lineWidth = 2.5 * k;                                                           // tinsel
  for (let i = 0; i < 3; i++) { const y = top + h * (0.3 + i * 0.2), w = sw * (0.25 + i * 0.12); ctx.beginPath(); ctx.moveTo(tx - w, y); ctx.quadraticCurveTo(tx, y + 24 * k, tx + w, y - 6 * k); ctx.stroke(); }
  const cols = ['#ff5252', '#ffd54f', '#40c4ff', '#69f0ae', '#e040fb'];
  for (let i = 0; i < 24; i++) {
    const f = (i + 1) / 25, y = top + h * (0.12 + f * 0.78), w = sw * (0.08 + f * 0.48), x = tx + Math.sin(i * 2.4) * w * 0.85;
    const on = FX.rnd(i) < 0.35 + lit * 0.65, tw = FX.view.calm ? 1 : 0.6 + 0.4 * Math.sin(t * 4 + i);
    if (on) FX.glow(ctx, x, y, 12 * k, cols[i % 5], 0.6 * tw);
    FX.disc(ctx, x, y, (i % 3 ? 5 : 7) * k); fill(on ? cols[i % 5] : '#555', 1.5);
  }
  const star = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = (i % 2 ? 9 : 22) * k; star.push(tx + Math.cos(a) * r, top - 6 * k + Math.sin(a) * r); }
  FX.glow(ctx, tx, top - 6 * k, 50 * k, '#fff59d', 0.4 + lit * 0.4); FX.poly(ctx, star); fill('#ffd54f', 2.5);
}

// ---------- stages ----------
function wrapTable(s, cw, ch, k, t) {
  FX.box(ctx, cw * 0.24, ch * 0.745, cw * 0.52, ch * 0.18, 14); fill(FX.fade(ctx, 0, ch * 0.745, 0, ch * 0.925, ['#8d6e4a', '#6d4c2a']), 3);
  ctx.fillStyle = 'rgba(255,255,255,.1)'; ctx.fillRect(cw * 0.24 + 10, ch * 0.745 + 6, cw * 0.52 - 20, 4);
  const cur = s.current || {};
  D.PAPERS.forEach((p, i) => {
    const z = PAPER(i), x = z.x0 * cw, w = (z.x1 - z.x0) * cw, y = ch * 0.785, h = ch * 0.06, sel = cur.paper === p.id;
    if (sel) FX.glow(ctx, x + w / 2, y + h / 2, w, '#fff59d', 0.6);
    FX.box(ctx, x, y, w, h, 6); fill(FX.fade(ctx, x, 0, x + w, 0, [p.color, p.trim, p.color]), sel ? 3.5 : 2.5);
    ctx.strokeStyle = p.trim; ctx.lineWidth = 2; for (let j = 1; j < 3; j++) { ctx.beginPath(); ctx.moveTo(x + 4, y + h * j / 3); ctx.lineTo(x + w - 4, y + h * j / 3); ctx.stroke(); }
    if (sel) { ctx.strokeStyle = '#fff59d'; ctx.lineWidth = 3; FX.box(ctx, x - 4, y - 4, w + 8, h + 8, 8); ctx.stroke(); }
  });
  D.BOWS.forEach((b, i) => {
    const z = BOW(i), x = (z.x0 + z.x1) / 2 * cw, y = ch * 0.886, sel = cur.bow === b.id, can = !!cur.paper;
    ctx.globalAlpha = can ? 1 : 0.4;
    FX.box(ctx, z.x0 * cw, ch * 0.862, (z.x1 - z.x0) * cw, ch * 0.03, 8); fill(sel ? '#fff59d' : 'rgba(30,20,20,.5)', 1.5);
    bowShape(x, y + 2 * k, Math.max(0.55, 0.75 * k), b);
    ctx.globalAlpha = 1;
  });
  const ready = cur.paper && cur.bow, z = WRAP_LIVE;
  const wx = z.x0 * cw, wy = z.y0 * ch, ww = (z.x1 - z.x0) * cw, wh = (z.y1 - z.y0) * ch;
  if (ready && !FX.view.calm) FX.glow(ctx, wx + ww / 2, wy + wh / 2, 40 * k, '#69f0ae', 0.5 + Math.sin(t * 5) * 0.2);
  FX.box(ctx, wx, wy, ww, wh, 6); fill(ready ? '#43a047' : '#5d6a5d', 2.5);
  FX.text(ctx, '✓', wx + ww / 2, wy + wh * 0.68, { size: Math.min(ww, wh) * 0.7, weight: 900, font: FONT, color: '#fff' });
  FX.text(ctx, 'WRAP', wx + ww / 2, wy - 6, { size: 11, weight: 900, font: FONT, color: ready ? '#b9f6ca' : '#c8b8a0', line: INK, width: 3 });
  present(cw * 0.5, ch * 0.66, 1.5 * k, cur.paper, cur.bow, ready);                                                // present on the table
  FX.text(ctx, !cur.paper ? 'Pick a paper' : !cur.bow ? 'Now pick a bow' : 'Press ✓ to wrap!', cw * 0.5, ch * 0.735, { size: 15, weight: 700, font: FONT, color: '#fff3e0', line: INK, width: 4 });
}
function treeStage(s, cw, ch, k, t) {
  s.presents.forEach((p, i) => {
    if (s.placed[i]) return;
    const w = WAIT(i), x = w.x * cw, y = w.y * ch;
    FX.glow(ctx, x, y, 34 * k, '#fff59d', FX.view.calm ? 0.3 : 0.25 + Math.sin(t * 4 + i) * 0.12);
    present(x, y + 6 * k, 0.9 * k, p.paper, p.bow, false);
  });
  if (s.presents.some((p, i) => !s.placed[i])) FX.text(ctx, 'Click a present to put it under the tree', Math.max(cw * 0.22, Math.min(170, cw / 2)), ch * 0.92, { size: 15, weight: 700, font: FONT, color: '#fff3e0', line: INK, width: 4 });
}
function underTree(s, cw, ch, k) {
  s.presents.forEach((p, i) => {
    if (!s.placed[i]) return;
    const x = cw * TREE.x + (i - (s.presents.length - 1) / 2) * 62 * k, y = ch * TREE.base + 10 * k + (i % 2) * 10 * k;
    present(x, y, 0.95 * k, p.paper, p.bow, false);
  });
}
function hud(s, cw, ch, k) {
  const w = Math.min(420, Math.max(cw * 0.4, cw - 24)), x = cw / 2 - w / 2;
  FX.box(ctx, x, 12, w, 36, 18); fill('rgba(30,15,15,.85)', 2); ctx.strokeStyle = '#d4a637'; ctx.lineWidth = 2; ctx.stroke();
  FX.text(ctx, '♥', x + 20, 37, { size: 18, weight: 900, font: FONT, color: '#ff8a80' });
  FX.bar(ctx, x + 38, 22, w - 130, 14, Math.min(1, s.joy / 150), ['#ffab40', '#e65100']);
  FX.text(ctx, `Cheer ${s.joy}`, x + w - 46, 35, { size: 14, weight: 700, font: FONT, color: '#ffe0b2' });
  const steps = [['wrap', 'Wrap'], ['tree', 'Tree'], ['deliver', 'Stocking']], cur = steps.findIndex(st => st[0] === s.stage);
  const narrow = cw < 900, sy = narrow ? 54 : 0;                    // phones: stage chips go on a second row
  steps.forEach(([id, name], i) => {
    const bx = narrow ? cw / 2 - 138 + i * 96 : cw - 300 + i * 96, on = i === cur, done = i < cur || s.stage === 'done';
    FX.box(ctx, bx, 14 + sy, 88, 30, 15); fill(on ? '#ffd54f' : done ? '#43a047' : 'rgba(30,15,15,.8)', 2);
    FX.text(ctx, (done ? '✓ ' : '') + name, bx + 44, 34 + sy, { size: 13, weight: 700, font: FONT, color: on ? INK : '#fff3e0' });
  });
  for (let i = 0; i < D.TOTAL_PRESENDS; i++) { const got = i < s.presents.length; FX.box(ctx, narrow ? cw / 2 - 75 + i * 30 : 16 + i * 30, narrow ? 104 : 16, 24, 22, 4); fill(got ? paperOf(s.presents[i].paper).color : 'rgba(255,255,255,.08)', 2); }
  if (s.messageT > 0) {
    ctx.globalAlpha = Math.min(1, s.messageT);
    ctx.font = `italic 700 18px ${FONT}`; const mw = Math.min(cw - 30, ctx.measureText(s.message).width + 44);
    const my = Math.max(ch * 0.08, narrow ? 136 : 0);
    FX.box(ctx, cw / 2 - mw / 2, my, mw, 38, 19); fill('rgba(30,15,15,.88)', 2);
    FX.text(ctx, s.message, cw / 2, my + 25, { size: 18, weight: 700, font: FONT, color: '#ffe97a', fit: mw - 24 });
    ctx.globalAlpha = 1;
  }
  if (s.stage === 'deliver') FX.text(ctx, 'Click the stocking on the mantel', cw * STOCKING.x, ch * 0.4 - 30 * k, { size: 15, weight: 700, font: FONT, color: '#fff59d', line: INK, width: 4 });
}
function card(cw, ch, title, lines, prompt, t, color) {
  const w = Math.min(600, cw - 30), x = cw / 2 - w / 2, y = ch * 0.16, h = 110 + lines.length * 28;
  FX.box(ctx, x, y, w, h, 18); fill('rgba(30,15,15,.9)', 3); ctx.strokeStyle = '#d4a637'; ctx.lineWidth = 2; FX.box(ctx, x + 8, y + 8, w - 16, h - 16, 12); ctx.stroke();
  FX.text(ctx, title, cw / 2, y + 58, { size: Math.min(48, w / 11), weight: 700, font: FONT, color, line: INK, width: 6, fit: w - 40 });
  lines.forEach((l, i) => FX.text(ctx, l, cw / 2, y + 92 + i * 26, { size: 16, weight: 400, font: FONT, color: '#f3e5d0', fit: w - 40 }));
  ctx.globalAlpha = FX.view.calm ? 1 : 0.65 + Math.sin(t * 3) * 0.35;
  FX.text(ctx, prompt, cw / 2, y + h - 18, { size: 16, weight: 700, font: FONT, color: '#ffe082' });
  ctx.globalAlpha = 1;
}

function draw(s) {
  const { v, cw, ch, k } = begin(), t = v.t;
  if (s.scene === 'title') {
    room(null, cw, ch, k, t); tree(null, cw, ch, k, t);
    for (let i = 0; i < 5; i++) present(cw * (0.4 + i * 0.05), ch * 0.76 + (i % 2) * 10 * k, 0.9 * k, D.PAPERS[i % 4].id, D.BOWS[i % 3].id, false);
    benji(cw * 0.3, ch * 0.7, 1.4 * k, t, false);
    ctx.fillStyle = 'rgba(10,5,5,.3)'; ctx.fillRect(0, 0, cw, ch);
    card(cw, ch, 'Five Gifts Eve', ['Five presents before midnight', 'Wrap 5 presents, trim the tree, fill the stocking'], 'Click or press Enter to start', t, '#ffd54f');
    return;
  }
  if (s.scene === 'ending') {
    room(s, cw, ch, k, t); tree(s, cw, ch, k, t); underTree(s, cw, ch, k);
    benji(cw * 0.62, ch * 0.7, 1.5 * k, t, true);
    if (!FX.view.calm) snow(0, 0, cw, ch, t, 60);
    card(cw, ch, 'Merry Christmas!', [`Benji wakes up to five presents and a full stocking.`, `Cheer ${s.joy}`], 'Click or press Enter to play again', t, '#ffd54f');
    return;
  }
  room(s, cw, ch, k, t);
  tree(s, cw, ch, k, t);
  underTree(s, cw, ch, k);
  benji(cw * 0.93, ch * 0.66, 1.2 * k, t, s.stage !== 'wrap');
  if (s.stage === 'wrap') wrapTable(s, cw, ch, k, t);
  if (s.stage === 'tree') treeStage(s, cw, ch, k, t);
  FX.vignette(ctx, 0.35);
  hud(s, cw, ch, k);
}

window.XM_RENDER = { draw, resize };
})();
