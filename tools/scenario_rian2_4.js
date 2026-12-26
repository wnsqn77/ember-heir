// part 2, chapter 4 「성화 아래의 방」
module.exports = async t => {
  const K = require('./rian2_kit.js')(t), { D, ok, go, talk, near, put, has, start, fight } = K, T = 32;
  await start(4); await t.shot('r4a'); await talk('r4hole'); ok('not before Elda', (await K.F(4)).map === 'r4temple'); await talk('r4elda'); ok('Elda told', await has('r4told')); await talk('r4hole'); ok('down below', (await K.F(4)).map === 'r4white', await K.F(4)); await t.shot('r4white'); await K.reach('r4white', 'cT1234N');
  await D(() => { __dbg.World.mons = []; }); await talk('r4d1');
  await K.shoot('rian', 12 * T, 12 * T, 1, 'r4a', 2); ok('fire alone does not open it', !(await has('r4a'))); await K.shoot('kael', 19 * T, 12 * T, 1, 'r4a', 6); await go(); if (!(await has('r4a'))) { await K.shoot('rian', 12 * T, 12 * T, 1, 'r4a', 2); } await go(); ok('door 1', await has('r4a'));
  await K.shoot('kael', 36 * T, 12 * T, 1, 'r4b', 2); await K.shoot('rian', 36 * T, 12 * T, 1, 'r4b', 6); await go(); ok('door 2 (ice, then fire)', await has('r4b')); await t.shot('r4lamp');
  await K.shoot('kael', 60 * T, 9 * T, -1, 'r4c', 2); await K.shoot('rian', 67 * T, 9 * T, 1, 'r4c', 6); await go(); ok('door 3', await has('r4c'));
  await K.shoot('kael', 81 * T, 9 * T, 1, 'r4d', 1); await K.shoot('rian', 81 * T, 9 * T, 1, 'r4d', 2); await K.shoot('kael', 92 * T, 9 * T, 1, 'r4d', 1); await K.shoot('rian', 92 * T, 9 * T, 1, 'r4d', 4); await go(); ok('door 4', await has('r4d'));
  for (const n of [2, 3, 4]) await talk('r4d' + n); await K.as('rian'); await put(108 * T, 12 * T); await t.wait(500); await go(); await fight('r4gate', 14000, 'r4boss'); await go(400, [10, 'r4end']); ok('chapter 4 done', await has('r4done')); await t.wait(1500); await go(); ok('chapter 5 begins by itself', await has('r5on'), await K.F(5));
};
