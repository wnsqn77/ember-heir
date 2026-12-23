// 대격변 2: every door, chest, story spot and monster of the rebuilt plains can be reached
module.exports = async (t) => { await t.wait(600); const rows = await t.ev(id => { const g = __dbg.MAPS[id].rows.map(r => [...r]); for (const [m, wx, s, y] of tWind().W) if (m === id) for (let k = 0; k < 8; k++) for (let j = 0; j < (k < 2 ? 3 : 4); j++) if (g[y - j][wx + s * k] === '#') g[y - j][wx + s * k] = '.'; return g.map(r => r.join('')); }, 'plains'); /* the hidden room (11zyd) counted as opened */ const h = rows.length, w = rows[0].length;
const c = (x, y) => y < 0 ? '.' : (x < 0 || x >= w || y >= h) ? '#' : [...rows[y]][x]; const sol = (x, y) => c(x, y) === '#', air = (x, y) => !sol(x, y);
const st = (x, y) => air(x, y) && air(x, y - 1) && (sol(x, y + 1) || c(x, y + 1) === '=' || c(x, y) === 'H' || c(x, y + 1) === 'H');
const seen = new Set(), q = []; const add = (x, y) => { const k = x + ',' + y; if (!seen.has(k) && st(x, y)) { seen.add(k); q.push([x, y]); } };
add(1, 11); while (q.length) { const [x, y] = q.pop();
  for (const d of [-1, 1]) { add(x + d, y); if (air(x + d, y)) { let yy = y; while (yy < h && air(x + d, yy) && !st(x + d, yy)) yy++; add(x + d, yy); } }
  if (c(x, y) === 'H' || c(x, y + 1) === 'H') { add(x, y + 1); add(x, y - 1); } if (c(x, y + 1) === '=') { let yy = y + 1; while (yy < h && !st(x, yy)) yy++; add(x, yy); }
  for (let u = 0; u <= 4; u++) { if (sol(x, y - u) || sol(x, y - u - 1)) break; for (const d of [-1, 1]) for (let k = 1; k <= 4; k++) { if (sol(x + d * k, y - u) || sol(x + d * k, y - u - 1)) break; add(x + d * k, y - u); let yy = y - u; while (yy < h && !st(x + d * k, yy) && air(x + d * k, yy)) yy++; add(x + d * k, yy); } } }
const miss = []; for (let y = 0; y < h; y++) [...rows[y]].forEach((ch, x) => { if (!'.#=H^~<>'.includes(ch) && !seen.has(x + ',' + y)) miss.push(ch + '@' + x + ',' + y); }); console.log((miss.length ? 'BAD  ' : 'ok   ') + 'unreached: ' + miss.join(' '), h);
};
