// 서리 습격: a boss kill freezes a lit beacon; it leaves the paths; clearing the waves relights it
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1, ember1: 1, ember2: 1, gateMine: 1, gateSnow: 1, beaconQ: 1, beacon1: 1 }); d.P.lv = 18; Object.assign(d.P.base, { hp: 3000, mag: 300 }); d.P.hp = 3000; d.World.hero = null; d.World.load('plains', 'L'); });
  await t.wait(700);
  await D(() => { __dbg.startRaid('boss'); }); await t.wait(5000);
  console.log('raid', await D(() => [__dbg.P.raid, __dbg.pathNodes().map(n => n[2]).join('/'), JSON.stringify(__dbg.questList()[0])].join(' | ')));
  await t.shot('toast');
  await D(() => { const d = __dbg, e = d.World.ents.find(o => o.id === 'beacon1'); d.World.hero.x = e.x - 40; d.World.hero.y = e.y - 64; });
  await t.wait(400); await t.shot('frozen');
  await D(() => { const e = __dbg.World.ents.find(o => o.id === 'beacon1'); e.talk(); });
  for (let w = 0; w < 3; w++) {
    for (let i = 0; i < 20 && !(await D(() => !!__dbg.World.fight)); i++) { await t.key('ok'); await t.wait(200); }
    if (w === 0) { await t.wait(800); await t.shot('wave'); }
    for (let i = 0; i < 60; i++) { await D(() => { const h = __dbg.World.hero; for (const m of __dbg.World.mons) if (m.alive && m.inFight) { m.hp = 1; m.x = h.x + 60; m.y = h.y + h.h - m.h; } }); await t.key('atk', 100); if (!(await D(() => !!__dbg.World.fight))) break; }
    await t.wait(600);
  }
  for (let i = 0; i < 12; i++) { await t.key('ok'); await t.wait(150); }
  await t.shot('relit');
  console.log('after', await D(() => [__dbg.P.raid, __dbg.P.inv.ore, __dbg.P.inv.pelt, __dbg.P.flags.raidsDone, __dbg.pathNodes().map(n => n[2]).join('/')].join(' | ')));
  // failure: warmth runs out while a raider stands at the beacon
  await D(() => { __dbg.P.raid = 0; __dbg.startRaid('boss'); }); await t.wait(1500);
  const bi = await D(() => __dbg.P.raid);
  const map = ['plains', 'forest', 'ashpath'][bi - 1];
  await D(([m]) => { const d = __dbg; d.World.hero = null; d.World.load(m, 'L'); }, [map]); await t.wait(800);
  await D(([i]) => { const e = __dbg.World.ents.find(o => o.id === 'beacon' + i); __dbg.World.hero.x = e.x - 40; __dbg.World.hero.y = e.y - 64; e.talk(); }, [bi]);
  for (let i = 0; i < 20 && !(await D(() => !!__dbg.World.fight)); i++) { await t.key('ok'); await t.wait(200); }
  await t.wait(1200); await t.shot('warm_bar');
  console.log('warm', await D(() => __dbg.World.raidB && Math.round(__dbg.World.raidB.warm)));
  await D(() => { const B = __dbg.World.raidB; B.warm = 3; const m = __dbg.World.fight.mons.find(o => o.alive); m.x = B.x - m.w / 2; m.y = B.y - m.h; __dbg.World.hero.x = B.x + 300; });
  await t.wait(2500);
  for (let i = 0; i < 10; i++) { await t.key('ok'); await t.wait(150); }
  console.log('fail', await D(() => [__dbg.P.raid, !!__dbg.World.fight, !!__dbg.World.raidB].join(' | ')));
};
