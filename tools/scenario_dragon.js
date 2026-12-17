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
  const st = () => D(() => ({ fight: !!__dbg.World.fight, boss: __dbg.World.mons.filter(m => m.boss).map(m => Math.round(m.hp)).join(), hp: Math.round(__dbg.P.hp) }));
  console.log('start', JSON.stringify(await st()), await D(() => [Math.round(__dbg.World.hero.x/32), __dbg.World.ents.map(e=>e.type+':'+Math.round(e.x/32)).join(' '), __dbg.World.busy, __dbg.Game.stack.length]));
  for (let i = 0; i < 120; i++) { if (i % 4 == 0) await aim(); await t.key('atk', 120); if (i % 40 == 20) await t.shot('dragon_' + i); }
  console.log('after 120', JSON.stringify(await st()));
  await D(() => { for (const m of __dbg.World.mons) if (m.boss && m.alive) { m.hp = 3; } });
  for (let i = 0; i < 60; i++) { if (i % 3 == 0) await aim(); await t.key('atk', 120); if (!(await D(() => !!__dbg.World.fight))) break; }
  await t.skip(300); console.log('end', JSON.stringify(await st()), await D(() => __dbg.P.flags.dragonDone)); await t.shot('dragon_after');
};
