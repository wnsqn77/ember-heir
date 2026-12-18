// Skill UI review pass (SKILL_UI_LOG.md §5): every slot state in real play + skill tree + equipment, full-screen shots.
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1 }); d.P.lv = 30; d.P.cls = 'pyrelord'; d.P.eq.wpn = 'staff3';
    d.P.skills = { firebolt: 5, fireball: 3, flamewall: 2, scorch: 3, storm: 2, meteor: 2, sunfall: 1 }; d.P.keys = ['fireball', 'scorch', 'meteor', 'sunfall']; d.World.hero = null; d.World.load('plains', 'L'); });
  await t.wait(600);
  await D(() => { const d = __dbg, h = d.World.hero; d.World.mons = []; for (const x of [15, 17, 19]) d.spawnMon('slime', x * 32, 10 * 32, { respawn: false }); for (const m of d.World.mons) { m.hp = m.max = 99999; m.aiT = 99; } d.P.mp = 400; h.heat = 40; h.face = 1; });
  await t.key('s1', 16); await t.wait(30); await t.shot('press');                       // A pressed: 90% squash
  await t.key('s3', 16); await t.wait(1200); await t.shot('cooldown_long');             // meteor 8s: sweep, no digits
  await D(() => { __dbg.World.hero.cd.meteor = 2.4; }); await t.wait(60); await t.shot('cooldown_3s');  // <=3s: digits
  await t.key('s3', 16); await t.wait(50); await t.shot('busy_shake');                 // pressed during cooldown: shake
  await D(() => { __dbg.P.mp = 0; }); await t.key('s2', 16); await t.wait(50); await t.shot('deny_mp');
  await D(() => { const d = __dbg; d.P.mp = 400; d.World.hero.heat = 100; d.World.hero.cd.meteor = 0.03; d.World.hero.cd.scorch = 0; }); await t.wait(70); await t.shot('ready_flash');
  await t.wait(400); await t.shot('all_ready');
  await t.key('s4', 16); await t.wait(150); await t.shot('ult_banner');
  await t.wait(1500); await D(() => __dbg.P.mp = 400);
  for (let i = 0; i < 6; i++) { await t.key('s1', 16); await t.key('s2', 16); await t.key('atk', 16); await t.wait(120); }
  await t.shot('combat');
  await D(() => __dbg.Game.push(__dbg.ui.makeSkillTree())); await t.wait(300); await t.shot('tree');
  await t.key('cancel'); await t.wait(200);
  await D(() => __dbg.openMenu()); await t.wait(250); await t.key('right'); await t.wait(150); await t.shot('pause_tip');
};
