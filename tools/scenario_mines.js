module.exports = async (t) => {
  await t.wait(500); await t.ev(() => localStorage.clear());
  await t.key('ok'); await t.wait(300); await t.key('ok'); await t.wait(300); await t.skip(400);
  await t.ev(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1, ember1: 1, gateMine: 1 }); d.World.hero = null; d.World.load('plains', 'M'); });
  await t.wait(800); await t.key('up'); await t.skip(100); await t.wait(1200); await t.shot('mines1_entry');
  console.log('map', await t.ev(() => __dbg.World.id));
  await t.hold('right', 2500); await t.skip(60); await t.shot('mines1_mid');
  await t.ev(() => { __dbg.World.hero = null; __dbg.World.load('mines1', [57 * 32, 5 * 32]); }); await t.wait(800); await t.shot('mines1_bold');
  await t.ev(() => { __dbg.World.hero = null; __dbg.World.load('mines2', 'L'); }); await t.wait(1000); await t.shot('mines2_entry');
  await t.ev(() => { const d = __dbg; d.P.lv = 12; d.P.base.hp = 600; d.P.hp = 600; d.P.base.mag = 56; d.P.base.def = 30; d.P.base.res = 30; d.World.hero.x = 93 * 32; d.World.hero.y = 300; });
  await t.wait(400); await t.hold('right', 1500); await t.skip(80); await t.wait(800); await t.shot('boss_start');
  await t.key('left', 80);
  const aim = async () => { const d = await t.ev(() => { const b = __dbg.World.mons.find(m => m.boss && m.alive); const h = __dbg.World.hero; return b ? Math.sign(b.x + b.w / 2 - h.x - h.w / 2) : 0; }); if (d) await t.key(d > 0 ? 'right' : 'left', 30); };
  for (let i = 0; i < 120; i++) { if (i % 4 == 0) await aim(); await t.key('atk', 120); if (i % 12 == 0) { await t.key('jump', 150); await t.shot('boss_' + i); } if (i % 30 == 29) await t.key('hp'); }
  console.log(await t.ev(() => ({ map: __dbg.World.id, fight: !!__dbg.World.fight, boss: __dbg.World.mons.filter(m => m.boss).map(m => m.id + ':' + Math.round(m.hp)), hp: Math.round(__dbg.P.hp), hx: Math.round(__dbg.World.hero.x), arena: __dbg.World.arena, cam: Math.round(__dbg.World.cam.x), mons: __dbg.World.mons.filter(m=>m.alive).map(m=>m.id+'@'+Math.round(m.x)).join(' ') })));
  await t.ev(() => { for (const m of __dbg.World.mons) if (m.boss) m.hp = 5; });
  for (let i = 0; i < 30; i++) { if (i % 3 == 0) await aim(); await t.key('atk', 120); }
  await t.skip(300); await t.shot('boss_after');
  console.log(await t.ev(() => ({ ember2: __dbg.P.flags.ember2, map: __dbg.World.id })));
  await t.ev(() => { const d = __dbg; d.P.flags.ending = 1; d.World.hero = null; d.World.load('lair', 'L'); }); await t.wait(1000); await t.shot('lair');
};
