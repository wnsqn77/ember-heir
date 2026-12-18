// REQ-DEV-009 content: frostvale (lamps, smith), forge dungeon + boss, three side quests
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  const talk = async (map, key, n = 6) => { D(([map, key]) => { __dbg.MAPS[map].legend[key].e.talk({}); }, [map, key]); for (let i = 0; i < n; i++) { await t.wait(350); await t.key('ok'); } await t.wait(300); };
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1, gateMine: 1, gateSnow: 1, ember1: 1, ember2: 1, minerDone: 1 }); d.P.lv = 18; Object.assign(d.P.base, { hp: 3000, mag: 200 }); d.P.hp = 3000; });
  // locked vale door, then the ending opens it
  await D(() => { const d = __dbg; d.World.hero = null; d.World.load('snow1', 'L'); }); await t.wait(500);
  await D(() => { const d = __dbg, h = d.World.hero; h.x = 29 * 32 - 4; }); await t.wait(300); await t.shot('vale_gate');
  await D(() => { const d = __dbg; d.P.flags.ending = 1; d.World.hero = null; d.World.load('frostvale', 'L'); }); await t.wait(800); await t.shot('vale_enter');
  await talk('frostvale', 'N', 4); await talk('frostvale', 'B', 4);
  for (let n = 1; n <= 5; n++) await D(n => { __dbg.MAPS.frostvale.legend[String(n)].e.talk(); }, n), await t.wait(300), await t.key('ok');
  await t.wait(400); await talk('frostvale', 'N', 6);
  await D(() => { const d = __dbg; d.P.inv.ore = 5; d.P.inv.pelt = 3; }); await talk('frostvale', 'B', 6);
  console.log('vale', JSON.stringify(await D(() => { const f = __dbg.P.flags; return [f.valeLampDone, f.valeSmithDone, __dbg.P.owned.valeband]; })));
  await D(() => { const h = __dbg.World.hero; h.x = 40 * 32; h.y = 19 * 32 - 70; }); await t.wait(600); await t.shot('vale_cellar');
  // forge
  await D(() => { const d = __dbg; d.World.hero = null; d.World.load('forge1', 'L'); }); await t.wait(700); await t.shot('forge1');
  await D(() => { const d = __dbg; d.World.hero = null; d.World.load('forge2', 'L'); }); await t.wait(500);
  D(() => { __dbg.forgeScene(); }); for (let i = 0; i < 4; i++) { await t.wait(800); await t.key('ok'); }
  await t.wait(1500); await t.shot('forge_boss');
  await D(() => { const m = __dbg.World.mons.find(m => m.boss && m.alive); if (m) m.hp = 1; }); await t.key('s1'); await t.wait(200);
  await D(() => { const m = __dbg.World.mons.find(m => m.boss && m.alive); if (m) { m.hp = 0; __dbg.killMon(m); } });
  for (let i = 0; i < 8; i++) { await t.wait(600); await t.key('ok'); }
  console.log('forge', JSON.stringify(await D(() => [__dbg.P.flags.forgeDone, __dbg.P.owned.forgehammer])));
  // side quests
  await D(() => { const d = __dbg; d.World.hero = null; d.World.load('inn', 'start'); }); await t.wait(400); await talk('inn', 'B', 4);
  await D(() => { const d = __dbg; d.World.hero = null; d.World.load('snow1', 'L'); }); await t.wait(400); await talk('snow1', 'E', 4);
  await talk('inn', 'B', 4);
  await talk('mines1', 'O', 3); await D(() => { __dbg.P.kills.kobold = (__dbg.P.kills.kobold || 0) + 15; }); await talk('mines1', 'O', 4);
  await talk('forest', 'W', 3); await D(() => { __dbg.MAPS.forest.legend.Y.e.talk(); }); await t.wait(300); await t.key('ok'); await talk('forest', 'W', 4);
  console.log('quests', JSON.stringify(await D(() => { const f = __dbg.P.flags; return [f.breadDone, f.boldHuntDone, f.axeDone, __dbg.P.owned.minerlamp]; })));
  console.log('log', JSON.stringify(await D(() => __dbg.questList().map(q => q[0]))));
};
