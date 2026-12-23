// 「병아리 찾기」: six spots on safe ground beside a ladder, found by touch, counted at once, follow, go home at the coop, reward once, then one egg bun per 30 kills; never in Kael's run
module.exports = async (t) => { await t.wait(700); const D = (f, a) => t.ev(f, a), ok = (n, c, x) => console.log((c ? 'ok   ' : 'BAD  ') + n, c || x === undefined ? '' : JSON.stringify(x));
  await D(() => localStorage.clear()); await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1, ember1: 1, ember2: 1, shrineDone: 1, chSeen: {} }); d.P.lv = 12; Object.assign(d.P.base, { hp: 9000 }); d.P.hp = 9000; });
  const go = (id, tx, ty) => D(([id, tx, ty]) => { const W = __dbg.World; W.hero = null; W.load(id, 'L'); const h = W.hero; W.mons.forEach(m => { m.alive = false; m.respawn = false; }); if (tx !== undefined) { h.x = tx * 32; h.y = (ty + 1) * 32 - h.h; } }, [id, tx, ty]);
  const idle = async (n = 14) => { for (let i = 0; i < n; i++) { await t.key('ok', 50); await t.wait(170); if (!(await D(() => __dbg.World.busy))) break; } };
  const coop = async () => { await D(() => { const W = __dbg.World, e = W.ents.find(e => e.id === 'coop'); W.hero.x = e.x - 6; W.hero.y = 11 * 32 - W.hero.h; }); await t.wait(250); await t.key('up', 60); await t.wait(350); await t.shot('coop'); await idle(24); await t.wait(200); };
  const spots = await D(() => tChick().spots), bad = [];
  for (const [id, x, y] of spots) { // open cell, floor under it, and a ladder reached on foot along the same floor with no gap
    const r = await D(([id, x, y]) => { const R = __dbg.MAPS[id].rows, s = c => /[#=H]/.test(c), o = c => c !== '#'; if (R[y][x] === '#' || !/[#=]/.test(R[y + 1][x])) return 'no floor'; for (const d of [-1, 1]) { let gap = 0; for (let k = x; k > 0 && k < R[0].length && o(R[y][k]); k += d) { if (R[y][k] === 'H') return 'ok'; if (s(R[y + 1][k])) gap = 0; else if (++gap > 3) break; } } return 'no ladder'; }, [id, x, y]); if (r !== 'ok') bad.push([id, r]);
  }
  ok('six maps, all on a floor by a ladder', spots.length === 6 && new Set(spots.map(s => s[0])).size === 6 && !bad.length, bad);
  await go('village'); await t.wait(400); await coop(); ok('the coop asks', await D(() => __dbg.P.flags.chickQ) === 1);
  let n = 0; for (const [id, x, y] of spots) {
    await go(id, x - 2.6, y); await t.wait(300); if (n < 2) await t.shot('find' + n); const before = await D(() => tChick().out);
    await D(([x, y]) => { const h = __dbg.World.hero; h.x = x * 32; h.y = (y + 1) * 32 - h.h; }, [x, y]); await t.wait(250); n++; const o = await D(() => tChick().out); if (o !== before + 1) ok(id + ' found', false, [before, o]);
  }
  ok('all six follow', await D(() => tChick().out) === 6);
  await go('plains', 40, 10); await t.wait(200); await t.key('right', 900); await t.shot('line');
  const g0 = await D(() => [__dbg.P.gold, __dbg.P.exp, __dbg.P.lv]); await go('village'); await t.wait(400); await coop();
  const r = await D(() => ({ g: __dbg.P.gold, home: __dbg.P.flags.chickHome, done: __dbg.P.flags.chickDone, out: tChick().out, busy: !!__dbg.World.busy })); ok('home, paid once', r.g === g0[0] + 400 && r.home === 6 && r.done === 1 && r.out === 0 && !r.busy, r);
  const egg = () => D(() => __dbg.P.inv.eggbread || 0); await coop(); ok('the first bun', await egg() === 1); await coop(); ok('one at a time', await egg() === 1);
  await D(() => { __dbg.P.inv.eggbread = 0; }); await coop(); ok('not before thirty more kills', await egg() === 0); await D(() => { __dbg.P.kills.slime = (__dbg.P.kills.slime || 0) + 30; }); await coop(); ok('thirty kills later another', await egg() === 1);
  await D(() => { __dbg.openMenu(); }); await t.wait(400); await t.shot('bag'); await t.key('cancel'); await t.wait(300);
  ok('no more pay', await D(() => __dbg.P.gold) === g0[0] + 400); await t.shot('home');
  ok('quest log', (await D(() => __dbg.questList().filter(q => q[0] === '병아리 찾기').map(q => [q[1].slice(0, 2), q[2]])))[0].join() === '완료,true');
  await D(() => { __dbg.P.hero = 'kael'; }); await go('village'); await t.wait(300); ok('not in the Kael run', await D(() => !__dbg.questList().some(q => q[0] === '병아리 찾기') && tChick().out === 0));
};
