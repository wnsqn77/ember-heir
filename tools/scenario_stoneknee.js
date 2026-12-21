// 36차-1 「불씨가 떠난 갱도 마을」: Barka in Harven -> mines side shaft -> Stoneknee -> cold spring cave hearth -> back to Barka
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  const talk = async (id) => { await D((id) => { const e = __dbg.World.ents.find(e => e.id === id); const h = __dbg.World.hero; h.x = e.x - 40; h.y = e.y - h.h; }, id); await t.wait(200); await t.key('up'); for (let i = 0; i < 16; i++) { await t.wait(150); await t.key('ok'); } await t.skip(400); };
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1, ember1: 1, ember2: 1, confess: 1 }); d.P.lv = 16; d.World.hero = null; d.World.load('village', 'R'); });
  await t.wait(900);
  console.log('barka in village', await D(() => !!__dbg.World.ents.find(e => e.id === 'barka' && __dbg.World.vis(e))));
  await talk('barka'); console.log('stoneQ', await D(() => __dbg.P.flags.stoneQ));
  await D(() => { __dbg.World.hero = null; __dbg.World.load('mines1', 'D'); }); await t.wait(800);
  console.log('mine door', await D(() => !!__dbg.World.ents.find(e => e.type === 'door' && e.to[0] === 'stoneknee' && __dbg.World.vis(e))));
  await D(() => { __dbg.World.hero = null; __dbg.World.load('stoneknee', 'D'); }); await t.wait(800);
  await D(() => { __dbg.World.hero.x = 14 * 32; }); await t.hold('right', 600); await t.skip(400); await t.wait(300);
  console.log('stoneVil', await D(() => __dbg.P.flags.stoneVil)); await t.shot('sk_village');
  await D(() => { __dbg.World.hero = null; __dbg.World.load('hotcave', 'L'); }); await t.wait(800); await t.shot('sk_cave');
  await talk('skHearth'); console.log('hearth', await D(() => __dbg.P.flags.stoneHearth));
  await t.shot('sk_hearth');
  await D(() => { __dbg.World.hero = null; __dbg.World.load('stoneknee', 'R'); }); await t.wait(800);
  await talk('skbarka'); await t.skip(600);
  console.log('final', await D(() => [__dbg.P.flags.stoneDone, __dbg.P.owned.stonepouch || 0, __dbg.P.flags.stoneVil].join(' ')));
  await t.wait(1200); await t.shot('sk_warm');
};
