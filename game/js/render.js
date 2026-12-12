// Five Gifts Eve — canvas renderer
(function () {
'use strict';
const D = window.XM_DATA;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function resize() {
  canvas.width = canvas.clientWidth * devicePixelRatio;
  canvas.height = canvas.clientHeight * devicePixelRatio;
}
window.addEventListener('resize', resize);

function draw(s) {
  const W = canvas.width, H = canvas.height;
  // night sky
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#0b1e3a'); g.addColorStop(0.7, '#1a3050'); g.addColorStop(1, '#0d1526');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // stars
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  for (let i = 0; i < 60; i++) {
    const sx = ((i * 137.5) % W), sy = ((i * 89.3) % (H * 0.6));
    const tw = 0.4 + 0.6 * Math.abs(Math.sin(s.t * 2 + i));
    ctx.globalAlpha = tw * 0.8;
    ctx.fillRect(sx, sy, 2, 2);
  }
  ctx.globalAlpha = 1;
  // moon
  ctx.fillStyle = '#f5f0d8';
  ctx.beginPath(); ctx.arc(W * 0.85, H * 0.12, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#0b1e3a';
  ctx.beginPath(); ctx.arc(W * 0.87, H * 0.11, 30, 0, Math.PI * 2); ctx.fill();
  // snow ground
  ctx.fillStyle = '#eef4fb'; ctx.fillRect(0, H * 0.72, W, H * 0.28);
  ctx.fillStyle = '#d8e4f0';
  for (let i = 0; i < 30; i++) ctx.fillRect((i * 173) % W, H * 0.72 + ((i * 61) % (H * 0.2)), 3, 3);

  if (s.scene === 'title') { drawTitle(); return; }

  drawRoom(s);
  drawHUD(s);
}

function drawRoom(s) {
  const W = canvas.width, H = canvas.height;
  // back wall
  ctx.fillStyle = '#5a2d1e'; ctx.fillRect(W * 0.1, H * 0.15, W * 0.8, H * 0.6);
  ctx.fillStyle = '#4a2418'; ctx.fillRect(W * 0.1, H * 0.15, W * 0.8, H * 0.08);
  // window with night view
  ctx.fillStyle = '#1a3050'; ctx.fillRect(W * 0.15, H * 0.22, W * 0.18, H * 0.3);
  ctx.strokeStyle = '#3a1f14'; ctx.lineWidth = 4; ctx.strokeRect(W * 0.15, H * 0.22, W * 0.18, H * 0.3);
  ctx.beginPath(); ctx.moveTo(W * 0.24, H * 0.22); ctx.lineTo(W * 0.24, H * 0.52); ctx.stroke();
  // fireplace
  ctx.fillStyle = '#3a3a44'; ctx.fillRect(W * 0.72, H * 0.35, W * 0.16, H * 0.4);
  ctx.fillStyle = '#ff8a3c';
  const fl = 1 + Math.sin(s.t * 9) * 0.25;
  ctx.beginPath();
  ctx.moveTo(W * 0.74, H * 0.75);
  ctx.quadraticCurveTo(W * 0.78, H * 0.75 - 40 * fl, W * 0.80, H * 0.68);
  ctx.quadraticCurveTo(W * 0.82, H * 0.75 - 45 * fl, W * 0.86, H * 0.75);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffe97a';
  ctx.beginPath();
  ctx.moveTo(W * 0.775, H * 0.75);
  ctx.quadraticCurveTo(W * 0.79, H * 0.75 - 25 * fl, W * 0.80, H * 0.70);
  ctx.quadraticCurveTo(W * 0.81, H * 0.75 - 28 * fl, W * 0.825, H * 0.75);
  ctx.closePath(); ctx.fill();
  // mantel
  ctx.fillStyle = '#6a4a2a'; ctx.fillRect(W * 0.7, H * 0.33, W * 0.2, H * 0.03);

  // wrapping table
  ctx.fillStyle = '#7a5230'; ctx.fillRect(W * 0.25, H * 0.6, W * 0.5, H * 0.04);
  ctx.fillStyle = '#5a3a20';
  ctx.fillRect(W * 0.27, H * 0.64, W * 0.03, H * 0.12);
  ctx.fillRect(W * 0.7, H * 0.64, W * 0.03, H * 0.12);

  // paper & bow palettes (during wrap stage)
  if (s.stage === 'wrap') {
    drawPalette(s);
  }

  // current present being wrapped
  if (s.current) drawPresentBox(W * 0.5, H * 0.55, s.current.paper, s.current.bow, true);

  // completed presents row
  s.presents.forEach((p, i) => {
    drawPresentBox(W * (0.3 + i * 0.1), H * 0.45, p.paper, p.bow, false);
  });

  // tree (tree/deliver/done stages)
  if (s.stage !== 'wrap') drawTree(s);

  // stocking on mantel (deliver stage)
  if (s.stage === 'deliver' || s.stage === 'done') {
    ctx.fillStyle = '#c0392b';
    ctx.beginPath();
    ctx.moveTo(W * 0.75, H * 0.33);
    ctx.quadraticCurveTo(W * 0.73, H * 0.28, W * 0.77, H * 0.25);
    ctx.lineTo(W * 0.79, H * 0.3); ctx.lineTo(W * 0.75, H * 0.33);
    ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '11px monospace'; ctx.textAlign = 'center';
    ctx.fillText('BENJI', W * 0.77, H * 0.29);
  }

  // Benji character
  drawBenji(s, W * 0.88, H * 0.5);
}

function drawPalette(s) {
  const W = canvas.width, H = canvas.height;
  // paper swatches
  D.PAPERS.forEach((p, i) => {
    const x = W * (0.28 + i * 0.09), y = H * 0.8;
    ctx.fillStyle = p.color;
    ctx.fillRect(x, y, 44, 30);
    ctx.strokeStyle = s.current && s.current.paper === p.id ? '#fff' : 'rgba(255,255,255,0.3)';
    ctx.lineWidth = s.current && s.current.paper === p.id ? 3 : 1;
    ctx.strokeRect(x, y, 44, 30);
    ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.font = '9px monospace'; ctx.textAlign = 'center';
    ctx.fillText(p.name.split(' ')[0], x + 22, y + 42);
  });
  // bow swatches
  D.BOWS.forEach((b, i) => {
    const x = W * (0.32 + i * 0.12), y = H * 0.87;
    ctx.fillStyle = b.color;
    ctx.beginPath(); ctx.arc(x + 12, y + 8, 12, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = s.current && s.current.bow === b.id ? '#fff' : 'rgba(255,255,255,0.3)';
    ctx.lineWidth = s.current && s.current.bow === b.id ? 3 : 1;
    ctx.beginPath(); ctx.arc(x + 12, y + 8, 16, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.font = '9px monospace'; ctx.textAlign = 'center';
    ctx.fillText(b.name, x + 12, y + 32);
  });
  // wrap button
  ctx.fillStyle = '#2e8b57';
  ctx.fillRect(W * 0.46, H * 0.8, W * 0.08, 30);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 13px monospace'; ctx.textAlign = 'center';
  ctx.fillText('WRAP!', W * 0.5, H * 0.8 + 20);
}

function drawPresentBox(x, y, paperId, bowId, isCurrent) {
  const paper = D.PAPERS.find(p => p.id === paperId);
  const bow = D.BOWS.find(b => b.id === bowId);
  const w = 56, h = 44;
  // box
  ctx.fillStyle = paper ? paper.color : '#a0522d';
  ctx.fillRect(x - w / 2, y - h / 2, w, h);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 1;
  ctx.strokeRect(x - w / 2, y - h / 2, w, h);
  // ribbon cross
  ctx.fillStyle = paper ? paper.trim : '#ffd23f';
  ctx.fillRect(x - 4, y - h / 2, 8, h);
  ctx.fillRect(x - w / 2, y - 4, w, 8);
  // bow
  if (bow) {
    ctx.fillStyle = bow.color;
    ctx.beginPath(); ctx.arc(x - 8, y - h / 2 - 6, 7, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 8, y - h / 2 - 6, 7, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x, y - h / 2 - 8, 4, 0, Math.PI * 2); ctx.fill();
  }
  if (isCurrent) {
    ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 2;
    ctx.setLineDash([4, 3]);
    ctx.strokeRect(x - w / 2 - 5, y - h / 2 - 12, w + 10, h + 24);
    ctx.setLineDash([]);
  }
}

function drawTree(s) {
  const W = canvas.width, H = canvas.height;
  const tx = W * 0.5, ty = H * 0.62;
  // trunk
  ctx.fillStyle = '#6a4a2a'; ctx.fillRect(tx - 6, ty + 40, 12, 30);
  // tiers
  const tiers = [[0, -110, 90], [0, -70, 110], [0, -30, 130]];
  for (const [ox, oy, w] of tiers) {
    ctx.fillStyle = '#1e6b35';
    ctx.beginPath();
    ctx.moveTo(tx + ox - w / 2, ty + oy + 40);
    ctx.lineTo(tx + ox, ty + oy - 20);
    ctx.lineTo(tx + ox + w / 2, ty + oy + 40);
    ctx.closePath(); ctx.fill();
  }
  // snow on tree
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  for (const [ox, oy, w] of tiers) {
    ctx.beginPath();
    ctx.moveTo(tx + ox - w / 6, ty + oy + 30);
    ctx.lineTo(tx + ox, ty + oy - 14);
    ctx.lineTo(tx + ox + w / 6, ty + oy + 30);
    ctx.closePath(); ctx.fill();
  }
  // star
  ctx.fillStyle = '#ffd23f';
  ctx.save(); ctx.translate(tx, ty - 135); ctx.rotate(Math.PI / 4);
  ctx.fillRect(-8, -8, 16, 16); ctx.restore();
  // lights
  const cols = ['#ff5c5c', '#ffd23f', '#5cb8ff', '#7dff8a'];
  for (let i = 0; i < 14; i++) {
    const lx = tx + Math.sin(i * 2.4) * (30 + i * 4);
    const ly = ty - 100 + i * 11;
    ctx.fillStyle = cols[i % 4];
    ctx.globalAlpha = 0.6 + 0.4 * Math.sin(s.t * 4 + i);
    ctx.beginPath(); ctx.arc(lx, ly, 3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // placed presents under tree
  s.presents.forEach((p, i) => {
    if (s.placed[i]) {
      const px2 = tx + (i - (s.presents.length - 1) / 2) * 50;
      drawPresentBox(px2, ty + 55, p.paper, p.bow, false);
    }
  });
  // unplaced presents waiting nearby
  s.presents.forEach((p, i) => {
    if (!s.placed[i]) {
      drawPresentBox(W * 0.15 + (i % 3) * 50, H * 0.85 - Math.floor(i / 3) * 40, p.paper, p.bow, false);
    }
  });
}

function drawBenji(s, x, y) {
  const bob = Math.sin(s.t * 2.5) * 3;
  ctx.save(); ctx.translate(x, y + bob);
  // body
  ctx.fillStyle = '#f5f0e6';
  ctx.beginPath(); ctx.ellipse(0, 10, 18, 22, 0, 0, Math.PI * 2); ctx.fill();
  // head
  ctx.fillStyle = '#f0d4b0';
  ctx.beginPath(); ctx.arc(0, -14, 14, 0, Math.PI * 2); ctx.fill();
  // santa hat
  ctx.fillStyle = '#c0392b';
  ctx.beginPath(); ctx.moveTo(-13, -22); ctx.quadraticCurveTo(0, -55, 13, -22); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(0, -50, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(-14, -24, 28, 6);
  // eyes
  ctx.fillStyle = '#222';
  ctx.beginPath(); ctx.arc(-5, -14, 2, 0, Math.PI * 2); ctx.arc(5, -14, 2, 0, Math.PI * 2); ctx.fill();
  // smile
  ctx.strokeStyle = '#222'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(0, -8, 5, 0.2, Math.PI - 0.2); ctx.stroke();
  ctx.restore();
}

function drawHUD(s) {
  const W = canvas.width, H = canvas.height;
  // joy meter
  ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(W * 0.35, H * 0.015, W * 0.3, 20);
  ctx.fillStyle = '#333'; ctx.fillRect(W * 0.35 + 2, H * 0.017, W * 0.3 - 4, 16);
  ctx.fillStyle = '#ff8a3c';
  ctx.fillRect(W * 0.35 + 2, H * 0.017, (W * 0.3 - 4) * Math.min(1, s.joy / 150), 16);
  ctx.fillStyle = '#fff'; ctx.font = '12px monospace'; ctx.textAlign = 'center';
  ctx.fillText('CHEER ' + s.joy, W * 0.5, H * 0.015 + 15);

  // progress
  ctx.textAlign = 'right'; ctx.fillStyle = '#c9b8e8';
  const stageLabel = { wrap: 'Wrapping', tree: 'Tree', deliver: 'Deliver', done: 'Done' }[s.stage] || s.stage;
  ctx.fillText(stageLabel + ' · ' + s.presents.length + '/' + D.TOTAL_PRESENDS, W * 0.97, H * 0.03);

  // message
  if (s.messageT > 0) {
    ctx.globalAlpha = Math.min(1, s.messageT);
    ctx.fillStyle = '#ffe97a'; ctx.font = 'bold 19px Georgia,serif'; ctx.textAlign = 'center';
    ctx.fillText(s.message, W * 0.5, H * 0.4);
    ctx.globalAlpha = 1;
  }

  // stage prompts
  ctx.fillStyle = '#8aa8c8'; ctx.font = '14px monospace'; ctx.textAlign = 'center';
  if (s.stage === 'wrap') {
    ctx.fillText('Choose wrapping paper + bow, then WRAP!', W * 0.5, H * 0.68);
    if (s.current && s.current.paper && s.current.bow) {
      ctx.fillStyle = '#7dff8a'; ctx.font = 'bold 15px monospace';
      ctx.fillText('Ready — click WRAP!', W * 0.5, H * 0.73);
    }
  } else if (s.stage === 'tree') {
    ctx.fillText('Click each present to place it under the tree', W * 0.5, H * 0.9);
  } else if (s.stage === 'deliver') {
    ctx.fillText('Click Benji\'s stocking to deliver!', W * 0.5, H * 0.9);
  }

  if (s.stage === 'done') {
    ctx.fillStyle = 'rgba(5,8,12,0.7)'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#ffd23f'; ctx.font = 'bold 40px Georgia,serif';
    ctx.fillText('Merry Christmas!', W / 2, H / 2 - 30);
    ctx.fillStyle = '#fff'; ctx.font = '18px monospace';
    ctx.fillText('Benji loves the presents! Cheer: ' + s.joy, W / 2, H / 2 + 10);
    ctx.fillStyle = '#8aa8c8'; ctx.font = '15px monospace';
    ctx.fillText('Click to play again', W / 2, H / 2 + 50);
  }
}

function drawTitle() {
  const W = canvas.width, H = canvas.height;
  ctx.fillStyle = '#0d1526'; ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd23f'; ctx.font = 'bold 50px Georgia,serif';
  ctx.fillText("Five Gifts Eve", W / 2, H / 2 - 60);
  ctx.fillStyle = '#c9b8e8'; ctx.font = '18px Georgia,serif';
  ctx.fillText('Five presents before midnight', W / 2, H / 2 - 20);
  ctx.fillStyle = '#8aa8c8'; ctx.font = '15px monospace';
  ctx.fillText('Wrap 5 presents, trim the tree, deliver the stocking', W / 2, H / 2 + 30);
  ctx.fillStyle = '#5fd35f'; ctx.font = '16px monospace';
  ctx.fillText('Click or press Enter to start', W / 2, H / 2 + 80);
}

window.XM_RENDER = { draw, resize };
})();
