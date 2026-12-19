// 「무게 있는 불」 check: fireball blast + soot, golem rune/drop/slam crack, sunfall sun, at short intervals.
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1 }); d.P.lv = 30; Object.assign(d.P.base, { hp: 2000, mp: 900, mag: 120 }); d.World.hero = null; d.World.load('plains', 'L'); });
  await t.wait(600);
  const ids = await D(() => (window.FXW_IDS || ['fireball', 'golem', 'sunfall', 'volcano', 'quake', 'spikes', 'absolutezero']).filter(k => __dbg.SKILLS[k]));
  const cls = { fireball: 'apprentice', golem: 'phoenixsage', sunfall: 'pyrelord', volcano: 'volcanosage', quake: 'volcanosage', spikes: 'volcanosage', absolutezero: 'apprentice' };
  for (const id of ids) {
    await D(([id, c]) => {
      const d = __dbg, S = d.SKILLS[id], h = d.World.hero;
      d.P.cls = c; d.P.skills = { firebolt: 5 }; d.P.skills[id] = S.max; d.P.keys = [id, null, null, null];
      d.P.mp = 900; d.P.hp = 2000; h.heat = 100; h.cd = {}; h.x = 10 * 32; h.face = 1;
      d.World.mons = []; d.World.haz = []; d.World.hits = []; d.World.allies = [];
      for (const x of [15, 18]) d.spawnMon('slime', x * 32, 11 * 32, { respawn: false });
      for (const m of d.World.mons) { m.hp = m.max = 50000; }
    }, [id, cls[id]]);
    await t.wait(200); await t.key('s1', 30);
    for (let i = 0; i < 8; i++) { await t.wait(id === 'golem' || id === 'volcano' || id === 'absolutezero' ? 160 : 70); await t.shot(id + '_' + i); }
    const n = await D(() => __dbg.World.hits.length + '/' + (window.FXM ? FXM.length : '?'));
    console.log(id, n);
    await t.wait(1500);
  }
};
