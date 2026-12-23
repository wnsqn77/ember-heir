// a story fight on the open road cannot be walked out of, and a foe left behind catches up (found by the balance bot, 2026-12-23)
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a), ok = (n, c, x) => console.log((c ? 'ok   ' : 'BAD  ') + n, x === undefined ? '' : JSON.stringify(x));
  await t.wait(500); await D(() => localStorage.clear()); await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1, bella1: 1 }); d.P.lv = 8; d.P.base.hp = 9000; d.P.hp = 9000; const W = d.World; W.hero = null; W.load('forest', 'L'); W.mons.length = 0; W.hero.x = 62 * 32; W.hero.y = 12 * 32 - 64; W.hero.inv = 999; });
  await t.wait(300); await t.hold('right', 700); for (let i = 0; i < 12 && !(await D(() => !!__dbg.World.fight)); i++) { await t.key('ok'); await t.wait(250); }
  ok('the fight is on', await D(() => !!__dbg.World.fight && !!__dbg.World.zone)); const z = await D(() => __dbg.World.zone); await t.wait(900);
  // run for the boss ground: stopped at the edge
  await D(() => { __dbg.World.hero.x = __dbg.World.zone[1] - 60; __dbg.World.hero.y = 60; }); await t.hold('right', 1500);
  const x = await D(() => __dbg.World.hero.x + 22); ok('cannot be walked out of', x <= z[1] + 1, [x, z]);
  await t.wait(5000); const b = await D(() => { const W = __dbg.World, m = W.mons.find(m => m.id === 'bella2'); return m && [m.alive, Math.round(Math.abs(m.x - W.hero.x)), Math.round(m.y + m.h - W.hero.y - W.hero.h)]; });
  ok('Bella catches up', b && b[0] && b[1] < 620 && Math.abs(b[2]) < 260, b); await t.shot('zone');
  await D(() => { for (const m of __dbg.World.mons) if (m.inFight) dmgMon(m, { x: m.x, y: m.y, pw: 9999, kind: 'mag' }); }); for (let i = 0; i < 24 && !(await D(() => !!__dbg.P.flags.bella2)); i++) { await t.key('ok'); await t.wait(300); }
  ok('ends as before', await D(() => !!__dbg.P.flags.bella2 && !__dbg.World.fight && !__dbg.World.zone));
};
