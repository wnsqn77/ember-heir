// Skill-tree paths (no class change): first branch skill picks the path (confirm), the other two seal;
// choice pairs seal each other; Lv 15 awakens; saves keep path/locks; old class saves migrate.
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  const log = async (tag) => console.log(tag, JSON.stringify(await D(() => { const P = __dbg.P; return { cls: P.cls, path: P.path, locked: Object.keys(P.locked || {}), sp: P.sp, skills: P.skills }; })));
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1 }); d.P.lv = 6; d.P.sp = 12; d.World.hero = null; d.World.load('plains', 'L'); });
  await t.wait(500);
  await D(() => __dbg.Game.push(__dbg.ui.makeSkillTree())); await t.wait(200);
  await t.key('right'); await t.key('right'); await t.key('right'); await t.key('right'); await t.key('right'); await t.wait(100); // walk off the base tab
  await D(() => { const m = __dbg.Game.top(); m.tab = 3; m.sel = 'scorch'; }); await t.key('ok'); await t.wait(150); await t.shot('lv6_locked'); await log('lv6');
  await D(() => { __dbg.P.lv = 7; }); await t.key('ok'); await t.wait(150); await t.shot('confirm_path'); await log('confirm-open');
  await t.key('ok'); await t.wait(400); await t.shot('path_A_chosen'); await log('after-path');
  await D(() => { const m = __dbg.Game.top(); m.tab = 1; m.sel = 'spirit'; }); await t.wait(100); await t.key('ok'); await t.wait(150); await t.shot('tab_B_sealed'); await log('try-B');
  // pair: absorb vs surge
  await D(() => { const P = __dbg.P; P.skills.firebolt = 2; P.skills.fireball = 1; P.skills.mana = 1; P.skills.flamewall = 1; const m = __dbg.Game.top(); m.tab = 0; m.sel = 'absorb'; }); await t.wait(100);
  await t.key('ok'); await t.wait(150); await t.shot('confirm_pair'); await t.key('ok'); await t.wait(150); await t.shot('pair_sealed'); await log('after-pair');
  await D(() => { const m = __dbg.Game.top(); m.sel = 'surge'; }); await t.key('ok'); await t.wait(100); await log('try-surge');
  await t.key('cancel'); await t.wait(150);
  // awaken at 15
  await D(() => { const P = __dbg.P; P.lv = 14; P.exp = 0; }); await D(() => gainExp(expNext(14) + 1)); await t.wait(300); await log('lv15');
  // save → load keeps path + locks
  await D(() => { saveGame(); __dbg.applySave(loadSave()); }); await log('reloaded');
  // old save from the class-change era
  await D(() => { const d = JSON.parse(JSON.stringify(__dbg.P)); delete d.path; delete d.locked; d.cls = 'blade'; d.lv = 9; __dbg.applySave(d); }); await log('migrated-blade');
  await D(() => __dbg.Game.push(__dbg.ui.makeSkillTree())); await D(() => { const m = __dbg.Game.top(); m.tab = 2; m.sel = 'flameblade'; }); await t.wait(200); await t.shot('tab_C_migrated');
  // a save from the old 불사조 사제 path: removed skills refund their points, hotkeys clear, path B (now 소환사) stays
  await D(() => { const d = JSON.parse(JSON.stringify(__dbg.P)); d.cls = 'phoenix'; d.path = 'B'; d.sp = 0; d.skills = { firebolt: 2, rekindle: 3, holyfire: 2, feather: 1 }; d.keys = ['rekindle', 'holyfire', null, null]; __dbg.applySave(d); });
  const mig = await D(() => ({ sp: __dbg.P.sp, skills: __dbg.P.skills, keys: __dbg.P.keys, path: __dbg.P.path, cls: __dbg.P.cls })); console.log('migrated-phoenix', JSON.stringify(mig));
  if (mig.sp !== 5 || mig.skills.rekindle || mig.keys[0] || !mig.skills.feather) console.error('phoenix migration failed');
  await D(() => { const m = __dbg.Game.top(); m.tab = 1; m.sel = 'spirit'; }); await t.wait(200); await t.shot('tab_B_summoner');
};
