// Impact feel: a firebolt hit, a crit, and a kill — frames captured right after contact; checks slow-mo / kick / impact marks fire.
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1 }); d.P.lv = 10; d.World.hero = null; d.World.load('plains', 'L'); });
  await t.wait(600);
  const setup = (hp) => D((hp) => { const d = __dbg, h = d.World.hero; h.x = 9 * 32; h.face = 1; h.cd = {}; d.P.mp = 999; d.World.mons = []; d.World.hits = [];
    d.spawnMon('dog', 13 * 32, 10 * 32, { respawn: false }); const m = d.World.mons[0]; m.hp = m.max = hp; m.angry = 0; m.aiT = 99; }, hp);
  const fire = async (tag) => {
    await t.key('atk', 16); const seen = { imp: 0, kill: 0, slow: 0, kx: 0 };
    for (let i = 0; i < 40; i++) {
      const c = await D(() => ({ imp: __dbg.FXM.filter(m => m.kind === 'impact').length, kill: __dbg.FXM.filter(m => m.kind === 'killline').length, slow: __dbg.FX.slowT || 0, kx: Math.abs(__dbg.FX.kx || 0) }));
      if (c.imp && !seen.imp) await t.shot(`${tag}_contact`);
      if (c.kill && !seen.kill) { await t.shot(`${tag}_kill`); await t.wait(60); await t.shot(`${tag}_kill2`); await t.wait(90); await t.shot(`${tag}_kill3`); }
      for (const k in c) seen[k] = Math.max(seen[k], c[k]);
      await t.wait(15);
    }
    console.log(tag, JSON.stringify(seen));
  };
  await setup(99999); await fire('hit');
  await setup(1); await fire('kill');
  await t.wait(400);
};
