// Five Gifts Eve — input shell + loop
(function () {
'use strict';
const SIM = window.XM_SIM;
const R = window.XM_RENDER;
const s = SIM.newGame();
const canvas = document.getElementById('game');
const mouse = { x: 0, y: 0 };

function frac(e) {
  const r = canvas.getBoundingClientRect();
  return { fx: (e.clientX - r.left) / canvas.clientWidth, fy: (e.clientY - r.top) / canvas.clientHeight };
}

canvas.addEventListener('mousemove', e => {
  const r = canvas.getBoundingClientRect();
  mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
});

canvas.addEventListener('click', e => {
  const { fx, fy } = frac(e);
  if (s.scene === 'title') { SIM.start(s); return; }
  if (s.scene === 'ending') { const n = SIM.newGame(); Object.assign(s, n); SIM.start(s); return; }
  if (s.scene !== 'play') return;

  const W = canvas.clientWidth, H = canvas.clientHeight;
  // palette hit zones mirror render.js layout
  if (s.stage === 'wrap') {
    // paper swatches row
    const py = 0.80;
    for (let i = 0; i < SIM.D.PAPERS.length; i++) {
      const x0 = 0.28 + i * 0.09, x1 = x0 + 0.055;
      if (fx >= x0 && fx <= x1 && fy >= py - 0.02 && fy <= py + 0.06) { SIM.choosePaper(s, SIM.D.PAPERS[i].id); return; }
    }
    // bow swatches row
    for (let i = 0; i < SIM.D.BOWS.length; i++) {
      const x0 = 0.315 + i * 0.12, x1 = x0 + 0.05;
      if (fx >= x0 && fx <= x1 && fy >= 0.855 && fy <= 0.895) { SIM.chooseBow(s, SIM.D.BOWS[i].id); return; }
    }
    // WRAP button
    if (fx >= 0.46 && fx <= 0.54 && fy >= 0.79 && fy <= 0.84) { SIM.finishPresent(s); return; }
  }
  if (s.stage === 'tree') {
    // unplaced presents waiting area + tree slots: click any present index region
    // waiting row: x 0.15..0.35, y ~0.72-0.9 ; tree slots under tree
    s.presents.forEach((p, i) => {
      if (s.placed[i]) return;
      const rowX = 0.15 + (i % 3) * 0.07;
      const rowY = 0.80 - Math.floor(i / 3) * 0.06;
      if (Math.abs(fx - rowX) < 0.045 && Math.abs(fy - rowY) < 0.05) SIM.placePresent(s, i);
    });
    // also allow clicking under the tree for next unplaced
    if (!s.presents.some((p, i) => !s.placed[i] && Math.abs(fx - (0.15 + (i % 3) * 0.07)) < 0.045 && Math.abs(fy - (0.80 - Math.floor(i / 3) * 0.06)) < 0.05)) {
      const next = s.presents.findIndex((p, i) => !s.placed[i]);
      if (next >= 0 && fx > 0.3 && fx < 0.7 && fy > 0.55 && fy < 0.75) SIM.placePresent(s, next);
    }
    return;
  }
  if (s.stage === 'deliver') {
    // stocking on mantel ~ (0.77, 0.28)
    if (Math.abs(fx - 0.77) < 0.06 && Math.abs(fy - 0.28) < 0.06) SIM.deliver(s);
    return;
  }
});

window.addEventListener('keydown', e => {
  if (e.key === 'Enter' || e.key === ' ') {
    if (s.scene === 'title') SIM.start(s);
    else if (s.scene === 'ending') { const n = SIM.newGame(); Object.assign(s, n); SIM.start(s); }
  }
});

let last = 0;
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
  last = now;
  SIM.update(s, dt);
  R.draw(s);
  requestAnimationFrame(loop);
}
R.resize();
requestAnimationFrame(loop);

window.__XM__ = { state: s, sim: SIM };
})();
