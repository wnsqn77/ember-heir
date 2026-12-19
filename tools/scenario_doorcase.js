// 17차-1 누가 문을 열었나: temple door -> Igni's question -> 3 clues -> wrong guess -> Bram -> Elda -> confession
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  const okN = async (n, w = 150) => { for (let i = 0; i < n; i++) { await t.key('ok'); await t.wait(w); } };
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1, ember1: 1, tombDone: 1, mainSeal: 1, gateMine: 1, ember2: 1, havenRaid: 1, tomPatrolDone: 1 }); d.P.lv = 14; d.World.hero = null; d.World.load('village', 'home'); });
  await t.wait(800);
  const talk = async (find, n, w) => { await D(([f]) => { const d = __dbg, e = d.World.ents.find(new Function('o', 'return ' + f)); d.World.hero.x = e.x - 40; d.runScript(() => (e.locked && f.includes('temple') ? e.locked() : e.talk())); }, [find]); await okN(n, w); };
  await talk("o.sp === 'temple'", 8);
  console.log('start', await D(() => [__dbg.P.flags.doorQ, __dbg.questList()[0][1]].join(' | ')));
  await talk("o.id === 'clueLock'", 8, 200); await t.shot('lock');
  await talk("o.name === '그레타 할머니'", 7, 200);
  await talk("o.name === '톰'", 10, 200); await t.wait(500);
  console.log('clues', await D(() => __dbg.questList()[0][1]));
  await talk("o.id === 'bram'", 0); await t.wait(600); await okN(1); await t.wait(600); await t.shot('choice1'); await okN(1); await t.wait(400); await okN(3, 250); // first choice (상인): wrong
  console.log('bram', await D(() => { const e = __dbg.World.ents.find(o => o.id === 'bram'); return e ? (e.x/32|0) + ' vis ' + __dbg.World.vis(e) : 'none'; }));
  console.log('wrong', await D(() => __dbg.P.flags.doorDone));
  await talk("o.id === 'bram'", 0); await t.wait(600); await okN(1); await t.wait(600); await t.key('down'); await t.wait(250); await t.shot('choice2'); await okN(1); await t.wait(300); await okN(16, 200); await t.wait(1500); await t.shot('elda'); await okN(30, 200); await t.wait(500);
  console.log('done', await D(() => [__dbg.P.flags.doorDone, __dbg.P.eq ? 1 : 0, __dbg.questList()[0][1]].join(' | ')));
  await D(() => { const d = __dbg, e = d.World.ents.find(o => o.sp === 'temple'); d.World.hero.x = e.x - 10; }); await t.wait(300); await t.key('up'); await t.wait(2500); await okN(30, 160);
  console.log('confess', await D(() => __dbg.World.id + ' confess ' + __dbg.P.flags.confess));
};
