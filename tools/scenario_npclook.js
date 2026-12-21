// 36차-5 돌아보는 사람들: a standing NPC turns to Rian 0.3 s late and back 1 s after he leaves; wander eases
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1, ember1: 1 }); d.World.hero = null; d.World.load('village', 'R'); });
  await t.wait(900);
  // pick a standing NPC with a sprite, put Rian behind it
  console.log(await D(() => { const d = __dbg, W = d.World, e = W.ents.find(o => o.type === 'npc' && o.look && W.vis(o) && !o.wander); if (!e) return 'none'; e.face = -1; e.vx = 0; window.__n = e; W.hero.x = e.x + 40; W.hero.y = e.y - W.hero.h; W.hero.vy = 0; return e.name + ' face ' + e.face; }));
  await t.wait(120); const f1 = await D(() => window.__n.face);
  await t.wait(500); const f2 = await D(() => window.__n.face);
  await D(() => { const W = __dbg.World; W.hero.x = window.__n.x + 400; });
  await t.wait(400); const f3 = await D(() => window.__n.face);
  await t.wait(1000); const f4 = await D(() => window.__n.face);
  console.log('look', f1, f2, f3, f4, '(expect -1 1 1 -1)');
  // wander easing: speed ramps rather than jumping to 40
  console.log(await D(() => { const W = __dbg.World, e = W.ents.find(o => o.type === 'npc' && o.wander); if (!e) return 'no wanderer'; e.vx = 0; e.tvx = 40; e.face = 1; e.wt = 5; window.__w = e; return 'wander ' + e.name; }));
  await t.wait(100); const v1 = await D(() => Math.round(window.__w.vx));
  await t.wait(400); const v2 = await D(() => Math.round(window.__w.vx));
  await D(() => { window.__w.tvx = -40; window.__w.wt = 5; });
  await t.wait(150); const v3 = await D(() => Math.round(window.__w.vx) + '/' + window.__w.face);
  await t.wait(700); const v4 = await D(() => Math.round(window.__w.vx) + '/' + window.__w.face);
  console.log('wander', v1, v2, v3, v4, '(ramp up, slow down, pause, turn and go)');
};
