// Class advancement at the temple brazier: tier 0 -> 1 (each branch) and tier 1 -> 2.
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  for (const branch of [0, 1, 2]) {
    await D(() => { const d = __dbg; d.P = d.newPlayer(); Object.assign(d.P.flags, { stolen: 1, intro: 1, ember2: 1 }); d.P.lv = 7; d.World.hero = null; d.World.load('temple', 'start'); const b = d.World.ents.find(e => e.id === 'brazier'); d.World.hero.x = b.x - 11; });
    await t.wait(500); await t.key('up'); await t.wait(300);
    // dialog -> class picker
    for (let i = 0; i < 6; i++) { const top = await D(() => __dbg.Game.top() && __dbg.Game.top().pickClass); if (top) break; await t.key('ok', 60); await t.wait(200); }
    await t.shot('pick_' + branch);
    for (let i = 0; i < branch; i++) { await t.key('right', 60); await t.wait(120); }
    await t.key('ok', 60); await t.wait(300); await t.skip(60); await t.wait(400);
    const c1 = await D(() => ({ cls: __dbg.P.cls, sp: __dbg.P.sp }));
    await t.shot('after_' + branch);
    // tier 2
    await D(() => { __dbg.P.lv = 15; }); await t.key('up'); await t.wait(300); await t.skip(60); await t.wait(400);
    const c2 = await D(() => ({ cls: __dbg.P.cls, sp: __dbg.P.sp }));
    console.log('branch', branch, JSON.stringify(c1), JSON.stringify(c2));
  }
};
