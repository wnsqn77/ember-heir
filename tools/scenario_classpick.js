// Class-change select: the picked class animates (crouch → windup → cast) with its signature skill preview.
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { pickClass(); });
  await t.wait(400); await t.shot('pick_inferno_cast');
  await t.key('right'); await t.wait(150); await t.shot('pick_phoenix_windup'); await t.wait(250); await t.shot('pick_phoenix_cast');
  await t.key('right'); await t.wait(450); await t.shot('pick_blade_cast'); await t.wait(1500); await t.shot('pick_blade_idle');
  await t.key('cancel'); await t.wait(200);
  await D(() => { __dbg.P.lv = 8; __dbg.P.sp = 3; __dbg.Game.push(__dbg.ui.makeSkillTree()); }); await t.wait(300); await t.shot('skilltree');
};
