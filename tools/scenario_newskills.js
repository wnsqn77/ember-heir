// New base/utility skills (REQ-DEV-008): level gates, blink, double jump, kindling, tree screen
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1 }); d.World.hero = null; d.World.load('plains', 'L'); });
  await t.wait(600);
  // gates at Lv1 vs Lv13
  console.log('gates', JSON.stringify(await D(() => { const d = __dbg; d.P.sp = 50; const ids = ['flarecut', 'blink', 'heatwave', 'updraft', 'tether', 'fireball', 'scorch'];
    const a = ids.map(i => i + ':' + d.canLearn(i).why); d.P.lv = 13; d.P.skills = { firebolt: 1, mana: 1, focus: 1 }; const b = ['flarecut', 'blink', 'heatwave'].map(i => i + ':' + (d.canLearn(i).ok ? 'ok' : d.canLearn(i).why)); return [a, b]; })));
  // blink forward + up
  const b = await D(() => { const d = __dbg, h = d.World.hero; d.P.skills = { firebolt: 1, mana: 1, blink: 3, updraft: 2 }; d.P.mp = 99; h.cd = {}; h.face = 1; const x0 = h.x, y0 = h.y; d.SKILLS.blink.cast(3); return [x0, h.x, y0, h.y]; });
  console.log('blink', JSON.stringify(b)); await t.wait(100); await t.shot('nb_blink');
  await t.wait(700);
  // double jump
  await t.key('jump', 80); await t.wait(250);
  const y1 = await D(() => __dbg.World.hero.y); await t.key('jump', 80); await t.wait(250);
  const y2 = await D(() => [__dbg.World.hero.y, __dbg.World.hero.djUsed]); console.log('dj', y1, JSON.stringify(y2)); await t.shot('nb_dj');
  await t.wait(1200);
  // kindling
  const k = await D(() => { const d = __dbg; d.P.skills.kindling = 3; d.P.mp = 0; d.World.mons = []; d.spawnMon('slime', d.World.hero.x + 60, d.World.hero.y + 60, { respawn: false }); const m = d.World.mons[0]; d.killMon(m); return d.P.mp; });
  console.log('kindle mp', k);
  // tree screen
  await D(() => { const d = __dbg; d.P.lv = 9; d.P.sp = 5; d.P.skills = { firebolt: 3, mana: 1, focus: 1, blink: 1, heatwave: 1, fireball: 1 }; });
  await D(() => __dbg.Game.push(__dbg.ui.makeSkillTree())); await t.wait(400); await t.shot('nb_tree');
  await D(() => { __dbg.Game.stack.pop(); const d = __dbg; d.P = d.newPlayer(); });
};
