// Main quest steps M1 (mine seal) and M2 (three beacons)
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  const run = async (fn, arg, n = 10) => { await D(fn, arg); for (let i = 0; i < n; i++) { await t.key('ok'); await t.wait(120); } await t.wait(300); };
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1, ember1: 1, tombDone: 1, vaylenDone: 1 }); d.P.lv = 12; Object.assign(d.P.base, { hp: 2000, mag: 200 }); d.P.hp = 2000; d.World.hero = null; d.World.load('plains', 'L'); });
  await t.wait(600);
  console.log('placed', await D(() => ['plains', 'forest', 'ashpath'].map(m => m + ':' + __dbg.MAPS[m].rows.map((r, y) => [r.indexOf('$'), r.indexOf('%'), y]).filter(a => a[0] >= 0 || a[1] >= 0).map(a => a.join('/')).join(' ')).join(' | ')));
  await run(() => { __dbg.MAPS.plains.legend.M.e.locked(); });
  console.log('m1 start', await D(() => [__dbg.P.flags.mainSealQ, __dbg.questList()[0][1]].join(' | ')));
  await D(() => { const d = __dbg; d.World.hero = null; d.World.load('ashpath', 'L'); }); await t.wait(800);
  await D(() => { const d = __dbg, e = d.World.ents.find(o => o.id === 'sealBox'); d.World.hero.x = e.x - 40; d.World.hero.y = e.y - 64; }); await t.wait(400);
  await run(() => { const e = __dbg.World.ents.find(o => o.id === 'sealBox'); e.talk(); }, null, 4);
  await t.shot('m1_fight');
  for (let i = 0; i < 40; i++) { await D(() => { for (const m of __dbg.World.mons) if (m.alive && m.inFight) { m.hp = 1; } }); await t.key('atk', 100); if (!(await D(() => !!__dbg.World.fight))) break; }
  for (let i = 0; i < 12; i++) { await t.key('ok'); await t.wait(150); }
  console.log('m1 done', await D(() => __dbg.P.flags.mainSeal));
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { gateMine: 1, ember2: 1, havenRaid: 1 }); d.World.hero = null; d.World.load('plains', 'L'); }); await t.wait(600);
  await run(() => { __dbg.MAPS.plains.legend.K.e.locked(); });
  for (const [m, i] of [['plains', 1], ['forest', 2], ['ashpath', 3]]) {
    await D(([m]) => { const d = __dbg; d.World.hero = null; d.World.load(m, 'L'); }, [m]); await t.wait(700);
    await run(([i]) => { const e = __dbg.World.ents.find(o => o.id === 'beacon' + i); __dbg.World.hero.x = e.x - 30; __dbg.World.hero.y = e.y - 64; e.talk(); }, [i], 6);
    if (i === 3) await t.shot('beacon_lit');
  }
  console.log('m2', await D(() => [1, 2, 3].map(i => __dbg.P.flags['beacon' + i]).join(',')), await D(() => __dbg.questList()[0][1]));
};
