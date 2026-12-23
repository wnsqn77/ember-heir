// 대격변 3: every spot of the rebuilt forest can be reached, and the rolling logs work
module.exports = async (t) => { await t.wait(600); const rows = await t.ev(id => { const g = __dbg.MAPS[id].rows.map(r => [...r]); for (const [m, wx, s, y] of tWind().W) if (m === id) for (let k = 0; k < 8; k++) for (let j = 0; j < (k < 2 ? 3 : 4); j++) if (g[y - j][wx + s * k] === '#') g[y - j][wx + s * k] = '.'; return g.map(r => r.join('')); }, 'forest'); /* the hidden room (11zyd) counted as opened */ const h = rows.length, w = rows[0].length;
const c = (x, y) => y < 0 ? '.' : (x < 0 || x >= w || y >= h) ? '#' : [...rows[y]][x]; const sol = (x, y) => c(x, y) === '#', air = (x, y) => !sol(x, y);
const st = (x, y) => air(x, y) && air(x, y - 1) && (sol(x, y + 1) || c(x, y + 1) === '=' || c(x, y) === 'H' || c(x, y + 1) === 'H');
const seen = new Set(), q = []; const add = (x, y) => { const k = x + ',' + y; if (!seen.has(k) && st(x, y)) { seen.add(k); q.push([x, y]); } };
add(1, 13); while (q.length) { const [x, y] = q.pop();
  for (const d of [-1, 1]) { add(x + d, y); if (air(x + d, y)) { let yy = y; while (yy < h && air(x + d, yy) && !st(x + d, yy)) yy++; add(x + d, yy); } }
  if (c(x, y) === 'H' || c(x, y + 1) === 'H') { add(x, y + 1); add(x, y - 1); } if (c(x, y + 1) === '=') { let yy = y + 1; while (yy < h && !st(x, yy)) yy++; add(x, yy); }
  for (let u = 0; u <= 4; u++) { if (sol(x, y - u) || sol(x, y - u - 1)) break; for (const d of [-1, 1]) for (let k = 1; k <= 4; k++) { if (sol(x + d * k, y - u) || sol(x + d * k, y - u - 1)) break; add(x + d * k, y - u); let yy = y - u; while (yy < h && !st(x + d * k, yy) && air(x + d * k, yy)) yy++; add(x + d * k, yy); } } }
const miss = []; for (let y = 0; y < h; y++) [...rows[y]].forEach((ch, x) => { if (!'.#=H^~<>'.includes(ch) && !(y === 12 && (x === 101 || x === 104)) && !(x === 24 && y === 22) /* spawn above the pond and drop; behind the rune wall */ && !seen.has(x + ',' + y)) miss.push(ch + '@' + x + ',' + y); }); console.log((miss.length ? 'BAD  ' : 'ok   ') + 'unreached: ' + miss.join(' '), h);
  const D = (f, a) => t.ev(f, a), ok = (n, c, x) => console.log((c ? 'ok   ' : 'BAD  ') + n, x === undefined ? '' : JSON.stringify(x));
  await D(() => localStorage.clear()); await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1 }); d.P.lv = 8; Object.assign(d.P.base, { hp: 9000 }); d.P.hp = 9000; });
  const go = async (x, y) => { await D(([x, y]) => { const W = __dbg.World; W.hero = null; W.load('forest', 'L'); W.hero.x = x * 32; W.hero.y = y * 32 - 64; W.hero.inv = 99; W.cam.x = W.camTarget().x; W.cam.y = W.camTarget().y; }, [x, y]); await t.wait(500); };
  await go(19.5, 10); ok('three logs at rest', await D(() => tLogs().length === 3 && tLogs().every(L => L.st === 'rest')));
  // the first log: a pack below the hill, a hit from the left
  await D(() => { const W = __dbg.World; W.mons.length = 0; for (const x of [32, 34, 36, 38]) { const m = spawnMon('wolf', x * 32, 14 * 32); m.stun = 9; } W.hero.x = 20.4 * 32; W.hero.face = 1; W.hero.y = 8 * 32 - 64; });
  await t.shot('log_rest'); await t.key('atk', 120); await t.wait(500); const s = await D(() => ({ st: tLogs()[0].st, vx: tLogs()[0].vx })); ok('a hit sends it off', s.st === 'roll' && s.vx > 0, s); await t.shot('log_roll');
  await t.wait(1500); const n = await D(() => ({ st: tLogs()[0].st, n: tLogs()[0].last || tLogs()[0].n })); ok('knocks the pack', n.n >= 2, n); await t.shot('log_end');
  await D(() => { __dbg.World.hero.x = 60 * 32; __dbg.World.hero.y = 12 * 32 - 64; tLogs().forEach(L => { if (L.st === 'gone') L.t = 11.9; }); }); await t.wait(600); ok('it comes back', await D(() => tLogs()[0].st === 'rest'));
  for (const [x, y] of [[21, 8], [97, 6], [104, 26], [37, 35], [47, 33], [70, 34], [84, 36], [107, 37]]) { await go(x, y); await t.wait(500); await t.shot('f' + x); }
  ok('hero never stuck in a wall', await D(() => __dbg.World.standable(__dbg.World.hero)));
};
