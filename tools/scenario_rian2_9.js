// part 2, chapter 9 「첫 불이 있던 자리」
module.exports = async t => {
  const K = require('./rian2_kit.js')(t), { D, ok, go, talk, near, put, has, start, fight } = K, T = 32;
  await start(9); await t.shot('r9a'); await D(() => { __dbg.World.mons = []; }); await K.shoot('rian', 43 * T, 31 * T, 1, 'r9w1', 8); ok('ice wall', await has('r9w1')); await K.shoot('kael', 71 * T, 25 * T, 1, 'r9w2', 6); ok('water', await has('r9w2')); await t.shot('r9water');
  await K.shoot('kael', 105.5 * T, 15 * T, 1, 'r9w3', 1); await K.shoot('rian', 105.5 * T, 15 * T, 1, 'r9w3', 2); await K.shoot('kael', 112 * T, 15 * T, 1, 'r9w3', 1); await K.shoot('rian', 112 * T, 15 * T, 1, 'r9w3', 5); ok('lamps', await has('r9w3')); await talk('r9note'); await K.as('rian'); await talk('r9door'); ok('the top', (await K.F(9)).map === 'r9top');
  await fight('r9heart', 14000, 'r9boss'); await go(); ok('chapter 9 done', await has('r9done')); await t.wait(1500); await go(); ok('chapter 10 begins by itself', await has('r10on'), await K.F(10));
};
