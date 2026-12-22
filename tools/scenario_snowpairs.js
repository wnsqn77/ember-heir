// 61차-4 둘씩 만나는 눈길 + 63차 fixes: same count, pairs wake together; the hurt pose shows; the ready flash needs MP
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a), bad = [];
  const ok = (n, c, x) => { console.log((c ? 'ok   ' : 'BAD  ') + n, x === undefined ? '' : JSON.stringify(x)); if (!c) bad.push(n); };
  await t.wait(500); await D(() => localStorage.clear()); await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1, ember1: 1, gateMine: 1, ember2: 1, gateSnow: 1 }); d.P.lv = 18; Object.assign(d.P.base, { hp: 3000, mag: 20 }); d.P.hp = 3000; });
  ok('ten monsters on the road', await D(() => __dbg.MAPS.snow1.rows.slice(0, 13).join('').replace(/[^wpy]/g, '').length), await D(() => __dbg.MAPS.snow1.rows.slice(0, 13).join('').replace(/[^wpy]/g, '')));
  for (const [n, a, b, hx, row] of [['water', 39, 44, 36, 10], ['spikes', 74, 80, 71, 9], ['hill', 102, 107, 99, 11], ['pit', 125, 131, 118, 11]]) {
    await D(([hx, row]) => { const d = __dbg, W = d.World; W.hero = null; W.load('snow1', 'start'); const h = W.hero; h.x = hx * 32; h.y = (row + 1) * 32 - h.h; h.face = 1; h.inv = 99; }, [hx, row]); await t.wait(250);
    const r = await D(([a, b]) => { const M = __dbg.World.mons, f = x => M.filter(m => m.sy < 13 * 32).sort((p, q) => Math.abs(p.sx - x * 32 - 16) - Math.abs(q.sx - x * 32 - 16))[0], p = f(a), q = f(b); q.angry = 0; __dbg.dmgMon(p, { pw: 1, fixed: 5, x: p.x, el: 'fire' }); return [Math.round(p.sx / 32), Math.round(q.sx / 32), q.angry > 0, p !== q, Math.round(q.x - p.x), Math.round(q.y + q.h - p.y - p.h)]; }, [a, b]); ok(n + ' pair wakes together', r[2] && r[3], r); await t.wait(700); await t.shot(n);
  }
  await D(() => { const d = __dbg, W = d.World; W.hero = null; W.load('snow1', 'start'); W.mons.length = 0; const h = W.hero; h.x = 58 * 32; h.y = 12 * 32 - h.h; }); await t.wait(400);
  const f = await D(async () => { const h = __dbg.World.hero, L = []; tHurt(5, 'phys', null, { pct: 0.1 }); for (let i = 0; i < 20; i++) { L.push([+(h.hurtT || 0).toFixed(2), tFrame(h)]); await new Promise(r => setTimeout(r, 25)); } return L; }).catch(e => String(e).slice(0, 120)); ok('hurt pose, then back', Array.isArray(f) && f.some(a => a[1] === 15) && f.some(a => a[1] === 26) && ![15, 26].includes(f[19][1]), f);
  console.log('bad', JSON.stringify(bad));
};
