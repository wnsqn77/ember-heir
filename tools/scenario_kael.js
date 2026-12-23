// Kael arc: giant -> rival Kael fight -> citadel gate (Kael joins) -> sirin with Kael -> throne (heart with Kael as ally) -> ending
module.exports = async (t) => {
  const D = f => t.ev(f);
  const aim = async () => { const d = await D(() => { const b = __dbg.World.mons.find(m => m.boss && m.alive); const h = __dbg.World.hero; return b ? Math.sign(b.x + b.w / 2 - h.x - h.w / 2) : 0; }); if (d) await t.key(d > 0 ? 'right' : 'left', 30); };
  const fightOut = async (name) => {
    for (let i = 0; i < 12; i++) { await aim(); await t.key('atk', 120); }
    await t.shot(name + '_fight');
    await D(() => { for (const m of __dbg.World.mons) if (m.boss && m.alive) { m.hp = 3; const h = __dbg.World.hero; m.x = h.x + 90; m.y = h.y + h.h - m.h; m.cy = m.y; } });
    for (let i = 0; i < 90; i++) { if (i % 3 == 0) await aim(); if (i % 15 == 14) await D(() => { for (const m of __dbg.World.mons) if (m.boss && m.alive) { m.hp = 3; const h = __dbg.World.hero; m.x = h.x + 90; m.y = h.y + h.h - m.h; m.cy = m.y; } }); await t.key('atk', 120); if (!(await D(() => !!__dbg.World.fight))) break; }
    await D(() => { for (const m of __dbg.World.mons) if (m.boss && m.alive) { m.hp = 3; const h = __dbg.World.hero; m.x = h.x + 90; m.y = h.y + h.h - m.h; m.cy = m.y; } });
    for (let i = 0; i < 20; i++) { if (i % 3 == 0) await aim(); await t.key('atk', 120); if (!(await D(() => !!__dbg.World.fight))) break; }
  };
  const stat = async (tag) => console.log(tag, JSON.stringify(await D(() => ({ map: __dbg.World.id, fight: !!__dbg.World.fight, f: ['ember3', 'kaelRival', 'kaelAlly', 'sirinDone', 'kaelDone', 'ending'].map(k => k + '=' + (__dbg.P.flags[k] || 0)).join(','), hp: Math.round(__dbg.P.hp), x: Math.round(__dbg.World.hero.x / 32) }))));
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(300); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1, ember1: 1, ember2: 1, confess: 1, gateMine: 1, gateSnow: 1, archiveDone: 1, citSigil: 1 }); Object.assign(d.P.base, { hp: 900, mag: 90, def: 40, res: 40 }); d.P.lv = 16; d.P.hp = 900; d.World.hero = null; d.World.load('plains', 'K'); });
  await t.wait(600); await t.key('up'); await t.skip(100); await t.wait(1200); await t.shot('snow1_camp'); await stat('enter');
  await D(() => { __dbg.World.hero.x = 30 * 32; }); await t.wait(500); await t.shot('snow1_brazier');
  await D(() => { __dbg.World.hero = null; __dbg.World.load('snow2', 'L'); }); await t.wait(1000); await t.shot('snow2');
  await D(() => { __dbg.World.hero.x = 82 * 32; }); await t.wait(300); await t.hold('right', 700); await t.skip(80); await t.wait(600);
  await stat('giant'); await fightOut('giant'); await t.skip(120); await t.wait(800); await stat('rival'); await t.shot('rival_start'); await fightOut('kaelR'); await t.skip(300); await stat('after rival'); await t.shot('snow2_after');
  await D(() => { __dbg.World.hero.x = 124 * 32 - 11; }); await t.wait(300); await t.key('up'); await t.skip(200); await t.wait(300); await t.key('up'); await t.skip(100); await t.wait(800); await t.shot('gate_scene'); await t.skip(200); await t.wait(600); await stat('gate fight'); await t.shot('gate_fight'); await fightOut('kaelG'); await t.wait(500); await t.skip(300); await t.wait(600); await stat('gate'); await t.shot('citadel1_with_kael');
  console.log('allies', await D(() => JSON.stringify(__dbg.World.allies && __dbg.World.allies.map(a => a.kind))));
  await D(() => { __dbg.World.hero.x = 9 * 32; }); await t.wait(300); await t.key('up'); await t.skip(60); await t.key('cancel'); await t.skip(60);
  await D(() => { __dbg.World.hero = null; __dbg.World.load('citadel2', 'L'); }); await t.wait(1000); await t.shot('citadel2');
  await D(() => { __dbg.World.hero.x = 41 * 32; }); await t.wait(300); await t.hold('right', 700); await t.skip(80); await t.wait(600);
  await stat('sirin'); await t.shot('sirin_with_kael'); await fightOut('sirin'); await t.skip(200); await stat('after sirin');
  await D(() => { Object.assign(__dbg.P.flags, { cell1: 1, cell2: 1, cell3: 1, rootsDone: 1, eveDone: 1 }); __dbg.World.hero.x = 90 * 32 + 5; }); await t.wait(300); await t.key('up'); await t.skip(120); await t.wait(800); await t.skip(300); await t.wait(500); await stat('throne'); await t.shot('heart_start');
  await fightOut('heart'); await t.skip(500); await stat('after heart'); await t.shot('ending');
};
