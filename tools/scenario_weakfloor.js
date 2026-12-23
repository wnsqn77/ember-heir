// 「무너지는 바닥」: four cracked floors over an open room; an ordinary landing leaves them, a slam or the quake skill drops them; those on it fall, those below are hit once, Rian is unhurt; whole again on re-entry
module.exports = async (t) => { await t.wait(600); const D = (f, a) => t.ev(f, a), ok = (n, c, x) => console.log((c ? 'ok   ' : 'BAD  ') + n, c || x === undefined ? '' : JSON.stringify(x));
  await D(() => localStorage.clear()); await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg, P = d.P; Object.assign(P.flags, { stolen: 1, intro: 1, igni: 1, ember1: 1, ember2: 1, gateMine: 1, chSeen: {} }); P.lv = 14; Object.assign(P.base, { hp: 9000, mp: 999 }); P.hp = 9000; P.mp = 999; P.skills.spikes = 1; P.skills.quake = 1; P.keys[0] = 'spikes'; P.keys[1] = 'quake'; });
  const go = id => D(id => { const W = __dbg.World; W.hero = null; W.load(id, 'L'); W.mons = []; window.__put = (k, x, y) => { const m = __dbg.spawnMon(k, x, y); m.d = Object.assign({}, m.d, { spd: 0, aggro: 0, atk: 0 }); m.hp = m.max = 9999; m.spawnT = 0; m.elite = null; m.respawn = false; return m; }; return tWeak().map(f => { let k = f.y1 + 1; while (!/[#=]/.test(W.tileAt(f.x0 + 1, k)) && k < W.h) k++; let solid = 1; for (let x = f.x0; x <= f.x1; x++) for (let y = f.y0; y <= f.y1; y++) if (W.tileAt(x, y) !== '#') solid = 0; let flat = 1; for (let x = f.x0; x <= f.x1; x++) if (W.tileAt(x, f.y0 - 1) !== '.') flat = 0; const low = W.ents.filter(e => Math.abs(e.y - f.y0 * 32) < 8 && e.x > f.x0 * 32 && e.x < (f.x1 + 1) * 32).length; return { x0: f.x0, y0: f.y0, y1: f.y1, solid, flat, room: k - f.y1 - 1, fy: k, ents: low }; }); }, id);
  const all = {}; for (const id of ['mines1', 'mines2']) { all[id] = await go(id); ok(id + ' two floors over open rooms, nothing standing on them', all[id].length === 2 && all[id].every(f => f.solid && f.flat && f.room >= 3 && !f.ents), all[id]); }
  for (const [id, i] of [['mines1', 0], ['mines1', 1], ['mines2', 0], ['mines2', 1]]) {
    await go(id); const F = all[id][i];
    await D(F => { const h = __dbg.World.hero; h.x = (F.x0 - 1.6) * 32; h.y = F.y0 * 32 - h.h; h.face = 1; h.inv = 0; window.__m = __put('dog', h.x + 70, F.y0 * 32); window.__low = __put('dog', (F.x0 + 2) * 32, F.fy * 32); }, F); await t.wait(700); if (!i) await t.shot(id + '_whole');
    if (id === 'mines1' && !i) { // launched and let fall: nothing breaks
      await t.key('s1', 60); await t.wait(1500); ok('an ordinary landing leaves it', await D(i => tWeak()[i].st, i) === 0); await D(F => { __m.x = (F.x0 - 1.6) * 32 + 60; }, F); await t.wait(1500); }
    await D(() => { __dbg.P.mp = 999; const c = __low.hp; window.__hp = [c, __dbg.P.hp]; window.__iv = setInterval(() => { const m = __m; if (m.jug && !m.jug.slam && m.vy > 40) __dbg.dmgMon(m, { pw: 1, el: 'fire', x: m.x, fixed: 5, t: 0 }); }, 12); }); await t.wait(100); await t.key('s1', 60);
    for (let k = 0; k < 60 && !(await D(i => tWeak()[i].st, i)); k++) { if (k === 12 && !i) await t.shot(id + '_dots'); await t.wait(40); } if (!i) await t.shot(id + '_break'); await t.wait(1500); if (!i) await t.shot(id + '_after');
    const r = await D(i => { clearInterval(__iv); const f = tWeak()[i], h = __dbg.World.hero; return { st: f.st, n: f.n, my: (__m.y + __m.h) / 32, low: __hp[0] - __low.hp, hero: __dbg.P.hp >= __hp[1] }; }, i);
    ok(`${id} ${i} slammed through`, r.st === 2 && r.my > F.y1 + 1 && r.low > 0 && r.n === 2, r); ok(`${id} ${i} Rian unhurt`, r.hero, r);
  }
  const again = await go('mines2'); ok('whole again on the way back', again.every(f => f.solid));
  await D(F => { const h = __dbg.World.hero; h.x = (F.x0 + 1) * 32; h.y = F.y0 * 32 - h.h; __dbg.P.mp = 999; h.heat = 100; }, again[1]); await t.wait(400); await t.key('s2', 60); await t.wait(1800);
  const q = await D(() => [tWeak()[1].st, (__dbg.World.hero.y + __dbg.World.hero.h) / 32]); ok('the quake skill does it too and Rian drops', q[0] === 2 && q[1] > again[1].y1 + 1, q);
};
