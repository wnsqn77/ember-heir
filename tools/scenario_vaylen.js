// 17차-3 재의 감찰관 베일런: ash-path beacon during M2 -> scene -> boss -> seal -> beacon lights
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  const okN = async (n, w = 180) => { for (let i = 0; i < n; i++) { await t.key('ok'); await t.wait(w); } };
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1, ember1: 1, tombDone: 1, mainSeal: 1, gateMine: 1, ember2: 1, havenRaid: 1, doorDone: 1, confess: 1, beaconQ: 1, beacon1: 1, beacon2: 1 }); d.P.lv = 16; Object.assign(d.P.base, { hp: 3000, mag: 250 }); d.P.hp = 3000; d.World.hero = null; d.World.load('ashpath', 'L'); });
  await t.wait(800);
  await D(() => { const d = __dbg, e = d.World.ents.find(o => o.id === 'beacon3'); d.World.hero.x = e.x - 30; d.World.hero.y = e.y - d.World.hero.h; d.runScript(() => e.talk()); }); await okN(24, 200); await t.wait(1800);
  await t.shot('vaylen');
  console.log('boss', await D(() => !!__dbg.World.fight + ' ' + __dbg.World.mons.filter(m => m.alive && m.boss).map(m => m.id + ':' + m.w + 'x' + m.h).join()));
  for (let i = 0; i < 12; i++) { await t.key('atk', 120); await t.wait(80); }
  await t.shot('vaylen_fight');
  await D(() => { for (const m of __dbg.World.mons) if (m.alive && m.boss) __dbg.killMon(m); }); await t.wait(2500); await okN(26, 200); await t.wait(800);
  console.log('done', await D(() => [__dbg.P.flags.vaylenDone, __dbg.P.flags.beacon3].join()));
};
