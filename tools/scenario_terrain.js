// 61차-1 밀면 빠진다: a pushed or dashing monster is bitten by spikes / water / lava; one left alone stops at the brink
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a), bad = [];
  const ok = (n, c, x) => { console.log((c ? 'ok   ' : 'BAD  ') + n, x === undefined ? '' : JSON.stringify(x)); if (!c) bad.push(n); };
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1, ember1: 1, gateMine: 1, ember2: 1, gateSnow: 1 }); d.P.lv = 18; Object.assign(d.P.base, { hp: 5000, mag: 20 }); d.P.hp = 5000; d.P.skills.heatwave = 1; d.P.keys[0] = 'heatwave'; });
  const set = async (map, hx, row, face, id, mx) => { await D(([map, hx, row, face, id, mx]) => { const d = __dbg, W = d.World; W.hero = null; W.load(map, 'L'); W.mons.length = 0; const h = W.hero; h.x = hx * 32; h.y = (row + 1) * 32 - h.h; h.vx = h.vy = 0; h.face = face; d.P.hp = 5000; d.P.mp = 200;
    d.spawnMon(id, mx * 32, (row + 1) * 32); const m = W.mons[W.mons.length - 1]; m.hp = m.max = 9000; m.elite = null; m.y = (row + 1) * 32 - m.h - 1; m.x = mx * 32; m.vx = m.vy = 0; m.spawnT = 0; window.__m = m; window.__log = []; clearInterval(window.__iv); window.__iv = setInterval(() => __log.push([+(m.x / 32).toFixed(1), +((m.y + m.h) / 32).toFixed(1), m.hzK || '', m.hp]), 50); }, [map, hx, row, face, id, mx]); };
  const M = () => D(() => ({ x: __m.x / 32, foot: (__m.y + __m.h) / 32, hp: __m.hp, k: __m.hzK, n: __m.hzN || 0, T: __m.hzT || 0 }));
  // left alone: it wants the hero across the spikes and stops at the brink
  await set('snow2', 63, 9, -1, 'knight', 57); await D(() => { __m.d = Object.assign({}, __m.d, { shot: null, aggro: 600 }); __m.angry = 9; }); await t.wait(2500); let m = await M(); ok('stops at the brink', m.n === 0 && m.x < 60 && m.hp === 9000, m);
  // the third bolt of the everyday attack
  await set('snow2', 54, 13, 1, 'knight', 58.4); await t.wait(100);
  for (let i = 0; i < 9 && !(await M()).n; i++) { await D(() => { __m.x = 58.3 * 32; __m.vx = 0; __m.stun = 1; __m.lg = null; __dbg.World.hero.x = 54 * 32; }); await t.key('atk'); await t.wait(430); } m = await M(); ok('third bolt pushes it into the spikes', m.k === 'spike' && m.hp <= 9000 * 0.76, m); await t.shot('spikes');
  await t.wait(1500); m = await M(); ok('climbs out', m.x < 60 && m.foot <= 14.1, m);
  // water: no damage, floundering
  await set('snow2', 45.6, 13, -1, 'knight', 43.2); await t.wait(100); await D(() => { __m.stun = 2; __m.angry = 5; }); await t.wait(150); await t.shot('hint'); await D(() => { __dbg.World.hero.x = 44.9 * 32; }); const hp0 = (await M()).hp; await t.key('s1'); await t.wait(500); m = await M(); ok('water by a heat wave', m.k === 'water' && m.T > 0, m); await t.shot('water'); const hp1 = m.hp; await t.wait(500); ok('water does no damage', (await M()).hp >= hp1 - 1, [hp0, hp1]);
  await t.wait(1500); m = await M(); ok('out of the water', m.x > 42 || m.x < 33.2, m);
  // the wolf dashes over the spikes by itself, twice at most
  await set('snow2', 57, 13, 1, 'frostwolf', 68); await D(() => { __dbg.World.hero.x = 57.5 * 32; __m.x = 70 * 32; __m.y = 9 * 32; const W = __dbg.World; __m.x = 69.6 * 32; __m.y = 14 * 32 - __m.h - 1; __m.st = 'dash'; __m.wT = 0.5; __m.face = -1; }); await t.wait(700); m = await M(); ok('wolf dashes into the spikes', m.k === 'spike', m); await t.wait(1500); m = await M(); ok('wolf gets out', m.foot <= 14.1 && (m.x > 67 || m.x < 60), m);
  await D(() => { __m.hzN = 2; __m.x = 64 * 32; __m.y = 14 * 32 - __m.h - 1; __m.hp = 5000; __m.burn = null; __m.pushT = 1e9; }); await t.wait(400); m = await M(); ok('third time: no damage', m.hp === 5000 && m.n === 3, m);
  // lava, and the ghoul who does not mind it
  await set('mines2', 33, 13, 1, 'kobold', 38); const L = await D(() => { const W = __dbg.World; for (let y = 0; y < W.h; y++) if (W.tileAt(42, y) === '~') return y; }); await D(L => { __m.x = 42 * 32; __m.y = (L + 1) * 32 - __m.h - 2; __m.pushT = 1e9; }, L); await t.wait(300); m = await M(); ok('lava burns', m.k === 'lava' && m.hp <= 9000 * 0.76, m); await t.wait(1600); m = await M(); ok('out of the lava', m.foot < L + 0.1 || m.x < 35.5 || m.x > 50, m);
  await set('mines2', 33, 13, 1, 'lavaslime', 38); await D(L => { __m.x = 42 * 32; __m.y = (L + 1) * 32 - __m.h - 2; __m.pushT = 1e9; }, L); await t.wait(400); m = await M(); ok('a ghoul does not mind lava', !m.k && m.hp === 9000, m);
  // the holes under misplaced monsters are gone
  ok('no holes in the hazards', await D(() => ['forest', 'mines2', 'snow2', 'citadel1'].every(id => __dbg.MAPS[id].rows.every(r => !/[\^~][a-z][\^~]/.test(r)))));
  await D(() => clearInterval(__iv)); console.log('bad', JSON.stringify(bad));
};
