// 17차-4 봉인지기의 순례길: Elda at the barrier -> door -> 5 stones (fight each) -> ring, heart 95%
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  const okN = async (n, w = 180) => { for (let i = 0; i < n; i++) { await t.key('ok'); await t.wait(w); } };
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1, ember1: 1, tombDone: 1, mainSeal: 1, gateMine: 1, ember2: 1, havenRaid: 1, doorDone: 1, confess: 1, beacon1: 1, beacon2: 1, beacon3: 1, gateSnow: 1, ember3: 1, kaelRival: 1, archiveDone: 1, frostDone: 1 }); d.P.lv = 22; Object.assign(d.P.base, { hp: 6000, mag: 300 }); d.P.hp = 6000; d.World.hero = null; d.World.load('snow2', 'L'); });
  await t.wait(800);
  await D(() => { __dbg.runScript(() => __dbg.MAPS.snow2.legend.G.e.locked()); }); await okN(10, 200);
  console.log('told', await D(() => [__dbg.P.flags.pilgrimTold, JSON.stringify(__dbg.questList().slice(-1))].join(' ')));
  console.log('door', await D(() => { const e = __dbg.World.ents.find(o => o.sp === 'pilJ'); return e ? (e.x / 32 | 0) + ',' + (e.y / 32 | 0) : 'none'; }));
  await D(() => { __dbg.runScript(() => __dbg.warpTo('pilgrim', 'D')); }); await t.wait(1500); await t.shot('entry');
  for (const n of [1, 2, 3, 4, 5]) {
    await D(([n]) => { const d = __dbg, e = d.World.ents.find(o => o.id === 'pstone' + n); d.World.hero.x = e.x - 40; d.World.hero.y = e.y - d.World.hero.h; d.runScript(() => e.talk()); }, [n]);
    await okN(6, 200); await t.wait(1300); if (n === 3) await t.shot('stone_fight');
    await D(() => { for (const m of __dbg.World.mons) if (m.alive) __dbg.killMon(m); }); await t.wait(1800); await okN(n === 5 ? 14 : 7, 200); await t.wait(400);
    if (n === 2) await t.shot('stone_set');
  }
  console.log('stones', await D(() => [1,2,3,4,5].map(i => __dbg.P.flags['pstone' + i] || 0).join() + ' done ' + __dbg.P.flags.pilgrimDone));
  const hp = await D(() => { const d = __dbg; d.World.hero = null; d.World.load('throne', 'L'); const m = d.spawnMon('heart', 600, 200, {}); const r = [m.hp, m.max]; m.alive = false; return r.join('/'); });
  console.log('heart', hp);
};
