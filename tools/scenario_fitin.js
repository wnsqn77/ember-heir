// 크기·색·몸짓: heroes are 76-83 px in the world (v5, 2026-12-26), the folk stand as tall, Rian and Kael are different pictures, the run follows the ground, hit boxes unchanged
module.exports = async (t) => { await t.wait(600); const D = (f, a) => t.ev(f, a), ok = (n, c, x) => console.log((c ? 'ok   ' : 'BAD  ') + n, x === undefined ? '' : JSON.stringify(x));
  await D(() => localStorage.clear()); await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1 }); d.P.lv = 8; Object.assign(d.P.base, { hp: 5000 }); d.P.hp = 5000; });
  const go = async (id) => { await D(id => { const W = __dbg.World; W.hero = null; W.load(id, 'L'); W.mons.length = 0; W.hero.inv = 99; W.cam.x = W.camTarget().x; W.cam.y = W.camTarget().y; }, id); await t.wait(500); };
  await D(() => { window.tPx = (s, w) => { const c = document.createElement('canvas'); c.width = w; c.height = 144; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(s, 0, 0); return g.getImageData(0, 0, w, 144).data; }; });
  await go('village');
  const tall = await D(() => ['hero0', 'kael'].map(k => { const p = window.tPx(tFit.sheet(k), 144); let a = 144, b = 0; for (let y = 0; y < 144; y++) for (let x = 63; x < 87; x++) if (p[(y * 144 + x) * 4 + 3]) { a = Math.min(a, y); b = Math.max(b, y); } return b - a + 1; }));
  ok('as tall as the folk', tall.every(h => h >= 68 && h <= 84), tall); ok('cut fine: cells of 144', await D(() => ['hero0', 'kael', 'kaelfire', 'kaelkid'].every(k => tFit.sheet(k).height === 144)));
  const same = await D(() => { const a = tPx(tFit.sheet('hero0'), 4320), b = tPx(tFit.sheet('kael'), 4320); let on = 0, eq = 0; for (let i = 3; i < a.length; i += 4) if (a[i] || b[i]) { on++; if (a[i] && b[i]) eq++; } return +(eq / on).toFixed(2); }); ok('two different figures', same < 0.75, same);
  const folk = await D(() => ['tom', 'shop', 'granny', 'farmer', 'elda', 'bram', 'smith'].map(l => tFit.folk(l))); ok('the folk stand as tall', folk.every(h => h >= 58 && h <= 82), folk);
  ok('hit box unchanged', await D(() => __dbg.World.hero.w === 22 && __dbg.World.hero.h === 64)); await t.shot('village');
  await go('plains'); const run = await D(async () => { const h = __dbg.World.hero, x0 = h.x, f = new Set(); __dbg.pressKey('right'); for (let i = 0; i < 60; i++) { await new Promise(r => requestAnimationFrame(r)); f.add(tFrame(h)); } __dbg.releaseKey('right'); return { f: [...f].sort().join(), d: Math.round(h.x - x0) }; }); ok('all six running frames', run.f === '4,5,6,7,8,9', run);
  await t.wait(400); const atk = await D(async () => { const s = []; __dbg.pressKey('atk'); for (let i = 0; i < 24; i++) { await new Promise(r => requestAnimationFrame(r)); if (i === 3) __dbg.releaseKey('atk'); s.push(tFrame(__dbg.World.hero)); } return s.join(); }); ok('swing, thrust, settle', /12,.*13,.*14/.test(atk), atk);
  for (const id of ['forest', 'mines1', 'snow1', 'temple']) { await go(id); await t.shot(id); }
};
