// 불씨 들이쉬기 (hold ↓: heat 30 -> 22% HP) + 불씨 사슬 (reap resets roll, chain of 3 -> whirl)
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1 }); d.P.lv = 6; d.World.hero = null; d.World.load('village', 'L'); });
  await t.wait(800);
  const st = () => D(() => { const d = __dbg, h = d.World.hero; return [Math.round(d.P.hp), Math.round(h.heat), !!h.breath, +(h.breathCd || 0).toFixed(1)].join(' '); });
  await D(() => { const d = __dbg, h = d.World.hero; h.heat = 50; d.P.hp = 20; window.__hp0 = d.P.hp; });
  console.log('before', await st());
  await D(() => __dbg.pressKey('down')); await t.wait(500); await t.shot('breath_charge'); console.log('mid', await st());
  await t.wait(800); await D(() => __dbg.releaseKey('down')); console.log('after', await st());
  await t.shot('breath_done');
  // interrupted by a hit
  await t.wait(3200);
  await D(() => { const d = __dbg, h = d.World.hero; h.heat = 50; h.inv = 0; });
  await D(() => __dbg.pressKey('down')); await t.wait(450);
  await D(() => { const d = __dbg; d.World.hero.inv = 0; d.hurtHero ? d.hurtHero(5, 'phys', null, {}) : 0; });
  await t.wait(300); await D(() => __dbg.releaseKey('down')); console.log('interrupted', await st());
  // chain: three weak monsters in a row on the plains
  await D(() => { const d = __dbg; d.World.hero = null; d.World.load('plains', 'L'); });
  await t.wait(800);
  console.log('setup', await D(() => {
    const d = __dbg, h = d.World.hero, ms = d.World.mons.filter(o => o.alive && !o.fly && !o.elite).slice(0, 3);
    ms.forEach((m, i) => { m.x = h.x + 70 + i * 100; m.y = h.y + h.h - m.h; m.vx = 0; m.hp = Math.floor(m.max * 0.15); m.angry = 0; m.stun = 5; });
    h.face = 1; h.heat = 0; d.P.mp = 0; window.__ms = ms; return ms.length;
  }));
  for (let i = 0; i < 3; i++) { await t.key('roll', 60); await t.wait(330); }
  await t.wait(200); await t.shot('chain');
  console.log('chain', await D(() => [window.__ms.map(m => m.alive ? 1 : 0).join(''), Math.round(__dbg.World.hero.heat), __dbg.P.mp, JSON.stringify(__dbg.World.hero.reapChain)].join(' | ')));
};
