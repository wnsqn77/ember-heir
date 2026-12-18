// 불씨 구르기: distance, i-frames, cooldown, air limit, perfect dodge -> 잔불 bonus on the next basic attack, no hit after the window.
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1 }); d.P.lv = 10; d.World.hero = null; d.World.load('plains', 'L'); });
  await t.wait(600);
  const reset = () => D(() => { const d = __dbg, h = d.World.hero; d.World.mons = []; d.World.haz = []; h.x = 13 * 32; h.face = 1; h.roll = null; h.rollCd = 0; h.inv = 0; h.cd = {}; d.P.hp = stats().hp; });
  await reset();
  // 1. distance + frame
  const x0 = await D(() => __dbg.World.hero.x);
  await t.key('roll', 40); await t.wait(80); await t.shot('roll_mid');
  await t.wait(400);
  const x1 = await D(() => __dbg.World.hero.x);
  console.log('roll distance px', Math.round(x1 - x0));
  // 2. cooldown: a second press right after ending does nothing
  await reset();
  await t.key('roll', 40); await t.wait(300);
  const xa = await D(() => __dbg.World.hero.x); await t.key('roll', 40); await t.wait(150);
  const xb = await D(() => __dbg.World.hero.x); console.log('re-roll during cooldown moved', Math.round(xb - xa));
  // 3. perfect dodge: a shot from a dog lands during the i-frames
  await reset();
  const pd = await D(() => { const d = __dbg, h = d.World.hero, hp = d.P.hp; startRoll(h, 1); hurtHero(30, 'phys', null, {}); return { hpLost: hp - d.P.hp, ember: !!h.buffs.ember, slow: d.FX.slowT > 0 }; });
  console.log('perfect', JSON.stringify(pd));
  await t.wait(60); await t.shot('perfect');
  // 4. 잔불 bolt: pierce + 1.5x
  await t.wait(500);
  const eb = await D(() => { const d = __dbg, h = d.World.hero; h.roll = null; h.castT = 0; h.cd = {}; const n = d.World.hits.length; tryCast(basicSkill()); const o = d.World.hits[n]; return { pierce: o && o.pierce, ember: o && o.ember, left: !!h.buffs.ember }; });
  console.log('ember bolt', JSON.stringify(eb));
  await t.wait(80); await t.shot('ember_bolt');
  // 5. after the window the roll no longer protects
  await reset();
  const late = await D(() => { const d = __dbg, h = d.World.hero, hp = d.P.hp; startRoll(h, 1); h.roll.t = 0.25; hurtHero(30, 'phys', null, {}); return hp - d.P.hp; });
  console.log('hit after window lost', late);
  // 6. one roll per air time
  await reset();
  const air = await D(() => { const d = __dbg, h = d.World.hero; h.y -= 120; h.onGround = false; h.vy = 0; startRoll(h, 1); return h.airRolled; });
  await t.wait(350); await t.key('roll', 40);
  const air2 = await D(() => !!__dbg.World.hero.roll); console.log('air rolled', air, 'second air roll', air2);
  if (!(pd.hpLost === 0 && pd.ember && eb.pierce >= 99 && !eb.left && late > 0)) console.error('roll check failed');
};
