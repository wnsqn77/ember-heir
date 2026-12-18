// Rapid casting: every path's 4 skills + weapon skill mashed for ~3 s into a pack of dummies. Counts particles, marks, numbers.
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1 }); d.P.lv = 30; Object.assign(d.P.base, { hp: 3000, mp: 3000, atk: 60, mag: 120 }); d.World.hero = null; d.World.load('plains', 'L'); });
  await t.wait(600);
  const sets = [
    ['pyrelord', 'staff5', ['fireball', 'scorch', 'storm', 'meteor'], { firebolt: 5, fireball: 5, scorch: 5, storm: 5, meteor: 3 }],
    ['phoenixsage', 'staff4', ['fireball', 'rekindle', 'holyfire', 'purify'], { firebolt: 5, fireball: 5, rekindle: 5, holyfire: 5, purify: 3 }],
    ['dragonknight', 'sword4', ['flameblade', 'breath', 'dance', 'fireball'], { firebolt: 5, fireball: 5, flameblade: 5, breath: 5, dance: 3 }],
  ];
  for (const [cls, wpn, keys, skills] of sets) {
    await D(([cls, wpn, keys, skills]) => {
      const d = __dbg, h = d.World.hero; d.P.cls = cls; d.P.eq.wpn = wpn; d.P.skills = skills; d.P.keys = keys; d.P.mp = 3000; d.P.hp = 3000; h.cd = {}; h.x = 9 * 32; h.face = 1; h.heat = 100;
      d.World.mons = []; d.World.hits = [];
      for (const x of [13, 14.5, 16, 17.5, 19, 21]) d.spawnMon(x % 2 ? 'slime' : 'dog', x * 32, 10 * 32, { respawn: false });
      for (const m of d.World.mons) { m.hp = m.max = 99999; m.angry = 0; }
    }, [cls, wpn, keys, skills]);
    let peak = { parts: 0, fx: 0, floats: 0 };
    for (let k = 0; k < 14; k++) {
      for (const key of ['s1', 's2', 's3', 's4', 'ws', 'atk']) { await t.key(key, 16); }
      await D(() => { __dbg.P.mp = 3000; for (const m of __dbg.World.mons) m.hp = 99999; });
      const c = await D(() => ({ parts: __dbg.parts.length, fx: __dbg.FXM.length, floats: __dbg.floats.length }));
      for (const q in c) peak[q] = Math.max(peak[q], c[q]);
      if (k === 6 || k === 12) await t.shot(`spam_${cls}_${k}`);
    }
    console.log(cls, 'peak', JSON.stringify(peak));
    await t.wait(1500);
  }
};
