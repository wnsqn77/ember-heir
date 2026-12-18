// HUD portrait expressions (normal / cast / hurt / low / down) + status and main menu cards.
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1 }); d.P.lv = 12; d.P.skills = { firebolt: 3, fireball: 2 }; d.P.keys = ['fireball', null, null, null]; d.World.hero = null; d.World.load('plains', 'L'); });
  await t.wait(600); await D(() => { __dbg.World.mons = []; __dbg.P.mp = 50; });
  await t.shot('face_normal');
  await t.key('s1', 30); await t.wait(60); await t.shot('face_cast');
  await t.wait(500); await D(() => { hurtHero(0, 'phys', null, { pct: 0.2 }); }); await t.wait(60); await t.shot('face_hurt');
  await t.wait(1500); await D(() => { __dbg.P.hp = 5; __dbg.World.hero.inv = 0; }); await t.wait(200); await t.shot('face_low');
  await D(() => __dbg.openMenu()); await t.wait(300); await t.shot('menu_card');
  await t.key('ok'); await t.wait(300); await t.shot('status');
  await t.key('cancel'); await t.wait(100); await t.key('cancel'); await t.wait(200);
  await D(() => { __dbg.heroDown(); }); await t.wait(500); await t.shot('face_down');
};
