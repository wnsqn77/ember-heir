// Hands-on tour for idea hunting: runs right through each field map with real inputs (jump, fire, skills, dash), screenshots as it goes.
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  const maps = [['plains', 6], ['forest', 10], ['mines1', 14], ['snow1', 18], ['citadel1', 24]];
  for (const [id, lv] of maps) {
    await D(([id, lv]) => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1 }); d.P.lv = lv; const s = d.stats(); d.P.hp = s.hp; d.P.mp = s.mp; d.P.inv.potion = 5; d.World.hero = null; d.World.load(id, 'L'); }, [id, lv]);
    await t.wait(800);
    for (let i = 0; i < 8; i++) {
      await t.hold('right', 700);
      await t.key('atk', 60); await t.key('atk', 60);
      if (i % 2) await t.key('jump', 200);
      if (i % 3 === 0) await t.key('dash', 60);
      if (i % 2 === 0) await t.shot(`${id}_${i}`);
      const s = await D(() => ({ x: Math.round(__dbg.World.hero.x / 32), hp: Math.round(__dbg.P.hp), mons: __dbg.World.mons.filter(m => m.alive).length, el: __dbg.World.mons.filter(m => m.elite).map(m => m.elite).join() }));
      if (i === 7) console.log(id, JSON.stringify(s));
    }
  }
};
