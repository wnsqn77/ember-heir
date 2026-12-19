// 2026-12-19 「재의 룬」: Orin -> 3 rune stones (fights) -> Orin mid (인장) -> seer shrine (fight) -> Orin end
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  const okN = async (n, w = 180) => { for (let i = 0; i < n; i++) { await t.key('ok'); await t.wait(w); } };
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1, proDone: 1, ember1: 1, ember2: 1, gateMine: 1, gateSnow: 1 }); d.P.lv = 18; Object.assign(d.P.base, { hp: 6000, mag: 300 }); d.P.hp = 6000; d.World.hero = null; d.World.load('village', 'start'); });
  await t.wait(800);
  const talk = async (map, id, n, shot) => {
    await D(([map, id]) => { const d = __dbg; if (d.World.m.id !== map && d.P.map !== map) { d.World.hero = null; d.World.load(map, 'start'); } }, [map, id]); await t.wait(700);
    const pos = await D(([id]) => { const d = __dbg, e = d.World.ents.find(o => o.id === id); if (!e) return 'none'; d.World.hero.x = e.x - 50; d.World.hero.y = e.y - d.World.hero.h; d.runScript(() => e.talk()); return (e.x / 32 | 0) + ',' + (e.y / 32 | 0); }, [id]);
    console.log(id, '@', pos); await t.wait(300); if (shot) await t.shot(shot); await okN(n, 200);
  };
  await talk('village', 'orin', 34, 'orin');
  console.log('runeQ', await D(() => __dbg.P.flags.runeQ + ' gen ' + Object.keys(__dbg.P.gen).length + ' inv ' + JSON.stringify(__dbg.P.inv)));
  for (const [map, n] of [['forest', 1], ['mines1', 2], ['snow1', 3]]) {
    await talk(map, 'runestone' + n, 3, n === 1 ? 'stone' : null); await t.wait(1200);
    if (n === 2) await t.shot('stone_fight');
    await D(() => { for (const m of __dbg.World.mons) if (m.alive) __dbg.killMon(m); }); await t.wait(2000); await okN(n === 3 ? 8 : 6, 200); await t.wait(300);
  }
  console.log('stones', await D(() => [1, 2, 3].map(i => __dbg.P.flags['rs' + i] || 0).join()));
  await talk('village', 'orin', 22);
  console.log('mid', await D(() => __dbg.P.flags.runeMid + ' ash_c ' + (__dbg.P.owned.ash_c || 0)));
  await D(() => { Object.assign(__dbg.P.flags, { ember3: 0 }); });
  await talk('snow2', 'seershrine', 12, 'seer'); await t.wait(1300); await t.shot('seer_fight');
  await D(() => { for (const m of __dbg.World.mons) if (m.alive) __dbg.killMon(m); }); await t.wait(2200); await okN(14, 200);
  console.log('seer', await D(() => __dbg.P.flags.seerDone + ' see_c ' + (__dbg.P.owned.see_c || 0)));
  await talk('village', 'orin', 18);
  console.log('done', await D(() => __dbg.P.flags.runeDone + ' ' + JSON.stringify(__dbg.questList().slice(-1))));
  await D(() => __dbg.Game.push(__dbg.ui.makeQuests())); await t.wait(300); await t.shot('quests');
};
