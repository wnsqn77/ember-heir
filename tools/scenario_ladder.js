// 40차-5 손으로 오르는 사다리: same ladder rules, a pull/swap rhythm, haul over the top, step off the bottom
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; d.World.hero = null; d.World.load('plains', 'L'); }); await t.wait(400);
  await D(() => { const h = __dbg.World.hero; h.x = 43 * 32 + 5; h.y = 12 * 32 - h.h - 1; }); await t.wait(200);
  // sample speed while going down (not the fast slide: under 1 s)
  await D(() => { window.__ly = []; const iv = setInterval(() => { const h = __dbg.World.hero; window.__ly.push([performance.now(), h.y, h.climb, h.lad ? Math.round(h.lad.ox) : 0, h.lad ? Math.round(h.lad.oy) : 0]); }, 30); window.__liv = iv; });
  await t.hold('down', 700);
  const a = await D(() => { clearInterval(window.__liv); const L = window.__ly.filter(r => r[2]); const sp = []; for (let i = 1; i < L.length; i++) sp.push((L[i][1] - L[i - 1][1]) / ((L[i][0] - L[i - 1][0]) / 1000)); const n = sp.length, avg = (L[n][1] - L[0][1]) / ((L[n][0] - L[0][0]) / 1000); return { n, avg: Math.round(avg), max: Math.round(Math.max(...sp)), min: Math.round(Math.min(...sp)), oy0: window.__ly.find(r => r[2])?.[4] }; });
  console.log('down', JSON.stringify(a));
  await t.hold('down', 2500);
  const b = await D(() => { const h = __dbg.World.hero; return [h.climb, h.onGround, Math.round(h.y / 32)]; });
  console.log('bottom', JSON.stringify(b));
  // climb back up to the top
  await t.hold('up', 3500);
  const c = await D(() => { const h = __dbg.World.hero; return [h.climb, h.onGround, Math.round((h.y + h.h) / 32), Math.round(h.lad.oy)]; });
  console.log('top', JSON.stringify(c)); await t.shot('ladder_top');
};
