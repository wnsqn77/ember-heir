// The second Kael fight at the citadel gate: it starts, he holds his own arm (1.5x), beaten he joins; losing lets you try again; old saves are left alone
module.exports = async t => {
  const D = (f, a) => t.ev(f, a), ok = (n, c, x) => console.log((c ? 'ok   ' : 'BAD  ') + n + (x === undefined ? '' : ' ' + JSON.stringify(x)));
  await t.wait(500); await D(() => localStorage.clear()); await t.key('ok'); await t.wait(300); await t.key('ok'); await t.wait(300); await t.skip(300);
  const base = { stolen: 1, intro: 1, igni: 1, ember1: 1, ember2: 1, ember3: 1, confess: 1, gateMine: 1, gateSnow: 1, gateCit: 1, archiveDone: 1, frostDone: 1, citSigil: 1, kaelRival: 1, eldaLeft: 1 };
  const go = async (fl, hp) => { await D(([f, hp]) => { const d = __dbg; Object.assign(d.P.flags, { kaelAlly: 0, kaelGate2: 0 }, f); d.P.lv = 22; Object.assign(d.P.base, { hp: 900, mag: 90, def: 40, res: 40 }); d.P.hp = hp; d.World.allies = []; d.Game.stack = [d.Game.stack[0]]; d.World.hero = null; d.World.load('snow2', 'G'); }, [Object.assign({}, base, fl), hp]); await t.wait(500); };
  const enter = async () => { await t.key('up'); await t.skip(60); await t.wait(500); if (await D(() => __dbg.World.id) !== 'citadel1') { await t.key('up'); await t.wait(700); } };
  const foe = () => D(() => { const m = __dbg.World.mons.find(m => m.alive && m.boss); return m ? { id: m.id || m.d.boss, name: m.d.name, hp: m.hp, max: m.max, hold: !!m.holdT } : null; });
  await go({}, 900); await enter(); ok('inside the citadel', await D(() => __dbg.World.id) === 'citadel1');
  await t.shot('talk'); for (let i = 0; i < 12 && !await D(() => !!__dbg.World.fight); i++) await t.skip(60);
  let f = await foe(); ok('Kael fights again', f && f.name === '심장에 묶인 카엘', f);
  await t.wait(1500); await t.shot('fight1');
  let held = 0; for (let i = 0; i < 60 && !held; i++) { await D(() => { __dbg.World.hero.inv = 9; __dbg.P.hp = 900; }); await t.wait(250); held = await D(() => { const m = __dbg.World.mons.find(m => m.alive && m.boss); return m && m.holdN ? 1 : 0; }); }
  ok('he holds his own arm', !!held); await t.wait(200); await t.shot('hold');
  const ar = await D(() => { const W = __dbg.World; return [W.arena, W.hero.x]; }); ok('inside the arena', ar[0] && ar[1] >= ar[0][0] && ar[1] < ar[0][1], ar);
  // lose once
  await D(() => { __dbg.World.hero.inv = 0; __dbg.P.hp = 1; __dbg.P.base.def = 0; }); let dead = 0; for (let i = 0; i < 60 && !dead; i++) { await t.wait(250); dead = await D(() => __dbg.P.hp <= 0 || !!__dbg.World.hero && !!__dbg.World.hero.dead); }
  ok('he can be lost to', !!dead); await t.skip(200); await t.wait(1500); ok('losing keeps the fight open', await D(() => !__dbg.P.flags.kaelGate2 && !__dbg.P.flags.kaelAlly));
  // win
  await go({}, 900); await enter(); for (let i = 0; i < 12 && !await D(() => !!__dbg.World.fight); i++) await t.skip(60);
  for (let i = 0; i < 40 && await D(() => !!__dbg.World.fight); i++) { await D(() => { __dbg.World.hero.inv = 9; const m = __dbg.World.mons.find(m => m.alive && m.boss); if (m) m.hp = Math.max(1, m.hp - m.max * 0.2); }); await t.key('atk', 120); await t.wait(250); const m = await foe(); if (m && m.hp <= 1) await D(() => { const m = __dbg.World.mons.find(m => m.alive && m.boss), h = __dbg.World.hero; h.x = m.x - 50; h.y = m.y; h.face = 1; }); }
  await t.wait(1500); await t.shot('after'); for (let i = 0; i < 20 && !await D(() => __dbg.P.flags.kaelAlly); i++) await t.skip(60);
  ok('beaten, he joins', await D(() => __dbg.P.flags.kaelGate2 === 1 && !!__dbg.P.flags.kaelAlly && (__dbg.World.allies || []).some(a => a.kind === 'kael'))); await t.wait(500); await t.shot('joined');
  // a save where he already joined
  await go({ kaelAlly: 1 }, 900); await enter(); await t.wait(900); ok('old save: no second fight', await D(() => !__dbg.World.fight && !__dbg.World.busy));
};
