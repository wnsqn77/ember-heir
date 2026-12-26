// part 2, chapter 3 「나란히」: the change with G
module.exports = async t => {
  const K = require('./rian2_kit.js')(t), { D, ok, go, talk, near, put, has, start, fight } = K, T = 32;
  await start(3); await t.shot('r3a'); await K.reach('r3haven', 'cBMThiEWN'); await put(67 * T, 11 * T, -1); await t.wait(500); await go(); ok('the change is given', await has('duoSwap')); ok('first pack', (await K.boss()) === 'pack'); await t.shot('r3pack');
  ok('G changes to Kael', await K.as('kael')); await t.wait(700); await t.shot('r3kael'); ok('G changes back', await K.as('rian')); await K.kill(); await go();
  for (const n of ['Han', 'Bor', 'Eld']) { await talk('r3n' + n); await K.kill(); await go(); ok('name ' + n, await has('r3' + n)); }
  await put(31 * T, 11 * T); await t.wait(500); await go(); await fight('r3eater', 14000, 'r3boss'); await go(); ok('chapter 3 done', await has('r3done'), await K.F(3));
};
