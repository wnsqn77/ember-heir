// 대격변 5: every spot of the rebuilt lower mine can be reached, the cart and the look-down work
module.exports = async (t) => { await t.wait(600); const rows = await t.ev(id => { const g = __dbg.MAPS[id].rows.map(r => [...r]); for (const [m, wx, s, y] of tWind().W) if (m === id) for (let k = 0; k < 8; k++) for (let j = 0; j < (k < 2 ? 3 : 4); j++) if (g[y - j][wx + s * k] === '#') g[y - j][wx + s * k] = '.'; { const [a, b, c, d] = tQry().Q.wall; for (let y = c; y <= d; y++) for (let x = a; x <= b; x++) g[y][x] = '.'; } /* the throwers' wall (11zyt) counted as down */ return g.map(r => r.join('')); }, 'mines2'); /* the hidden room (11zyd) counted as opened */ const h = rows.length, w = rows[0].length;
const c = (x, y) => y < 0 ? '.' : (x < 0 || x >= w || y >= h) ? '#' : [...rows[y]][x]; const sol = (x, y) => c(x, y) === '#', air = (x, y) => !sol(x, y);
const st = (x, y) => air(x, y) && air(x, y - 1) && (sol(x, y + 1) || c(x, y + 1) === '=' || c(x, y) === 'H' || c(x, y + 1) === 'H');
const seen = new Set(), q = []; const add = (x, y) => { const k = x + ',' + y; if (!seen.has(k) && st(x, y)) { seen.add(k); q.push([x, y]); } };
add(1, 14); while (q.length) { const [x, y] = q.pop();
  for (const d of [-1, 1]) { add(x + d, y); if (air(x + d, y)) { let yy = y; while (yy < h && air(x + d, yy) && !st(x + d, yy)) yy++; add(x + d, yy); } }
  if (c(x, y) === 'H' || c(x, y + 1) === 'H') { add(x, y + 1); add(x, y - 1); } if (c(x, y + 1) === '=') { let yy = y + 1; while (yy < h && !st(x, yy)) yy++; add(x, yy); }
  for (let u = 0; u <= 4; u++) { if (sol(x, y - u) || sol(x, y - u - 1)) break; for (const d of [-1, 1]) for (let k = 1; k <= 4; k++) { if (sol(x + d * k, y - u) || sol(x + d * k, y - u - 1)) break; add(x + d * k, y - u); let yy = y - u; while (yy < h && !st(x + d * k, yy) && air(x + d * k, yy)) yy++; add(x + d * k, yy); } } }
const miss = []; for (let y = 0; y < h; y++) [...rows[y]].forEach((ch, x) => { if (!'.#=H^~<>'.includes(ch) && ch !== 'b' && ch !== '㉫' /* under the boulder's floor: scenario_boulder */ && !(x === 1 && y === 24) /* behind the cart you push */ && !seen.has(x + ',' + y)) miss.push(ch + '@' + x + ',' + y); }); console.log((miss.length ? 'BAD  ' : 'ok   ') + 'unreached: ' + miss.join(' '), h);
  const D = (f, a) => t.ev(f, a), ok = (n, c, x) => console.log((c ? 'ok   ' : 'BAD  ') + n, x === undefined ? '' : JSON.stringify(x));
  await D(() => localStorage.clear()); await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1 }); d.P.lv = 8; Object.assign(d.P.base, { hp: 9000 }); d.P.hp = 9000; });
  const go = async (x, y) => { await D(([x, y]) => { const W = __dbg.World; W.hero = null; W.load('mines2', 'L'); W.hero.x = x * 32; W.hero.y = y * 32 - 64; W.hero.inv = 99; W.cam.x = W.camTarget().x; W.cam.y = W.camTarget().y; }, [x, y]); await t.wait(500); };
  await go(24, 13); ok('one cart', await D(() => tLogs().filter(l => l.K.prop === 'cart').length === 1 && tLogs()[0].st === 'rest'));
  await D(() => { __dbg.World.hero.face = 1; __dbg.World.mons.length = 0; }); // its keeper would take the bolt
  await t.shot('cart'); await t.key('atk', 120); await t.wait(400); ok('it rolls', await D(() => tLogs()[0].st !== 'rest'));
  // hold down on the rail: the view goes down, and comes back
  await go(48, 32); const y0 = await D(() => __dbg.World.cam.y); await D(() => __dbg.pressKey('down')); await t.wait(1600); const p = await D(() => [tPeek(), __dbg.World.cam.y]); await t.shot('peek'); await D(() => __dbg.releaseKey('down')); await t.wait(1400); const y1 = await D(() => __dbg.World.cam.y);
  ok('look down', p[0] > 0.8 && p[1] > y0 + 60 && Math.abs(y1 - y0) < 12, [y0, p, y1]); ok('still on the rail', await D(() => Math.abs((__dbg.World.hero.y + 64) / 32 - 32) < 0.2));
  for (const [x, y] of [[12, 37], [22, 32], [38, 37], [52, 38], [63, 37], [73, 38], [88, 37], [74, 15], [87, 13]]) { await go(x, y); await t.wait(500); await t.shot('f' + x); }
};
