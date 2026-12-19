// IDEAS 20차-4 「다섯 사슬의 탑」: Orin -> tower door -> 5 pedestal doors (one wrong order) -> top -> Orin
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  const okN = async (n, w = 180) => { for (let i = 0; i < n; i++) { await t.key('ok'); await t.wait(w); } };
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1, proDone: 1, ember1: 1, ember2: 1, gateMine: 1, gateSnow: 1, ember3: 1, runeQ: 1, runeMid: 1, seerDone: 1, runeDone: 1, rs1: 1, rs2: 1, rs3: 1 }); d.P.lv = 22; Object.assign(d.P.base, { hp: 6000, mag: 300 }); d.P.hp = 6000; Object.assign(d.P.inv, { rune_hwa: 1, rune_hoe: 2, rune_myeong: 2 }); d.World.hero = null; d.World.load('village', 'start'); });
  await t.wait(800);
  const talkId = async (id, n) => { await D(([id]) => { const d = __dbg, e = d.World.ents.find(o => o.id === id); d.World.hero.x = e.x - 40; d.World.hero.y = e.y - d.World.hero.h; d.runScript(() => e.talk()); }, [id]); await t.wait(300); await okN(n, 200); };
  await talkId('orin', 12);
  console.log('told', await D(() => __dbg.P.flags.towerTold + ' ' + JSON.stringify(__dbg.questList().slice(-1))));
  await D(() => { const d = __dbg; d.World.hero = null; d.World.load('snow2', 'start'); }); await t.wait(700);
  console.log('door', await D(() => { const e = __dbg.World.ents.find(o => o.sp === 'ctIn'); return e ? (e.x / 32 | 0) + ',' + (e.y / 32 | 0) : 'none'; }));
  await D(() => { __dbg.runScript(() => __dbg.warpTo('chaintower', 'D')); }); await t.wait(1500); await t.shot('floor1');
  const keys = { rune_hwa: 0, rune_hoe: 1, rune_myeong: 2 };
  const SEQ = [['rune_hwa', 'rune_hoe', 'rune_myeong'], ['rune_myeong', 'rune_myeong', 'rune_hwa'], ['rune_hoe', 'rune_hwa', 'rune_hoe'], ['rune_myeong', 'rune_hoe', 'rune_hwa'], ['rune_hwa', 'rune_myeong', 'rune_myeong']];
  const pedestal = async (k, seq) => {
    await D(([k]) => { const d = __dbg, e = d.World.ents.find(o => o.id === 'ctped' + k); for (const m of d.World.mons) m.alive = false; d.World.hero.x = e.x - 40; d.World.hero.y = e.y - d.World.hero.h; d.runScript(() => e.talk()); }, [k]);
    await t.wait(300); await okN(2, 200); await t.wait(200);
    for (const r of seq) { for (let i = 0; i < keys[r]; i++) { await t.key('down'); await t.wait(90); } await t.key('ok'); await t.wait(300); }
    await t.wait(400);
  };
  // wrong order on floor 1 first: a statue wakes
  await pedestal(0, ['rune_hoe', 'rune_hwa', 'rune_myeong']); await okN(2, 200); await t.wait(1200); await t.shot('wrong');
  await D(() => { for (const m of __dbg.World.mons) if (m.alive) __dbg.killMon(m); }); await t.wait(1500); await okN(2, 200);
  for (let k = 0; k < 5; k++) {
    await pedestal(k, SEQ[k]); await okN(3, 200); await t.wait(300);
    // go through the up door
    await D(([k]) => { const d = __dbg, e = d.World.ents.find(o => o.sp === 'u' + k); d.World.hero.x = e.x - 11; d.World.hero.y = e.y - d.World.hero.h; }, [k]);
    await t.key('up'); await t.wait(1400);
    if (k === 2) await t.shot('floor4');
  }
  console.log('ct', await D(() => [0, 1, 2, 3, 4].map(i => __dbg.P.flags['ct' + i] || 0).join() + ' heroY ' + (__dbg.World.hero.y / 32 | 0)));
  await talkId('chief', 26); await t.shot('top');
  console.log('top', await D(() => __dbg.P.flags.towerDone + ' gen ' + Object.keys(__dbg.P.gen).length));
  await D(() => { const d = __dbg; d.World.hero = null; d.World.load('village', 'start'); }); await t.wait(700);
  await talkId('orin', 16);
  console.log('orin', await D(() => __dbg.P.flags.towerOrin + ' ' + JSON.stringify(__dbg.questList().slice(-1))));
};
