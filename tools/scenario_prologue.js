// 16차-1 의식 전날의 하르벤: new game -> Elda's 3 tasks -> temple locked -> braziers, Tom's patrol, Mina's lantern -> temple scene
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  const okN = async (n, w = 130) => { for (let i = 0; i < n; i++) { await t.key('ok'); await t.wait(w); } };
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300);
  await t.skip(500); await t.wait(500); await okN(8);
  console.log('intro', await D(() => [__dbg.P.flags.intro, __dbg.P.flags.proQ, __dbg.World.id, __dbg.questList()[0][1]].join(' | ')));
  await D(() => { __dbg.runScript(() => __dbg.warpTo('village', 'home')); }); await t.wait(1400);
  await D(() => { const d = __dbg, e = d.World.ents.find(o => o.sp === 'temple'); d.World.hero.x = e.x - 16; d.runScript(() => e.locked()); }); await okN(3);
  console.log('locked', await D(() => __dbg.World.id));
  for (const n of [1, 2, 3]) { await D(([n]) => { const d = __dbg, e = d.World.ents.find(o => o.id === 'proB' + n); d.World.hero.x = e.x - 30; d.runScript(() => e.talk()); }, [n]); await okN(5); if (n === 2) await t.shot('brazier'); }
  console.log('braz', await D(() => __dbg.P.flags.proBraz));
  await D(() => { const d = __dbg, e = d.World.ents.find(o => o.name === '미나'); d.World.hero.x = e.x - 40; d.runScript(() => e.talk()); }); await okN(4, 220); await t.wait(200); await t.shot('lantern'); await okN(8, 220); await t.wait(500);
  console.log('lamp', await D(() => __dbg.P.flags.proLamp));
  await D(() => { const d = __dbg, e = d.World.ents.find(o => o.name === '톰'); d.World.hero.x = e.x - 40; d.runScript(() => e.talk()); }); await okN(4, 250); await t.wait(3000); await okN(3, 250); await t.wait(1500); await okN(2, 250); await t.wait(2000);
  await t.shot('patrol');
  console.log('dogs', await D(() => __dbg.World.mons.filter(m => m.alive).map(m => m.id).join() + ' fight ' + !!__dbg.World.fight));
  await D(() => { for (const m of __dbg.World.mons) if (m.alive) __dbg.killMon(m); }); await t.wait(2000); await okN(10, 220); await t.wait(800);
  console.log('done', await D(() => [__dbg.P.flags.proPatrol, __dbg.P.flags.proDone, __dbg.questList()[0][1]].join(' | ')));
  await D(() => { const d = __dbg, e = d.World.ents.find(o => o.sp === 'temple'); d.World.hero.x = e.x - 10; }); await t.wait(300); await t.key('up'); await t.wait(2000);
  console.log('temple', await D(() => __dbg.World.id + ' fight ' + !!__dbg.World.fight + ' tScene ' + __dbg.P.flags.tScene));
  await t.shot('temple');
};
