// M5 「첫 화로지기의 묘」: mine gate hint -> Elda opens the stair -> wrong brazier order -> right order -> warden -> vision -> mine gate goes on to M1
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  const run = async (fn, arg, n = 12) => { await D(fn, arg); for (let i = 0; i < n; i++) { await t.key('ok'); await t.wait(120); } await t.wait(300); };
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1, ember1: 1 }); d.P.lv = 10; Object.assign(d.P.base, { hp: 3000, mag: 160 }); d.P.hp = 3000; d.World.hero = null; d.World.load('plains', 'L'); });
  await t.wait(600);
  await run(() => { __dbg.MAPS.plains.legend.M.e.locked(); });
  console.log('hint', await D(() => [__dbg.P.flags.tombHint, __dbg.questList()[0][1]].join(' | ')));
  await D(() => { const d = __dbg; d.World.hero = null; d.World.load('temple', 'start'); }); await t.wait(800);
  await run(() => { const e = __dbg.World.ents.find(o => o.id === 'eldaT'); e.talk(); }, null, 14);
  console.log('elda', await D(() => [__dbg.P.flags.tombQ, !!__dbg.World.ents.find(o => o.type === 'door' && o.to && o.to[0] === 'tomb'), __dbg.questList()[0][1]].join(' | ')));
  await t.shot('temple_stair');
  await D(() => { const d = __dbg; d.World.hero = null; d.World.load('tomb', 'D'); }); await t.wait(800);
  await t.shot('tomb_entry');
  // wrong order: 1 first
  const braz = async (n) => { await D(([n]) => { const e = __dbg.World.ents.find(o => o.id === 'tbraz' + n); __dbg.World.hero.x = e.x - 30; e.talk(); }, [n]); for (let i = 0; i < 5; i++) { await t.key('ok'); await t.wait(150); } await t.wait(200); };
  await braz(1); console.log('wrong', await D(() => __dbg.World.mons.filter(m => m.alive && m.id === 'tombskel').length));
  await t.shot('tomb_wrong');
  await D(() => { for (const m of __dbg.World.mons) m.alive = false; });
  await braz(3); await braz(2); await braz(1);
  console.log('gate', await D(() => __dbg.P.flags.tombGate));
  await t.shot('tomb_solved');
  await D(() => { const d = __dbg, e = d.World.ents.find(o => o.type === 'door' && o.sp === 'X'); d.World.hero.x = e.x - 10; }); await t.wait(200);
  await D(() => { __dbg.World.hero = null; __dbg.World.load('tomb', 'Y'); }); await t.wait(700);
  await t.shot('tomb_spikes');
  for (let i = 0; i < 8; i++) { await t.key('ok'); await t.wait(150); }
  await D(() => { const d = __dbg; d.World.hero.x = 66 * 32; for (const m of d.World.mons) m.alive = false; }); await t.wait(1500);
  for (let i = 0; i < 8; i++) { await t.key('ok'); await t.wait(150); }
  await t.shot('warden');
  for (let i = 0; i < 25; i++) { await t.key('atk', 120); await t.wait(80); }
  await t.shot('warden_fight');
  console.log('boss', await D(() => __dbg.World.mons.filter(m => m.alive).map(m => m.id + ':' + m.w + 'x' + m.h).join(' ')));
  await D(() => { for (const m of __dbg.World.mons) if (m.alive && m.boss) __dbg.killMon(m); }); await t.wait(1500);
  for (let i = 0; i < 30; i++) { await t.key('ok'); await t.wait(160); if (i === 6) await t.shot('vision'); }
  console.log('done', await D(() => [__dbg.P.flags.tombDone, !!__dbg.P.inv.artenoath || JSON.stringify(Object.keys(__dbg.P.inv)).includes('artenoath')].join(',')));
  await D(() => { const d = __dbg; d.World.hero = null; d.World.load('plains', 'L'); }); await t.wait(600);
  await run(() => { __dbg.MAPS.plains.legend.M.e.locked(); });
  console.log('next', await D(() => [__dbg.P.flags.mainSealQ, __dbg.questList()[0][1]].join(' | ')));
};
