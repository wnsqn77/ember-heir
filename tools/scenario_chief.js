// IDEAS 20차-3 수호자장: after the ending, Orin -> tower top -> boss with rune sentences -> set part + oath 5
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  const okN = async (n, w = 180) => { for (let i = 0; i < n; i++) { await t.key('ok'); await t.wait(w); } };
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1, proDone: 1, ember1: 1, ember2: 1, gateMine: 1, gateSnow: 1, ember3: 1, kaelDone: 1, ending: 1, runeQ: 1, runeMid: 1, seerDone: 1, runeDone: 1, towerTold: 1, towerDone: 1, towerOrin: 1, ct0: 1, ct1: 1, ct2: 1, ct3: 1, ct4: 1 }); d.P.lv = 30; Object.assign(d.P.base, { hp: 9000, mag: 260 }); d.P.hp = 9000; d.World.hero = null; d.World.load('village', 'start'); });
  await t.wait(800);
  const talkId = async (id, n) => { await D(([id]) => { const d = __dbg, e = d.World.ents.find(o => o.id === id); d.World.hero.x = e.x - 60; d.World.hero.y = e.y - d.World.hero.h; d.runScript(() => e.talk()); }, [id]); await t.wait(300); await okN(n, 200); };
  await talkId('orin', 6);
  console.log('told', await D(() => __dbg.P.flags.chiefTold + ' ' + JSON.stringify(__dbg.questList().slice(-1))));
  await D(() => { __dbg.runScript(() => __dbg.warpTo('chaintower', 'f5')); }); await t.wait(1500);
  await talkId('chief', 12); await t.wait(2500); await t.shot('fight_start');
  // let him speak a sentence and see the runes
  let seen = ''; for (let i = 0; i < 40 && !seen; i++) { await t.wait(250); seen = await D(() => { const m = __dbg.World.mons.find(o => o.id === 'wardenchief'); return m && m.runeSeq ? m.runeSeq.join('-') : ''; }); }
  console.log('seen', seen); await t.shot('sentence');
  console.log('seq', await D(() => { const m = __dbg.World.mons.find(o => o.id === 'wardenchief'); return m ? (m.runeSeq || []).join('-') + ' hp ' + m.hp + '/' + m.max : 'none'; }));
  // phase 2 and 3 sentences get longer
  await D(() => { const m = __dbg.World.mons.find(o => o.id === 'wardenchief'); m.hp = Math.round(m.max * 0.3); }); await t.wait(6000);
  console.log('seq3', await D(() => { const m = __dbg.World.mons.find(o => o.id === 'wardenchief'); return m ? 'phase ' + m.phase + ' ' + (m.runeSeq || []).join('-') : 'none'; })); await t.shot('phase3');
  await D(() => { for (const m of __dbg.World.mons) if (m.alive) __dbg.killMon(m); }); await t.wait(3500); await okN(30, 220); await t.wait(500);
  console.log('done', await D(() => __dbg.P.flags.chiefDone + ' chain_a ' + (__dbg.P.owned.chain_a || 0) + ' errsInHp ' + __dbg.P.hp + ' ' + JSON.stringify(__dbg.questList().slice(-1))));
};
