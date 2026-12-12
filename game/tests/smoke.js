// Five Gifts Eve — headless smoke test
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ctx = { console, Math, window: {} };
vm.createContext(ctx);
for (const f of ['data.js', 'sim.js']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8'), ctx);
}
const SIM = ctx.window.XM_SIM, D = SIM.D;

let pass = 0, fail = 0;
function ok(c, n) { if (c) { pass++; console.log('  ok', n); } else { fail++; console.log('  FAIL', n); } }

// 1. data integrity
ok(D.PAPERS.length === 4 && D.BOWS.length === 3, '4 papers, 3 bows');
ok(D.TOTAL_PRESENDS === 5, '5 presents required');

// 2. new game / title
const s = SIM.newGame();
ok(s.scene === 'title' && s.joy === 0 && s.stage === 'wrap', 'starts at title');
SIM.start(s);
ok(s.scene === 'play' && s.message.length > 0, 'start begins wrapping stage');

// 3. invalid selections
ok(SIM.choosePaper(s, 'bogus') === false, 'invalid paper rejected');
ok(SIM.chooseBow(s, 'star') === false, 'bow requires paper first');

// 4. wrap present 1
ok(SIM.choosePaper(s, 'red') === true, 'choose red paper');
ok(SIM.chooseBow(s, 'star') === true, 'choose star bow');
ok(SIM.finishPresent(s) === true, 'finish present 1');
ok(s.presents.length === 1 && s.current === null, 'present recorded');
ok(s.joy === 10, 'joy awarded');

// 5. can't finish incomplete
ok(SIM.choosePaper(s, 'green') === true, 'choose paper for p2');
ok(SIM.finishPresent(s) === false, 'cannot finish without bow');
ok(SIM.chooseBow(s, 'heart') === true, 'choose bow p2');
ok(SIM.finishPresent(s) === true, 'finish present 2');

// 6. wrap all 5 -> tree stage
const combos = [['gold','snow'], ['blue','star'], ['red','heart']];
for (const [p, b] of combos) {
  SIM.choosePaper(s, p); SIM.chooseBow(s, b); SIM.finishPresent(s);
}
ok(s.presents.length === 5, 'all 5 presents wrapped');
ok(s.stage === 'tree', 'moves to tree stage');

// 7. place presents
for (let i = 0; i < 5; i++) {
  ok(SIM.placePresent(s, i), 'place present ' + i);
}
ok(s.joy === 10 * 5 + 5 * 5, 'joy accumulates');
ok(s.stage === 'deliver', 'all placed -> deliver stage');

// 8. deliver -> ending
ok(SIM.deliver(s) === true, 'deliver succeeds');
ok(s.scene === 'ending' && s.stage === 'done', 'ending reached');

// 9. edge cases
const s2 = SIM.newGame(); SIM.start(s2);
ok(SIM.placePresent(s2, 0) === false, 'cannot place before wrapping');
ok(SIM.deliver(s2) === false, 'cannot deliver early');
ok(SIM.chooseBow(s2, 'star') === false, 'bow needs paper');
ok(SIM.choosePaper(s2, 'gold') === true && SIM.chooseBow(s2, 'snow') === true && SIM.finishPresent(s2) === true, 'quick wrap works');

// 10. restart
const s3 = SIM.newGame(); Object.assign(s3, s); SIM.start(s3);
ok(s3.scene === 'play' && s3.presents.length === 0 && s3.joy === 0, 'restart resets');

// 11. update/timer
ok(typeof SIM.update === 'function', 'update exists');
SIM.update(s3, 0.1);
ok(s3.t > 0, 'timer advances');

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
