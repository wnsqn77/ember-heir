// 세계 지도: 정지 메뉴 → 지도. 새 게임(마을만), 진행한 세이브(여러 곳), 노드 고르기
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(300); await t.key('ok'); await t.wait(300); await t.skip(400);
  const open = async () => { await D(() => { const d = __dbg; d.Game.stack = [d.WorldMode]; d.World.busy = 0; }); await t.key('menu'); await t.wait(200);
    for (let i = 0; i < 5; i++) await t.key('down', 60); await t.key('ok'); await t.wait(300); };
  await open(); await t.shot('map_new');
  console.log('seen', JSON.stringify(await D(() => __dbg.P.seen)));
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, ember1: 1, gateMine: 1, chest_f1: 1, chest_a1: 1 }); d.P.lv = 12; d.P.kills = { wolf: 1, moth: 1, ashwolf: 1, treant: 1 };
    for (const id of ['plains', 'forest', 'ashpath', 'mines1']) { d.World.hero = null; d.World.load(id, 'L'); } });
  await open(); await t.shot('map_progress');
  await t.key('left'); await t.wait(150); await t.shot('map_pick_forest');
  await t.key('left'); await t.key('left'); await t.wait(150); await t.shot('map_pick_village');
};
