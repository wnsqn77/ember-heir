// 42차-5 무대가 바뀌는 순간: the boss name card slides the boss in (silhouette -> colour); a phase break holds a lift pose
module.exports = async (t) => {
  const D = f => t.ev(f);
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(300); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1, ember1: 1, ember2: 1, ember3: 1, confess: 1, sirinDone: 1, kaelDone: 1, ending: 1 }); Object.assign(d.P.base, { hp: 3000, mag: 140, def: 70, res: 70 }); d.P.lv = 25; d.P.hp = 3000; d.World.hero = null; d.World.load('mines2', 'lairsp'); });
  await t.wait(600); await t.shot('lairdoor');
  await t.key('up'); await t.wait(300); await t.skip(30); await t.wait(200);
  console.log('choice', await D(() => __dbg.Game.stack.length));
  await t.key('ok'); await t.skip(100); await t.wait(1000);
  console.log('map', await D(() => __dbg.World.id));
  await t.hold('right', 4500);
  for (let i = 0; i < 300; i++) { const it = await D(() => __dbg.World.bossIntro ? +__dbg.World.bossIntro.t.toFixed(2) : -1); if (it > 0.3) { await t.shot('card_a'); break; } if (it < 0) await t.key('ok', 30); await t.wait(40); }
  await t.wait(300); await t.shot('card_b');
  await t.skip(100); await t.wait(2000);
  await D(() => { const b = __dbg.World.mons.find(m => m.boss && m.alive); b.hp = Math.round(b.max * 0.45); });
  await t.wait(300);
  console.log('phase', await D(() => { const b = __dbg.World.mons.find(m => m.boss && m.alive); return [b.phase, b.stance, !!b.stPhase].join(); }));
  await t.shot('phase'); await t.wait(1500);
  console.log('after', await D(() => { const b = __dbg.World.mons.find(m => m.boss && m.alive); return [b.stance || 'none', !!b.stPhase].join(); }));
};
