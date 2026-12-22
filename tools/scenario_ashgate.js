// 60차-4 오솔길 쪽 갱도 문: seal found before the quest, tomb order kept, then from the seal to the mine by real walking
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a), bad = [], F = k => D(k => __dbg.P.flags[k] || 0, k);
  const ok = (n, c, x) => { console.log((c ? 'ok   ' : 'BAD  ') + n, x === undefined ? '' : JSON.stringify(x)); if (!c) bad.push(n); };
  const go = async (m, x, row, fl) => { await D(([m, x, row, fl]) => { const W = __dbg.World; Object.assign(__dbg.P.flags, fl || {}); W.hero = null; W.load(m, 'L'); W.mons.length = 0; const h = W.hero; h.x = x * 32; h.y = (row + 1) * 32 - h.h; h.face = 1; }, [m, x, row, fl]); await t.wait(500); };
  const q = () => D(() => __dbg.questList()[0][1]);
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 0 }); d.P.lv = 12; Object.assign(d.P.base, { hp: 2000, mag: 200 }); d.P.hp = 2000; });
  await go('ashpath', 81, 12); await t.key('up'); await t.wait(500); await t.skip(500); ok('before the first ember: shut', !(await F('gateMine')) && await D(() => __dbg.World.id) === 'ashpath'); await t.shot('ice');
  ok('no seal box yet', !(await D(() => { const e = __dbg.World.ents.find(o => o.id === 'sealBox'); return !!e && e.cond(); })));
  await go('ashpath', 81, 12, { ember1: 1, igni: 1 }); await t.key('up'); await t.wait(500); await t.skip(900); ok('tomb first', await F('tombHint') === 1 && !(await F('gateMine')));
  await go('ashpath', 50, 21); await t.key('up'); await t.wait(500);
  for (let i = 0; i < 12 && !(await D(() => !!__dbg.World.fight)); i++) { await t.key('ok'); await t.wait(200); } ok('seal without being sent', await D(() => !!__dbg.World.fight));
  for (let i = 0; i < 40 && await D(() => !!__dbg.World.fight); i++) { await D(() => { for (const m of __dbg.World.mons) if (m.alive && m.inFight) m.hp = 1; }); await t.key('atk', 100); await t.wait(150); await D(() => { const h = __dbg.World.hero, m = __dbg.World.mons.find(m => m.alive && m.inFight); if (m) h.face = m.x > h.x ? 1 : -1; }); }
  await t.wait(800); await t.skip(1500); ok('seal', await F('mainSeal') === 1);
  await D(() => { __dbg.P.flags.tombDone = 1; __dbg.World.mons.length = 0; __dbg.World.hero.x = 50 * 32; }); ok('goal text', /동쪽 끝의 갱도 문/.test(await q()), await q());
  // by hand: along the tunnel, up the ladder, to the door
  const T0 = Date.now(), X = () => D(() => __dbg.World.hero.x / 32);
  await D(() => { window.__iv = setInterval(() => { __dbg.World.mons.length = 0; const h = __dbg.World.hero, x = h.x + h.w / 2; if (h.y > 14 * 32 && Math.abs(x - 77.5 * 32) < 8) { __dbg.releaseKey('right'); __dbg.pressKey('up'); } }, 15); __dbg.pressKey('right'); });
  for (let i = 0; i < 60 && !(await D(() => __dbg.World.hero.y + __dbg.World.hero.h <= 13 * 32 + 2)); i++) await t.wait(200);
  await D(() => { clearInterval(__iv); __dbg.releaseKey('up'); __dbg.releaseKey('right'); }); ok('up the ladder', await D(() => __dbg.World.hero.y + __dbg.World.hero.h <= 13 * 32 + 2), await X());
  await t.key('right', 120); for (let i = 0; i < 40 && await X() < 80.6; i++) await t.key('right', 120);
  await t.shot('door'); await t.key('up'); await t.wait(1200); await t.shot('melt'); await t.skip(900); await t.wait(500); ok('melted from here', await F('gateMine') === 1, (Date.now() - T0) / 1000);
  if (await D(() => __dbg.World.id) !== 'mines1') { await t.key('up'); await t.wait(1500); } ok('in the mine', await D(() => __dbg.World.id) === 'mines1');
  await go('plains', 56, 11); ok('the plains gate is open too', await D(() => __dbg.MAPS.plains.legend.M.e.lock()) === true); await t.shot('plains');
  console.log('bad', JSON.stringify(bad));
};
