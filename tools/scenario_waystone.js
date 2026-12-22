// 서리길 이정석 (Gemini free drawings): Hild → three waystones → reward; frost golems on snow2 and citadel1
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  const talkTo = async (id, presses = 30) => {
    const ok = await D(id => { const W = __dbg.World, e = W.ents.find(e => e.id === id); if (!e) return false; W.mons.forEach(m => { m.x = -9999; }); W.hero.x = e.x - 30; W.hero.y = e.y - W.hero.h - 1; W.hero.face = 1; return true; }, id);
    if (!ok) { console.log('missing', id); return; }
    await t.wait(300); await t.key('up'); await t.wait(300);
    for (let i = 0; i < presses; i++) { await t.key('ok'); await t.wait(160); }
  };
  const go = async (m, d = 'L') => { await D(([m, d]) => { __dbg.World.hero = null; __dbg.World.load(m, d); }, [m, d]); await t.wait(700); };
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { Object.assign(__dbg.P.flags, { stolen: 1, intro: 1, ember1: 1, ember2: 1, gateMine: 1, gateSnow: 1, kaelRival: 1, kaelAlly: 1, chSeen: {} }); __dbg.P.lv = 14; });
  await go('snow1');
  await talkTo('hild', 10); console.log('asked', await D(() => __dbg.P.flags.wsQ));
  await t.shot('hild');
  await talkTo('waystone1', 6); await t.shot('ws1');
  await go('snow2'); console.log('golem snow2', await D(() => __dbg.World.mons.filter(m => m.id === 'frostgolem').length));
  await talkTo('waystone2', 6);
  await go('citadel1'); console.log('golem citadel1', await D(() => __dbg.World.mons.filter(m => m.id === 'frostgolem').length));
  await D(() => { const W = __dbg.World, g = W.mons.find(m => m.id === 'frostgolem'); if (g) { W.hero.x = g.x - 140; W.hero.y = g.y + g.h - W.hero.h; } }); await t.wait(900); await t.shot('golem');
  await talkTo('waystone3', 6);
  console.log('lit', await D(() => [1, 2, 3].map(i => __dbg.P.flags['ws' + i]).join(',')));
  await go('snow1'); const g0 = await D(() => __dbg.P.gold);
  await talkTo('hild', 14); await t.wait(400);
  console.log('done', JSON.stringify(await D(g0 => [__dbg.P.flags.wsDone, __dbg.P.gold - g0, JSON.stringify(__dbg.P.inv).includes('waylight') || !!(__dbg.P.owned || {}).waylight], g0)));
  console.log('quests', await D(() => __dbg.questList().filter(e => e[0] === '서리길 이정석').map(e => e[1]).join('|')));
};
