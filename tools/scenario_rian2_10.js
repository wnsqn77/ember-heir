// part 2, chapter 10 「일어나는 아이」 and the ending
module.exports = async t => {
  const K = require('./rian2_kit.js')(t), { D, ok, go, talk, near, put, has, start, fight } = K, T = 32;
  await start(10); await D(() => __r2.names(9)); await put(17 * T, 14 * T); await t.wait(500); await go(); ok('Morkan', (await K.boss()) === 'r10mor'); await t.wait(1500); await t.shot('r10a'); const p = await K.pats(9000); ok('patterns', p.length >= 3, p);
  await D(() => { __dbg.World.hero.inv = 0; __dbg.P.hp = 1; }); await t.wait(100); const n = await D(async () => { for (let i = 0; i < 80 && !__r2.rise(); i++) { __dbg.World.hero.inv = 0; __dbg.P.hp = 0; __dbg.heroDown && __dbg.heroDown(); await new Promise(r => setTimeout(r, 60)); } return [__r2.rise(), __dbg.P.hp, !!__dbg.World.fight]; }); ok('a fall is a rise, not the end', n[0] > 0 && n[1] > 10 && n[2], n);
  await K.kill(); await go(); await fight('r10mor2', 16000, 'r10boss'); for (let i = 0; i < 16; i++) { await go(14); await t.shot('end' + i); if (await D(() => __dbg.Game.top() === __dbg.TitleMode)) break; } for (let i = 0; i < 300 && !(await D(() => __dbg.Game.top() === __dbg.TitleMode)); i++) { await t.key('ok', 40); await t.wait(80); }
  await t.wait(1500); ok('back at the title', await D(() => __dbg.Game.top() === __dbg.TitleMode)); ok('cleared', await D(() => localStorage.getItem('ember_heir_rian2_clear') === '1')); ok('title lists it', await D(() => __dbg.TitleMode.opts().includes('리안 2편 이어하기')), await D(() => __dbg.TitleMode.opts()));
};
