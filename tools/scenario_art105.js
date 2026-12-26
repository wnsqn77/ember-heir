// REQ-ART-105~123 in the game: roadside things stand on flat clear ground, never on the wind bridge; moths over the snow; three plunge poses for both heroes; the obsidian chest
const MAPS = ['plains', 'forest', 'mines1', 'mines2', 'ashpath', 'lair', 'galebridge', 'snow1'], RE = /ember_post|warn_bell|ash_crystal|anvil_shrine|ember_bowl/;
module.exports = async (t) => { await t.wait(600); const D = (f, a) => t.ev(f, a), ok = (n, c, x) => console.log((c ? 'ok   ' : 'BAD  ') + n, c || x === undefined ? '' : JSON.stringify(x));
  await D(() => localStorage.clear()); await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { window.__noHorde = 1; const P = __dbg.P; Object.assign(P.flags, { stolen: 1, intro: 1, igni: 1, ember1: 1, ember2: 1, arrTip: 1, plungeTip: 1, chSeen: {} }); P.lv = 18; P.base.hp = 3000; P.hp = 3000; });
  let total = 0;
  for (const id of MAPS) {
    const r = await D(([id, re]) => { const W = __dbg.World; W.hero = null; W.load(id, 'L'); const R = new RegExp(re), L = (W.m.bigp || []).filter(p => R.test(p[0]));
      const bad = L.filter(([, x, y]) => { for (let i = -2; i <= 2; i++) if (!'#='.includes(W.tileAt(x + i, y + 1)) || W.tileAt(x + i, y) !== '.') return true; return false; }); return { n: L.length, bad, id: W.id }; }, [id, RE.source]);
    total += r.n; ok(id + ': ' + r.n + ' roadside things on flat clear ground', r.id === id && !r.bad.length, r);
    if (id === 'galebridge') ok('none on the wind bridge', r.n === 0, r);
    if (id === 'snow1') ok('moths over the snow', await D(() => tArt105.moths().length > 3));
    await t.wait(150); await t.skip(200);
  }
  ok('the roads have some', total >= 5, total);
  for (const who of ['rian', 'kael']) {
    await D(who => { if (who === 'kael') { Object.assign(__dbg.P, { hero: 'kael', cls: 'icemage', path: 'K', skills: { icebolt: 1 } }); __dbg.P.eq.wpn = 'kaelstaff'; } const W = __dbg.World; W.hero = null; W.load('village', 'L'); W.hero.x = 34 * 32; W.hero.y = 11 * 32 - W.hero.h; }, who); await t.wait(700); await t.skip(300);
    await D(() => { const h = __dbg.World.hero; h.y -= 220; h.vy = 0; h.onGround = false; }); await t.wait(40);
    const seen = D(() => new Promise(res => { const s = new Set(), t0 = performance.now(), f = () => { s.add(tArt105.pose()); if ((s.has(60) && s.has(61) && s.has(62)) || performance.now() - t0 > 5000) res([...s]); else requestAnimationFrame(f); }; f(); }));
    await D(() => { __dbg.pressKey('down'); __dbg.pressKey('atk'); }); await t.wait(50); await D(() => { __dbg.releaseKey('down'); __dbg.releaseKey('atk'); });
    const s = await seen; ok(who + ' hangs, falls and lands', [60, 61, 62].every(n => s.includes(n)), s); await t.shot('land_' + who);
  }
};
