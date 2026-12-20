// 31차-5 발이 땅을 안다: footfall dust while running, hard landing, turn skid, staff arc
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1 }); d.P.lv = 20; d.P.mp = 999; d.P.skills.fireball = 1; d.P.keys[0] = 'fireball'; d.World.hero = null; d.World.load('snow1', 'L'); });
  await t.wait(800);
  await t.key('right', 900); await t.shot('foot_run');
  await t.key('left', 250); await t.wait(60); await t.shot('foot_turn');
  console.log('hard landing landT max', await D(async () => { const h = __dbg.World.hero; h.y -= 260; h.vy = 0; let mx = 0; for (let i = 0; i < 80; i++) { await new Promise(r => setTimeout(r, 16)); mx = Math.max(mx, h.landT || 0); } return mx.toFixed(2); }));
  await t.shot('foot_land');
  await t.key('s1', 80); await t.wait(40); await t.shot('foot_arc');
};
