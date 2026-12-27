// REQ-ART-033~043 in the game: each person wears their own drawing at the right height, the things change with the story, keepsakes and Greta have their pictures, the smith still hammers and the refugees still crouch
module.exports = async (t) => { await t.wait(600); const D = (f, a) => t.ev(f, a), ok = (n, c, x) => console.log((c ? 'ok   ' : 'BAD  ') + n, x === undefined ? '' : JSON.stringify(x));
  await D(() => localStorage.clear()); await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1, proBraz: 1 }); d.P.lv = 16; Object.assign(d.P.base, { hp: 5000 }); d.P.hp = 5000; });
  const go = async (id, x, fl, shot) => { await D(([id, x, fl]) => { const W = __dbg.World; Object.assign(__dbg.P.flags, fl); W.hero = null; W.load(id, 'L'); W.mons.length = 0; const h = W.hero; h.x = x * 32; h.y = 64; let y = 2; while (y < W.h - 1 && !solidT(x, y)) y++; h.y = y * 32 - 64; h.inv = 99; W.cam.x = W.camTarget().x; W.cam.y = W.camTarget().y; }, [id, x, fl]); await t.wait(700); if (shot) await t.shot(shot); };
  const look = n => D(n => { const e = __dbg.World.ents.find(e => e.name === n && (!e.cond || e.cond())); return e ? [e.look, tFit.look[e.look].k || tFit.look[e.look].mon, tFit.folk(e.look)] : null; }, n);
  await go('village', 30, {}); let g = await look('그레타 할머니'); if (g) { const x = await D(() => __dbg.World.ents.find(e => e.name === '그레타 할머니').x / 32 | 0); await go('village', x + 2, {}, 'greta'); } ok('Greta', g && g[1] === 'fk_greta' && g[2] > 58 && g[2] < 74, g);
await go('village', await D(() => (__dbg.World.ents.find(e => e.id === 'bern').x / 32 | 0) - 3), {}); await t.wait(1400); ok('the smith still hammers', await D(() => __dbg.World.ents.find(e => e.id === 'bern').beat > 0));
  await go('stoneknee', 36, { ember1: 1, igniB: 1, stoneQ: 1, stoneVil: 1 }, 'knee_cold'); ok('Moa', (g = await look('모아')) && g[1] === 'fk_moa' && g[2] < 55, g); ok('Barka', (g = await look('바르카')) && g[1] === 'fk_barka', g);
  await go('hotcave', 99, {}, 'hearth_off'); await go('hotcave', 99, { stoneHearth: 1 }, 'hearth_on'); await go('stoneknee', 40, {}, 'knee_warm');
  await go('snow1', 22, { bkinQ: 2 }, 'yuna_sits'); ok('Yuna', (g = await look('유나')) && g[1] === 'fk_yuna', g); ok('Irma', (g = await look('이르마')) && g[1] === 'fk_irma' && g[2] > 62, g);
  await go('frostvale', 83, {}, 'grave_frost'); await go('frostvale', 83, { bkinGrave: 1 }, 'grave_melt');
  await go('plains', 48, {}, 'rune'); ok('Rune and the child', (g = await look('광부의 아내 루네')) && g[1] === 'fk_rune' && (g = await look('아이')) && g[2] < 52, g);
  await go('mines1', 104, { shQ: 1 }, 'bell_ice'); await go('mines1', 104, { ember2: 1 }, 'bell_open'); await go('mines1', 19, {}, 'crew'); ok('Heila', (g = await look('조장 헤일라')) && g[1] === 'fk_heila', g);
  const bat = await D(() => { const m = spawnMon('ashbat', 600, 200); return [m.d.sp.key, m.w, m.h]; }); ok('ash bat keeps its size', /^g[23]_ashbat$/.test(bat[0]) && bat[1] >= 30, bat);
};
