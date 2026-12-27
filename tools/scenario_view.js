// 2026-12-23 화면 크기 + 왼쪽 위 창: base zoom per setting, stays inside the map, wide again in a boss fight, setting kept, the hero in frame
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a), bad = [];
  const ok = (n, c, x) => { console.log((c ? 'ok   ' : 'BAD  ') + n, x === undefined ? '' : JSON.stringify(x)); if (!c) bad.push(n); };
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1 }); d.P.lv = 12; d.P.sp = 2; d.P.exp = 60; });
  const go = async (id, x, y) => { await D(([id, x, y]) => { const W = __dbg.World; W.hero = null; W.load(id, 'L'); const h = W.hero; if (x) { h.x = x * 32; h.y = y * 32 - h.h; } h.inv = 9; W.mons = []; }, [id, x, y]); await t.wait(1500); };
  const st = () => D(() => { const W = __dbg.World, h = W.hero, [sx, sy] = camScr(h.x + h.w / 2, h.y + h.h); const [l, tp] = camScr(0, 0), [r, b] = camScr(W.w * 32, W.h * 32); return { z: CAMZ.z, sx, sy, l, tp, r, b }; });
  const inside = s => s.sx > 0 && s.sx < 1280 && s.sy > 100 && s.sy < 660 && s.l <= 1 && s.r >= 1279;
  for (const [id, x, y] of [['plains', 60, 11], ['village', 0, 0], ['forest', 60, 12], ['mines2', 40, 14], ['snowfield', 0, 0]]) {
    if (!await D(id => !!__dbg.MAPS[id], id)) { console.log('skip', id); continue; }
    await go(id, x, y); const s = await st(); ok(id + ' framed at 2', s.z === 2 && inside(s), s); await t.shot(id);
  }
  await go('plains', 1.5, 12); ok('left edge', inside(await st()), await st()); await go('plains', 128, 12); ok('right edge', inside(await st()), await st());
  await D(() => { const h = __dbg.World.hero; h.x = 80 * 32; __dbg.P.hp = Math.round(__dbg.stats().hp * 0.55); h.heat = 100; h.st.slow = { t: 9 }; h.st.poison = { t: 9, k: 0, dps: 0 }; }); await t.wait(700); await t.shot('hud');
  await D(() => camViewNext()); await t.wait(900); ok('아주 크게', (await st()).z === 2.5); await t.shot('big'); await D(() => camViewNext()); await t.wait(1200); ok('넓게', (await st()).z === 1.25); await t.shot('wide');
  await D(() => camViewNext()); await D(() => camViewNext()); await D(() => camViewNext()); await D(() => camViewNext()); ok('kept', await D(() => localStorage.getItem('emberheir_view3')) === '0'); await D(() => { camViewNext(); camViewNext(); });
  const v0 = await D(() => +localStorage.getItem('emberheir_view3')); await D(() => { __set.open(); const m = __dbg.Game.top(); m.pg = 3; m.goIn(0); }); await t.wait(300); await t.key('right'); await t.wait(200); const v1 = await D(() => +localStorage.getItem('emberheir_view3')); ok('setting row', v1 !== v0, [v0, v1]); await t.shot('settings'); await t.key('left'); ok('and back', await D(() => +localStorage.getItem('emberheir_view3')) === v0); await t.key('cancel'); await t.wait(200); await t.key('cancel'); await t.wait(300); ok('closed', await D(() => __dbg.Game.top() === __dbg.WorldMode));
  await go('forest', 130, 11); await D(() => { __dbg.battle(['treant'], { arena: [126 * 32, 146 * 32], music: 'boss' }); }); await t.wait(2600); ok('boss arena fits', await D(() => { const A = __dbg.World.arena; return CAMZ.z >= 1.25 && camScr(A[0], 0)[0] >= -2 && camScr(A[1], 0)[0] <= 1282; })); await t.shot('boss');
  console.log('bad', JSON.stringify(bad));
};
