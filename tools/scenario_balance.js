// Fresh Lv1 run: intro -> temple -> village -> plains -> forest, played by tools/bot.js. Logs progress.
const install = require('./bot.js');
module.exports = async (t) => {
  const D = f => t.ev(f);
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400); await t.wait(300);
  await t.hold('left', 1400); await t.key('up'); await t.wait(1500); await t.skip(5);
  await D(() => { __dbg.World.hero.x = 23 * 32; }); await t.wait(300); await t.key('up'); await t.wait(1500);
  await t.skip(400); for (let i = 0; i < 40; i++) await t.key('atk', 120); await t.wait(1500); await t.skip(200);
  // leave temple to village, go right
  // the scripted intro is timing-sensitive; make sure the story is past the theft so the village exit is open
  await D(() => { const f = __dbg.P.flags; if (!f.stolen) Object.assign(f, { stolen: 1, intro: 1, igni: 1 }); __dbg.World.hero = null; __dbg.World.load('village', 'temple'); });
  await t.ev(install);
  const st = () => D(() => ({ t: Math.round(__bot.t), map: __dbg.World.id, x: Math.round(__dbg.World.hero.x / 32), lv: __dbg.P.lv, hp: Math.round(__dbg.P.hp), pot: __dbg.P.inv.potion || 0, gold: __dbg.P.gold, fight: !!__dbg.World.fight, boss: __dbg.World.mons.filter(m => m.boss && m.alive).map(m => Math.round(m.hp)).join(), e1: __dbg.P.flags.ember1 || 0, kills: Object.values(__dbg.P.kills || {}).reduce((a, b) => a + b, 0), used: __bot.potions, resc: __bot.rescues || 0, blog: __bot.log.slice(-2).join(";") }));
  let last = '';
  console.log('setup', await D(() => JSON.stringify({ map: __dbg.World.id, stolen: __dbg.P.flags.stolen, pot: __dbg.P.inv.potion })));
  for (let i = 0; i < (+process.env.BAL_N || 60); i++) {
    await t.wait(6000);
    const s = await st(); console.log(JSON.stringify(s));
    if (i % 6 === 0) await t.shot('bal_' + i);
    if (s.e1) break;
  }
  await t.shot('bal_end');
};
