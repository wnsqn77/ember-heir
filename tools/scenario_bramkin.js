// 43차-1 문지기가 문을 비운 날: Bram asks -> camp elder -> Yuna -> grave marker in Frostvale -> reunion at the camp
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  const talk = async (id) => { await D((id) => { const e = __dbg.World.ents.find(e => e.id === id); __dbg.World.hero.x = e.x - 40; e.talk ? e.talk() : e.fn(); }, id); };
  const drain = async (n = 40) => { for (let i = 0; i < n; i++) { await t.key('ok', 40); await t.wait(90); } };
  const go = async (id, sp) => { await D(([id, sp]) => { const d = __dbg; d.World.hero = null; d.World.load(id, sp); }, [id, sp]); await t.wait(700); };
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1, ember1: 1, ember2: 1, ember3: 1, confess: 1, doorDone: 1, archiveDone: 1, beacon1: 1, beacon2: 1, beacon3: 1, gateSnow: 1, bfolkQ: 1, bfolkElda: 1 }); d.P.lv = 24; });
  await go('village', 'L'); await talk('bram'); await drain(10);
  console.log('closed', await D(() => __dbg.P.flags.bkinQ || 0));
  await D(() => Object.assign(__dbg.P.flags, { bfolkDone: 1, frostDone: 1 }));
  await talk('bram'); await drain(12);
  console.log('asked', await D(() => __dbg.P.flags.bkinQ));
  await go('snow1', 'L'); await talk('elder'); await drain(12);
  console.log('elder', await D(() => [__dbg.P.flags.bkinQ, __dbg.World.ents.some(e => e.id === 'yuna' && __dbg.World.vis(e))].join()));
  await talk('yuna'); await drain(6); await t.shot('yuna');
  await go('frostvale', 'L'); await talk('bkinGraveObj'); await drain(12); await t.shot('grave');
  console.log('grave', await D(() => __dbg.P.flags.bkinGrave));
  await go('snow1', 'L'); const g0 = await D(() => __dbg.P.gold);
  await talk('yuna'); for (let i = 0; i < 50; i++) { await t.key('ok', 40); await t.wait(200); if (i === 14) await t.shot('reunion'); }
  await t.wait(2500); await drain(6);
  console.log('done', await D(() => [__dbg.P.flags.bkinDone, !!(__dbg.P.owned || {}).bramglove || JSON.stringify(__dbg.P.inv).includes('bramglove')].join()), 'gold+', (await D(() => __dbg.P.gold)) - g0, await D(() => __dbg.questList().filter(q => q[0].includes('문지기')).map(q => q[1]).join()));
  await go('village', 'L'); await talk('bram'); await drain(4);
};
