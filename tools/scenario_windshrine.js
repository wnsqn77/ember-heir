// 16차-4 바람의 사당 안쪽: ward pushes back -> door -> mural + 3 lanterns -> upper door -> exit before altar -> boss
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  const okN = async (n) => { for (let i = 0; i < n; i++) { await t.key('ok'); await t.wait(130); } };
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1 }); d.P.lv = 6; d.World.hero = null; d.World.load('forest', 'L'); });
  await t.wait(700);
  await D(() => { const d = __dbg; d.World.hero.x = 124 * 32 + 4; }); await t.wait(800);
  await okN(6); await t.shot('ward');
  console.log('ward', await D(() => [__dbg.P.flags.shrineQ, __dbg.World.hero.x / 32 | 0, !!__dbg.World.fight, __dbg.questList()[0][1]].join(' | ')));
  console.log('entry', await D(() => { const e = __dbg.World.ents.find(o => o.sp === 'shrIn'); return e ? (e.x / 32 | 0) + ',' + (e.y / 32 | 0) : 'none'; }));
  await D(() => { __dbg.runScript(() => __dbg.warpTo('windshrine', 'D')); }); await t.wait(1500);
  await t.shot('inside');
  for (const id of ['wl1', 'mural', 'wl2', 'wl3']) {
    await D(([id]) => { const d = __dbg, e = d.World.ents.find(o => o.id === id); d.World.hero.x = e.x - 30; d.World.hero.y = e.y - d.World.hero.h; d.runScript(() => e.talk()); }, [id]);
    await t.wait(300); if (id === 'mural') await t.shot('mural'); await okN(id === 'mural' ? 8 : 5); if (id === 'wl3') { await t.wait(300); await t.shot('lit'); await okN(4); }
  }
  console.log('lit', await D(() => [__dbg.P.flags.shrineDone, __dbg.P.flags.muralSeen].join()));
  await D(() => { __dbg.runScript(() => __dbg.warpTo('windshrine', 'Y')); }); await t.wait(1200); await t.shot('upper');
  await D(() => { __dbg.runScript(() => __dbg.warpTo('forest', 'shrOut')); }); await t.wait(1500);
  console.log('out', await D(() => (__dbg.World.id + ' ' + (__dbg.World.hero.x / 32 | 0))));
  await t.key('right', 700); await t.wait(1500); await okN(10); await t.wait(1500);
  console.log('boss', await D(() => !!__dbg.World.fight + ' ' + __dbg.World.mons.filter(m => m.alive && m.boss).map(m => m.id).join()));
  await t.shot('boss');
};
