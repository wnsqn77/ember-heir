// part 2, chapter 6 「천 년 전의 셋째」
module.exports = async t => {
  const K = require('./rian2_kit.js')(t), { D, ok, go, talk, near, put, has, start, fight } = K, T = 32;
  await start(6); await t.shot('r6a'); await K.reach('r6deep', 'c1N2'); await D(() => { __dbg.World.mons = []; }); await talk('r6m1', -14, 1, 'r6m1'); await K.shoot('rian', 57 * T, 21 * T, 1, 'r6w1', 8); ok('ice wall', await has('r6w1')); await talk('r6m2'); await K.shoot('kael', 73 * T, 21 * T, 1, 'r6w2', 6); ok('water', await has('r6w2'));
  await K.shoot('kael', 90 * T, 17 * T, 1, 'r6w3', 1); await K.shoot('rian', 90 * T, 17 * T, 1, 'r6w3', 2); await K.shoot('kael', 98 * T, 17 * T, 1, 'r6w3', 1); await K.shoot('rian', 98 * T, 17 * T, 1, 'r6w3', 5); ok('lamps', await has('r6w3')); await t.shot('r6lamps');
  await K.as('rian'); await put(126 * T, 25 * T); await t.wait(500); await go(); ok('the pictures first', !(await K.boss())); await talk('r6m3'); await put(126 * T, 25 * T); await t.wait(500); await go(); await fight('r6arten', 14000, 'r6boss'); await go(400, [30, 'r6end']); ok('chapter 6 done', await has('r6done')); await t.wait(1500); await go(); ok('chapter 7 begins by itself', await has('r7on'), await K.F(7));
};
