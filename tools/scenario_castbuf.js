// 31차-1 먼저 누른 불: a skill pressed during another skill's cast fires once the cast opens (0.15 s buffer)
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1 }); d.P.lv = 20; d.P.mp = 999; d.P.skills.fireball = 1; d.P.keys[0] = 'fireball'; d.World.hero = null; d.World.load('plains', 'L'); });
  await t.wait(800);
  console.log('keys', await D(() => JSON.stringify(__dbg.P.keys)));
  const r = await D(async () => {
    const d = __dbg, h = d.World.hero, k = d.P.keys.filter(Boolean);
    if (k.length < 1) return 'no skills';
    h.cd = {}; h.castT = 0.22; // mid-cast (opens to new skills at 0.12)
    window.__loot.tryCast(k[0]);
    const buffered = !!h.castBuf;
    await new Promise(r => setTimeout(r, 400));
    return 'buffered=' + buffered + ' fired=' + ((h.cd[k[0]] || 0) > 0) + ' buf=' + !!h.castBuf;
  });
  console.log(r);
};
