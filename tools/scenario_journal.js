// 32차-1 스승의 견습 일지: Greta -> plains rock (dogs) -> forest brazier (wolves) -> temple column -> choice -> Elda
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  const okN = async (n, w = 180) => { for (let i = 0; i < n; i++) { await t.key('ok'); await t.wait(w); } };
  const kill = async () => { await D(() => { for (const m of __dbg.World.mons) if (m.alive) __dbg.killMon(m); }); await t.wait(2200); };
  const talk = async (find) => D((find) => { const d = __dbg, e = d.World.ents.find(new Function('o', 'return ' + find)); if (!e) return 'none'; d.World.hero.x = e.x - 30; d.World.hero.y = e.y + (e.h || 40) - d.World.hero.h - 2; d.World.hero.vy = 0; d.runScript(() => e.talk(e)); return 'ok ' + Math.round(e.x); }, find);
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1, ember1: 1, tombDone: 1, mainSeal: 1, ember2: 1, havenRaid: 1, doorDone: 1, confess: 1, diaryQ: 1, diaryDone: 1, proLamp: 1 }); d.P.lv = 16; Object.assign(d.P.base, { hp: 3000, mag: 250 }); d.P.hp = 3000; d.World.hero = null; d.World.load('village', 'R'); });
  await t.wait(800);
  console.log('greta', await talk("o.name==='그레타 할머니'")); await okN(6, 220); await t.skip(400);
  console.log('jrnQ', await D(() => __dbg.P.flags.jrnQ));
  for (const [map, id, fight] of [['plains', 'journal1', 1], ['forest', 'journal2', 1], ['temple', 'journal3', 0]]) {
    await D((map) => __dbg.World.load(map, 'L'), map); await t.wait(900);
    console.log(id, await talk(`o.id==='${id}'`)); await okN(3, 250); await t.wait(900);
    if (fight) { await okN(3, 250); await t.wait(1200); await t.shot(id); await kill(); await kill(); }
    await okN(4, 250); await t.skip(400);
    console.log(id + ' flag', await D((id) => __dbg.P.flags['jrn' + id.slice(-1)], id));
  }
  await D(() => __dbg.World.load('village', 'R')); await t.wait(900);
  console.log('greta2', await talk("o.name==='그레타 할머니'")); await okN(3, 220); await t.wait(600);
  await t.shot('journal_choice'); await okN(1, 300); await okN(4, 220); await t.skip(400);
  console.log('done', await D(() => [__dbg.P.flags.jrnDone, __dbg.P.flags.jrnGive, __dbg.P.inv.hipotion || 0].join()));
  await D(() => __dbg.World.load('temple', 'L')); await t.wait(900);
  console.log('elda', await talk("o.id==='eldaT'")); await okN(5, 220); await t.skip(400);
  console.log('jrnElda', await D(() => __dbg.P.flags.jrnElda));
};
