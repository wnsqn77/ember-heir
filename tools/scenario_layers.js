// Multi-layer maps (REQ-DEV-008 D): each field map's lower tunnel + upper route; ladder down works; no errors
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1, gateMine: 1, gateSnow: 1, gateCit: 1, ember1: 1, ember2: 1 }); d.P.lv = 20; Object.assign(d.P.base, { hp: 3000 }); d.P.hp = 3000; });
  const spots = { plains: [[62, 19], [60, 2]], forest: [[45, 22], [52, 3]], ashpath: [[50, 21], [33, 3]], mines1: [[70, 22], [65, 5]], mines2: [[25, 24], [66, 3]],
    snow1: [[85, 17], [100, 3]], snow2: [[30, 22], [42, 3]], citadel1: [[60, 22], [67, 4]], citadel2: [[20, 21], [27, 3]] };
  for (const id in spots) {
    await D(id => { const d = __dbg; d.World.hero = null; d.World.load(id, 'L'); }, id); await t.wait(500);
    for (const [k, [tx, ty]] of spots[id].entries()) {
      const r = await D(([tx, ty]) => { const d = __dbg, h = d.World.hero; h.x = tx * 32 + 5; h.y = (ty + 1) * 32 - h.h - 2; h.vx = h.vy = 0; d.World.cam.x = h.x - 300; d.World.cam.y = h.y - 200; d.P.hp = 3000;
        return [d.World.w, d.World.h, d.World.m.under, d.World.mons.filter(m => m.alive).length, d.World.mons.filter(m => m.elite).map(m => m.d.name).join('/')]; }, [tx, ty]);
      await t.wait(700); const y = await D(() => Math.round(__dbg.World.hero.y / 32)); console.log(id, k ? 'up' : 'down', JSON.stringify(r), 'heroRow', y);
      await t.shot(id + (k ? '_up' : '_down'));
    }
  }
  // climbing down the plains ladder at x43
  await D(() => { const d = __dbg; d.World.hero = null; d.World.load('plains', 'L'); }); await t.wait(400);
  await D(() => { const h = __dbg.World.hero; h.x = 43 * 32 + 5; h.y = 12 * 32 - h.h - 1; }); await t.wait(200);
  await t.hold('down', 1800); const y2 = await D(() => [Math.round(__dbg.World.hero.y / 32), __dbg.World.hero.climb]); console.log('ladder down', JSON.stringify(y2)); await t.shot('plains_ladder');
};
