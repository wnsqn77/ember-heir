// 대격변 6: every spot of the rebuilt shrine road can be reached; thin ice holds a runner, breaks under someone who stops, and freezes over again
module.exports = async (t) => { await t.wait(600); const rows = await t.ev(() => __dbg.MAPS.snow2.rows); const h = rows.length, w = rows[0].length;
const c = (x, y) => y < 0 ? '.' : (x < 0 || x >= w || y >= h) ? '#' : [...rows[y]][x]; const sol = (x, y) => c(x, y) === '#', air = (x, y) => !sol(x, y);
const st = (x, y) => air(x, y) && air(x, y - 1) && (sol(x, y + 1) || c(x, y + 1) === '=' || c(x, y) === 'H' || c(x, y + 1) === 'H');
const seen = new Set(), q = []; const add = (x, y) => { const k = x + ',' + y; if (!seen.has(k) && st(x, y)) { seen.add(k); q.push([x, y]); } };
add(2, 13); while (q.length) { const [x, y] = q.pop();
  for (const d of [-1, 1]) { add(x + d, y); if (air(x + d, y)) { let yy = y; while (yy < h && air(x + d, yy) && !st(x + d, yy)) yy++; add(x + d, yy); } }
  if (c(x, y) === 'H' || c(x, y + 1) === 'H') { add(x, y + 1); add(x, y - 1); } if (c(x, y + 1) === '=') { let yy = y + 1; while (yy < h && !st(x, yy)) yy++; add(x, yy); }
  for (let u = 0; u <= 4; u++) { if (sol(x, y - u) || sol(x, y - u - 1)) break; for (const d of [-1, 1]) for (let k = 1; k <= 4; k++) { if (sol(x + d * k, y - u) || sol(x + d * k, y - u - 1)) break; add(x + d * k, y - u); let yy = y - u; while (yy < h && !st(x + d * k, yy) && air(x + d * k, yy)) yy++; add(x + d * k, yy); } } }
const miss = []; for (let y = 0; y < h; y++) [...rows[y]].forEach((ch, x) => { if (!'.#=H^~<>p'.includes(ch) && !(x > 74 && x < 79 && y > 17 && y < 23) /* the nook behind the touch wall */ && !seen.has(x + ',' + y)) miss.push(ch + '@' + x + ',' + y); }); console.log((miss.length ? 'BAD  ' : 'ok   ') + 'unreached: ' + miss.join(' '), h);
  const D = (f, a) => t.ev(f, a), ok = (n, c, x) => console.log((c ? 'ok   ' : 'BAD  ') + n, x === undefined ? '' : JSON.stringify(x));
  await D(() => localStorage.clear()); await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1, ember1: 1, gateMine: 1, ember2: 1, gateSnow: 1 }); d.P.lv = 20; Object.assign(d.P.base, { hp: 9000 }); d.P.hp = 9000; });
  const go = async (x, y, clear) => { await D(([x, y, clear]) => { const W = __dbg.World; W.hero = null; W.load('snow2', 'L'); if (clear) W.mons.length = 0; W.hero.x = x * 32; W.hero.y = (y + 1) * 32 - W.hero.h; W.hero.inv = 99; W.cam.x = W.camTarget().x; W.cam.y = W.camTarget().y; }, [x, y, clear]); await t.wait(400); };
  const pos = () => D(() => { const h = __dbg.World.hero; return { x: +(h.x / 32).toFixed(1), y: +((h.y + h.h) / 32).toFixed(1), broken: tThin().filter(c => c.s === 2).length, cracked: tThin().filter(c => c.s === 1).length }; });
  await go(32, 13, 1); await t.shot('lake'); await t.key('right', 4300); let s = await pos(); ok('a runner gets across', s.x > 56 && s.y < 14.2 && !s.broken, s); ok('the ice behind is cracked', s.cracked > 4, s);
  await go(32, 13, 1); await t.key('right', 1000); await t.shot('crack'); await t.wait(2200); s = await pos(); ok('stopping breaks it', s.broken >= 1 && s.y > 15, s); await t.shot('fell');
  await t.wait(7500); ok('it freezes over again', (await pos()).broken === 0);
  await D(() => { const W = __dbg.World, m = spawnMon('yeti', 44 * 32, 14 * 32); m.noSwarm = 1; }); await t.wait(700); s = await D(() => { const m = __dbg.World.mons[0]; return { w: m.w, y: (m.y + m.h) / 32 }; }); ok('a yeti goes straight through', s.y > 15, s);
  await go(84, 37, 1); await t.wait(1600); s = await pos(); ok('the second ice drops into the sunken room', s.y > 40, s); await t.shot('sunken');
  await go(32, 13); s = await D(() => { const W = __dbg.World; return { all: W.mons.length, low: W.mons.filter(m => m.y > 24 * 32).length, stuck: W.mons.filter(m => !m.fly && solidT(Math.floor((m.x + m.w / 2) / 32), Math.floor((m.y + m.h / 2) / 32))).map(m => m.id + Math.round(m.x / 32) + ',' + Math.round(m.y / 32)) }; }); ok('plenty of monsters below, none in a wall', s.low > 15 && !s.stuck.length, s);
  await go(86, 43, 1); await t.wait(500); ok('under the shrine its scene stays quiet', await D(() => !__dbg.World.busy && !__dbg.World.fight)); await go(82, 13, 1); await t.key('right', 700); await t.wait(500); ok('on the road the scene starts', await D(() => !!(__dbg.World.busy || __dbg.World.fight)));
  for (const [x, y] of [[50, 17], [39, 26], [45, 35], [38, 41], [14, 39], [29, 22], [62, 41], [76, 39], [98, 34], [54, 5]]) { await go(x, y); await t.wait(300); await t.shot('s' + x + '_' + y); }
  ok('hero never stuck in a wall', await D(() => __dbg.World.standable(__dbg.World.hero)));
};
