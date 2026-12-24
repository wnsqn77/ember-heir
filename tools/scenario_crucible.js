// 51차-3 도가니 짐꾼: front kill pours at Rian's side, back hit pours onto the pack, slow turn, both sides burn, edges, respawn, kill counts
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a), bad = [];
  const ok = (n, c, x) => { console.log((c ? 'ok   ' : 'BAD  ') + n, x === undefined ? '' : JSON.stringify(x)); if (!c) bad.push(n); };
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1, ember1: 1, ember2: 1, gateMine: 1 }); d.P.lv = 14; d.P.hp = d.stats().hp; });
  const go = async () => { await D(() => { const W = __dbg.World; W.hero = null; W.load('forge1', 'L'); }); await t.wait(400); };
  // keep only the porter (and, if asked, the miner) and stand the hero dx from him
  const set = (dx, face, mate) => D(([dx, face, mate]) => {
    const W = __dbg.World, m = W.mons.filter(o => o.id === 'crucible')[1], k = W.mons.find(o => o.id === 'kobold');
    W.mons = mate ? [m, k] : [m]; m.x = 52 * 32; m.face = face; m.vx = 0; m.turnT = 0; m.lgCD = 9;
    if (mate) { k.x = m.x + face * 60; k.stun = 9; }
    const h = W.hero; h.x = m.x + dx; h.y = 13 * 32 - h.h; h.vy = 0; h.face = -Math.sign(dx); W.cam.x = h.x - 640; h.inv = 0;
  }, [dx, face, mate]);
  const hit = pw => D(pw => { const W = __dbg.World; __dbg.dmgMon(W.mons[0], pw ? { x: W.hero.x, fixed: pw, el: 'fire' } : { x: W.hero.x, fixed: 5, el: 'fire' }); }, pw);
  const pool = () => D(() => { const o = __dbg.World.haz.find(z => z.draw === 'molten'), m = __dbg.World.mons[0]; return o ? { a: Math.round(o.x / 32), b: Math.round((o.x + o.w) / 32), m: Math.round((m.x + m.w / 2) / 32 * 10) / 10 } : null; });
  await go(); ok('two porters', await D(() => __dbg.World.mons.filter(m => m.id === 'crucible').length) === 2);
  await set(110, 1); await t.wait(60); await t.shot('carry'); await hit(5); await t.wait(100); ok('front hit keeps the load', !(await D(() => __dbg.World.mons[0].spilt)));
  const kb = await D(() => __dbg.P.kills.kobold || 0);
  await hit(9999); await t.wait(150); ok('0.4 s of warning first', !(await pool()) && await D(() => __dbg.World.warns.length > 0)); await t.wait(450); for (let i = 0; i < 20 && !(await pool()); i++) await t.wait(100); // a busy machine runs the game clock slower
  let p = await pool(); ok('front kill pours toward Rian', p && p.b > p.a && p.a >= Math.floor(p.m) , p); await t.shot('front');
  ok('counts as a miner', await D(() => __dbg.P.kills.kobold) === kb + 1 && await D(() => __dbg.P.kills.crucible) === 1);
  const hp0 = await D(() => { const o = __dbg.World.haz.find(z => z.draw === 'molten'), h = __dbg.World.hero; h.x = o.x + 10; h.inv = 0; h.vx = 0; return __dbg.P.hp; });
  await t.wait(250); ok('burns Rian', await D(() => __dbg.P.hp) < hp0, [hp0, await D(() => __dbg.P.hp)]);
  await t.wait(2600); ok('puddle gone', !(await pool()));
  await go(); await set(-90, 1, true); const f = await D(() => __dbg.World.mons[1].hp); await t.wait(30); await hit(5); await t.wait(60); await t.shot('tip'); await t.wait(450);
  p = await pool(); ok('back hit pours forward', p && p.a >= Math.floor(p.m), p); ok('porter lives, load gone', await D(() => __dbg.World.mons[0].alive && __dbg.World.mons[0].spilt === 1)); await t.wait(500); await t.shot('back');
  ok('burns the miner in front', await D(() => __dbg.World.mons[1].hp) < f, [f, await D(() => __dbg.World.mons[1].hp)]);
  await go(); await set(-120, 1); await t.wait(250); const a = await D(() => __dbg.World.mons[0].face); await t.wait(900); const b = await D(() => __dbg.World.mons[0].face); ok('turns slowly', a === 1 && b === -1, [a, b]);
  // edge of the floor at x=45 (lava to the left): the puddle must stop there
  await D(() => { const m = __dbg.World.mons[0]; m.x = 46 * 32; m.face = -1; m.turnT = 0; __dbg.P.hp = __dbg.stats().hp; __dbg.World.hero.inv = 99; /* over the lava: a hero already burnt would fall here and stop the world */ __dbg.World.hero.x = 43.5 * 32; __dbg.World.hero.y = 200; }); await hit(9999); console.log('edge', JSON.stringify(await D(() => { const m = __dbg.World.mons[0]; return { spilt: m.spilt, alive: m.alive, hp: m.hp, x: m.x / 32, w: __dbg.World.warns.map(w => [w.x / 32, w.w / 32]) }; }))); p = null; for (let i = 0; i < 50 && !p; i++) { await t.wait(60); p = await pool(); } ok('stops at the edge', p && p.a >= 45, p);
  await D(() => { const m = __dbg.World.mons[0], h = __dbg.World.hero; h.inv = 99; h.x = m.sx > 700 ? m.sx - 420 : m.sx + 420; /* nothing comes back within 200 px of the hero */ m.elite = null; m.respawn = true; /* one picked at random as elite never comes back, by design (07d) */ m.deadT = 31; }); const back = () => D(() => { const m = __dbg.World.mons[0]; return m.alive && !m.spilt; }); for (let i = 0; i < 40 && !(await back()); i++) await t.wait(100); ok('comes back loaded', await back());
  ok('hint once', await D(() => __dbg.P.flags.cruTip) === 1);
  console.log('bad', JSON.stringify(bad));
};
