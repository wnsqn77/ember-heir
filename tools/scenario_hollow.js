// 52차-4 속 빈 고목: door, hidden/lit/again hidden shelves, resin by bolt and by ↑, a bot that climbs with real keys, record, chests, both exits, Kael
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a), bad = [];
  const ok = (n, c, x) => { console.log((c ? 'ok   ' : 'BAD  ') + n, x === undefined ? '' : JSON.stringify(x)); if (!c) bad.push(n); };
  const press = k => D(k => __dbg.pressKey(k), k), rel = k => D(k => __dbg.releaseKey(k), k);
  const st = () => D(() => { const h = __dbg.World.hero; return { x: (h.x + h.w / 2) / 32, y: Math.round((h.y + h.h) / 32 * 10) / 10, g: h.onGround, vy: h.vy }; });
  const go = async (m, sp) => { await D(([m, sp]) => { __dbg.World.hero = null; __dbg.World.load(m, sp); __dbg.World.mons = []; }, [m, sp]); await t.wait(500); };
  const walk = async (x, tol = 0.35) => { for (let i = 0; i < 90; i++) { const s = await st(), d = x - s.x; if (Math.abs(d) < tol) break; const k = d > 0 ? 'right' : 'left'; await press(k); await t.wait(25); await rel(k); } await t.wait(120); };
  const hop = async (a, b, y) => { // jump to the shelf [a,b] with its top at y, from the nearest edge
    const s0 = await st(), mid = (a + b + 1) / 2, k = mid > s0.x ? 'right' : 'left';
    await press(k); await t.wait(30); await press('jump');
    for (let i = 0; i < 45; i++) { await t.wait(16); const s = await st(); if ((k === 'right' && s.x > mid) || (k === 'left' && s.x < mid)) { await rel(k); } if (s.g && i > 12) break; }
    await rel('jump'); await rel(k); await t.wait(80); const s = await st(); return s.g && Math.abs(s.y - y) < 0.2 && s.x > a - 0.4 && s.x < b + 1.4;
  };
  const vis = (x, y) => D(([x, y]) => __dbg.MAPS.hollowtree.platVis(x, y), [x, y]);
  const lit = () => D(() => __dbg.World.ents.filter(e => /^resin/.test(e.id || '') && e.fire()).map(e => e.id).join());
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { Object.assign(__dbg.P.flags, { stolen: 1, intro: 1, igni: 1 }); __dbg.P.lv = 6; });
  await go('forest', 'holIn'); await t.shot('door');
  await t.key('up'); await t.wait(1600); ok('door in', await D(() => __dbg.World.id) === 'hollowtree'); await D(() => { __dbg.World.mons = []; }); await t.shot('dark');
  ok('hidden at first', (await vis(19, 32)) === 0);
  await walk(11.5); await t.key('up'); await t.wait(300); ok('↑ lights resin 1', (await lit()) === 'resin1'); ok('shelf shown', (await vis(19, 32)) === 1); await t.shot('lit1');
  const plan = [[13, 15, 35, 12.6], [18, 20, 32, 15.6], [14, 16, 29, 18.4], [18, 33, 26, 16.5]];
  const climb = async (plan, tag) => { for (const [a, b, y, from] of plan) { await walk(from, 0.3); if (!(await hop(a, b, y))) { ok(tag + ' ' + [a, b, y], false, await st()); return false; } } return true; };
  ok('climb 1', await climb(plan, 'part 1')); 
  await walk(31.2); await t.key('up'); await t.wait(300); ok('resin 2', /resin2/.test(await lit())); await t.shot('lit2');
  ok('climb 2', await climb([[27, 29, 23, 30.2], [22, 24, 20, 27.4], [17, 19, 17, 22.4], [8, 13, 15, 17.4]], 'part 2'));
  await walk(9.5); await t.key('up'); await t.wait(200); ok('resin 3', /resin3/.test(await lit()));
  ok('climb 3', await climb([[15, 17, 12, 13.4], [20, 22, 9, 17.6]], 'part 3'));
  await walk(21.5); await press('right'); await t.wait(30); await rel('right'); await t.wait(100);
  await t.key('atk'); await t.wait(900); let l = await lit(); if (!/resin4/.test(l)) { await D(() => { const h = __dbg.World.hero; __dbg.P.mp = 100; h.face = 1; __dbg.cast && __dbg.cast('firebolt'); }); await t.wait(900); l = await lit(); }
  ok('resin 4 by a shot', /resin4/.test(l), l); await t.shot('lit4');
  ok('climb 4', await climb([[25, 27, 7, 22.6], [28, 33, 4, 27.4]], 'part 4')); await t.wait(400); await t.shot('top');
  ok('record', (await D(() => __dbg.P.flags.holBest)) > 0 && await D(() => __dbg.P.flags.holTop) === 1, await D(() => __dbg.P.flags.holBest));
  const sh = await D(() => { const R = tShades.rec('hollow'); return R && [R.t, R.s.length / 3, R.p]; }); ok('its shade is written down', !!sh && Math.abs(sh[0] - sh[1]) <= 3 && sh[2].length === 2, sh);
  await walk(30.5); await t.key('up'); await t.wait(500); await t.skip(60); ok('bead', await D(() => (__dbg.P.owned.resinbead || 0) === 1));
  await walk(32.6, 0.25); await t.key('up'); await t.wait(1600); ok('top door out', await D(() => __dbg.World.id) === 'forest');
  await go('hollowtree', 'D'); await D(() => { const W = __dbg.World; W.mons = []; }); ok('resin out after reload', (await lit()) === '');
  await t.wait(200); await D(() => { __dbg.MAPS.hollowtree; }); await walk(11.5); await t.key('up'); await t.wait(8600); ok('burns out after 8 s', (await lit()) === ''); ok('hidden again', (await vis(19, 32)) === 0);
  ok('the game of the day hears its time', await D(() => tToday.S.heard.hollow > 0), await D(() => tToday.S.heard));
  console.log('bad', JSON.stringify(bad));
};
