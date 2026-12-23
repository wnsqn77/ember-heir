// The last group of new pictures (REQ-ART-044~065, 080, 084~086): only the looks change. Hit boxes stay, borrowed fields come back, doors show open.
module.exports = async (t) => {
  await t.wait(900); const D = (f, a) => t.ev(f, a), ok = (n, c, v) => console.log((c ? 'ok ' : 'BAD ') + n + (c ? '' : ' ' + JSON.stringify(v)));
  await D(() => localStorage.clear()); await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg, P = d.P; Object.assign(P.flags, { stolen: 1, intro: 1, igni: 1, ember1: 1, ember2: 1, crabTip: 1, cruTip: 1, tch1: 1 }); P.lv = 40; Object.assign(P.base, { hp: 9000, mp: 9000 }); P.hp = P.mp = 9000; });
  const at = async (map, tx, ty) => { await D(([map, tx, ty]) => { const W = __dbg.World; W.hero = null; W.load(map, Object.keys(W.sps || {})[0] || 'start'); const h = W.hero; h.inv = 999; h.x = tx * 32; h.y = ty * 32 - h.h; }, [map, tx, ty]); await t.wait(250); };
  await at('plains', 28, 12);
  // hit boxes measured before the new looks went in (2026-12-24)
  const want = ['ghost:67x92', 'frostroot:34x67', 'seershade:34x74', 'fvshade:67x92', 'rootling:34x67', 'rootcore:101x201', 'cellroot:34x67', 'crucible:36x55', 'lavacrab:88x63', 'k4slime:40x42'];
  const got = await D(ids => ids.map(id => { const m = __dbg.spawnMon(id, 900, 300); return id + ':' + m.w + 'x' + m.h; }), want.map(s => s.split(':')[0]));
  ok('hit boxes as before', want.every((v, i) => v === got[i]), got);
  // drawing borrows fields of the crab and the porter and must give them back
  const back = await D(async () => { const W = __dbg.World, h = W.hero; W.mons.length = 0; const mk = (id, dx) => { const m = __dbg.spawnMon(id, h.x + dx, h.y + h.h); if (!W.mons.includes(m)) W.mons.push(m); m.spawnT = 0; m.stun = 9; return m; };
    const a = mk('lavacrab', 90), b = mk('crucible', 200); a.stoke = 3; b.spilt = 1; b.tipT = 0; const da = a.d, db = b.d; await new Promise(r => setTimeout(r, 200)); return [a.stoke, a.d === da, b.spilt, b.d === db]; });
  ok('borrowed fields come back', back.join() === '3,true,1,true', back); await t.shot('foes');
  // a fire column keeps its name for the rest of the game
  const col = await D(async () => { const W = __dbg.World; W.hits.length = 0; __dbg.SKILLS.volcano.cast(3); const L = []; for (let i = 0; i < 12; i++) { await new Promise(r => setTimeout(r, 60)); for (const o of W.hits) L.push(o.draw); } return [...new Set(L)]; });
  ok('fire column keeps its name', !col.includes('skpillar') && !col.includes('pillar2'), col); await t.shot('volcano');
  for (const id of ['flarecut', 'tether', 'storm', 'breath', 'dance', 'release', 'spikes', 'quake', 'magma', 'flamewall', 'spirit', 'golem']) { await D(id => { const W = __dbg.World; W.hits.length = 0; W.hero.castT = 0; __dbg.SKILLS[id].cast(3); }, id); await t.wait(180); }
  ok('summons stand by', await D(() => (__dbg.World.allies || []).map(a => a.kind).sort().join()) === 'golem,spirit', await D(() => (__dbg.World.allies || []).map(a => a.kind)));
  await at('forest', 25, 23); await t.shot('open_gate'); await at('home', 11, 8); await t.shot('home'); await at('village', 14, 11); await t.shot('coop');
  await D(() => __dbg.openMenu()); await t.wait(200); await t.shot('menu');
};
