// Boss phases (3+), roll-through, min warn, wider view 1280x720
module.exports = async (t) => {
  const D = f => t.ev(f);
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(300); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1 }); Object.assign(d.P.base, { hp: 900, mag: 60, def: 30 }); d.P.lv = 8; d.P.hp = 900; d.World.hero = null; d.World.load('forest', 'L'); });
  await t.wait(600); await t.shot('bp_view');
  await D(() => { const d = __dbg, h = d.World.hero; h.x = 130 * 32; h.y -= 64; });
  await t.wait(500);
  await D(() => { __dbg.battle(['treant'], { arena: [126 * 32, 146 * 32], music: 'boss' }); });
  await t.wait(2400);
  const b = () => D(() => { const d = __dbg, m = d.World.mons.find(m => m.boss), h = d.World.hero; return m ? { hp: Math.round(m.hp), max: m.max, ph: m.phase, nph: m.boss.phases.length, atk: m.d.atk, bx: Math.round(m.x), bw: m.w, hx: Math.round(h.x), php: Math.round(d.P.hp), A: d.World.arena } : null; });
  console.log('start', JSON.stringify(await b()));
  await t.shot('bp_bar');
  // roll through: hero just left of the boss, roll right
  await D(() => { const d = __dbg, m = d.World.mons.find(m => m.boss), h = d.World.hero; m.next = 5; h.x = m.x - h.w - 4; h.y = m.y + m.h - h.h; h.face = 1; h.rollCd = 0; h.inv = 0; window.__p0 = d.P.hp; });
  await D(() => __dbg.pressKey('right')); await t.key('roll', 60); await t.wait(700); await D(() => __dbg.releaseKey('right'));
  console.log('thru', JSON.stringify(await b()), 'hpLost', await D(() => window.__p0 - __dbg.P.hp), 'right?', await D(() => { const d = __dbg, m = d.World.mons.find(m => m.boss), h = d.World.hero; return h.x > m.x + m.w / 2; }));
  // phases
  await D(() => { const m = __dbg.World.mons.find(m => m.boss); m.inv = 0; m.hp = m.max * 0.48; });
  await t.wait(2500); console.log('p1', JSON.stringify(await b()));
  await t.shot('bp_phase2');
  await D(() => { const m = __dbg.World.mons.find(m => m.boss); m.inv = 0; m.hp = m.max * 0.2; });
  await t.wait(2500); console.log('p2', JSON.stringify(await b()));
  console.log('final pats', await D(() => { const m = __dbg.World.mons.find(m => m.boss); return m.boss.pats(m).join(','); }));
  await D(() => { const m = __dbg.World.mons.find(m => m.boss); m.busy = true; m.boss.pincer(m).finally(() => { m.busy = false; window.__pin = 1; }); });
  await t.wait(1500); await t.shot('bp_pincer'); await t.wait(3000); console.log('pincer done', await D(() => window.__pin));
  await D(() => { __dbg.World.warns.length = 0; });
  await t.wait(6000); console.log('warnsMin', await D(() => Math.min(99, ...__dbg.World.warns.map(w => w.dur))));
  await t.shot('bp_final');
  await D(() => { const m = __dbg.World.mons.find(m => m.boss); m.inv = 0; m.hp = 5; });
  for (let i = 0; i < 10; i++) await t.key('atk', 110);
  await t.wait(2600); console.log('end fight', await D(() => !!__dbg.World.fight));
};
