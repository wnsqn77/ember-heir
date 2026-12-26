// every map belongs to a place on the world map; opening the map inside the tower shows where the hero is
module.exports = async t => {
  await t.wait(500); await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  const lost = await t.ev(() => Object.keys(__dbg.MAPS).filter(id => { const n = mapNodeXY(id); return !n && !/^(k|r\d)/.test(id); /* Kael's past and part 2 show their chapters instead of the world map */ })); console.log((lost.length ? 'BAD  ' : 'ok   ') + 'maps without a place ' + lost.join(','));
  await t.ev(() => { Object.assign(__dbg.P.flags, { stolen: 1, intro: 1, igni: 1, ember1: 1, gateMine: 1, ember2: 1, gateSnow: 1 }); const W = __dbg.World; W.hero = null; W.load('chaintower', 'D'); W.mons.length = 0; }); await t.wait(600); await t.skip(500); await t.key('menu'); await t.wait(250); for (let i = 0; i < 7; i++) await t.key('down', 60); await t.key('ok'); await t.wait(500); await t.shot('tower');
};
