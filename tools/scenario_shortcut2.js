// 지름길 문 with company: the three refugees come through with Rian
module.exports = async (t) => { await t.wait(600); const D = (f, a) => t.ev(f, a), ok = (n, c, x) => console.log((c ? 'ok   ' : 'BAD  ') + n, x === undefined ? '' : JSON.stringify(x));
  await D(() => localStorage.clear()); await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  for (const id of ['plains', 'forest']) {
    await D(id => { const d = __dbg, W = d.World; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1, ember1: 1, shrineDone: 1, escortQ: 1, ['sc_' + id]: 1 }); d.P.lv = 20; window.__noHorde = 1; W.hero = null; W.load(id, 'L'); W.mons.length = 0; const h = W.hero, s = tShort[id].deep; h.x = s.x - h.w / 2; h.y = s.y - h.h; h.inv = 99; }, id);
    await t.wait(1500); for (const side of ['near', 'deep']) {
      await t.skip(4); await D(() => { __dbg.World.mons.length = 0; }); await t.key('up', 60); await t.wait(1500);
      const s = await D(([id, side]) => { const W = __dbg.World, h = W.hero, S = tShort[id][side], r = W.allies.filter(a => a.kind === 'refugee'); return { hero: Math.abs(h.x + h.w / 2 - S.x) < 60, n: r.length, ok: r.every(a => Math.abs(a.x - S.x) < 260 && Math.abs(a.y + a.h - S.y) < 100 && !a.down), at: r.map(a => [Math.round(a.x - S.x), Math.round(a.y + a.h - S.y)]) }; }, [id, side]);
      ok(id + ' to ' + side + ': all three came', s.hero && s.n === 3 && s.ok, s); if (side === 'near') await t.shot(id);
    }
  }
};
