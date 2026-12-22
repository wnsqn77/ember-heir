// 49차-2 「갈래 어울림」: each pair on/off, and that damage numbers stay the same
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a), bad = [];
  const ok = (n, c, x) => { console.log((c ? 'ok   ' : 'BAD  ') + n, x === undefined ? '' : JSON.stringify(x)); if (!c) bad.push(n); };
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg, P = d.P; Object.assign(P.flags, { stolen: 1, intro: 1, igni: 1 }); P.lv = 20; Object.assign(P.base, { hp: 3000, mp: 900 }); P.skills = { firebolt: 1 };
    ['str', 'int', 'spi', 'end'].forEach((a, i) => ['str', 'int', 'spi', 'end'].slice(i + 1).forEach(b => { d.EQUIP['_' + a + b] = { slot: 'wpn', name: a + b, look: 'staff', [a]: 6, [b]: 6 }; }));
    d.EQUIP._none = { slot: 'wpn', name: 'none', look: 'staff' }; d.World.hero = null; d.World.load('plains', 'L'); });
  await t.wait(500); await t.skip(40);
  // fresh ground: hero at tile 10, dummies where asked; skills with fixed ranks but attributes only from the weapon
  const set = (w, mons) => D(([w, mons]) => { const d = __dbg, W = d.World, h = W.hero, P = d.P;
    P.eq.wpn = w; P.skills = { firebolt: 1, scorch: 1, spirit: 1, golem: 1, flameblade: 1, magma: 1 }; P.hp = 3000; P.mp = 900; h.cd = {}; h.heat = 0; h.castT = 0; h.x = 320; h.vx = h.vy = 0; h.kb = 0; h.inv = 0; h.face = 1;
    W.mons = []; W.haz = []; W.hits = []; W.allies = []; W.pairMark = W.pairFoe = null; W.toasts = [];
    for (const x of mons) { const m = d.spawnMon('slime', 320 + x, 11 * 32, { respawn: false }); m.hp = m.max = 90000; m.stun = 99; } }, [w, mons]);
  const cast = id => D(id => { const h = __dbg.World.hero; h.cd = {}; h.castT = 0; h.face = 1; __dbg.P.mp = 900; tryCast(id); }, id);
  for (const [w, want] of [['_intspi', 1], ['_none', 0]]) { // 1: spirits follow the scorch mark, not the nearest enemy
    await set(w, [-60, 200]); await cast('scorch'); await t.wait(700);
    const m = await D(() => { const k = __dbg.World.pairMark; return k ? __dbg.World.mons.indexOf(k.m) : -1; });
    await D(() => { __dbg.World.mons.forEach(m => { m.hp = 90000; m.burn = null; }); }); await cast('spirit'); await t.wait(2200);
    const hp = await D(() => __dbg.World.mons.map(m => 90000 - m.hp));
    ok('가리킨 불 ' + w, want ? m === 1 && hp[1] > 0 && hp[0] === 0 : m === -1 && hp[0] > 0, [m, hp]);
  }
  for (const [w, want] of [['_strend', 1], ['_none', 0]]) { // 2: no knockback on own lava
    await set(w, []); await D(() => { const W = __dbg.World, h = W.hero; W.hits.push({ x: h.x + 11, y: h.y + h.h - 14, w: 170, h: 28, t: 0, life: 4, pw: 0, noDmg: 1, vx: 0, vy: 0, pierce: 99, hitSet: new Map(), draw: 'lavapool', heat: 0 }); });
    const vx = await D(() => { hurtHero(10, 'phys', null); return __dbg.World.hero.vx; }); ok('뿌리박은 칼 ' + w, want ? vx === 0 : vx !== 0, vx);
    if (want) await t.shot('lava');
  }
  for (const [w, want] of [['_strspi', 1], ['_none', 0]]) { // 3: third blade → golem charge
    await set(w, [260]); await cast('golem'); await t.wait(900); await D(() => { const a = __dbg.World.allies[0]; a.x = 380; a.atkT = 9; });
    for (let i = 0; i < 3; i++) { await cast('flameblade'); await t.wait(120); }
    ok('셋째 칼의 어깨 ' + w, !!(await D(() => __dbg.World.allies[0].rushT !== undefined)) === !!want); await t.shot('rush' + w);
  }
  for (const [w, want] of [['_intend', 3], ['_none', 0]]) { // 4: heat on own lava
    await set(w, []); const heat = await D(() => { const W = __dbg.World, h = W.hero; W.hits.push({ x: h.x + 11, y: h.y + h.h - 14, w: 170, h: 28, t: 0, life: 4, pw: 0, noDmg: 1, vx: 0, vy: 0, pierce: 99, hitSet: new Map(), draw: 'lavapool', heat: 0 }); tryCast('scorch'); return h.heat; });
    ok('끓는 땅의 불 ' + w, heat === want, heat);
  }
  for (const [w, want] of [['_strint', 1], ['_none', 0]]) { // 5: blade wave tilts
    await set(w, [200]); const vy = await D(() => { const W = __dbg.World; W.mons[0].y -= 90; tryCast('flameblade'); return W.hits.filter(o => o.draw === 'crescent').map(o => o.vy)[0]; }); ok('칼끝의 눈 ' + w, want ? vy < -20 : vy === 0, vy);
  }
  for (const [w, want] of [['_spiend', 1], ['_none', 0]]) { // 6: golem turns to whoever hit Rian
    await set(w, [80, 330]); await cast('golem'); await t.wait(900);
    const f = await D(() => { const W = __dbg.World, a = W.allies[0]; a.x = 370; hurtHero(5, 'phys', W.mons[1]); return true; }); await t.wait(500);
    const x = await D(() => { const W = __dbg.World, a = W.allies[0]; return Math.round(a.x); }); ok('지켜 주는 돌 ' + w, want ? x > 410 : x < 400, x);
  }
  await set('_spiend', [-80, 300]); ok('쏜 적 찾기', await D(() => { const W = __dbg.World; hurtHero(5, 'mag', { x: W.hero.x, w: 8, vx: -200 }, {}); return W.pairFoe && W.mons.indexOf(W.pairFoe.m); }) === 1);
  // unchanged numbers: the attribute % is the only multiplier
  console.log('mul', await D(() => { __dbg.P.eq.wpn = '_strint'; return [__dbg.treeMul('C'), __dbg.treeMul('A')]; }));
  // first-time notice + status screen
  await set('_strint', []); await D(() => { const P = __dbg.P; P.flags.pairSeen = 0; }); await t.wait(1500); await t.shot('notice');
  ok('notice', await D(() => __dbg.P.flags.pairSeen) > 0);
  await D(() => { const P = __dbg.P; __dbg.EQUIP._all = { slot: 'wpn', name: '시험', look: 'staff', str: 6, int: 6, spi: 6, end: 6 }; P.eq.wpn = '_all'; });
  await t.key('menu'); await t.wait(300); await t.key('ok'); await t.wait(400); await t.shot('status_all');
  await D(() => { __dbg.P.eq.wpn = 'staff0'; }); await t.wait(200); await t.shot('status_none');
  console.log('bad', JSON.stringify(bad));
};
