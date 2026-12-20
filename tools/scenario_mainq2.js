// Main quest steps M3 (cult executor) and M4 (Frostvale prisoners)
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  const run = async (fn, arg, n = 10) => { await D(fn, arg); for (let i = 0; i < n; i++) { await t.key('ok'); await t.wait(120); } await t.wait(300); };
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1, ember1: 1, ember2: 1, ember3: 1, gateMine: 1, gateSnow: 1, kaelRival: 1, archiveDone: 1, frostDone: 1 }); d.P.lv = 20; Object.assign(d.P.base, { hp: 3000, mag: 300 }); d.P.hp = 3000; d.World.hero = null; d.World.load('snow2', 'L'); });
  await t.wait(700);
  console.log('E cell', await D(() => __dbg.MAPS.snow2.rows.map((r, y) => [r.indexOf('E'), y]).filter(a => a[0] >= 0).join(' ')));
  await run(() => { __dbg.MAPS.snow2.legend.G.e.locked(); });
  console.log('m3 start', await D(() => [__dbg.P.flags.execQ, __dbg.P.flags.gateCit, __dbg.questList()[0][1]].join(' | ')));
  await D(() => { const d = __dbg; d.World.hero = null; d.World.load('execvault', 'D'); }); await t.wait(900);
  await t.shot('vault');
  await run(() => { __dbg.MAPS.execvault.legend.Q.e.fn(); }, null, 12);
  for (let i = 0; i < 30 && !(await D(() => !!__dbg.World.fight)); i++) { await t.key('ok'); await t.wait(200); }
  await t.wait(1800); await t.shot('exec_fight');
  console.log('fight', await D(() => { const f = __dbg.World.fight; return f ? f.mons.map(m => m.id + ' ' + m.hp + '/' + m.max).join(',') : 'none'; }));
  for (let i = 0; i < 60; i++) { await D(() => { const h = __dbg.World.hero; for (const m of __dbg.World.mons) if (m.alive && m.inFight) { m.hp = Math.min(m.hp, 3); m.inv = 0; m.x = h.x + 90; m.y = h.y + h.h - m.h; m.cy = m.y; h.face = 1; } }); await t.key('atk', 100); if (!(await D(() => !!__dbg.World.fight))) break; }
  for (let i = 0; i < 12; i++) { await t.key('ok'); await t.wait(150); }
  console.log('m3 done', await D(() => __dbg.P.flags.citSigil));
  await D(() => { const d = __dbg; d.World.hero = null; d.World.load('snow2', 'L'); }); await t.wait(600);
  await run(() => { __dbg.MAPS.snow2.legend.G.e.locked(); }, null, 8);
  console.log('gateCit', await D(() => __dbg.P.flags.gateCit));
  // M4
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { sirinDone: 1, kaelAlly: 0 }); d.World.hero = null; d.World.load('citadel2', 'L'); }); await t.wait(800);
  await run(() => { __dbg.MAPS.citadel2.legend.V.e.locked(); });
  console.log('m4 start', await D(() => [__dbg.P.flags.cellQ, __dbg.MAPS.citadel2.legend.V.e.lock(), __dbg.questList()[0][1]].join(' | ')));
  await D(() => { const d = __dbg; d.P.flags.kaelAlly = 1; d.World.hero = null; d.World.load('citadel1', 'r'); }); await t.wait(900);
  console.log('cells', await D(() => __dbg.World.ents.filter(o => /^cell/.test(o.id)).map(o => o.id + '@' + Math.round(o.x / 32) + ',' + Math.round(o.y / 32)).join(' ')), 'elites', await D(() => JSON.stringify(__dbg.MAPS.citadel1.fixedElite)));
  for (const i of [1, 2, 3]) {
    await run(([i]) => { const e = __dbg.World.ents.find(o => o.id === 'cell' + i); __dbg.World.hero.x = e.x - 30; __dbg.World.hero.y = e.y - 64; e.talk(); }, [i], 6);
    if (i === 1) await t.shot('cell');
  }
  console.log('m4', mainq => 0, await D(() => [[1, 2, 3].map(i => __dbg.P.flags['cell' + i]).join(','), __dbg.MAPS.citadel2.legend.V.e.lock(), __dbg.P.lv].join(' | ')));
};
