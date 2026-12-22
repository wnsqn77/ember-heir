// 43차-5 장 카드: a new quest entry opens a chapter card, its done mark a closing card; old saves stay quiet
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, ember1: 1, ember2: 1, ember3: 1, escortQ: 1 }); delete d.P.flags.chSeen; d.World.hero = null; d.World.load('village', 'L'); });
  await t.wait(1500);
  const quiet = await D(() => JSON.stringify(__dbg.P.flags.chSeen));
  console.log('old save filled silently', quiet);
  await D(() => { __dbg.P.flags.bfolkQ = 1; }); await t.wait(900); await t.shot('open_card');
  await D(() => { __dbg.P.flags.bfolkDone = 1; }); await t.wait(1200); await t.shot('close_card'); await t.wait(1500);
  const s = await D(() => [__dbg.P.flags.chSeen['봉화를 본 사람들'], __dbg.questList().map(e => e[0]).join('|')]);
  console.log('seen', JSON.stringify(s));
};
