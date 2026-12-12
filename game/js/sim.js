// Five Gifts Eve — simulation core
(function () {
'use strict';
const D = window.XM_DATA;

function newGame() {
  return {
    scene: 'title', t: 0,
    stage: 'wrap',            // wrap -> tree -> deliver -> done
    presents: [],             // completed presents {paper, bow}
    current: null,            // present being wrapped {paper, bow}
    message: '', messageT: 0,
    joy: 0,                   // accumulated cheer
    placed: {},               // tree slots already filled
  };
}

function start(s) {
  Object.assign(s, newGame());
  s.scene = 'play';
  s.message = 'Benji needs 5 presents wrapped for Christmas morning!';
  s.messageT = 4;
}

function choosePaper(s, paperId) {
  if (s.scene !== 'play' || s.stage !== 'wrap') return false;
  if (!s.current) s.current = { paper: null, bow: null };
  if (!D.PAPERS.find(p => p.id === paperId)) return false;
  s.current.paper = paperId;
  return true;
}

function chooseBow(s, bowId) {
  if (s.scene !== 'play' || s.stage !== 'wrap' || !s.current || !s.current.paper) return false;
  if (!D.BOWS.find(b => b.id === bowId)) return false;
  s.current.bow = bowId;
  return true;
}

function finishPresent(s) {
  if (s.scene !== 'play' || s.stage !== 'wrap' || !s.current || !s.current.paper || !s.current.bow) return false;
  s.presents.push({ paper: s.current.paper, bow: s.current.bow });
  s.current = null;
  s.joy += 10;
  if (s.presents.length >= D.TOTAL_PRESENDS) {
    s.stage = 'tree';
    s.message = 'All presents wrapped! Time to trim the tree.';
    s.messageT = 3;
  } else {
    s.message = 'Present ' + (s.presents.length + 1) + ' of ' + D.TOTAL_PRESENDS + ' — pick paper and bow!';
    s.messageT = 2.5;
  }
  return true;
}

function placePresent(s, slot) {
  if (s.scene !== 'play' || s.stage !== 'tree' || slot < 0 || slot >= s.presents.length) return false;
  s.joy += 5;
  s.message = 'Present placed under the tree!';
  s.messageT = 2;
  s.placed[slot] = true;
  if (Object.keys(s.placed).length >= s.presents.length) {
    s.stage = 'deliver';
    s.message = 'The tree is decorated! Deliver the stocking to Benji.';
    s.messageT = 3;
  }
  return true;
}

function deliver(s) {
  if (s.scene !== 'play' || s.stage !== 'deliver') return false;
  s.stage = 'done';
  s.scene = 'ending';
  s.message = '';
  return true;
}

function update(s, dt) {
  s.t += dt;
  if (s.messageT > 0) s.messageT -= dt;
}

window.XM_SIM = { newGame, start, update, choosePaper, chooseBow, finishPresent, placePresent, deliver, D };
})();
