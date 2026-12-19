// M6 「하르벤 습격」: pass gate hint -> village raid (2 waves, Mina, Iska) -> scarf -> confession at the temple still runs
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  const okN = async (n) => { for (let i = 0; i < n; i++) { await t.key('ok'); await t.wait(130); } };
  const clear = async () => { for (let i = 0; i < 60; i++) { const f = await D(() => { const d = __dbg; for (const m of d.World.mons) if (m.alive && m.inFight) d.killMon(m); return !!d.World.fight; }); await okN(1); if (!f) { const busy = await D(() => __dbg.World.mons.some(m => m.alive && m.inFight)); if (!busy) break; } } };
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1, ember1: 1, tombDone: 1, mainSeal: 1, gateMine: 1, ember2: 1 }); d.P.lv = 15; Object.assign(d.P.base, { hp: 3000, mag: 200 }); d.P.hp = 3000; d.World.hero = null; d.World.load('plains', 'L'); });
  await t.wait(600);
  await D(() => { __dbg.MAPS.plains.legend.K.e.locked(); }); await okN(4);
  console.log('pass', await D(() => __dbg.questList()[0][1]));
  await D(() => { __dbg.runScript(() => __dbg.warpTo('village', 'R')); }); await t.wait(1500);
  await okN(4); await t.shot('raid_start');
  for (let k = 0; k < 14; k++) { await t.wait(1200); if (k < 4) await t.shot('raid_w' + k); await clear(); await okN(8); if (await D(() => !!__dbg.P.flags.havenRaid)) break; }
  await okN(20);
  console.log('state', await D(() => [__dbg.P.flags.havenRaid, __dbg.MAPS.village.safe, __dbg.questList()[0][1]].join(' | ')));
  await t.shot('raid_end');
  await D(() => { __dbg.P.flags.doorDone = 1; __dbg.runScript(() => __dbg.warpTo('temple', 'start')); }); // the door case is covered by scenario_doorcase await t.wait(1500);
  await okN(40); await t.shot('temple');
  console.log('confess', await D(() => __dbg.P.flags.confess));
};
