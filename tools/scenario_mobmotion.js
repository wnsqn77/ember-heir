// 65차: drawn motion strips - every pose is used, hitboxes unchanged, zoomed arenas show the whole arena
module.exports = async (t) => { const D = (f, a) => t.ev(f, a), ok = (n, c, x) => console.log((c ? 'ok   ' : 'BAD  ') + n, x === undefined ? '' : JSON.stringify(x));
  await t.wait(500); await D(() => localStorage.clear()); await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1, ember1: 1 }); /* ember1: the shrine scene stays shut */ d.P.lv = 20; Object.assign(d.P.base, { hp: 90000 }); d.P.hp = 90000; window.__noHorde = 1;
    window.tPose = {}; });
  const boxes = { treant: [125, 150], crystal: [150, 136], giant: [112, 144], sirin: [88, 157], heart: [192, 222], dragon: [192, 225], golem: [88, 63], ashwolf: [42, 27] };
  for (const id of Object.keys(boxes)) {
    const boss = !['golem', 'ashwolf'].includes(id);
    await D(([id, boss]) => { const d = __dbg, W = d.World; W.hero = null; W.arena = null; W.fight = null; W.load('forest', 'L'); W.mons.length = 0; W.hero.x = 131 * 32; W.hero.y = 10 * 32; W.hero.inv = 0; d.P.hp = d.P.base.hp;
      if (boss) d.battle([id], { arena: [126 * 32, 146 * 32], music: 'boss' }); else { W.hero.x = 60 * 32; const f = floorY(W.hero.x + 90, W.hero.y); spawnMon(id, W.hero.x + 90, f); } }, [id, boss]);
    await t.wait(2300);
    const b = await D(id => { const m = __dbg.World.mons.find(m => m.id === id); return m && [m.w, m.h]; }, id);
    ok(id + ' box', !!b && Math.abs(b[0] - boxes[id][0]) <= 3 && Math.abs(b[1] - boxes[id][1]) <= 3, b);
    await t.shot('m_' + id + '_a'); await t.wait(2600); await t.shot('m_' + id + '_b');
    await D(id => { const m = __dbg.World.mons.find(m => m.id === id); if (m) { m.stun = 1; if (m.boss) m.groggy = 1; } }, id); await t.wait(200); await t.shot('m_' + id + '_c');
    const p = await D(id => Object.keys(tPose[id] || {}).sort(), id); ok(id + ' poses', p.length >= 5 && p.some(x => /^_(atk|act)/.test(x)), p);
    if (boss) ok(id + ' zoom', (await D(() => CAMZ.z)) >= 1.45, await D(() => CAMZ.z));
    await D(() => { const W = __dbg.World; W.mons.forEach(m => { m.alive = false; m.deadT = 9; }); }); await t.wait(200);
  }
};
