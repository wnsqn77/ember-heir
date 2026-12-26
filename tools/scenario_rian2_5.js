// part 2, chapter 5 「왕궁 화로지기회」
module.exports = async t => {
  const K = require('./rian2_kit.js')(t), { D, ok, go, talk, near, put, has, start, fight } = K, T = 32;
  await start(5); await t.shot('r5a'); await K.reach('r5city', 'cabde123ND'); await talk('r5door'); ok('door waits', (await K.F(5)).map === 'r5city'); for (const n of ['a1', 'a2']) await talk('r5' + n); for (const n of ['A', 'B', 'C']) await talk('r5n' + n); ok('three orders', (await has('r5A')) && (await has('r5B')) && (await has('r5C'))); await t.shot('r5street');
  await talk('r5door'); ok('inside', (await K.F(5)).map === 'r5hall', await K.F(5)); await t.shot('r5hall'); await D(() => { __dbg.World.mons = []; });
  await K.shoot('rian', 15 * T, 14 * T, 1, 'r5w1', 8); await go(); ok('ice wall melts', await has('r5w1')); await K.shoot('kael', 32 * T, 14 * T, 1, 'r5w2', 6); ok('water freezes', await has('r5w2')); await t.shot('r5water'); await put(39 * T, 14 * T); await t.wait(500); ok('it carries him', await D(() => __dbg.World.hero.y < 14 * 32 && __dbg.World.hero.onGround));
  await K.shoot('kael', 64 * T, 14 * T, 1, 'r5w3', 1); await K.shoot('rian', 64 * T, 14 * T, 1, 'r5w3', 2); await K.shoot('rian', 60 * T, 10 * T, 1, 'r5w3', 1); await K.shoot('kael', 70 * T, 10 * T, 1, 'r5w3', 4); await go(); ok('three lamps', await has('r5w3')); await talk('r5desk');
  await K.as('rian'); await put(104 * T, 14 * T); await t.wait(500); await go(); await fight('r5chief', 14000, 'r5boss'); await go(); ok('chapter 5 done', await has('r5done')); await t.wait(1500); await go(); ok('chapter 6 begins by itself', await has('r6on'), await K.F(6));
};
