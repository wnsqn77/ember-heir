// 35차-5 입김: snow map breath (calm / after running), warm room steam, NPC breath in cold Harven
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1, ember1: 1, ember2: 1 }); d.World.hero = null; d.World.load('snow1', 'L'); });
  await t.wait(1000);
  const st = () => D(() => { const F = window.__fog; return F ? `t${F.t.toFixed(2)} run${F.run.toFixed(1)} steam${F.steam.toFixed(1)} cold${F.wasCold}` : 'none'; });
  console.log('snow calm', await st());
  for (let i = 0; i < 4; i++) { await t.wait(450); console.log('fog parts', await D(() => __dbg.parts.filter(p => p.cols && p.cols[0] === '#fffaf0' && p.cols[1] === '#d4cede').length)); } await t.wait(1700); await t.shot('fog_calm');
  await t.hold('right', 1000); console.log('after run', await st()); await t.wait(300); await t.shot('fog_run');
  await D(() => __dbg.World.load('village', 'R')); await t.wait(800); console.log('village', await st()); await t.wait(1500); await t.shot('fog_village');
  await D(() => __dbg.World.load('inn', 'start')); await t.wait(300); console.log('inn', await st()); await t.shot('fog_steam');
};
