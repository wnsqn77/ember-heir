// 60차-1 쏘면 켜지는 화로: real shots at the festival braziers, shrine lanterns, beacons; ↑ still works; too early only smokes
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a), bad = [], F = k => D(k => __dbg.P.flags[k] || 0, k);
  const ok = (n, c, x) => { console.log((c ? 'ok   ' : 'BAD  ') + n, x === undefined ? '' : JSON.stringify(x)); if (!c) bad.push(n); };
  const go = async (m, x, row, face, fl) => { await D(([m, x, row, face, fl]) => { const W = __dbg.World; Object.assign(__dbg.P.flags, fl || {}); W.hero = null; W.load(m, Object.keys(W.ents ? {} : {})[0] || 'start'); const h = W.hero; W.mons.length = 0; h.x = x * 32; h.y = (row + 1) * 32 - h.h; h.vx = h.vy = 0; h.face = face; __dbg.P.hp = 60; }, [m, x, row, face, fl]); await t.wait(450); };
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { for (const k in __dbg.P.flags) if (/^pro|stolen/.test(k)) delete __dbg.P.flags[k]; Object.assign(__dbg.P.flags, { intro: 1 }); });
  await go('village', 10, 10, 1); await t.key('atk'); await t.wait(700); await t.shot('coldbraz'); ok('not yet: stays dark', !(await F('proB1')));
  await go('village', 10, 10, 1, { proQ: 1 }); await t.key('atk'); await t.wait(500); ok('festival 1 by a shot', await F('proB1') === 1); ok('no dialog', !(await D(() => __dbg.World.busy))); await t.shot('festival');
  await go('village', 25, 10, 1); await t.key('atk'); await t.wait(600); ok('festival 2', await F('proB2') === 1);
  await go('village', 58, 10, 1); await t.key('atk'); await t.wait(900); await t.shot('festival3'); await t.skip(600); ok('festival 3 ends the task', await F('proB3') === 1 && await F('proBraz') === 1);
  const sh = { stolen: 1, proDone: 1 };
  await go('windshrine', 23, 17, 1, sh); await t.key('atk'); await t.wait(700); ok('shrine lantern 1', await F('wl1') === 1);
  let n = 0; for (; n < 8 && !(await F('wl2')); n++) { await go('windshrine', 36, 8, 1); await t.key('jump', 260); await t.wait(40 * (n % 5)); await t.key('atk'); await t.wait(700); } ok('shrine lantern 2 from below', await F('wl2') === 1, n); await t.shot('shrine2');
  await go('windshrine', 60, 6, 1); await t.key('up'); await t.wait(500); await t.skip(700); ok('third by hand still works', await F('shrineDone') === 1);
  const bc = { ember1: 1, ember2: 1, igni: 1, gateMine: 1 };
  await go('plains', 74.6, 4, 1, bc); await t.key('atk'); await t.wait(600); ok('beacon: too early', !(await F('beacon1'))); await t.shot('cold');
  await go('plains', 74.6, 4, 1, { beaconQ: 1 }); await t.key('atk'); await t.wait(600); ok('beacon 1', await F('beacon1') === 1); await t.shot('beacon');
  await go('forest', 42.6, 3, 1); await t.key('atk'); await t.wait(600); ok('beacon 2', await F('beacon2') === 1);
  await go('ashpath', 32, 3, 1); await t.key('atk'); await t.wait(700); ok('Vaylen comes first', await D(() => __dbg.World.busy) && !(await F('beacon3'))); 
  await D(() => { __dbg.P.flags.vaylenDone = 1; }); 
  console.log('bad', JSON.stringify(bad));
};
