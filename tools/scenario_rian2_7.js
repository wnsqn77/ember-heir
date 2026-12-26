// part 2, chapter 7 「겨울이 있어야」: Rian alone, then the door
module.exports = async t => {
  const K = require('./rian2_kit.js')(t), { D, ok, go, talk, near, put, has, start, fight } = K, T = 32;
  await start(7); await t.shot('r7a'); ok('alone', await D(() => !__dbg.World.allies.length && !__r2.can())); for (const i of [1, 2, 3]) { await talk('r7n' + i, -14, 1, 'r7n' + i); if (i > 1) { ok('shadows ' + i, (await K.boss()) === 'pack'); await K.kill(); await go(); } ok('room ' + i, await has('r7q' + i)); }
  await put(112 * T, 12 * T); await t.wait(500); await go(); await fight('r7mask', 9000, 'r7boss'); await go(400, [6, 'r7door']); ok('Kael is back', await D(() => __r2.can())); await fight('r7mask2', 14000, 'r7boss2'); await go(400, [6, 'r7face']); ok('chapter 7 done', await has('r7done'), await K.F(7));
};
