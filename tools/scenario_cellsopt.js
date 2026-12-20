// IDEAS 28차-4: with Kael as ally, the throne door asks only for the roots; the jail is an optional errand.
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1, ember1: 1, tombDone: 1, mainSeal: 1, gateMine: 1, ember2: 1, havenRaid: 1, confess: 1, beacon1: 1, beacon2: 1, beacon3: 1, gateSnow: 1, ember3: 1, kaelRival: 1, archiveDone: 1, frostDone: 1, citSigil: 1, gateCit: 1, kaelAlly: 1, sirinDone: 1, cell1: 1 }); d.World.hero = null; d.World.load('citadel2', 'L'); });
  await t.wait(1000);
  await D(() => { const d = __dbg; d.runScript(() => d.MAPS.citadel2.legend.V.e.locked()); });
  for (let i = 0; i < 24; i++) { await t.key('ok'); await t.wait(250); }
  await t.shot('after_door');
  console.log('after', await D(() => JSON.stringify({ rootsQ: __dbg.P.flags.rootsQ, cellQ: __dbg.P.flags.cellQ, busy: __dbg.World.busy, q: __dbg.questList().map(x => x[0] + ': ' + x[1]).filter(s => s.includes("감옥") || s.startsWith("주")) })));
};
