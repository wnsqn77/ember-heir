// 그을린 오솔길: 숲 오른쪽 → 오솔길 → (잠김) 갱도 문 → 광산 상층, 광산 왼쪽 끝 → 오솔길
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(300); await t.key('ok'); await t.wait(300); await t.skip(400);
  const st = () => D(() => ({ map: __dbg.World.id, x: Math.round(__dbg.World.hero.x / 32), mons: __dbg.World.mons.map(m => m.id).join(',') }));
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, ember1: 1 }); d.P.lv = 12; d.World.hero = null; d.World.load('forest', 'R'); d.Game.stack = [d.WorldMode]; d.World.busy = 0; });
  await t.wait(400); console.log('forest R', JSON.stringify(await st()));
  await t.hold('right', 900); await t.skip(50); await t.wait(900);
  console.log('after right edge', JSON.stringify(await st())); await t.shot('ashpath_entry');
  await D(() => { __dbg.World.mons = []; __dbg.World.hero.x = 20 * 32; }); await t.wait(600); await t.shot('ashpath_mid');
  await D(() => { const d = __dbg; d.World.hero = null; d.World.load('ashpath', 'L'); d.World.hero.x = 24 * 32; for (const m of d.World.mons) m.aggro = 0; }); await t.wait(800); await t.shot('ashpath_mons');
  await D(() => { const d = __dbg; d.World.mons = []; const e = d.World.ents.find(e => e.type === 'door'); d.World.hero.x = e.x - 40; }); await t.wait(500); await t.shot('ashpath_door_locked');
  await t.key('up'); await t.wait(300); await t.skip(20); console.log('locked', JSON.stringify(await st()));
  await D(() => { __dbg.P.flags.gateMine = 1; }); await t.key('up'); await t.wait(200); await t.skip(20); await t.wait(900);
  console.log('door open', JSON.stringify(await st()));
  await D(() => { __dbg.World.mons = []; __dbg.World.hero.x = 40; }); await t.hold('left', 700); await t.skip(50); await t.wait(900);
  console.log('mines1 left edge', JSON.stringify(await st()));
};
