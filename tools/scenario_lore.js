// 44차-5 주운 글 묶음: quest window 기록 tab lists read records and lets you reread them
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { Object.assign(__dbg.P.flags, { stolen: 1, ember1: 1, diary1: 1, diary2: 1, rs1: 1, verse3: 1 }); __dbg.openQuests(); });
  await t.wait(400); await t.shot('tab_quests');
  await t.key('right'); await t.wait(300); await t.shot('tab_lore');
  await t.key('down'); await t.wait(200); await t.shot('lore_second');
  for (let i = 0; i < 4; i++) { await t.key('down'); await t.wait(120); }
  await t.shot('lore_missing');
  const r = await D(() => { const q = __dbg.top; return [q && q.tab, q && q.i, __dbg.loreN()]; });
  console.log('lore', JSON.stringify(r));
  await t.key('cancel'); await t.wait(300);
};
