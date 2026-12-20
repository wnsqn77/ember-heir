// IDEAS 21차-1 「출정 전야」: after the roots the throne door sends Rian home; night plaza farewells; Elda; ending lines
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  const okN = async (n, w = 180) => { for (let i = 0; i < n; i++) { await t.key('ok'); await t.wait(w); } };
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1, proDone: 1, proBraz: 1, proLamp: 1, ember1: 1, tombDone: 1, mainSeal: 1, gateMine: 1, ember2: 1, havenRaid: 1, doorDone: 1, confess: 1, beacon1: 1, beacon2: 1, beacon3: 1, vaylenDone: 1, bella3: 1, badge1: 1, badge2: 1, badge3: 1, gateSnow: 1, ember3: 1, kaelRival: 1, archiveDone: 1, citSigil: 1, gateCit: 1, kaelAlly: 1, sirinDone: 1, cell1: 1, cell2: 1, cell3: 1, cellQ: 1, rootsQ: 1, root1: 1, root2: 1, root3: 1, rootsDone: 1, runeDone: 1, towerDone: 1 }); d.P.lv = 28; d.P.hp = 9000; d.World.hero = null; d.World.load('citadel2', 'L'); });
  await t.wait(800);
  console.log('lock before', await D(() => __dbg.MAPS.citadel2.legend.V.e.lock()));
  await D(() => { __dbg.runScript(() => __dbg.MAPS.citadel2.legend.V.e.locked()); }); await okN(12);
  console.log('eveQ', await D(() => __dbg.P.flags.eveQ + ' ' + JSON.stringify(__dbg.questList()[0])));
  await D(() => { __dbg.runScript(() => __dbg.warpTo('village', 'temple')); }); await t.wait(3500); await t.shot('night_plaza');
  await okN(8, 200); await t.wait(600); await t.shot('farewell');
  await okN(30, 200); await t.wait(1500); await t.shot('elda'); await okN(30, 220); await t.wait(800);
  console.log('done', await D(() => { const P = __dbg.P; return 'eveDone ' + P.flags.eveDone + ' badge ' + (P.owned.olenbadge || 0) + ' mitt ' + (P.owned.frostmitt || 0) + ' lock ' + __dbg.MAPS.citadel2.legend.V.e.lock(); }));
  console.log('ending', await D(() => endingLines().join(' | ')));
  // daylight again after leaving and coming back
  await D(() => { __dbg.runScript(() => __dbg.warpTo('village', 'temple')); }); await t.wait(2500);
  console.log('night', await D(() => __dbg.MAPS.village.dark() + ' left ' + __dbg.P.flags.eveLeft + ' ' + __dbg.questList()[0][1])); await t.shot('day_again');
};
