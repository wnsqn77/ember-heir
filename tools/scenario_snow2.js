// 대격변 5: every spot of the rebuilt snowfield can be reached; snowballs grow as they roll and melt under fire
module.exports = async (t) => { await t.wait(600); const rows = await t.ev(id => { const g = __dbg.MAPS[id].rows.map(r => [...r]); for (const [m, wx, s, y] of tWind().W) if (m === id) for (let k = 0; k < 8; k++) for (let j = 0; j < (k < 2 ? 3 : 4); j++) if (g[y - j][wx + s * k] === '#') g[y - j][wx + s * k] = '.'; return g.map(r => r.join('')); }, 'snow1'); /* the hidden room (11zyd) counted as opened */ const h = rows.length, w = rows[0].length;
const c = (x, y) => y < 0 ? '.' : (x < 0 || x >= w || y >= h) ? '#' : [...rows[y]][x]; const sol = (x, y) => c(x, y) === '#', air = (x, y) => !sol(x, y);
const st = (x, y) => air(x, y) && air(x, y - 1) && (sol(x, y + 1) || c(x, y + 1) === '=' || c(x, y) === 'H' || c(x, y + 1) === 'H');
const seen = new Set(), q = []; const add = (x, y) => { const k = x + ',' + y; if (!seen.has(k) && st(x, y)) { seen.add(k); q.push([x, y]); } };
add(4, 11); while (q.length) { const [x, y] = q.pop();
  for (const d of [-1, 1]) { add(x + d, y); if (air(x + d, y)) { let yy = y; while (yy < h && air(x + d, yy) && !st(x + d, yy)) yy++; add(x + d, yy); } }
  if (c(x, y) === 'H' || c(x, y + 1) === 'H') { add(x, y + 1); add(x, y - 1); } if (c(x, y + 1) === '=') { let yy = y + 1; while (yy < h && !st(x, yy)) yy++; add(x, yy); }
  for (let u = 0; u <= 4; u++) { if (sol(x, y - u) || sol(x, y - u - 1)) break; for (const d of [-1, 1]) for (let k = 1; k <= 4; k++) { if (sol(x + d * k, y - u) || sol(x + d * k, y - u - 1)) break; add(x + d * k, y - u); let yy = y - u; while (yy < h && !st(x + d * k, yy) && air(x + d * k, yy)) yy++; add(x + d * k, yy); } } }
const miss = []; for (let y = 0; y < h; y++) [...rows[y]].forEach((ch, x) => { if (!'.#=H^~<>p'.includes(ch) && !(y === 20 && x < 50 && x > 45) /* the nook behind the rune wall */ && !seen.has(x + ',' + y)) miss.push(ch + '@' + x + ',' + y); }); console.log((miss.length ? 'BAD  ' : 'ok   ') + 'unreached: ' + miss.join(' '), h);
  const D = (f, a) => t.ev(f, a), ok = (n, c, x) => console.log((c ? 'ok   ' : 'BAD  ') + n, x === undefined ? '' : JSON.stringify(x));
  await D(() => localStorage.clear()); await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1, ember1: 1, gateMine: 1, ember2: 1, gateSnow: 1 }); d.P.lv = 18; Object.assign(d.P.base, { hp: 9000 }); d.P.hp = 9000; });
  const go = async (x, y) => { await D(([x, y]) => { const W = __dbg.World; W.hero = null; W.load('snow1', 'L'); W.hero.x = x * 32; W.hero.y = y * 32 - 64; W.hero.inv = 99; W.cam.x = W.camTarget().x; W.cam.y = W.camTarget().y; }, [x, y]); await t.wait(500); };
  await go(40, 6); ok('four snowballs at rest, small', await D(() => tLogs().length === 4 && tLogs().every(L => L.st === 'rest' && L.sz === 0))); await t.shot('ball_rest');
  // down the pass: grows, crosses the ladder top at 52, sweeps the pack on the road
  await D(() => { const W = __dbg.World; W.mons.length = 0; for (const x of [55, 57, 59, 61]) { const m = spawnMon('frostwolf', x * 32, 12 * 32); m.stun = 9; m.hp = m.max = 5000; } W.hero.face = 1; W.hero.x = 40.2 * 32; });
  await t.key('atk', 120); const r = await D(async () => { const L = tLogs()[0], sz = []; let far = 0, low = 0; const t0 = performance.now(); let shot = 0; while (performance.now() - t0 < 5000 && L.st !== 'gone') { await new Promise(r => requestAnimationFrame(r)); if (sz[sz.length - 1] !== L.sz) sz.push(L.sz); far = Math.max(far, L.x / 32); low = Math.max(low, L.y / 32); if (window.__h) { } } return { sz, far, low, n: L.last || L.n, st: L.st }; });
  ok('grows twice on the way', r.sz.join() === '0,1,2', r); ok('over the ladder and on along the road', r.far > 60 && r.low <= 12.5); ok('sweeps the pack', r.n >= 3);
  await go(40, 6); await D(() => { __dbg.World.mons.length = 0; __dbg.World.hero.face = 1; __dbg.World.hero.x = 40.2 * 32; }); await t.key('atk', 120); await t.wait(1300);
  await D(() => { const L = tLogs()[0], h = __dbg.World.hero; h.x = L.x - 90; h.y = L.y - 80; }); await t.wait(120); await t.shot('ball_big');
  const m = await D(async () => { const L = tLogs()[0], a = L.sz; __dbg.World.hits.push({ x: L.x, y: L.y - 20, w: 30, h: 30, vx: 0, vy: 0, el: 'fire', life: 0.1, t: 0, hitSet: new Map(), pierce: 9, pw: 0 }); await new Promise(r => setTimeout(r, 60)); return [a, L.sz]; }); ok('fire melts it a size', m[1] === m[0] - 1, m);
  // the ice hall: a ball hit from the right runs west down the whole slope
  await go(89.6, 28); await D(() => { __dbg.World.mons.length = 0; __dbg.World.hero.face = -1; }); await t.key('atk', 120); const hall = await D(async () => { const L = tLogs()[2]; const t0 = performance.now(); let far = 999; while (performance.now() - t0 < 7500 && L.st !== 'gone') { await new Promise(r => requestAnimationFrame(r)); far = Math.min(far, L.x / 32); } return { far, sz: L.sz, st: L.st }; }); ok('rolls far down the ice hall', hall.far < 50, hall);
  for (const [x, y] of [[36, 10], [57, 12], [118, 3], [22, 26], [84, 29], [60, 34], [17, 37], [120, 27], [137, 27]]) { await go(x, y); await t.wait(500); await t.shot('s' + x); }
  ok('hero never stuck in a wall', await D(() => __dbg.World.standable(__dbg.World.hero)));
};
