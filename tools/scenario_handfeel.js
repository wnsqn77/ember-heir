// 56차-2 세 박자 불꽃탄 + 57차-2 대지 가시 띄우기
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a), bad = [];
  const ok = (n, c, x) => { console.log((c ? 'ok   ' : 'BAD  ') + n, x === undefined ? '' : JSON.stringify(x)); if (!c) bad.push(n); };
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1 }); d.P.lv = 12; d.P.mp = 99; });
  await D(() => { window.__put = (id, dx) => { const W = __dbg.World, h = W.hero; W.mons = []; const m = __dbg.spawnMon(id, h.x + dx, h.y + h.h); m.d = Object.assign({}, m.d, { spd: 0, aggro: 0, atk: 0 }); m.hp = m.max = 9999; m.spawnT = 0; return m; }; const W = __dbg.World; W.hero = null; W.load('plains', 'L'); const h = W.hero; h.x = 99 * 32; h.y = 12 * 32 - h.h; h.face = 1; h.inv = 99; });
  await t.wait(700); await D(() => { __put('dog', 190); }); await t.wait(200);
  await D(() => { window.__log = []; const p = __dbg.World.hits.push; window.__iv = setInterval(() => { for (const o of __dbg.World.hits) if (o.draw === 'bolt' && !o.seen) { o.seen = 1; __log.push([!!o.beat, o.kb, o.pw]); } }, 8); });
  // three shots 0.47 s apart by the game's own clock (at most 0.05 s a picture; it runs on through the short stops of a hit, P.time does not): past 0.6 s the count starts over
  const three = () => D(() => new Promise(r => { let n = 0, now = 0, next = 0, last = performance.now(); const f = t => { if (t) { now += Math.max(0, Math.min(50, t - last)); last = t; } if (now >= next) { n++; next = now + 470; __dbg.pressKey('atk'); setTimeout(() => { __dbg.releaseKey('atk'); if (n === 3) r(); }, 60); } if (n < 3) requestAnimationFrame(f); }; f(); }));
  await three(); await t.shot('third'); await t.wait(420); await three(); await t.wait(500);
  let L = await D(() => __log.splice(0)); ok('tap tap boom', L.length === 6 && L.map(a => +a[0]).join('') === '001001', L.map(a => +a[0]).join('')); ok('shove 60/160, same power', L[0][1] === 60 && L[2][1] === 160 && L[0][2] === L[2][2], L[2]); ok('hint', await D(() => __dbg.P.flags.b3Tip) === 1);
  for (let i = 0; i < 3; i++) { await t.key('atk', 60); await t.wait(800); } L = await D(() => __log.splice(0)); ok('slow shots never build', L.every(a => !a[0]) && L.length >= 2, L.length);
  await D(() => { window.__gt = ms => new Promise(r => { let sum = 0, last = performance.now(); const f = t => { sum += Math.max(0, Math.min(50, t - last)); last = t; sum >= ms ? r(sum) : requestAnimationFrame(f); }; requestAnimationFrame(f); }); }); // waits by the game's clock
  // real push distance
  const push = async kb => { await D(() => { __put('dog', 120); }); await t.wait(200); return D(async kb => { const m = __dbg.World.mons[0], x = m.x; __dbg.dmgMon(m, { pw: 1, el: 'fire', x: m.x - 20, fixed: 5, kb, t: 0 }); await __gt(600); return m.x - x; }, kb); };
  const a = await push(60), b = await push(160); ok('third pushes further', b > a * 1.8, [a, b]);
  await D(() => { const P = __dbg.P, W = __dbg.World; P.skills.spikes = 1; P.keys[0] = 'spikes'; W.hero = null; W.load('plains', 'L'); const h = W.hero; h.x = 65 * 32; h.y = 20 * 32 - h.h; h.face = 1; h.inv = 99; W.mons = []; }); // earth spikes through the real skill key
  const lift = async (id, extra) => { await D(id => { const m = __put(id, 70); window.__m = m; window.__y0 = null; }, id); await t.wait(1500); await D(() => { __dbg.P.mp = 99; }); const run = D(async extra => { const m = __m, y0 = m.y; let top = 0, air = 0, again = 0; let k = 0, T = 0, d = 0; while (T < 2200) { T += d = await __gt(1); top = Math.max(top, y0 - m.y); if (m.jug) again = Math.max(again, m.jug.n); if (m.y < y0 - 3) air += d; if (extra && m.jug && m.vy > 60 && k < 8) { k++; __dbg.dmgMon(m, { pw: 1, el: 'fire', x: m.x, fixed: 5, t: 0 }); } } return { top: Math.round(top / 3.2) / 10, air: Math.round(air), n: k, again, landed: Math.abs(m.y - y0) < 3 && !m.jug, stun: m.stun }; }, extra); await t.wait(30); await t.key('s1', 60); return run; };
  const d1 = await lift('dog'); ok('dog 2~3 tiles', d1.top > 1.9 && d1.top < 3.2 && d1.landed && !d1.stun, d1);
  const d2 = await lift('golem'); ok('heavy about 1', d2.top > 0.7 && d2.top < 1.6 && d2.landed, d2);
  const d3 = await lift('dog', 1); ok('kept up by other hits, 4 at most', d3.air > d1.air * 1.4 && d3.n > 4 && d3.again === 4 && d3.top < 4.5 && d3.landed, d3); ok('hint 2', await D(() => __dbg.P.flags.jugTip) === 1);
  await D(() => { __put('dog', 70); __dbg.P.mp = 99; }); await t.wait(1500); await t.key('s1', 60); await t.wait(330); await t.shot('lift');
  const m = await D(() => { const m = __put('moth', 60), y = m.y; __dbg.dmgMon(m, { pw: 1, x: m.x, fixed: 5, lift: 1, t: 0 }); return !m.jug; }); ok('flyers stay', m);
  console.log('bad', JSON.stringify(bad));
};
