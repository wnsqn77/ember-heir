// 화로 단련: village smith Bern upgrades the equipped weapon
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1, ember1: 1 }); d.P.gold = 5000; d.P.inv.ore = 20; d.P.inv.pelt = 10; d.World.hero = null; d.World.load('village', 'L'); });
  await t.wait(700);
  const before = await D(() => { const s = __dbg.stats(); return s.atk + '/' + s.mag + '/' + Math.round(s.crit * 100) + ' ' + __dbg.P.eq.wpn; });
  await D(() => { const d = __dbg, e = d.World.ents.find(o => o.id === 'bern'); d.World.hero.x = e.x - 50; d.World.hero.face = 1; });
  await t.wait(300); await t.shot('bern');
  await D(() => { const e = __dbg.World.ents.find(o => o.id === 'bern'); e.talk(); });
  // intro lines, then 3 upgrades on the weapon (choose 0 = weapon, cost line, choose 0 = forge, result)
  for (let i = 0; i < 4; i++) { await t.key('ok'); await t.wait(150); }
  for (let r = 0; r < 3; r++) { for (let i = 0; i < 8; i++) { await t.key('ok'); await t.wait(160); } }
  await t.shot('forged');
  for (let i = 0; i < 4; i++) { await t.key('cancel'); await t.wait(150); await t.key('ok'); await t.wait(150); }
  const after = await D(() => { const s = __dbg.stats(); return s.atk + '/' + s.mag + '/' + Math.round(s.crit * 100) + ' forge=' + JSON.stringify(__dbg.P.forge) + ' gold=' + __dbg.P.gold + ' ore=' + __dbg.P.inv.ore; });
  console.log('before', before, '| after', after);
  await D(() => { __dbg.Game.push(__dbg.ui.makeEquip()); }); await t.wait(400); await t.shot('equip');
};
