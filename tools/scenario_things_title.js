// REQ-ART-163: the title follows the story played last or pointed at, and the five scene pictures come up and go with the talk key
module.exports = async t => {
  const D = (f, a) => t.ev(f, a), ok = (n, c, x) => console.log((c ? 'ok   ' : 'BAD  ') + n, x === undefined ? '' : JSON.stringify(x)), shown = () => D(() => __dbg.TitleMode.shown);
  await t.wait(600); await D(() => { localStorage.clear(); __dbg.TitleMode.enter(); }); await t.wait(200); ok('no save: Rian', (await shown()) === 'rian');
  await D(() => { localStorage.setItem('ember_heir_clear', '1'); localStorage.setItem('ember_heir_kael1_clear', '1'); __k1.to(3); }); await t.wait(1500); await D(() => { __dbg.saveGame(); const T = __dbg.TitleMode; __dbg.World.hero = null; __dbg.Game.stack = [T]; T.enter(); fadeTo(0, 9); }); await t.wait(700);
  ok('Kael played last', (await shown()) === 'kael'); await t.shot('title_kael'); await t.key('ok'); await t.wait(400); ok('stays when the list opens', (await shown()) === 'kael'); await t.shot('title_kael_list');
  const opts = await D(() => __dbg.TitleMode.opts()); console.log(opts.join(' / ')); const seen = {}; for (let i = 0; i < opts.length; i++) { await t.key('down'); await t.wait(120); const [i1, s] = await D(() => [__dbg.TitleMode.i, __dbg.TitleMode.shown]); seen[opts[i1]] = s; if (s === 'rian2') await t.shot('title_rian2'); }
  console.log(JSON.stringify(seen)); ok('follows the hand', seen['새로운 모험'] === 'rian' && seen['카엘의 이야기'] === 'kael' && seen['서리골의 봄'] === 'kael' && seen['리안 2편'] === 'rian2');
};
