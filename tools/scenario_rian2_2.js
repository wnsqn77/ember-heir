// part 2, chapter 2 「산파」
module.exports = async t => {
  const K = require('./rian2_kit.js')(t), { D, ok, go, talk, near, put, has, start, fight } = K, T = 32;
  await start(2); await t.shot('r2a'); await K.reach('r2plain', 'c123NCabde'); await talk('r2d'); ok('no door without the clues', !(await has('r2won')));
  await D(() => { __dbg.World.mons = []; }); for (const n of ['Mil', 'She', 'Fer']) await talk('r2n' + n); ok('three clues', (await has('r2Mil')) && (await has('r2She')) && (await has('r2Fer')));
  await talk('r2a'); ok('a wrong door is a fight', (await K.boss()) === 'pack', await K.boss()); await K.kill(); await go(); await talk('r2d'); await fight('r2chief', 12000, 'r2boss'); await go(400, [12, 'r2wife']); ok('chapter 2 done', await has('r2done')); await t.wait(1500); await go(); ok('chapter 3 begins by itself', await has('r3on'), await K.F(3));
};
