// Side quests S1-S4, S6, S7 (src/10g_quests.js): placement, accept, complete, quest log
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  const talk = async (map, key, n = 12) => { await D(([m, k]) => { __dbg.MAPS[m].legend[k].e.talk(); }, [map, key]); for (let i = 0; i < n; i++) { await t.key('ok'); await t.wait(120); } await t.wait(300); };
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1, ember1: 1, ember2: 1, confess: 1, catDone: 1, gateSnow: 1 }); d.P.lv = 15; d.World.hero = null; d.World.load('village', 'temple'); });
  await t.wait(800);
  console.log('placed', await D(() => ['plains', 'forest', 'mines2', 'snow1'].map(m => m + ':' + __dbg.MAPS[m].rows.map((r, y) => [r.indexOf('Z'), r.indexOf('&'), y]).filter(a => a[0] >= 0 || a[1] >= 0).map(a => a.join('/')).join(' ')).join(' | ')));
  await talk('village', 'T');
  await D(() => { __dbg.P.kills.dog = (__dbg.P.kills.dog || 0) + 10; });
  await talk('village', 'T');
  await talk('village', 'M');
  await talk('village', 'G');
  await talk('shop', 'N');
  await talk('plains', 'N');
  await D(() => { const f = __dbg.P.flags; f.hansN = 3; f.perfectN = 5; f.bellFound = 1; f.diary1 = f.diary2 = f.diary3 = 1; });
  await talk('village', 'M'); await talk('village', 'G'); await talk('shop', 'N'); await talk('plains', 'N');
  console.log('flags', await D(() => { const f = __dbg.P.flags; return ['tomPatrolDone', 'bellDone', 'diaryDone', 'hansDone', 'hermitDone', 'hansVip'].map(k => k + '=' + (f[k] || 0)).join(' '); }));
  console.log('owned', await D(() => ['catcharm', 'eldabrooch', 'hermitband'].map(k => k + ':' + (__dbg.P.owned[k] || 0)).join(' ')));
  console.log('log', await D(() => __dbg.questList().map(q => q[0] + (q[2] ? '✓' : '')).join(', ')));
  await D(() => { __dbg.Game.push(__dbg.ui.makeQuests()); }); await t.wait(400); await t.shot('quests');
  await D(() => { __dbg.Game.stack.pop(); });
};
