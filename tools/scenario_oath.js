// IDEAS 20차-2 수호자의 맹세: locked until tower floors; toggle; max 2; effects in passives
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, proDone: 1 }); d.P.lv = 20; d.World.hero = null; d.World.load('plains', 'start'); });
  await t.wait(800);
  const open = async () => { await D(() => __dbg.Game.push(makeTalent())); await t.wait(200); await t.key('s1'); await t.wait(100); await t.key('s1'); await t.wait(200); };
  await open(); await t.key('ok'); await t.wait(200);
  console.log('locked', await D(() => JSON.stringify(__dbg.P.oath || {})));
  await t.key('cancel'); await t.wait(200);
  await D(() => Object.assign(__dbg.P.flags, { ct0: 1, ct1: 1, ct2: 1, ct3: 1 }));
  const base = await D(() => { const s = __dbg.stats(); return [s.mag, s.res, s.crit.toFixed(2), s.p.burnCh || 0].join(' '); });
  await open(); await t.key('down'); await t.wait(80); await t.key('ok'); await t.wait(150); await t.key('down'); await t.wait(80); await t.key('down'); await t.wait(80); await t.key('ok'); await t.wait(150);
  await t.key('up'); await t.wait(80); await t.key('ok'); await t.wait(200); // third: refused
  await t.shot('oath');
  const after = await D(() => { const s = __dbg.stats(); return [s.mag, s.res, s.crit.toFixed(2), s.p.burnCh || 0].join(' '); });
  console.log('oath', await D(() => JSON.stringify(__dbg.P.oath)), 'base', base, 'after', after);
  await t.key('ok'); await t.wait(200); await t.key('cancel'); await t.wait(200); // toggle off "last" (index 2)
  console.log('off', await D(() => JSON.stringify(__dbg.P.oath)));
  // veil: standing still 1.2s gives dmgRed 0.2
  await D(() => { __dbg.P.oath = { veil: 1 }; }); await t.wait(1300);
  console.log('veil still', await D(() => __dbg.stats().p.dmgRed));
  await t.hold('right', 300); console.log('veil moving', await D(() => __dbg.stats().p.dmgRed || 0));
  const back = await D(() => { const s = JSON.stringify(__loot.saveData()); __loot.applySave(JSON.parse(s)); return JSON.stringify(__dbg.P.oath); });
  console.log('reload', back);
};
