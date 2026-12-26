// 58차-1 불로 모는 닭: talk, first course by a bot with real keys, approach rule, rooster course, time-up, closed states
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a), bad = [];
  const ok = (n, c, x) => { console.log((c ? 'ok   ' : 'BAD  ') + n, x === undefined ? '' : JSON.stringify(x)); if (!c) bad.push(n); };
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { Object.assign(__dbg.P.flags, { stolen: 1, intro: 1, igni: 1 }); });
  const go = async x => { await D(x => { const W = __dbg.World; W.hero = null; W.load('village', 'home'); const h = W.hero; h.x = x * 32; h.y = 11 * 32 - h.h; h.face = 1; }, x); await t.wait(400); };
  await go(13); ok('hens in the pen', await D(() => CHK.hens.length) === 3); await t.shot('pen');
  const start = async pick => { await t.key('up'); await t.wait(600); if (pick) { await t.key('down'); await t.wait(150); } for (let i = 0; i < 14 && !(await D(() => CHK.on)); i++) { await t.key('ok', 60); await t.wait(250); } await t.wait(200); };
  await start(0); ok('started', await D(() => CHK.on) === 1, await D(() => __dbg.P.flags.chkSeen));
  // the bot, in page time, presses the same keys a player would
  await D(() => { window.__bot = () => { if (window.__iv) clearInterval(__iv); const K = {}, k = (n, v) => { if (!!K[n] !== v) { K[n] = v; v ? __dbg.pressKey(n) : __dbg.releaseKey(n); } }; let last = 0;
    window.__iv = setInterval(() => { const h = __dbg.World.hero, hx = h.x + 11; if (!CHK.on) { k('left', false); k('right', false); k('atk', false); k('jump', false); return; }
      const out = CHK.hens.filter(c => c.st !== 'pen').sort((a, b) => a.x - b.x), c = out[0]; if (!c) return;
      if (c.k) { const want = c.x - 150; if (c.st === 'charge' && c.face < 0 && c.x - hx < 110 && c.x > hx) { k('left', false); k('right', false); k('jump', true); setTimeout(() => k('jump', false), 200); } else { k('left', hx > want + 20); k('right', hx < want - 20); } return; }
      const want = c.x + 130, dx = want - hx; k('atk', false);
      if (dx > 24) { k('left', false); k('right', true); } else if (dx < -60) { k('right', false); k('left', true); } else { k('right', false); if (h.face > 0) { k('left', true); } else { k('left', false); if (c.st === 'idle' && performance.now() - last > 420) { last = performance.now(); k('atk', true); } } } }, 30); }; __bot(); });
  await t.wait(5000); await t.shot('herd'); for (let i = 0; i < 80 && await D(() => CHK.on); i++) await t.wait(500);
  await t.wait(500); await t.shot('done'); const b = await D(() => [__dbg.P.flags.chkBest, __dbg.P.flags.chkMed]); ok('course 1 done', b[0] > 0, b);
  await t.wait(1200); await t.skip(300);
  await go(13); await start(1); ok('rooster course', await D(() => CHK.on && CHK.hens.some(c => c.k)) === true); await t.wait(100);
  let shot = 0; for (let i = 0; i < 125 && await D(() => CHK.on); i++) { await t.wait(400); if (!shot && await D(() => CHK.hens.some(c => c.k && c.st === 'charge'))) { shot = 1; await t.shot('rooster'); } }
  const b2 = await D(() => __dbg.P.flags.chkBest2); ok('course 2 done', b2 > 0, b2); await D(() => clearInterval(__iv)); await t.wait(1000); await t.skip(300);
  // coming close: she goes over the head, no farther than the far side
  await go(13); await start(0); await D(() => { const h = __dbg.World.hero; CHK.hens[1].x = 40 * 32; CHK.hens[1].st = 'idle'; CHK.hens[1].t = 0; h.x = 41.3 * 32; }); await t.wait(1100); const x = await D(() => CHK.hens[1].x / 32); ok('flaps over', x > 44 && x < 50, x);
  await D(() => { CHK.t = 44.8; }); await t.wait(700); ok('time up is harmless', await D(() => !CHK.on && CHK.hens.length === 3 && __dbg.P.hp > 0));
  await D(() => { __dbg.P.flags.escortQ = 1; }); await go(13); ok('closed during the escort', await D(() => CHK.hens.length) === 0);
  ok('the game of the day hears its time', await D(() => tToday.S.heard.hens > 0), await D(() => tToday.S.heard));
  console.log('bad', JSON.stringify(bad));
};
