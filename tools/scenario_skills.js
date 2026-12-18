// Cast every active skill once (max rank, matching tier-2 class) against dummies; screenshots + errors.
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1 }); d.P.lv = 30; Object.assign(d.P.base, { hp: 2000, mp: 900, mag: 120 }); d.World.hero = null; d.World.load('plains', 'L'); });
  await t.wait(600);
  const ids = await D(() => Object.keys(__dbg.SKILLS).filter(k => __dbg.SKILLS[k].act && !__dbg.SKILLS[k].wsk));
  const cls = { base: 'apprentice', A: 'pyrelord', B: 'phoenixsage', C: 'dragonknight', D: 'volcanosage' };
  for (const id of ids.filter(k => !process.env.ONLY || process.env.ONLY.split(',').includes(k))) {
    const r = await D(([id, cls]) => {
      const d = __dbg, S = d.SKILLS[id], h = d.World.hero;
      d.P.cls = cls[S.tree] || 'apprentice'; d.P.skills = { firebolt: 5 }; d.P.skills[id] = S.max; d.P.keys = [id, null, null, null];
      const s = d.stats ? d.stats() : null; d.P.mp = 900; d.P.hp = 2000; h.heat = 100; h.cd = {}; h.x = 10 * 32; h.face = 1;
      d.World.mons = []; d.World.haz = []; d.World.hits = [];
      for (const x of [14, 17, 20]) d.spawnMon('slime', x * 32, 11 * 32, { respawn: false });
      for (const m of d.World.mons) { m.hp = m.max = 5000; }
      return d.P.cls;
    }, [id, cls]);
    await t.wait(200); await t.key('s1', 100); await t.wait(500); await t.shot('sk_' + id);
    await t.wait(1200);
    const res = await D(() => ({ dmg: __dbg.World.mons.reduce((a, m) => a + (m.max - Math.max(0, m.hp)), 0) | 0, mp: Math.round(__dbg.P.mp), heat: Math.round(__dbg.World.hero.heat), hp: Math.round(__dbg.P.hp), cd: JSON.stringify(Object.keys(__dbg.World.hero.cd)) }));
    console.log(id, r, JSON.stringify(res));
  }
};
