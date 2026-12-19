// M8 심장의 뿌리: throne door -> Sirin -> crack -> 3 roots (echo + fight) -> sealed door -> root core -> door opens
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  const okN = async (n) => { for (let i = 0; i < n; i++) { await t.key('ok'); await t.wait(130); } };
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1, ember1: 1, tombDone: 1, mainSeal: 1, gateMine: 1, ember2: 1, havenRaid: 1, confess: 1, beacon1: 1, beacon2: 1, beacon3: 1, gateSnow: 1, ember3: 1, kaelRival: 1, archiveDone: 1, citSigil: 1, gateCit: 1, kaelAlly: 1, sirinDone: 1, cell1: 1, cell2: 1, cell3: 1, cellQ: 1 }); d.P.lv = 28; Object.assign(d.P.base, { hp: 9000, mag: 400 }); d.P.hp = 9000; d.World.hero = null; d.World.load('citadel2', 'L'); });
  await t.wait(800);
  await D(() => { const e = __dbg.MAPS.citadel2.legend.V.e; console.log('lock', e.lock()); __dbg.runScript(() => e.locked()); }); await okN(14);
  console.log('start', await D(() => [__dbg.P.flags.rootsQ, __dbg.questList()[0][1]].join(' | ')));
  await D(() => { const d = __dbg, e = d.World.ents.find(o => o.sp === 'rtJ'); console.log('crack', !!e, e && (e.x / 32 | 0)); if (e) d.World.hero.x = e.x - 20; }); await t.wait(300);
  await t.shot('crack');
  await D(() => { __dbg.runScript(() => __dbg.warpTo('roots', 'D')); }); await t.wait(1500);
  console.log('ally', await D(() => (__dbg.World.allies || []).map(a => a.kind).join()));
  await t.shot('roots_entry');
  for (const n of [1, 2, 3]) {
    await D(([n]) => { const d = __dbg, e = d.World.ents.find(o => o.id === 'root' + n); d.World.hero.x = e.x - 30; d.World.hero.y = e.y; d.runScript(() => e.talk()); }, [n]);
    await okN(11); await t.wait(1200); if (n === 1) await t.shot('root_fight');
    await D(() => { for (const m of __dbg.World.mons) if (m.alive) __dbg.killMon(m); }); await t.wait(1800);
    await okN(4); if (n === 3) await okN(2);
    console.log('root', n, await D(() => __dbg.P.flags['root' + [1,2,3].find(k => !__dbg.P.flags['root'+k]) ] === undefined ? 'all' : [1,2,3].map(k => __dbg.P.flags['root'+k]).join()));
  }
  await t.shot('root_burnt');
  await D(() => { const d = __dbg, e = d.World.ents.find(o => o.type === 'door' && o.sp === 'X'); console.log('Xlock', e.lock()); }); 
  await D(() => { __dbg.runScript(() => __dbg.warpTo('roots', 'Y')); }); await t.wait(1500);
  await D(() => { const d = __dbg; for (const m of d.World.mons) m.alive = false; d.World.hero.x = 81 * 32; }); await t.wait(1500); await okN(8); await t.wait(1800);
  await t.shot('rootcore');
  console.log('boss', await D(() => __dbg.World.mons.filter(m => m.alive && m.boss).map(m => m.id + ':' + m.w + 'x' + m.h).join(' ')));
  for (let i = 0; i < 16; i++) { await t.key('atk', 120); await t.wait(80); }
  await t.shot('rootcore_fight');
  await D(() => { for (const m of __dbg.World.mons) if (m.alive && m.boss) __dbg.killMon(m); }); await t.wait(1500);
  await okN(16);
  console.log('done', await D(() => __dbg.P.flags.rootsDone + ' lock ' + __dbg.MAPS.citadel2.legend.V.e.lock()));
};
