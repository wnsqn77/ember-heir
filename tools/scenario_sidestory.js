// S8 순찰대의 마지막 보고 + S9 세린의 자장가
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  const okN = async (n) => { for (let i = 0; i < n; i++) { await t.key('ok'); await t.wait(130); } };
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1, ember1: 1, tombDone: 1, mainSeal: 1, gateMine: 1, ember2: 1, havenRaid: 1, tomPatrolDone: 1 }); d.P.lv = 20; Object.assign(d.P.base, { hp: 6000, mag: 300 }); d.P.hp = 6000; d.World.hero = null; d.World.load('village', 'L'); });
  await t.wait(700);
  await D(() => { __dbg.MAPS.village.legend.T.e.talk(); }); await okN(12);
  console.log('S8 start', await D(() => __dbg.P.flags.badgeQ + ' | ' + JSON.stringify(__dbg.questList().find(q => q[0] === '순찰대의 마지막 보고'))));
  for (const [map, n] of [['plains', 1], ['forest', 2], ['ashpath', 3]]) {
    await D(([m]) => { const d = __dbg; d.World.hero = null; d.World.load(m, 'L'); }, [map]); await t.wait(700);
    const has = await D(([n]) => { const d = __dbg, e = d.World.ents.find(o => o.id === 'badge' + n); if (!e) return 'none'; d.World.hero.x = e.x - 20; d.World.hero.y = e.y; d.runScript(() => e.talk()); return (e.x / 32 | 0) + ',' + (e.y / 32 | 0); }, [n]);
    console.log('badge', n, map, has);
    await t.wait(400); if (n === 3) { await okN(3); await t.wait(1500); await t.shot('ambush'); await D(() => { for (const m of __dbg.World.mons) if (m.alive) __dbg.killMon(m); }); await t.wait(2500); console.log("after ambush", await D(() => __dbg.World.mons.filter(m=>m.alive).length)); }
    await okN(6); if (n === 1) await t.shot("badge1"); console.log("flags", await D(() => [1,2,3].map(k => __dbg.P.flags["badge"+k]).join()));
  }
  await D(() => { const d = __dbg; d.World.hero = null; d.World.load('village', 'L'); }); await t.wait(700);
  const g0 = await D(() => __dbg.P.gold);
  await D(() => { __dbg.MAPS.village.legend.T.e.talk(); }); await okN(16);
  console.log('S8 done', await D(([g]) => __dbg.P.flags.badgeDone + ' gold+' + (__dbg.P.gold - g), [g0]));
  // S9
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { confess: 1, ember3: 1, archiveDone: 1 }); d.World.hero = null; d.World.load('snow1', 'L'); }); await t.wait(700);
  await D(() => { __dbg.MAPS.snow1.legend.E.e.talk(); }); await okN(12);
  console.log('S9 start', await D(() => __dbg.P.flags.verseQ));
  for (const [map, n] of [['snow1', 1], ['snow2', 2], ['archive', 3]]) {
    await D(([m]) => { const d = __dbg; d.World.hero = null; d.World.load(m, m === 'archive' ? 'D' : 'L'); }, [map]); await t.wait(700);
    const has = await D(([n]) => { const d = __dbg, e = d.World.ents.find(o => o.id === 'verse' + n); if (!e) return 'none'; d.World.hero.x = e.x - 20; d.World.hero.y = e.y; d.runScript(() => e.talk()); return (e.x / 32 | 0) + ',' + (e.y / 32 | 0); }, [n]);
    console.log('verse', n, map, has); await t.wait(300); if (n === 3) await t.shot("verse3"); await okN(6);
  }
  await D(() => { const d = __dbg; d.World.hero = null; d.World.load('snow1', 'L'); }); await t.wait(700);
  await D(() => { __dbg.MAPS.snow1.legend.E.e.talk(); }); await okN(14);
  console.log('S9 done', await D(() => __dbg.P.flags.verseDone + ' ' + JSON.stringify(__dbg.questList().slice(-2))));
};
