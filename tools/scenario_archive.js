// M7 「얼어붙은 기록관」: barrier -> Elda -> 3 records -> sealed door -> warden -> scroll + Elda -> barrier goes on to M3
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  const okN = async (n) => { for (let i = 0; i < n; i++) { await t.key('ok'); await t.wait(130); } };
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1, ember1: 1, tombDone: 1, mainSeal: 1, gateMine: 1, ember2: 1, havenRaid: 1, confess: 1, beacon1: 1, beacon2: 1, beacon3: 1, beaconQ: 1, gateSnow: 1, ember3: 1, kaelRival: 1 }); d.P.lv = 22; Object.assign(d.P.base, { hp: 6000, mag: 300 }); d.P.hp = 6000; d.World.hero = null; d.World.load('snow2', 'L'); });
  await t.wait(700);
  await D(() => { __dbg.MAPS.snow2.legend.G.e.locked(); }); await okN(8);
  console.log('start', await D(() => [__dbg.P.flags.archiveQ, __dbg.questList()[0][1]].join(' | ')));
  await D(() => { const d = __dbg, e = d.World.ents.find(o => o.sp === 'arcJ'); console.log(!!e); if (e) { d.World.hero.x = e.x - 20; } }); await t.wait(300);
  await t.shot('shrine_stair');
  await D(() => { __dbg.runScript(() => __dbg.warpTo('archive', 'D')); }); await t.wait(1500);
  await t.shot('archive_entry');
  await D(() => { const d = __dbg, e = d.World.ents.find(o => o.type === 'door' && o.sp === 'X'); d.World.hero.x = e.x - 20; e.locked && e.locked(); }); await okN(3);
  for (const n of [1, 2, 3]) { await D(([n]) => { const e = __dbg.World.ents.find(o => o.id === 'arcRec' + n); __dbg.World.hero.x = e.x - 30; e.talk(); }, [n]); await okN(6); if (n === 2) await t.shot('record2'); }
  console.log('records', await D(() => __dbg.questList()[0][1]));
  await D(() => { __dbg.runScript(() => __dbg.warpTo('archive', 'Y')); }); await t.wait(1500);
  await D(() => { const d = __dbg; for (const m of d.World.mons) m.alive = false; d.World.hero.x = 79 * 32; }); await t.wait(1500); await okN(14); await t.wait(1500);
  await t.shot('warden');
  console.log('boss', await D(() => __dbg.World.mons.filter(m => m.alive && m.boss).map(m => m.id + ':' + m.w + 'x' + m.h + ' @' + (m.x|0) + ',' + (m.y|0) + ' hero ' + (__dbg.World.hero.x|0) + ' cam ' + (__dbg.World.cam.x|0) + ',' + (__dbg.World.cam.y|0) + ' hidden ' + m.hidden).join(' ')));
  for (let i = 0; i < 20; i++) { await t.key('atk', 120); await t.wait(80); }
  await t.shot('warden_fight');
  console.log('bstate', await D(() => __dbg.World.mons.filter(m => m.alive && m.boss).map(m => JSON.stringify({ fade: m.fade, spawnT: m.spawnT, sc: m.sc, ghost: m.ghost, alpha: m.alpha, st: m.st, sil: m.sil, dark: __dbg.World.m.dark })).join(' ')));
  await D(() => { for (const m of __dbg.World.mons) if (m.alive && m.boss) __dbg.killMon(m); }); await t.wait(1500);
  for (let i = 0; i < 30; i++) { await t.key('ok'); await t.wait(160); if (i === 12) await t.shot('scroll'); }
  console.log('done', await D(() => __dbg.P.flags.archiveDone));
  await D(() => { const d = __dbg; d.World.hero = null; d.World.load('snow2', 'L'); }); await t.wait(700);
  await D(() => { __dbg.MAPS.snow2.legend.G.e.locked(); }); await okN(8);
  console.log('next', await D(() => [__dbg.P.flags.execQ, 'frostQ ' + __dbg.P.flags.frostQ, __dbg.questList()[0][1]].join(' | ')));
};
