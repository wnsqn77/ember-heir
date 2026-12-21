// 41차-5 일손이 보이는 하르벤: Bern's hammer beat, inn sign, and the Frostvale tent family after the escort (kid hides)
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1, ember1: 1 }); d.World.hero = null; d.World.load('village', 'L'); const e = d.World.ents.find(e => e.id === 'bern'); d.World.hero.x = e.x - 120; });
  await t.wait(1500); await t.shot('bern');
  console.log('before', await D(() => __dbg.World.ents.filter(e => /^t(father|mother|kid)$/.test(e.id) && __dbg.World.vis(e)).length));
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { escortDone: 1, escortHurt: 0 }); d.World.hero = null; d.World.load('village', 'L'); d.World.hero.x = 76 * 32; });
  await t.wait(1200); await t.shot('family_far');
  const kx0 = await D(() => __dbg.World.ents.find(e => e.id === 'tkid').x);
  await D(() => { __dbg.World.hero.x = 85 * 32; });
  await t.wait(1500); await t.shot('family_near');
  const r = await D(() => { const W = __dbg.World, k = W.ents.find(e => e.id === 'tkid'), m = W.ents.find(e => e.id === 'tmother'); return [W.ents.filter(e => /^t(father|mother|kid)$/.test(e.id) && W.vis(e)).length, Math.round(k.x - m.x)]; });
  console.log('family', r[0], 'kid moved', Math.round(r[1]), 'from', Math.round(kx0 - (await D(() => __dbg.World.ents.find(e => e.id === 'tmother').x))));
  await D(() => { const e = __dbg.World.ents.find(e => e.id === 'tmother'); e.talk(); });
  for (let i = 0; i < 4; i++) { await t.key('ok', 40); await t.wait(150); }
};
