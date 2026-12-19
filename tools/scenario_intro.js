module.exports = async (t) => {
  await t.wait(500);
  await t.ev(() => { localStorage.clear(); });
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300);
  await t.skip(400); await t.wait(300);
  await t.hold('left', 1400); await t.key('up'); await t.wait(1500); await t.skip(5);
  await t.shot('village_start');
  await t.hold('right', 2500); await t.shot('village_mid');
  console.log(await t.ev(() => ({ map: __dbg.World.id, hero: [__dbg.World.hero.x|0, __dbg.World.hero.y|0], near: __dbg.World.nearEnt() && __dbg.World.nearEnt().type })));
  // go to temple door x ~ 23*32
  await t.ev(() => { __dbg.P.flags.proDone = 1; const h = __dbg.World.hero; h.x = 23 * 32; }); // the prologue tasks are covered by scenario_prologue
  await t.wait(300); await t.key('up'); await t.wait(2000);
  await t.shot('temple_enter');
  await t.skip(400); await t.wait(500); await t.shot("fight"); for (let i = 0; i < 40; i++) { await t.key("atk", 120); } await t.wait(1500); await t.skip(150);
  await t.shot('temple_scene');
  console.log(await t.ev(() => ({ map: __dbg.World.id, mons: __dbg.World.mons.length, fight: !!__dbg.World.fight, top: __dbg.Game.top() === __dbg.WorldMode })));
};
