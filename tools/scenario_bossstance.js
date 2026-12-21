// 42차-3 한 몸, 세 자세: boss holds a wind-up pose per pattern kind (Ignar lair)
module.exports = async (t) => {
  const D = f => t.ev(f);
  const aim = async () => { const d = await D(() => { const b = __dbg.World.mons.find(m => m.boss && m.alive); const h = __dbg.World.hero; return b ? Math.sign(b.x + b.w / 2 - h.x - h.w / 2) : 0; }); if (d) await t.key(d > 0 ? 'right' : 'left', 30); };
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(300); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1, ember1: 1, ember2: 1, ember3: 1, confess: 1, sirinDone: 1, kaelDone: 1, ending: 1 }); Object.assign(d.P.base, { hp: 3000, mag: 140, def: 70, res: 70 }); d.P.lv = 25; d.P.hp = 3000; d.World.hero = null; d.World.load('mines2', 'lairsp'); });
  await t.wait(600); await t.shot('lairdoor');
  await t.key('up'); await t.wait(300); await t.skip(30); await t.wait(200);
  console.log('choice', await D(() => __dbg.Game.stack.length));
  await t.key('ok'); await t.skip(100); await t.wait(1000);
  console.log('map', await D(() => __dbg.World.id));
  await t.hold('right', 4500); await t.skip(100); await t.wait(600); await t.shot('dragon_start');
  const seen = {}; let shots = 0;
  for (let i = 0; i < 300 && shots < 4; i++) {
    await t.wait(60);
    const r = await D(() => { const b = __dbg.World.mons.find(m => m.boss && m.alive); return b ? [b.stance || '', b.snapT ? 1 : 0, +(b.stT || 0).toFixed(2), b.last] : null; });
    if (!r) continue;
    if (r[0]) seen[r[3] + ':' + r[0]] = 1;
    if (r[0] && !r[1] && r[2] > 0.25 && !seen['shot_' + r[0]]) { seen['shot_' + r[0]] = 1; shots++; await t.shot('stance_' + r[0]); }
  }
  console.log('stances', Object.keys(seen).filter(k => !k.startsWith('shot_')).join(' '));
};
