// 55차-3 용암게: placed in two maps; shell halves; five real shots stoke it; lumps burn others; cold = full damage and still; ice cools without lumps; warms again
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a), bad = [];
  const ok = (n, c, x) => { console.log((c ? 'ok   ' : 'BAD  ') + n, x === undefined ? '' : JSON.stringify(x)); if (!c) bad.push(n); };
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1, ember1: 1, gateMine: 1 }); d.P.lv = 12; });
  const go = async (map, x, y) => { await D(([map, x, y]) => { const W = __dbg.World; W.hero = null; W.load(map, 'L'); const h = W.hero; h.x = x * 32; h.y = (y + 1) * 32 - h.h; h.face = 1; h.inv = 99; W.cam.x = h.x - 500; W.cam.y = h.y - 400; }, [map, x, y]); await t.wait(300); };
  for (const [map, x, y] of [['mines2', 68, 24], ['forge1', 15, 9]]) { await go(map, x, y); ok(map + ' has one', await D(() => __dbg.World.mons.filter(m => m.id === 'lavacrab').length) === 1); if (map === 'forge1') await t.shot('forge'); }
  await go('mines2', 69, 24);
  await D(() => { const W = __dbg.World; W.mons = W.mons.filter(m => m.id === 'lavacrab'); const c = W.mons[0]; c.hp = c.max = 5000; c.x = 74 * 32; c.d.spd = 0; const k = __dbg.spawnMon('kobold', 81.3 * 32, 25 * 32); k.d = Object.assign({}, k.d, { spd: 0, aggro: 0 }); k.spawnT = 0; k.hp = k.max = 900; });
  await t.wait(700); await t.shot('idle');
  for (let i = 0; i < 9 && !(await D(() => __dbg.World.mons[0].vent > 0)); i++) await t.key('atk', 330);
  ok('stoked by real shots', await D(() => __dbg.World.mons[0].vent > 0)); ok('hint', await D(() => __dbg.P.flags.crabTip) === 1); await t.shot('glow');
  await D(() => { window.__seen = new Set(); window.__iv2 = setInterval(() => { for (const o of __dbg.World.haz) if (o.draw === 'crablump') __seen.add(o); }, 8); }); await t.wait(500); for (let i = 0; i < 20 && !(await D(() => __seen.size)); i++) await t.wait(60); await t.wait(150); /* every lump thrown, not how many are up at one look */
  const l = await D(() => { clearInterval(__iv2); return __seen.size; }); ok('three lumps', l === 3, l); await t.shot('erupt');
  ok('cold', await D(() => __dbg.World.mons[0].coolT > 0)); await t.wait(600); await t.shot('cold');
  const dmg = await D(() => { const m = __dbg.World.mons[0], f = n => { let s = 0; for (let i = 0; i < n; i++) { const h = m.hp; __dbg.dmgMon(m, { pw: 1, el: 'none', x: m.x, fixed: 100, t: 0 }); s += h - m.hp; } return s / n; }; const cold = f(40), x = m.x; m.coolT = 0.01; return [cold, x]; });
  await t.wait(200); const warm = await D(() => { const m = __dbg.World.mons[0]; let s = 0; for (let i = 0; i < 40; i++) { const h = m.hp; __dbg.dmgMon(m, { pw: 1, el: 'none', x: m.x, fixed: 100, t: 0 }); s += h - m.hp; } return s / 40; });
  ok('shell halves', warm / dmg[0] > 0.44 && warm / dmg[0] < 0.56, [dmg[0], warm]);
  await D(() => { const W = __dbg.World, m = W.mons[0]; m.stoke = 4; m.stokeAt = 0; W.haz = []; __dbg.dmgMon(m, { pw: 1, el: 'ice', x: m.x, fixed: 10, t: 0 }); }); ok('ice cools, no lumps', await D(() => __dbg.World.mons[0].coolT > 0 && !__dbg.World.haz.length));
  // a lump on another monster
  await D(() => { const W = __dbg.World, m = W.mons[0], k = W.mons[1]; m.coolT = 0.01; k.x = m.x + m.w / 2 + 180 - k.w / 2; k.hp = 900; k.burn = null; }); await t.wait(200);
  await D(() => { const m = __dbg.World.mons[0]; m.stoke = 4; m.stokeAt = 0; __dbg.dmgMon(m, { pw: 1, el: 'fire', x: m.x, fixed: 10, t: 0 }); }); let hit = false; for (let i = 0; i < 16 && !hit; i++) { await t.wait(120); hit = await D(() => __dbg.World.mons[1].hp < 900); } ok('lump burns a miner', hit);
  // hurts Rian
  await D(() => { const W = __dbg.World, m = W.mons[0], h = W.hero; m.coolT = 0.01; W.haz = []; h.inv = 0; h.x = m.x + m.w / 2 - 180 - h.w / 2; __dbg.P.hp = __dbg.stats().hp; W.mons.length = 1; }); await t.wait(150);
  const h0 = await D(() => { const m = __dbg.World.mons[0]; m.stoke = 4; m.stokeAt = 0; __dbg.dmgMon(m, { pw: 1, el: 'fire', x: m.x, fixed: 10, t: 0 }); return __dbg.P.hp; }); let hu = false; for (let i = 0; i < 16 && !hu; i++) { await t.wait(120); hu = await D(h => __dbg.P.hp < h, h0); } ok('lump hurts Rian', hu, [h0, await D(() => __dbg.P.hp)]);
  await D(() => { const m = __dbg.World.mons[0]; m.hp = 1; __dbg.dmgMon(m, { pw: 1, el: 'fire', x: m.x, fixed: 50, t: 0 }); }); await t.wait(500); ok('dies', await D(() => !__dbg.World.mons.some(m => m.id === 'lavacrab' && m.alive)));
  console.log('bad', JSON.stringify(bad));
};
