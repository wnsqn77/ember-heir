// REQ-ART-163: each of the five pictures at its place in the story, a line under it, on with the talk key or cancel, and the story goes on; a game left in the middle of one starts well again
module.exports = async t => {
  const D = (f, a) => t.ev(f, a), ok = (n, c, x) => console.log((c ? 'ok   ' : 'BAD  ') + n, x === undefined ? '' : JSON.stringify(x)), cut = () => D(() => (__dbg.Game.top() || {}).cut || null);
  const till = async (k, n = 260) => { for (let i = 0; i < n; i++) { if ((await cut()) === k) return true; await t.key('ok', 30); await t.wait(60); } return false; };
  const free = async () => { for (let i = 0; i < 40; i++) { const c = await cut(); if (!c) return true; await t.wait(100); } return false; };
  const see = async (k, how, last) => {
    ok(k + ' comes', await till(k)); await t.wait(250); await t.shot(k + '_in'); await t.wait(1200); await t.shot(k); const n = await D(() => [__dbg.Game.top().i, document.querySelector('canvas').width]);
    for (let i = 0; i < last; i++) { await t.key(how); await t.wait(700); if (i < last - 1) ok(k + ' line ' + (i + 2), (await cut()) === k); if (i === 0 && last > 1) await t.shot(k + '_2'); } ok(k + ' goes with ' + how, await free()); await t.wait(500); await t.shot(k + '_after');
  };
  const fresh = async () => { await t.p.reload(); await t.p.waitForFunction(() => window.__dbg && __dbg.Game.stack.length > 0); await t.wait(500); };
  const kael = async n => { await fresh(); await D(n => { localStorage.clear(); localStorage.setItem('ember_heir_clear', '1'); __k1.to(n); }, n); }, run = f => D(f => { tCut.run(f); }, f);
  const hill = async () => { await fresh(); await D(() => { localStorage.clear(); localStorage.setItem('ember_heir_clear', '1'); __k1.start(); const { P, World: W } = __dbg; for (const k of 'intro k1mom k1dad kc1 kc2 kc3 k1hearthSeen k1old k1noa k1fire k1lamp1 k1lamp2 k1lamp3 k1alpha k1done k2elda k2lesson'.split(' ')) P.flags[k] = 1; P.skills = { firebolt: 2 }; P.lv = 5; P.hp = 100; __dbg.Game.stack = [__dbg.WorldMode]; W.hero = null; W.load('k1hill', 'L'); P.map = 'k1hill'; W.mons.length = 0; __dbg.saveGame(); }); await t.wait(600); };
  const den = async () => { await D(() => { const W = __dbg.World, h = W.hero, e = W.ents.find(e => e.id === 'k1den'); W.mons.length = 0; h.x = e.x - 30; h.y = e.y - 64; h.inv = 99; }); await t.wait(400); await t.key('up'); await t.wait(400); };
  await t.wait(500); await hill(); await den(); await see('cut_burn', 'ok', 1); await t.skip(); ok('the burning village after it', (await D(() => __dbg.World.id)) === 'kv2');
  // left in the middle: loaded again from the last save, it comes again
  await hill(); await den(); ok('burn again', await till('cut_burn')); await t.p.reload(); await t.p.waitForFunction(() => window.__dbg && __dbg.Game.stack.length > 0); await t.wait(600); await t.key('ok'); await t.wait(300);
  await D(() => { const T = __dbg.TitleMode; T.i = T.opts().indexOf('카엘의 이야기 이어하기'); }); await t.key('ok'); await t.wait(1500); await t.skip(); ok('loaded, free to walk', await D(() => __dbg.Game.top() === __dbg.WorldMode && !__dbg.World.busy && !!__dbg.World.hero)); ok('back on the hill', (await D(() => __dbg.World.id)) === 'k1hill'); await den(); ok('and once more', await till('cut_burn')); await t.wait(800); await t.key('cancel'); ok('cancel too', await free());
  await kael(7); await see('cut_bridge', 'ok', 2); await t.skip(); ok('chapter 7 goes on', await D(() => __dbg.Game.top() === __dbg.WorldMode));
  await kael(11); await t.wait(1200); await t.skip(); await D(() => { __dbg.P.flags.k11in = 1; }); await run('k11End'); await see('cut_heart', 'ok', 1);
  await fresh(); await D(() => { localStorage.setItem('ember_heir_kael1_clear', '1'); __r2.to(10); }); await t.wait(1500); await t.skip(60); await D(() => { const W = __dbg.World; while (__dbg.Game.stack.length > 1) __dbg.Game.stack.pop(); W.fight = null; W.busy = 0; Object.assign(__dbg.P.flags, { r10met: 1, r10a: 1, r10b: 1, r10won: 1 }); W.ents = W.ents.filter(e => !/^r10m/.test(e.id || '')); W.mons && (W.mons.length = 0); });
  await t.wait(400); await run('r10End'); await see('cut_mask', 'cancel', 1); await see('cut_home', 'ok', 3); await t.skip(); ok('the end goes on to the title', await D(() => __dbg.Game.top() === __dbg.TitleMode || __dbg.World.id === 'r10temple'), await D(() => __dbg.World.id));
};
