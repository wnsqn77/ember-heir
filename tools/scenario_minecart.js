// 53차-1 막장 광차 달리기: door, crash on a break and on a board (no damage), a bot run with real keys, reward, retry, reload
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a), bad = [];
  const ok = (n, c, x) => { console.log((c ? 'ok   ' : 'BAD  ') + n, x === undefined ? '' : JSON.stringify(x)); if (!c) bad.push(n); };
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1, ember1: 1, gateMine: 1 }); d.P.lv = 11; d.P.hp = d.stats().hp; d.World.hero = null; d.World.load('mines2', 'cartIn'); d.World.mons = []; });
  await t.wait(500); await t.shot('door'); await t.key('up'); await t.wait(1700); ok('door in', await D(() => __dbg.World.id) === 'cartrun');
  const go = async () => { await D(() => { const h = __dbg.World.hero; h.x = 7.2 * 32; h.y = 13 * 32 - h.h; }); await t.wait(120); await t.key('up'); await t.wait(60); };
  const st = () => D(() => { const h = __dbg.World.hero; return { x: h.x / 32, on: !!h.auto, busy: __dbg.World.busy, hp: __dbg.P.hp, f: Object.assign({}, __dbg.P.flags) }; });
  await t.wait(400); await t.shot('start'); const hp = (await st()).hp; await go(); ok('rolls', (await st()).on);
  for (let i = 0; i < 30 && (await st()).on; i++) await t.wait(150); await t.wait(1000); let s = await st();
  ok('falls at the first break, back to the start unhurt', !s.on && s.x < 10 && s.hp === hp, [s.x, s.hp, hp]);
  await go(); await D(() => { __dbg.World.hero.x = 36 * 32; }); for (let i = 0; i < 20 && (await st()).on; i++) await t.wait(100); await t.wait(1000); s = await st(); ok('a board stops the cart', !s.on && s.x < 10 && s.hp === hp, s.x);
  // the bot lives in the page so its timing does not depend on the test machine: jump points in tiles, fires ahead of boards
  await D(() => {
    const J = [25, 32, 48.8, 55.2, 78.9, 90.8, 98, 106, 117.3, 124.4, 147.3, 158.8], S = [34, 70, 106.5, 139, 148.6], jd = {}, sd = {};
    window.__cb = setInterval(() => { const h = __dbg.World.hero, x = h.x / 32; if (!h.auto) return;
      for (const j of J) if (!jd[j] && x > j && x < j + 1.5 && h.onGround) { jd[j] = 1; __dbg.pressKey('jump'); setTimeout(() => __dbg.releaseKey('jump'), 420); }
      for (const k of S) if (x > k && x < k + 4.5 && (!sd[k] || performance.now() - sd[k] > 350)) { sd[k] = performance.now(); __dbg.pressKey('atk'); setTimeout(() => __dbg.releaseKey('atk'), 60); } }, 8);
  });
  await go(); let shots = [60, 122, 146]; let far = 0;
  for (let i = 0; i < 160; i++) { await t.wait(150); s = await st(); far = Math.max(far, s.x); if (shots.length && s.x > shots[0]) { await t.shot('run_' + shots.shift()); } if (!s.on) break; }
  await t.wait(500); await t.shot('end'); s = await st();
  ok('reaches the end', s.x > 180, far); ok('ore counted', s.f.cartBest >= 13, s.f.cartBest); ok('medal', s.f.cartMed >= 2, s.f.cartMed);
  for (let i = 0; i < 6; i++) { await t.key('ok'); await t.wait(200); } ok('first reward', await D(() => (__dbg.P.inv.heatgem || 0)) >= 3);
  await D(() => { __dbg.World.hero.x = 187.2 * 32; }); await t.wait(200); await t.key('up'); await t.wait(400); await t.key('ok'); await t.wait(1200); s = await st(); ok('ride again', s.x < 10, s.x);
  await D(() => clearInterval(window.__cb));
  console.log('bad', JSON.stringify(bad));
};
