// 동결 공명: ice hit on a frozen foe spreads shards; fire hit on a frozen foe = steam blast (thaws it)
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  await t.wait(500); await D(() => { localStorage.clear(); localStorage.setItem('ember_heir_clear', '1'); });
  await t.key('ok'); await t.wait(300); await t.key('down'); await t.key('ok'); await t.wait(300); await t.skip(300); await t.wait(400);
  const setup = () => D(() => { const d = __dbg, h0 = d.World.hero; d.World.hero = null; d.World.load('plains', 'L'); const h = d.World.hero; h.x = 10 * 32; h.face = 1; h.cd = {};
    d.World.mons = []; d.World.hits = []; for (const x of [16, 18]) d.spawnMon('slime', x * 32, 11 * 32, { respawn: false }); for (const m of d.World.mons) { m.hp = m.max = 5000; }
    const m = d.World.mons[0]; freezeMon(m, 3); });
  await setup(); await t.wait(200);
  await t.key('atk', 100); await t.wait(150); await t.shot('reso_ice');
  const a = await D(() => ({ hits: __dbg.World.hits.filter(o => o.reso).length, m2dmg: __dbg.World.mons[1].max - __dbg.World.mons[1].hp }));
  await t.wait(500);
  const a2 = await D(() => ({ m2dmg: __dbg.World.mons[1].max - __dbg.World.mons[1].hp, frozen2: __dbg.World.mons[1].frzUntil ? 1 : 0 }));
  console.log('ice', JSON.stringify(a), JSON.stringify(a2));
  await setup(); await t.wait(200);
  const b = await D(() => { const d = __dbg, m = d.World.mons[0]; const h = d.World.hero; d.World.hits.push(Object.assign({ x: m.x + m.w / 2, y: m.y + m.h / 2, w: 20, h: 20, life: 0.1, pw: 0, fixed: 100, el: 'fire', pierce: 1, hitSet: new Map(), t: 0, vx: 0, vy: 0, heat: 0 })); return 1; });
  await t.wait(150); await t.shot('reso_steam');
  console.log('steam', JSON.stringify(await D(() => ({ frozen0: isFrozen(__dbg.World.mons[0]), dmg0: __dbg.World.mons[0].max - __dbg.World.mons[0].hp, dmg1: __dbg.World.mons[1].max - __dbg.World.mons[1].hp }))));
};
