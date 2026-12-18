// Character check: new frames (launch/apex/fall/land/turn/windup/death) and enemy colour families. Screenshots + errors.
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1 }); d.P.lv = 12; d.World.hero = null; d.World.load('plains', 'L'); });
  await t.wait(600);
  await D(() => { const d = __dbg; d.World.mons = []; const h = d.World.hero; h.x = 9 * 32; d.spawnMon('slime', 13 * 32, 11 * 32, { respawn: false }); d.spawnMon('bat', 16 * 32, 9 * 32, { respawn: false }); d.spawnMon('lavaslime', 18 * 32, 11 * 32, { respawn: false }); for (const m of d.World.mons) { m.hp = m.max = 99999; m.d = Object.assign({}, m.d, { atk: 0 }); m.stun = 99; } });
  await t.wait(300); await t.shot('families');
  await t.hold('jump', 60); await t.wait(10); await t.shot('launch');
  await t.wait(200); await t.shot('apex');
  await t.wait(250); await t.shot('fall');
  await D(() => { const h = __dbg.World.hero; h.landT = 0.09; }); await t.shot('land');
  await t.wait(400);
  await D(() => { const h = __dbg.World.hero; h.turnT = 0.5; }); await t.shot('turn');
  await D(() => { const d = __dbg, h = d.World.hero; h.turnT = 0; d.P.skills = { firebolt: 5, fireball: 3 }; d.P.keys = ['fireball', null, null, null]; d.P.mp = 99; h.face = 1; });
  await t.key('s1', 30); await t.shot('windup');
  await t.wait(400);
  await D(() => __dbg.heroDown());
  await t.wait(200); await t.shot('dead_a'); await t.wait(250); await t.shot('dead_b'); await t.wait(500); await t.shot('dead_c');
};
