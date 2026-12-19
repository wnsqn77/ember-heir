module.exports = async (t) => {
  await t.wait(500); await t.ev(() => localStorage.clear());
  await t.key('ok'); await t.wait(300); await t.key('ok'); await t.wait(300); await t.skip(400);
  await t.ev(() => { const d = __dbg; d.P.flags.stolen = 1; d.P.flags.intro = 1; d.P.flags.shrineDone = 1; d.World.hero = null; d.World.load('plains', 'L'); });
  await t.wait(1200); await t.shot('plains_bg');
  await t.ev(() => { __dbg.World.hero = null; __dbg.World.load('forest', 'L'); }); await t.wait(1200); await t.shot('forest_bg');
  await t.ev(() => { const h = __dbg.World.hero; h.x = 123 * 32; h.y = 300; __dbg.P.lv = 8; __dbg.P.base.hp = 400; __dbg.P.hp = 400; __dbg.P.base.mag = 60; }); await t.wait(400);
  await t.hold('right', 600); await t.skip(60); await t.wait(800); await t.shot('boss_start');
  for (let i = 0; i < 80; i++) { await t.key('atk', 120); if (i % 10 == 0) { await t.key('jump', 150); await t.shot('boss_' + i); } }
  await t.wait(2500); await t.skip(300);
  await t.shot('boss_after');
  console.log(await t.ev(() => ({ map: __dbg.World.id, fight: !!__dbg.World.fight, boss: __dbg.World.mons.filter(m => m.boss).map(m => m.id + ':' + Math.round(m.hp)), hp: __dbg.P.hp, ember1: __dbg.P.flags.ember1 })));
};
