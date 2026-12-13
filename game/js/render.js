// Five Gifts Eve — canvas renderer.
// Cozy Christmas room: snowy window, fireplace glow, wrapped-table
// palette, tiered tree with lights/ornaments, Benji the elf,
// styled joy meter and stage prompts.
(function () {
'use strict';
const D = window.XM_DATA;
const FX = window.FX;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
let T = 0;

function resize() {
  canvas.width = canvas.clientWidth * devicePixelRatio;
  canvas.height = canvas.clientHeight * devicePixelRatio;
}
window.addEventListener('resize', resize);

function rr(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function txt(str, x, y, size, color, align, font) {
  ctx.fillStyle = color; ctx.font = font || `${size}px monospace`;
  ctx.textAlign = align || 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function draw(s) {
  T += 1 / 60;
  const W = canvas.width, H = canvas.height;
  // night sky
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#0a1a38'); g.addColorStop(0.55, '#16304f'); g.addColorStop(1, '#0c1424');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // stars
  for (let i = 0; i < 80; i++) {
    const sx = ((i * 137.5) % W), sy = ((i * 89.3) % (H * 0.55));
    const tw = 0.4 + 0.6 * Math.abs(Math.sin(s.t * 2 + i));
    ctx.globalAlpha = tw * 0.8;
    ctx.fillStyle = '#fff';
    ctx.fillRect(sx, sy, i % 7 === 0 ? 2.5 : 1.5, i % 7 === 0 ? 2.5 : 1.5);
  }
  ctx.globalAlpha = 1;
  // moon with glow
  FX && FX.glow && FX.glow(ctx, W * 0.85, H * 0.12, 70, '#f5f0d8', 0.35);
  ctx.fillStyle = '#f5f0d8';
  ctx.beginPath(); ctx.arc(W * 0.85, H * 0.12, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(200,190,160,0.6)';
  ctx.beginPath(); ctx.arc(W * 0.87, H * 0.10, 6, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(W * 0.83, H * 0.15, 4, 0, 7); ctx.fill();
  // snow ground outside
  ctx.fillStyle = '#e8f0f8'; ctx.fillRect(0, H * 0.9, W, H * 0.1);

  if (s.scene === 'title') { drawTitle(W, H); return; }

  drawRoom(s, W, H);
  drawHUD(s, W, H);
}

// ---------- room ----------
function drawRoom(s, W, H) {
  const wallTop = H * 0.12, wallBot = H * 0.78, wallL = W * 0.06, wallR = W * 0.94;
  // wallpaper with subtle stripes + wainscot
  const wg = ctx.createLinearGradient(0, wallTop, 0, wallBot);
  wg.addColorStop(0, '#6e3226'); wg.addColorStop(1, '#57271b');
  ctx.fillStyle = wg; ctx.fillRect(wallL, wallTop, wallR - wallL, wallBot - wallTop);
  ctx.save(); ctx.beginPath(); ctx.rect(wallL, wallTop, wallR - wallL, wallBot - wallTop); ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,0.03)';
  for (let x = wallL; x < wallR; x += 36) ctx.fillRect(x, wallTop, 14, wallBot - wallTop);
  // snowflake-ish dots
  ctx.fillStyle = 'rgba(255,220,200,0.05)';
  for (let i = 0; i < 20; i++) {
    ctx.beginPath(); ctx.arc(wallL + ((i * 97) % (wallR - wallL)), wallTop + ((i * 53) % (wallBot - wallTop)), 2.5, 0, 7); ctx.fill();
  }
  ctx.restore();
  // wainscot rail
  ctx.fillStyle = '#3a1a12'; ctx.fillRect(wallL, wallBot - 26, wallR - wallL, 8);
  ctx.fillStyle = '#2a120c'; ctx.fillRect(wallL, wallBot - 18, wallR - wallL, wallBot - wallTop - (wallBot - 18 - wallTop) > 0 ? 0 : 0);
  ctx.fillStyle = '#2a120c'; ctx.fillRect(wallL, wallBot - 18, wallR - wallL, 18);
  ctx.fillStyle = '#1c0c08'; ctx.fillRect(wallL, wallBot - 4, wallR - wallL, 4);
  // floor
  const fg = ctx.createLinearGradient(0, wallBot, 0, H);
  fg.addColorStop(0, '#7a5230'); fg.addColorStop(1, '#4a2e18');
  ctx.fillStyle = fg; ctx.fillRect(0, wallBot, W, H - wallBot);
  ctx.strokeStyle = 'rgba(0,0,0,0.15)'; ctx.lineWidth = 1;
  for (let x = 0; x < W; x += 60) { ctx.beginPath(); ctx.moveTo(x, wallBot); ctx.lineTo(x - 30, H); ctx.stroke(); }
  for (let y = wallBot; y < H; y += 22) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  // round rug
  ctx.fillStyle = '#8e2f3c'; ctx.beginPath(); ctx.ellipse(W * 0.5, H * 0.88, W * 0.22, H * 0.05, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#d4af37'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(W * 0.5, H * 0.88, W * 0.2, H * 0.042, 0, 0, 7); ctx.stroke();

  // window with night view (left)
  const wx = W * 0.1, wy = H * 0.2, ww = W * 0.2, wh = H * 0.42;
  ctx.fillStyle = '#0d1f3a'; ctx.fillRect(wx, wy, ww, wh);
  // snow outside window
  ctx.fillStyle = '#cfe0f0'; ctx.fillRect(wx, wy + wh * 0.6, ww, wh * 0.4);
  ctx.fillStyle = '#fff';
  for (let i = 0; i < 14; i++) {
    const sx = wx + ((i * 47) % ww), sy = wy + ((i * 31 + s.t * 20) % wh);
    ctx.globalAlpha = 0.4 + 0.4 * Math.sin(s.t * 3 + i);
    ctx.fillRect(sx, sy, 2, 2);
  }
  ctx.globalAlpha = 1;
  // moon in window
  ctx.fillStyle = '#f5f0d8'; ctx.beginPath(); ctx.arc(wx + ww * 0.7, wy + wh * 0.25, 10, 0, 7); ctx.fill();
  // frame + mullions
  ctx.strokeStyle = '#3a1f14'; ctx.lineWidth = 6; ctx.strokeRect(wx, wy, ww, wh);
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(wx, wy + wh / 2); ctx.lineTo(wx + ww, wy + wh / 2); ctx.stroke();
  // sill + curtains
  ctx.fillStyle = '#8e2f3c'; ctx.fillRect(wx - 8, wy + wh, ww + 16, 10);
  ctx.fillStyle = '#a03a48';
  ctx.beginPath(); ctx.moveTo(wx - 14, wy - 10); ctx.quadraticCurveTo(wx - 6, wy + wh * 0.4, wx - 10, wy + wh + 6); ctx.lineTo(wx + 2, wy + wh + 6); ctx.quadraticCurveTo(wx + 4, wy + wh * 0.3, wx + 10, wy - 10); ctx.fill();
  ctx.beginPath(); ctx.moveTo(wx + ww + 14, wy - 10); ctx.quadraticCurveTo(wx + ww + 6, wy + wh * 0.4, wx + ww + 10, wy + wh + 6); ctx.lineTo(wx + ww - 2, wy + wh + 6); ctx.quadraticCurveTo(wx + ww - 4, wy + wh * 0.3, wx + ww - 10, wy - 10); ctx.fill();

  // fireplace (right) — brick, firebox, animated flames
  const fx = W * 0.74, fy = H * 0.36, fw = W * 0.2, fh = H * 0.42;
  ctx.fillStyle = '#4a3a34'; rr(fx - 10, fy - 12, fw + 20, fh + 14, 6); ctx.fill();
  ctx.strokeStyle = '#2a1f1a'; ctx.lineWidth = 2; rr(fx - 10, fy - 12, fw + 20, fh + 14, 6); ctx.stroke();
  // brick lines
  ctx.strokeStyle = 'rgba(0,0,0,0.15)'; ctx.lineWidth = 1;
  for (let y = fy - 4; y < fy + fh; y += 14) { ctx.beginPath(); ctx.moveTo(fx - 6, y); ctx.lineTo(fx + fw + 6, y); ctx.stroke(); }
  // firebox
  ctx.fillStyle = '#1a0f0a'; rr(fx + fw * 0.15, fy + fh * 0.3, fw * 0.7, fh * 0.7, 6); ctx.fill();
  // flames
  const fl = 1 + Math.sin(s.t * 9) * 0.18 + Math.sin(s.t * 23) * 0.08;
  FX && FX.glow && FX.glow(ctx, fx + fw / 2, fy + fh * 0.75, 90, '#ff8a3c', 0.35);
  const flameCols = ['#ff5252', '#ff8a3c', '#ffb347', '#ffe97a'];
  for (let i = 0; i < 4; i++) {
    const fx0 = fx + fw * (0.3 + i * 0.13);
    const fh2 = (fh * 0.5) * fl * (1 - Math.abs(i - 1.5) * 0.18);
    const fg = ctx.createLinearGradient(0, fy + fh * 0.85, 0, fy + fh * 0.85 - fh2);
    fg.addColorStop(0, flameCols[i]); fg.addColorStop(1, 'rgba(255,200,80,0.1)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.moveTo(fx0 - 12, fy + fh * 0.85);
    ctx.quadraticCurveTo(fx0 - 14 + Math.sin(s.t * 12 + i) * 5, fy + fh * 0.85 - fh2 * 0.6, fx0, fy + fh * 0.85 - fh2);
    ctx.quadraticCurveTo(fx0 + 14 + Math.cos(s.t * 10 + i) * 5, fy + fh * 0.85 - fh2 * 0.6, fx0 + 12, fy + fh * 0.85);
    ctx.fill();
  }
  // logs
  ctx.fillStyle = '#4e342e';
  ctx.save(); ctx.translate(fx + fw / 2, fy + fh * 0.88); ctx.rotate(-0.2);
  ctx.fillRect(-30, -5, 60, 10); ctx.restore();
  ctx.save(); ctx.translate(fx + fw / 2, fy + fh * 0.92); ctx.rotate(0.15);
  ctx.fillRect(-26, -4, 52, 9); ctx.restore();
  // mantel + stockings
  ctx.fillStyle = '#6a4a2a'; rr(fx - 16, fy - 26, fw + 32, 14, 4); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.1)'; ctx.fillRect(fx - 16, fy - 26, fw + 32, 4);
  if (s.stage === 'deliver' || s.stage === 'done') {
    // Benji's stocking
    const sx = fx + fw * 0.55;
    ctx.fillStyle = '#c0392b';
    ctx.beginPath();
    ctx.moveTo(sx - 10, fy - 26);
    ctx.quadraticCurveTo(sx - 16, fy - 44, sx - 4, fy - 52);
    ctx.lineTo(sx + 8, fy - 46);
    ctx.lineTo(sx + 12, fy - 30); ctx.lineTo(sx - 10, fy - 26);
    ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 8px monospace'; ctx.textAlign = 'center';
    ctx.fillText('BENJI', sx - 2, fy - 42);
    ctx.fillStyle = '#fff'; ctx.fillRect(sx - 12, fy - 30, 26, 6);
    FX && FX.glow && FX.glow(ctx, sx, fy - 40, 20, '#ff8a3c', 0.3);
  }

  // wrapping table (center)
  const tx = W * 0.3, ty = H * 0.68, tw = W * 0.42, th = H * 0.045;
  ctx.fillStyle = '#8e5c33'; rr(tx, ty, tw, th, 4); ctx.fill();
  const tg2 = ctx.createLinearGradient(0, ty, 0, ty + th);
  tg2.addColorStop(0, 'rgba(255,255,255,0.15)'); tg2.addColorStop(1, 'rgba(0,0,0,0.2)');
  ctx.fillStyle = tg2; rr(tx, ty, tw, th, 4); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 1.5; rr(tx, ty, tw, th, 4); ctx.stroke();
  // tablecloth edge
  ctx.fillStyle = '#f0e6d2'; ctx.fillRect(tx + 6, ty + th - 2, tw - 12, 8);
  // legs
  ctx.fillStyle = '#5a3a20';
  ctx.fillRect(tx + 14, ty + th, 10, H * 0.12);
  ctx.fillRect(tx + tw - 24, ty + th, 10, H * 0.12);
  // gift box on table + tape + scissors
  ctx.fillStyle = '#a0522d'; rr(tx + tw * 0.42, ty - 34, 52, 34, 4); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fillRect(tx + tw * 0.42, ty - 34, 52, 8);
  ctx.fillStyle = '#d4af37'; ctx.fillRect(tx + tw * 0.42 + 22, ty - 34, 8, 34); ctx.fillRect(tx + tw * 0.42, ty - 20, 52, 6);
  // scissors
  ctx.strokeStyle = '#90a4ae'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(tx + tw * 0.7, ty - 8, 5, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(tx + tw * 0.7 + 4, ty - 6); ctx.lineTo(tx + tw * 0.86, ty - 30); ctx.stroke();
  ctx.beginPath(); ctx.arc(tx + tw * 0.7 + 8, ty - 4, 4, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(tx + tw * 0.7 + 12, ty - 2); ctx.lineTo(tx + tw * 0.86, ty - 30); ctx.stroke();

  if (s.stage === 'wrap') drawPalette(s, W, H);

  // current present on table
  if (s.current) drawPresentBox(W * 0.5, H * 0.55, s.current.paper, s.current.bow, true);
  // completed presents row on mantel
  s.presents.forEach((p, i) => {
    drawPresentBox(W * (0.3 + i * 0.085), H * 0.44, p.paper, p.bow, false, 0.85);
  });

  if (s.stage !== 'wrap') drawTree(s, W, H);

  drawBenji(s, W * 0.9, H * 0.52);
}

// ---------- palette ----------
function drawPalette(s, W, H) {
  // paper swatch cards
  D.PAPERS.forEach((p, i) => {
    const x = W * (0.24 + i * 0.115), y = H * 0.8, w = W * 0.1, h = H * 0.07;
    const sel = s.current && s.current.paper === p.id;
    rr(x, y, w, h, 6);
    ctx.fillStyle = p.color; ctx.fill();
    // paper texture stripes
    ctx.save(); rr(x, y, w, h, 6); ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    for (let sx = x; sx < x + w; sx += 8) ctx.fillRect(sx, y, 3, h);
    ctx.restore();
    ctx.strokeStyle = sel ? '#ffd23f' : 'rgba(255,255,255,0.35)';
    ctx.lineWidth = sel ? 3 : 1.5; rr(x, y, w, h, 6); ctx.stroke();
    if (sel) { ctx.save(); ctx.shadowColor = '#ffd23f'; ctx.shadowBlur = 12; rr(x, y, w, h, 6); ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 3; ctx.stroke(); ctx.restore(); }
    txt(p.name.split(' ')[0], x + w / 2, y + h + 12, 11, sel ? '#ffd23f' : 'rgba(255,255,255,0.75)', 'center');
  });
  // bow swatches
  D.BOWS.forEach((b, i) => {
    const x = W * (0.32 + i * 0.17), y = H * 0.885;
    const sel = s.current && s.current.bow === b.id;
    // mini bow
    ctx.fillStyle = b.color;
    ctx.beginPath(); ctx.ellipse(x - 7, y, 8, 5, -0.4, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + 7, y, 8, 5, 0.4, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(x, y, 4, 0, 7); ctx.fill();
    ctx.strokeStyle = sel ? '#ffd23f' : 'rgba(255,255,255,0.4)';
    ctx.lineWidth = sel ? 2.5 : 1.5;
    ctx.beginPath(); ctx.arc(x, y, 16, 0, 7); ctx.stroke();
    txt(b.name, x, y + 22, 10, sel ? '#ffd23f' : 'rgba(255,255,255,0.7)', 'center');
  });
  // WRAP button
  const ready = s.current && s.current.paper && s.current.bow;
  const bx = W * 0.46, by = H * 0.805, bw = W * 0.08, bh = H * 0.045;
  if (ready) FX && FX.glow && FX.glow(ctx, bx + bw / 2, by + bh / 2, 50, '#7dff8a', 0.3);
  rr(bx, by, bw, bh, 8);
  ctx.fillStyle = ready ? '#2e8b57' : 'rgba(80,90,80,0.6)'; ctx.fill();
  ctx.strokeStyle = ready ? '#7dff8a' : 'rgba(255,255,255,0.3)'; ctx.lineWidth = 2; ctx.stroke();
  txt('WRAP!', bx + bw / 2, by + bh / 2 + 1, 14, '#fff', 'center', 'bold 14px monospace');
}

// ---------- present ----------
function drawPresentBox(x, y, paperId, bowId, isCurrent, scale) {
  const paper = D.PAPERS.find(p => p.id === paperId);
  const bow = D.BOWS.find(b => b.id === bowId);
  const k = scale || 1;
  const w = 56 * k, h = 44 * k;
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath(); ctx.ellipse(x, y + h / 2 + 3, w / 2, 6 * k, 0, 0, 7); ctx.fill();
  // box body with 3D top face
  ctx.fillStyle = paper ? paper.color : '#a0522d';
  rr(x - w / 2, y - h / 2, w, h, 4 * k); ctx.fill();
  // top face (lighter)
  ctx.fillStyle = paper ? lighten(paper.color, 30) : '#b8703f';
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y - h / 2); ctx.lineTo(x - w / 2 + 10 * k, y - h / 2 - 10 * k);
  ctx.lineTo(x + w / 2 + 10 * k, y - h / 2 - 10 * k); ctx.lineTo(x + w / 2, y - h / 2);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 1; ctx.stroke();
  // side face shade
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y - h / 2); ctx.lineTo(x + w / 2 + 10 * k, y - h / 2 - 10 * k);
  ctx.lineTo(x + w / 2 + 10 * k, y + h / 2 - 10 * k); ctx.lineTo(x + w / 2, y + h / 2);
  ctx.closePath(); ctx.fill();
  // ribbon cross on front + top
  ctx.fillStyle = paper ? paper.trim : '#ffd23f';
  ctx.fillRect(x - 4 * k, y - h / 2, 8 * k, h);
  ctx.fillRect(x - w / 2, y - 4 * k, w, 8 * k);
  // bow on top
  if (bow) {
    const by2 = y - h / 2 - 10 * k;
    ctx.fillStyle = bow.color;
    ctx.beginPath(); ctx.ellipse(x - 8 * k, by2 - 2 * k, 9 * k, 6 * k, -0.4, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + 8 * k, by2 - 2 * k, 9 * k, 6 * k, 0.4, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(x, by2 - 4 * k, 4.5 * k, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x - 4 * k, by2 + 4 * k); ctx.lineTo(x - 6 * k, by2 + 12 * k); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 4 * k, by2 + 4 * k); ctx.lineTo(x + 6 * k, by2 + 12 * k); ctx.stroke();
  }
  if (isCurrent) {
    ctx.save(); ctx.shadowColor = '#ffd23f'; ctx.shadowBlur = 14;
    ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 2.5; ctx.setLineDash([6, 4]);
    rr(x - w / 2 - 8, y - h / 2 - 20, w + 16, h + 34, 8); ctx.stroke();
    ctx.restore(); ctx.setLineDash([]);
  }
}
function lighten(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, (n >> 16) + amt), g = Math.min(255, ((n >> 8) & 255) + amt), b = Math.min(255, (n & 255) + amt);
  return `rgb(${r},${g},${b})`;
}

// ---------- tree ----------
function drawTree(s, W, H) {
  const tx = W * 0.5, ty = H * 0.66;
  // star glow
  FX && FX.glow && FX.glow(ctx, tx, ty - 128, 60, '#ffd23f', 0.4);
  // trunk
  const tg = ctx.createLinearGradient(tx - 8, 0, tx + 8, 0);
  tg.addColorStop(0, '#5a3a20'); tg.addColorStop(0.5, '#7a5230'); tg.addColorStop(1, '#4a2e18');
  ctx.fillStyle = tg; ctx.fillRect(tx - 8, ty + 30, 16, 44);
  ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(tx + 4, ty + 30, 4, 44);
  // three tiers with snow
  const tiers = [
    { y: ty - 8, w: 150, h: 90, c1: '#1e6b35', c2: '#2a8a48' },
    { y: ty - 52, w: 190, h: 100, c1: '#1a5c2e', c2: '#257a40' },
    { y: ty - 94, w: 225, h: 105, c1: '#165026', c2: '#1f6a38' },
  ];
  tiers.forEach((tr, ti) => {
    const g2 = ctx.createLinearGradient(tx - tr.w / 2, 0, tx + tr.w / 2, 0);
    g2.addColorStop(0, tr.c1); g2.addColorStop(0.5, tr.c2); g2.addColorStop(1, tr.c1);
    ctx.fillStyle = g2;
    ctx.beginPath();
    ctx.moveTo(tx - tr.w / 2, tr.y + tr.h * 0.45);
    // scalloped bottom edge
    const scallops = 7;
    for (let i = 0; i <= scallops; i++) {
      const sx = tx - tr.w / 2 + (tr.w / scallops) * i;
      ctx.quadraticCurveTo(sx - tr.w / scallops / 2, tr.y + tr.h * 0.62, sx, tr.y + tr.h * 0.5);
    }
    ctx.lineTo(tx + tr.w * 0.12, tr.y - tr.h);
    ctx.quadraticCurveTo(tx, tr.y - tr.h - 14, tx - tr.w * 0.12, tr.y - tr.h);
    ctx.lineTo(tx - tr.w / 2, tr.y + tr.h * 0.45);
    ctx.fill();
    // snow cap on each tier
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath();
    ctx.moveTo(tx - tr.w * 0.1, tr.y - tr.h - 8);
    ctx.quadraticCurveTo(tx, tr.y - tr.h - 22, tx + tr.w * 0.1, tr.y - tr.h - 8);
    ctx.quadraticCurveTo(tx + tr.w * 0.06, tr.y - tr.h + 4, tx, tr.y - tr.h + 2);
    ctx.quadraticCurveTo(tx - tr.w * 0.06, tr.y - tr.h + 4, tx - tr.w * 0.1, tr.y - tr.h - 8);
    ctx.fill();
  });
  // star
  ctx.save(); ctx.translate(tx, ty - 152); ctx.rotate(T * 0.5);
  ctx.fillStyle = '#ffd23f';
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI / 5, r = i % 2 ? 5 : 11;
    ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath(); ctx.fill();
  ctx.restore();
  // lights — two strings with twinkle
  const cols = ['#ff5c5c', '#ffd23f', '#5cb8ff', '#7dff8a', '#ff9ff3'];
  for (let str = 0; str < 2; str++) {
    const off = str * 12;
    for (let i = 0; i < 13; i++) {
      const t = i / 12;
      const lx = tx - 110 + t * 220 + Math.sin(t * Math.PI) * (str ? 8 : -8);
      const ly = ty - 110 + t * 150 + Math.abs(Math.sin(t * Math.PI * 2)) * (40 - t * 30) + off * 0.4;
      const tw = 0.5 + 0.5 * Math.sin(s.t * 5 + i * 1.3 + str * 2);
      FX && FX.glow && FX.glow(ctx, lx, ly, 8, cols[(i + str) % cols.length], 0.4 * tw);
      ctx.fillStyle = cols[(i + str) % cols.length];
      ctx.globalAlpha = 0.5 + 0.5 * tw;
      ctx.beginPath(); ctx.arc(lx, ly, 3, 0, 7); ctx.fill();
      ctx.globalAlpha = 1;
    }
  }
  // baubles + candy canes
  for (let i = 0; i < 12; i++) {
    const a = i * 0.9 + 0.4;
    const bx = tx + Math.sin(a) * (40 + (i % 3) * 30);
    const by = ty - 60 - (i % 4) * 18 + Math.cos(a * 2) * 8;
    if (i % 4 === 3) {
      // candy cane
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(bx, by - 4, 4, Math.PI, 0); ctx.stroke();
      ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(bx, by - 4, 4, Math.PI, Math.PI * 1.8); ctx.stroke();
    } else {
      const bc = ['#e74c3c', '#3498db', '#f1c40f', '#9b59b6'][(i + str2(i)) % 4];
      const bg = ctx.createRadialGradient(bx - 2, by - 2, 1, bx, by, 7);
      bg.addColorStop(0, lighten(bc, 60)); bg.addColorStop(1, bc);
      ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(bx, by, 6, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.arc(bx - 2, by - 2, 1.8, 0, 7); ctx.fill();
    }
  }
  function str2(i) { return i; }
  // placed presents under tree
  s.presents.forEach((p, i) => {
    if (s.placed[i]) {
      const px2 = tx + (i - (s.presents.length - 1) / 2) * 52;
      drawPresentBox(px2, ty + 66, p.paper, p.bow, false, 0.9);
    }
  });
  // unplaced presents waiting nearby
  s.presents.forEach((p, i) => {
    if (!s.placed[i]) {
      drawPresentBox(W * 0.15 + (i % 3) * 52, H * 0.86 - Math.floor(i / 3) * 42, p.paper, p.bow, false, 0.9);
    }
  });
}

// ---------- Benji ----------
function drawBenji(s, x, y) {
  const bob = Math.sin(s.t * 2.5) * 3;
  const wave = s.stage === 'deliver' ? Math.sin(s.t * 6) * 4 : 0;
  ctx.save(); ctx.translate(x, y + bob);
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.beginPath(); ctx.ellipse(0, 34, 20, 6, 0, 0, 7); ctx.fill();
  // body (elf suit)
  ctx.fillStyle = '#f5f0e6';
  ctx.beginPath(); ctx.ellipse(0, 12, 18, 20, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.08)'; ctx.beginPath(); ctx.ellipse(4, 16, 12, 14, 0, 0, Math.PI * 2); ctx.fill();
  // belt + buckle
  ctx.fillStyle = '#c0392b'; ctx.fillRect(-16, 4, 32, 7);
  ctx.fillStyle = '#ffd23f'; ctx.fillRect(-4, 5, 8, 5);
  // arms — right arm waves on deliver
  ctx.strokeStyle = '#f0d4b0'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-14, 2); ctx.lineTo(-24, 10); ctx.stroke();
  ctx.save(); ctx.translate(14, 0); ctx.rotate(-0.5 - wave * 0.06);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(14, 6); ctx.stroke();
  ctx.fillStyle = '#f0d4b0'; ctx.beginPath(); ctx.arc(14, 7, 4, 0, 7); ctx.fill();
  ctx.restore();
  // head
  ctx.fillStyle = '#f0d4b0'; ctx.beginPath(); ctx.arc(0, -12, 14, 0, Math.PI * 2); ctx.fill();
  // ears (pointy elf)
  ctx.fillStyle = '#f0d4b0';
  ctx.beginPath(); ctx.moveTo(-12, -16); ctx.lineTo(-20, -24); ctx.lineTo(-10, -20); ctx.fill();
  ctx.beginPath(); ctx.moveTo(12, -16); ctx.lineTo(20, -24); ctx.lineTo(10, -20); ctx.fill();
  // santa hat
  ctx.fillStyle = '#c0392b';
  ctx.beginPath(); ctx.moveTo(-14, -22); ctx.quadraticCurveTo(0, -58, 16, -24); ctx.quadraticCurveTo(0, -30, -14, -22); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(1, -26, 16, 6, -0.15, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(4, -52, 6, 0, 7); ctx.fill();
  // eyes + smile + blush
  ctx.fillStyle = '#222';
  ctx.beginPath(); ctx.arc(-5, -13, 2.2, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(5, -13, 2.2, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,120,120,0.5)';
  ctx.beginPath(); ctx.arc(-9, -8, 3, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(9, -8, 3, 0, 7); ctx.fill();
  ctx.strokeStyle = '#222'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(0, -7, 5, 0.25, Math.PI - 0.25); ctx.stroke();
  ctx.restore();
}

// ---------- HUD ----------
function drawHUD(s, W, H) {
  // joy meter — gift box meter
  const jx = W * 0.35, jy = H * 0.02, jw = W * 0.3, jh = 20;
  ctx.fillStyle = 'rgba(10,14,24,0.6)'; rr(jx - 10, jy - 4, jw + 20, jh + 12, 10); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.12)'; rr(jx, jy, jw, jh, 6); ctx.fill();
  const jf = Math.min(1, s.joy / 150);
  if (jf > 0) {
    const jg = ctx.createLinearGradient(jx, jy, jx + jw, jy);
    jg.addColorStop(0, '#ff8a3c'); jg.addColorStop(1, '#ff5c5c');
    ctx.fillStyle = jg; rr(jx, jy, Math.max(8, jw * jf), jh, 6); ctx.fill();
  }
  ctx.fillStyle = '#fff'; ctx.font = 'bold 12px monospace'; ctx.textAlign = 'center';
  ctx.fillText('CHEER ' + s.joy, jx + jw / 2, jy + jh - 1);
  // gift icon at meter end
  ctx.fillStyle = '#c0392b'; ctx.fillRect(jx + jw + 14, jy + 2, 12, 10);
  ctx.fillStyle = '#ffd23f'; ctx.fillRect(jx + jw + 18, jy, 4, 14);

  // progress
  ctx.textAlign = 'right'; ctx.fillStyle = '#d8c8f0';
  const stageLabel = { wrap: 'Wrapping', tree: 'Tree', deliver: 'Deliver', done: 'Done' }[s.stage] || s.stage;
  ctx.font = '13px monospace';
  ctx.fillText(`${stageLabel} · ${s.presents.length}/${D.TOTAL_PRESENDS}`, W * 0.97, H * 0.03);

  // message
  if (s.messageT > 0) {
    ctx.globalAlpha = Math.min(1, s.messageT);
    FX && FX.glow && FX.glow(ctx, W / 2, H * 0.4, 120, '#ffe97a', 0.3);
    ctx.fillStyle = '#ffe97a'; ctx.font = 'bold 22px Georgia,serif'; ctx.textAlign = 'center';
    ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.lineWidth = 4;
    ctx.strokeText(s.message, W * 0.5, H * 0.4);
    ctx.fillText(s.message, W * 0.5, H * 0.4);
    ctx.globalAlpha = 1;
  }

  // stage prompts
  ctx.fillStyle = 'rgba(200,215,240,0.9)'; ctx.font = '15px monospace'; ctx.textAlign = 'center';
  if (s.stage === 'wrap') {
    ctx.fillText('Choose wrapping paper + bow, then WRAP!', W * 0.5, H * 0.72);
    if (s.current && s.current.paper && s.current.bow) {
      ctx.fillStyle = '#7dff8a'; ctx.font = 'bold 16px monospace';
      ctx.fillText('Ready — click WRAP!', W * 0.5, H * 0.77);
    }
  } else if (s.stage === 'tree') {
    ctx.fillText('Click each present to place it under the tree', W * 0.5, H * 0.93);
  } else if (s.stage === 'deliver') {
    ctx.fillStyle = '#ffe97a'; ctx.font = 'bold 16px monospace';
    ctx.fillText('Click Benji\'s stocking to deliver!', W * 0.5, H * 0.93);
  }

  if (s.stage === 'done') {
    ctx.fillStyle = 'rgba(5,8,16,0.72)'; ctx.fillRect(0, 0, W, H);
    FX && FX.glow && FX.glow(ctx, W / 2, H / 2 - 40, 160, '#ffd23f', 0.4);
    ctx.fillStyle = '#ffd23f'; ctx.font = 'bold 44px Georgia,serif';
    ctx.fillText('Merry Christmas!', W / 2, H / 2 - 30);
    ctx.fillStyle = '#fff'; ctx.font = '18px monospace';
    ctx.fillText('Benji loves the presents! Cheer: ' + s.joy, W / 2, H / 2 + 14);
    const pulse = 0.6 + 0.4 * Math.sin(T * 4);
    ctx.fillStyle = `rgba(95,211,95,${pulse})`; ctx.font = 'bold 16px monospace';
    ctx.fillText('Click to play again', W / 2, H / 2 + 54);
  }
}

function drawTitle(W, H) {
  // night backdrop with village silhouette
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#0a1430'); g.addColorStop(0.6, '#1a2a50'); g.addColorStop(1, '#0d1526');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 90; i++) {
    const sx = ((i * 137.5) % W), sy = ((i * 89.3) % (H * 0.6));
    const tw = 0.4 + 0.6 * Math.abs(Math.sin(T * 2 + i));
    ctx.globalAlpha = tw * 0.8; ctx.fillStyle = '#fff';
    ctx.fillRect(sx, sy, i % 7 === 0 ? 2.5 : 1.5, i % 7 === 0 ? 2.5 : 1.5);
  }
  ctx.globalAlpha = 1;
  // village houses
  ctx.fillStyle = '#0a0f1e';
  for (let i = 0; i < 7; i++) {
    const hx = W * (0.08 + i * 0.14), hy = H * 0.68;
    ctx.fillRect(hx, hy, W * 0.09, H * 0.12);
    ctx.beginPath(); ctx.moveTo(hx - 6, hy); ctx.lineTo(hx + W * 0.045, hy - H * 0.05); ctx.lineTo(hx + W * 0.09 + 6, hy); ctx.fill();
    // lit windows
    ctx.fillStyle = 'rgba(255,200,100,0.8)';
    ctx.fillRect(hx + 8, hy + 12, 8, 10); ctx.fillRect(hx + W * 0.09 - 18, hy + 12, 8, 10);
    ctx.fillStyle = '#0a0f1e';
  }
  // snow ground
  ctx.fillStyle = '#dfe9f5'; ctx.fillRect(0, H * 0.8, W, H * 0.2);
  // title
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  FX && FX.glow && FX.glow(ctx, W / 2, H * 0.32, 140, '#ffd23f', 0.3);
  ctx.fillStyle = '#ffd23f'; ctx.font = 'bold 54px Georgia,serif';
  ctx.fillText("Five Gifts Eve", W / 2, H * 0.32);
  ctx.fillStyle = '#c9b8e8'; ctx.font = 'italic 20px Georgia,serif';
  ctx.fillText('Five presents before midnight', W / 2, H * 0.32 + 44);
  ctx.fillStyle = '#8aa8c8'; ctx.font = '15px monospace';
  ctx.fillText('Wrap 5 presents, trim the tree, deliver the stocking', W / 2, H * 0.32 + 82);
  const pulse = 0.6 + 0.4 * Math.sin(T * 4);
  ctx.fillStyle = `rgba(95,211,95,${pulse})`; ctx.font = 'bold 17px monospace';
  ctx.fillText('Click or press Enter to start', W / 2, H * 0.32 + 128);
}

window.XM_RENDER = { draw, resize };
})();
