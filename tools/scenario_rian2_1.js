// part 2, chapter 1 「서리골의 봄」
module.exports = async t => {
  const K = require('./rian2_kit.js')(t), { D, ok, go, talk, near, put, has, start, fight } = K, T = 32;
  await start(1); await t.shot('r1a'); ok('both are here', await D(() => __r2.duo().hero === 'kael' && __dbg.World.allies.some(a => a.kind === 'kael')));
  await K.reach('r1vale', 'cSZKQTCN'); await talk('r1sir'); ok('scarf', await has('r1scarf')); await near('r1cradle'); await t.key('up'); await t.wait(400); await go(); ok('the house waits for the fires', !(await has('r1cradle')));
  await D(() => { __dbg.World.mons = []; }); for (const [x, y] of [[80, 12], [47, 17], [17, 15]]) await K.shoot('rian', (x - 4) * T, y * T, 1, 'r1lit', 3);
  await t.wait(400); await go(); ok('three fires', await has('r1lit')); await t.shot('r1fire'); await talk('r1cradle', -14, 1, 'r1cradle'); ok('cradle', await has('r1cradle'));
  await put(34 * T, 17 * T); await t.wait(500); await go(); await fight('r1winter', 9000, 'r1boss'); await go(); ok('chapter 1 done', await has('r1done'), await K.F(1)); await t.wait(1500); await go(); ok('chapter 2 begins by itself', await has('r2on'), await K.F(2));
};
