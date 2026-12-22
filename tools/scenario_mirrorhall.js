// 57차-4 거울 얼음 방: walk in from the citadel, solve the three rooms with real keys, chests, flags kept, blade and fireball
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a), bad = [];
  const ok = (n, c, x) => { console.log((c ? 'ok   ' : 'BAD  ') + n, x === undefined ? '' : JSON.stringify(x)); if (!c) bad.push(n); };
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1, ember1: 1, ember2: 1, ember3: 1, gateSnow: 1 }); d.P.lv = 22; d.P.mp = 99; const W = d.World; W.hero = null; W.load('citadel2', 'L'); const h = W.hero; h.x = 34 * 32 + 5; h.y = 22 * 32 - h.h; h.inv = 99; W.mons = []; });
  await t.wait(500); await t.shot('door'); await t.key('up'); await t.wait(1500); ok('walked in', await D(() => __dbg.World.id) === 'mirrorhall'); await t.skip(200);
  const go = x => D(x => { const h = __dbg.World.hero; h.x = x * 32; h.y = 16 * 32 - h.h; h.vx = 0; h.face = 1; }, x);
  const F = k => D(k => __dbg.P.flags[k] || 0, k), solid = x => D(x => __dbg.World.grid[14][x] === 'I', x);
  await go(5); await t.wait(500); await t.shot('room1'); ok('door 1 shut', await solid(15)); await t.key('atk'); await t.wait(450); await t.shot('bounce'); await t.wait(700); ok('room 1', await F('mir1') === 1 && !(await solid(15)));
  await t.hold('right', 3600); const x1 = await D(() => __dbg.World.hero.x / 32); ok('walked through', x1 > 16, x1);
  await go(21); await t.wait(500); await t.key('atk'); await t.wait(700); await t.shot('room2'); await t.wait(900); ok('room 2', await F('mir2') === 1);
  await go(33); await t.wait(600); await t.key('atk'); await t.wait(1800); ok('room 3 needs turning', !(await F('mir3'))); await t.shot('room3');
  await go(34.2); await t.wait(300); await t.key('up'); await t.wait(400); await go(39.2); await t.wait(300); await t.key('up'); await t.wait(400); ok('mirrors turned', await D(() => MIR.list[4].k + MIR.list[5].k) === '/\\');
  await go(33); await t.wait(500); await t.key('atk'); await t.wait(1000); await t.shot('room3b'); await t.wait(1000); ok('room 3', await F('mir3') === 1 && !(await solid(48)));
  await go(51.2); const g0 = await D(() => __dbg.P.gold); await t.wait(400); await t.key('up'); await t.wait(700); await t.skip(300); await go(53.2); await t.wait(300); await t.key('up'); await t.wait(700); await t.skip(300); ok('chests', await D(() => __dbg.P.gold) >= g0 + 400 && await D(() => (__dbg.P.inv.hiether || 0) >= 2)); await t.shot('end');
  await go(55.2); await t.wait(300); await t.key('up'); await t.wait(1500); ok('back out', await D(() => __dbg.World.id) === 'citadel2');
  await D(() => { __dbg.World.load('mirrorhall', 'D'); }); await t.wait(300); ok('stays open', !(await solid(15)) && !(await solid(31)) && !(await solid(48)));
  // a fireball turns too, and a blade throws a flame; no direct shot reaches a lamp from the floor
  const reset = i => D(i => { delete __dbg.P.flags['mir' + i]; __dbg.World.load('mirrorhall', 'D'); }, i);
  await reset(1); await go(8.9); await D(() => { __dbg.P.skills.fireball = 1; __dbg.P.keys[0] = 'fireball'; }); await t.wait(300); await t.key('s1'); await t.wait(1500); ok('fireball', await F('mir1') === 1);
  await reset(1); await go(8.8); const w = await D(() => { const id = Object.keys(__dbg.EQUIP).find(k => /sword/.test(__dbg.EQUIP[k].look || '')); __dbg.P.eq.wpn = id; return id; }); await t.wait(200); await t.key('atk'); await t.wait(1500); ok('blade ' + w, await F('mir1') === 1);
  console.log('bad', JSON.stringify(bad));
};
