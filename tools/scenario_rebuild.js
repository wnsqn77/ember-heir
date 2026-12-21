// 33차-1 다시 서는 하르벤: five spots (beams / brazier+wood / well / post / bell) -> rbAll, eve bell line
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  const okN = async (n, w = 180) => { for (let i = 0; i < n; i++) { await t.key('ok'); await t.wait(w); } };
  const kill = async () => { await D(() => { for (const m of __dbg.World.mons) if (m.alive) __dbg.killMon(m); }); await t.wait(2200); };
  const talk = async (find) => D((find) => { const d = __dbg, e = d.World.ents.find(new Function('o', 'return ' + find)); if (!e) return 'none'; d.World.hero.x = e.x - 30; d.World.hero.y = e.y + (e.h || 40) - d.World.hero.h - 2; d.World.hero.vy = 0; d.runScript(() => e.talk(e)); return 'ok ' + Math.round(e.x); }, find);
  const F = () => D(() => { const f = __dbg.P.flags; return [1, 2, 3, 4, 5].map(k => (f['rbSeen' + k] ? 's' : '-') + (f['rb' + k] ? 'R' : '-')).join(' ') + ' all=' + (f.rbAll || 0); });
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1, ember1: 1, tombDone: 1, mainSeal: 1, ember2: 1, havenRaid: 1, doorDone: 1, confess: 1, beaconQ: 1, beacon1: 1, beacon2: 1, beacon3: 1, ember3: 1, frostDone: 1, rootsDone: 1, diaryQ: 1, diaryDone: 1, jrnDone: 1 }); d.P.lv = 20; Object.assign(d.P.base, { hp: 3000, mag: 250 }); d.P.hp = 3000; d.World.hero = null; d.World.load('village', 'R'); });
  await t.wait(800); await t.shot('rb_broken');
  // callers
  for (const n of ["o.name==='톰'", "o.name==='그레타 할머니'", "o.name==='미나'", "o.id==='bram'"]) { console.log('call', await talk(n)); await okN(3, 220); await t.skip(400); }
  await D(() => __dbg.World.load('temple', 'L')); await t.wait(900);
  console.log('elda', await talk("o.id==='eldaT'")); await okN(4, 220); await t.skip(400);
  console.log('seen', await F());
  // 1 beams
  await D(() => __dbg.World.load('village', 'R')); await t.wait(900);
  for (const id of ['rbBeam1', 'rbBeam2', 'rbBeam3']) { console.log(id, await talk(`o.id==='${id}'`)); await okN(3, 220); await t.skip(400); }
  // 2 wood + brazier
  await D(() => __dbg.World.load('plains', 'L')); await t.wait(900);
  console.log('wood', await talk("o.id==='rbWood'")); await okN(2, 250); await t.wait(1200); await kill(); await kill(); await okN(2, 220); await t.skip(400);
  await D(() => __dbg.World.load('village', 'R')); await t.wait(900);
  console.log('braz', await talk("o.id==='rbBraz'")); await okN(4, 220); await t.skip(400);
  // 3 well (gentle choice; the hard choice only snaps the rope and returns)
  console.log('well', await talk("o.id==='rbWell'")); await okN(1, 300); await okN(5, 220); await t.skip(400);
  // 4 post
  console.log('post', await talk("o.id==='rbPost'")); await okN(2, 250); await t.wait(1200); await kill(); await kill(); await okN(4, 220); await t.skip(400);
  // 5 bell
  console.log('bell', await talk("o.id==='rbBell'")); await okN(8, 220); await t.skip(400);
  console.log('final', await F(), await D(() => (__dbg.P.owned.harvenbeam || 0) + ' gold ' + __dbg.P.gold));
  await t.wait(500); await t.shot('rb_mended');
};
