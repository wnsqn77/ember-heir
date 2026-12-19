// 16차-3 교단 척후 벨라 (plains -> forest -> after the raid) + 17차-5 화롯가 이야기
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  const okN = async (n, w = 180) => { for (let i = 0; i < n; i++) { await t.key('ok'); await t.wait(w); } };
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  const meet = async (map, ch, tag) => {
    await D(([m, c]) => { const d = __dbg; d.World.hero = null; d.World.load(m, 'L'); const e = d.World.ents.find(o => o.type === 'trig' && o.fn === d.MAPS[m].legend[c].e.fn) || d.World.ents.find(o => o.type === 'trig' && Math.abs(o.x - d.World.ents.find(q => q.type === 'trig').x) < 1); d.World.hero.x = (e ? e.x : 0) - 20; d.runScript(() => d.MAPS[m].legend[c].e.fn()); }, [map, ch]);
    await okN(9); await t.wait(1500); await t.shot(tag);
    console.log(tag, 'fight', await D(() => !!__dbg.World.fight + ' ' + __dbg.World.mons.filter(m => m.alive && /bella/.test(m.id)).map(m => m.id + ':' + m.w + 'x' + m.h).join()));
    await D(() => { for (const m of __dbg.World.mons) if (m.alive) __dbg.killMon(m); }); await t.wait(1800); await okN(16, 200); await t.wait(800);
  };
  await D(() => Object.assign(__dbg.P.flags, { stolen: 1, intro: 1, igni: 1, proDone: 1 }));
  await meet('plains', 'Ⅵ', 'bella1');
  console.log('b1', await D(() => __dbg.P.flags.bella1));
  await meet('forest', 'Ⅶ', 'bella2');
  console.log('b2', await D(() => __dbg.P.flags.bella2));
  await D(() => Object.assign(__dbg.P.flags, { ember1: 1, muralSeen: 1, tombDone: 1, ember2: 1, havenRaid: 1, mainSeal: 1, gateMine: 1 }));
  await meet('plains', 'Ⅷ', 'bella3');
  console.log('b3', await D(() => [__dbg.P.flags.bella3, __dbg.P.eq ? 1 : 0].join()));
  // campfire talks: plains save 'c'
  await D(() => { const d = __dbg, e = d.World.ents.find(o => o.type === 'save'); d.World.hero.x = e.x - 20; console.log('x'); d.runScript(() => d.restSave(e)); }); await t.wait(500); await t.shot('talk_menu'); await okN(1); await okN(8, 220);
  console.log('talk', await D(() => ['ft1','ft2','ft3','ft4','ft5','ft7','ft8'].map(k => k + '=' + (__dbg.P.flags[k] || 0)).join(',')));
  await D(() => { const d = __dbg, e = d.World.ents.find(o => o.type === 'save'); d.runScript(() => d.restSave(e)); }); await t.wait(400); await okN(1); await okN(8, 220);
  console.log('talk2', await D(() => ['ft2','ft4','ft5'].map(k => k + '=' + (__dbg.P.flags[k] || 0)).join(',')));
  await D(() => { const d = __dbg, e = d.World.ents.find(o => o.type === 'save'); d.World.hero.x = e.x - 160; }); await t.wait(900);
  for (let i = 0; i < 3; i++) { await t.shot('marker' + i); await t.wait(400); }
};
