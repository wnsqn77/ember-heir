// part 2, chapter 8 「엘다의 마지막 불」
module.exports = async t => {
  const K = require('./rian2_kit.js')(t), { D, ok, go, talk, near, put, has, start, fight } = K, T = 32;
  await start(8); await t.shot('r8a'); await K.reach('r8bridge', 'cNbE'); await talk('r8eld'); ok('Elda fights too', await D(() => __dbg.World.allies.some(a => a.kind === 'elda'))); for (let i = 0; i < 3; i++) { ok('wave ' + (i + 1), (await K.boss()) === 'pack', await K.boss()); if (!i) { await t.wait(1200); await t.shot('r8wave'); } await K.kill(); await go(); }
  await fight('r8captain', 14000, 'r8boss'); await go(400, [24, 'r8wall']); ok('chapter 8 done', await has('r8done')); await t.wait(1500); await go(); ok('chapter 9 begins by itself', await has('r9on'), await K.F(9));
};
