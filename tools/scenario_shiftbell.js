// 48차-1 얼음 너머의 교대 종 (dialogue version): Rune → bell at 제3 갱도 → (ember2) the four at the camp → reunion
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  const talkTo = async (id, presses = 30) => {
    const ok = await D(id => { const W = __dbg.World, e = W.ents.find(e => e.id === id); if (!e) return false; W.hero.x = e.x - 30; W.hero.y = e.y - W.hero.h - 1; W.hero.face = 1; return true; }, id);
    if (!ok) { console.log('missing', id); return; }
    await t.wait(300); await t.key('up'); await t.wait(300);
    for (let i = 0; i < presses; i++) { await t.key('ok'); await t.wait(160); }
  };
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { Object.assign(__dbg.P.flags, { stolen: 1, intro: 1, ember1: 1, chSeen: {} }); __dbg.World.hero = null; __dbg.World.load('plains', 'L'); });
  await t.wait(600);
  const vis = await D(() => __dbg.World.ents.filter(e => /^rune/.test(e.id) && __dbg.World.vis(e)).map(e => e.id + '@' + Math.round(e.x / 32)).join(','));
  console.log('plains', vis);
  await talkTo('rune', 12); console.log('asked', await D(() => __dbg.P.flags.shQ));
  await t.shot('rune');
  await D(() => { Object.assign(__dbg.P.flags, { gateMine: 1 }); __dbg.World.hero = null; __dbg.World.load('mines1', 'L'); }); await t.wait(600);
  await talkTo('shBellWall', 14); console.log('heard', await D(() => __dbg.P.flags.shHeard));
  await t.shot('bell');
  await D(() => { Object.assign(__dbg.P.flags, { ember2: 1 }); __dbg.World.hero = null; __dbg.World.load('mines1', 'L'); }); await t.wait(600);
  console.log('camp', await D(() => __dbg.World.ents.filter(e => /^sh_/.test(e.id) && __dbg.World.vis(e)).length));
  await t.shot('camp');
  await talkTo('sh_heila', 16); console.log('out', await D(() => __dbg.P.flags.shOut));
  await D(() => { __dbg.World.hero = null; __dbg.World.load('plains', 'L'); }); await t.wait(600);
  const g0 = await D(() => __dbg.P.gold);
  await talkTo('rune', 40); await t.wait(500);
  const r = await D(g0 => [__dbg.P.flags.shDone, __dbg.P.gold - g0, !!(__dbg.P.owned || {}).shiftcord || JSON.stringify(__dbg.P.inv).includes('shiftcord'), __dbg.World.ents.filter(e => /^shp_/.test(e.id) && __dbg.World.vis(e)).length], g0);
  console.log('done', JSON.stringify(r));
  await t.wait(1500); await t.shot('after');
  console.log('quests', await D(() => __dbg.questList().map(e => e[0]).join('|')));
};
