// Boss overhaul: intro card, segmented bar, stagger -> groggy, opening, record
module.exports = async (t) => {
  const D = f => t.ev(f);
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(300); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1 }); Object.assign(d.P.base, { hp: 900, mag: 60, def: 30 }); d.P.lv = 8; d.P.hp = 900; d.World.hero = null; d.World.load('forest', 'L'); });
  await t.wait(600);
  await D(() => { const d = __dbg, h = d.World.hero; h.x = 130 * 32; h.y -= 64; });
  await t.wait(500);
  await D(() => { __dbg.battle(['treant'], { arena: [126 * 32, 146 * 32], music: 'boss' }); });
  await t.wait(700); await t.shot('boss_intro');
  await t.wait(1400); await t.shot('boss_bar');
  const b = () => D(() => { const m = __dbg.World.mons.find(m => m.boss); return m ? { hp: Math.round(m.hp), max: m.max, stg: Math.round(m.stg), gro: +(m.groggy || 0).toFixed(2), open: +(m.open || 0).toFixed(2), n: m.nPat, ph: m.phase } : null; });
  console.log('start', JSON.stringify(await b()));
  for (let i = 0; i < 60; i++) { await t.key('atk', 110); if (i % 10 === 9) console.log('t' + i, JSON.stringify(await b())); }
  // force stagger
  await D(() => { const m = __dbg.World.mons.find(m => m.boss); m.inv = 0; m.stg = 99; __dbg.killMon; });
  for (let i = 0; i < 6; i++) await t.key('atk', 110);
  await t.wait(100); await t.shot('boss_groggy'); console.log('groggy', JSON.stringify(await b()));
  // finish
  await D(() => { const m = __dbg.World.mons.find(m => m.boss); m.inv = 0; m.hp = 5; });
  for (let i = 0; i < 10; i++) await t.key('atk', 110);
  await t.wait(2600); await t.shot('boss_dead');
  console.log('rec', await D(() => JSON.stringify(__dbg.P.bossRec)), await D(() => !!__dbg.World.fight));
};
