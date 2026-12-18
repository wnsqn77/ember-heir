// fx_v2 effect sheets in play: firebolt + hit, fireball boom, slash, blink, heatwave, level up
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1 }); d.P.lv = 13; Object.assign(d.P.base, { mp: 400 }); d.P.mp = 400;
    d.P.skills = { firebolt: 3, mana: 1, fireball: 2, flarecut: 2, blink: 2, heatwave: 1, focus: 1 }; d.World.hero = null; d.World.load('plains', 'L'); });
  await t.wait(600);
  const spawn = () => D(() => { const d = __dbg, h = d.World.hero; d.World.mons.forEach(m => m.alive = false); for (let i = 0; i < 3; i++) d.spawnMon('slime', h.x + 160 + i * 40, h.y + 20, { respawn: false }); d.World.mons.forEach(m => { if (m.alive) { m.hp = m.max = 9999; } }); h.face = 1; });
  const cast = async (id, n) => { await D(id => { const d = __dbg; d.World.hero.cd = {}; d.P.mp = 400; d.SKILLS[id].cast(d.P.skills[id]); }, id); for (let i = 0; i < n.length; i++) { await t.wait(n[i]); await t.shot(id + '_' + i); } };
  await spawn(); await t.wait(200);
  await cast('firebolt', [60, 160]);
  await cast('fireball', [200, 120]);
  await cast('flarecut', [40, 80]);
  await cast('heatwave', [30, 90]);
  await cast('blink', [20, 120]);
  await D(() => { const d = __dbg; d.P.exp = 999999; const m = d.World.mons.find(m => m.alive); m.hp = 1; d.killMon(m); });
  await t.wait(300); await t.shot('levelup_0'); await t.wait(250); await t.shot('levelup_1');
};
