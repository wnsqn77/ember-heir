// 봉화 길: rest at a campfire, then jump to a lit beacon and back to the village
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  const ok = async (n) => { for (let i = 0; i < n; i++) { await t.key('ok'); await t.wait(150); } };
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1, ember1: 1, ember2: 1, gateMine: 1, beaconQ: 1, beacon1: 1, beacon2: 1 }); d.P.lv = 14; d.World.hero = null; d.World.load('plains', 'L'); });
  await t.wait(700);
  console.log('sps', await D(() => Object.keys(__dbg.World.sps).join(',')));
  // rest at the plains campfire, pick 봉화 길 (option 1), then the first destination
  await D(() => { const d = __dbg, e = d.World.ents.find(o => o.type === 'save'); d.World.hero.x = e.x - 30; d.World.hero.y = e.y - 64; });
  await t.wait(300);
  await D(() => { const e = __dbg.World.ents.find(o => o.type === 'save'); __dbg.restSave(e); });
  await D(() => { const e = __dbg.World.ents.find(o => o.type === 'save'); window.__rs = e; });
  await t.wait(300); await t.shot('rest_menu');
  console.log('links', await D(() => JSON.stringify(__dbg.P.links)));
  await t.key('down'); await t.wait(150); await t.key('ok'); await t.wait(400); await t.shot('path_menu');
  // destinations exclude plains: [village, forest beacon]; pick forest beacon (down once)
  await t.key('down'); await t.wait(150); await t.key('ok'); await t.wait(2500);
  console.log('after1', await D(() => __dbg.World.id + ' x=' + Math.round(__dbg.World.hero.x / 32)));
  await t.shot('arrive');
  // talk to the lit forest beacon: 봉화 길 → village
  await D(() => { const e = __dbg.World.ents.find(o => o.id === 'beacon2'); __dbg.World.hero.x = e.x - 30; e.talk(); });
  await t.wait(300); await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(2500);
  console.log('after2', await D(() => __dbg.World.id + ' x=' + Math.round(__dbg.World.hero.x / 32)));
};
