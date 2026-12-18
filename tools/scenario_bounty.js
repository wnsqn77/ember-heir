// Bounty board: take a job, kill, report, rank up; quest log line
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1, gateMine: 1 }); d.P.lv = 12; d.World.hero = null; d.World.load('village', 'L'); });
  await t.wait(600);
  await D(() => { const h = __dbg.World.hero; h.x = 84 * 32 - 4; }); await t.wait(300); await t.shot('board');
  D(() => __dbg.bountyBoard()); await t.wait(700); await t.key('ok'); await t.wait(400); await t.shot('offers'); await t.key('ok'); await t.wait(400);
  const b = await D(() => JSON.stringify(__dbg.P.flags.bounty)); console.log('took', b);
  await D(() => { const d = __dbg, b = d.P.flags.bounty; d.P.kills[b.mon] = (d.P.kills[b.mon] || 0) + b.n; });
  console.log('log', JSON.stringify(await D(() => __dbg.questList().filter(q => q[0] === '사냥 의뢰'))));
  const g0 = await D(() => __dbg.P.gold);
  D(() => __dbg.bountyBoard()); for (let i = 0; i < 6; i++) { await t.wait(500); await t.key('ok'); } await t.wait(500);
  console.log('gold', g0, '->', await D(() => __dbg.P.gold), 'n', await D(() => __dbg.P.flags.bountyN), 'bounty', await D(() => __dbg.P.flags.bounty));
  await t.shot('done');
};
