// REQ-ART-011 나머지: 얼음 조각 탄이 날아가는 방향으로 돌아간 그림으로 나오는지 (가로·대각선·위)
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; d.World.hero = null; d.World.load('village', 'start'); d.World.mons.length = 0; d.World.busy = 0; });
  await t.wait(600);
  await D(() => { const d = __dbg, h = d.World.hero, x = h.x + 140, y = h.y + 20;
    for (const [vx, vy] of [[-200, 0], [-150, -150], [0, -200], [200, 60]]) d.World.haz.push({ x: x + vx * 0.3, y: y + vy * 0.3, w: 18, h: 12, vx: 0, vy: 0, dir: Math.sign(vx) || 1, life: 9, t: 0, atk: 0, pw: 0, kind: 'mag', draw: 'ice', one: 1, _vx: vx, _vy: vy });
    for (const o of d.World.haz) { o.vx = 0; o.vy = 0; o.rvx = o._vx; o.rvy = o._vy; } });
  // the draw uses vx/vy: set them only for drawing by freezing movement via a getter-free trick: restore each frame
  for (let i = 0; i < 6; i++) { await D(() => { for (const o of __dbg.World.haz) { o.vx = o.rvx; o.vy = o.rvy; o.x -= o.rvx / 60; o.y -= o.rvy / 60; } }); await t.wait(16); }
  await t.shot('iceshots');
  console.log('haz', await D(() => __dbg.World.haz.filter(o => o.draw === 'ice').length));
};
