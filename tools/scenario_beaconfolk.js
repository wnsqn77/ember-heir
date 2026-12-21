// 38차-1 봉화를 본 사람들: three beacons -> snow camp elder (choose) -> Elda line by choice -> Bram -> two folk at the inn door
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  const talk = async (id) => { await D((id) => { const e = __dbg.World.ents.find(e => e.id === id); __dbg.World.hero.x = e.x - 40; e.talk(); }, id); };
  const drain = async (n = 40) => { for (let i = 0; i < n; i++) { await t.key('ok', 40); await t.wait(90); } };
  // before the beacons: the old elder line only
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1, ember1: 1, ember2: 1, confess: 1 }); d.P.lv = 20; d.World.hero = null; d.World.load('snow1', 'L'); });
  await t.wait(600); await talk('elder'); await drain(8);
  console.log('before', await D(() => __dbg.P.flags.bfolkQ || 0));
  await D(() => Object.assign(__dbg.P.flags, { beacon1: 1, beacon2: 1, beacon3: 1, gateSnow: 1 }));
  await talk('elder'); await t.wait(300); await t.key('ok'); await t.wait(200);
  for (let i = 0; i < 6; i++) { await t.key('ok', 40); await t.wait(120); }
  await t.shot('elder'); await drain(20);
  console.log('elder', await D(() => [__dbg.P.flags.bfolkQ, __dbg.P.flags.bfolkPromise].join()));
  await D(() => { const d = __dbg; d.World.hero = null; d.World.load('temple', 'L'); });
  await t.wait(600); await talk('eldaT'); await drain(30);
  console.log('elda', await D(() => [__dbg.P.flags.bfolkElda, !!(__dbg.P.owned || {}).beaconflint].join(' ')));
  await D(() => { const d = __dbg; d.World.hero = null; d.World.load('village', 'L'); });
  await t.wait(600); await talk('bram'); await drain(20);
  await D(() => { const d = __dbg; d.World.hero = null; d.World.load('village', 'L'); const e = d.World.ents.find(e => e.id === 'bram'); d.World.hero.x = e.x - 100; });
  await t.wait(800); await t.shot('folk');
  console.log('done', await D(() => [__dbg.P.flags.bfolkDone, __dbg.World.ents.filter(e => /^bfolk/.test(e.id) && __dbg.World.vis(e)).length, __dbg.questList().map(q => q[0]).filter(n => n.includes('봉화')).join()].join(' ')));
};
