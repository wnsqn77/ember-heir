// 「지름길 문」: eight maps, a door by the entrance and one in the deepest corner; shut from the entrance side, one hit from the deep side opens both for good
module.exports = async (t) => { await t.wait(600); const D = (f, a) => t.ev(f, a), ok = (n, c, x) => console.log((c ? 'ok   ' : 'BAD  ') + n, x === undefined ? '' : JSON.stringify(x));
  await D(() => localStorage.clear()); await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1, ember1: 1, shrineDone: 1 }); d.P.lv = 20; Object.assign(d.P.base, { hp: 9000 }); d.P.hp = 9000; window.__noHorde = 1; });
  const at = (id, side, off) => D(([id, side, off]) => { const W = __dbg.World; if (W.id !== id) { W.hero = null; W.load(id, 'L'); } W.mons.length = 0; const h = W.hero, s = tShort[id][side]; h.x = s.x + off - h.w / 2; h.y = s.y - h.h; h.vx = h.vy = 0; h.face = off < 0 ? 1 : -1; h.inv = 99; W.cam.x = W.camTarget().x; W.cam.y = W.camTarget().y; }, [id, side, off]);
  const near = (id, side) => D(([id, side]) => { const h = __dbg.World.hero, s = tShort[id][side]; return Math.abs(h.x + h.w / 2 - s.x) < 40 && Math.abs(h.y + h.h - s.y) < 40; }, [id, side]);
  for (const id of await D(() => Object.keys(tShort))) {
    const s = await D(id => { const S = tShort[id], out = {}; if (!S.near || !S.deep) return null; const W = __dbg.World; W.hero = null; W.load(id, 'L'); for (const k of ['near', 'deep']) { const p = S[k], o = W.ents.filter(e => e.scSide !== k && e.id !== undefined && Math.abs(e.x - p.x) < 60 && Math.abs(e.y - p.y) < 64 && (!e.cond || e.cond())).map(e => e.id); out[k] = [p.tx, p.ty, solidT(p.tx, p.ty + 1), !solidT(p.tx, p.ty) && !solidT(p.tx, p.ty - 1) && !solidT(p.tx, p.ty - 2), o]; } return out; }, id);
    ok(id + ' both doors stand on open ground', !!s && ['near', 'deep'].every(k => s[k][2] && s[k][3]), s); if (!s) continue;
    await at(id, 'near', 0); await t.wait(500); await t.shot(id + '_near_shut'); await t.key('atk', 60); await t.wait(500); ok(id + ' stays shut from the entrance side', !(await D(id => __dbg.P.flags['sc_' + id], id)));
    await t.key('up', 60); await t.wait(700); ok(id + ' says why', await D(() => __dbg.World.busy)); await t.skip(6); await t.wait(400); ok(id + ' did not move', await near(id, 'near'));
    await at(id, 'deep', -50); await t.wait(500); await t.shot(id + '_deep_shut'); await t.key('atk', 80); await t.wait(600); ok(id + ' one hit opens it', (await D(id => __dbg.P.flags['sc_' + id], id)) === 1); await t.shot(id + '_deep_open');
    await at(id, 'deep', 0); await t.wait(200); await t.key('up', 60); await t.wait(1300); ok(id + ' up to the entrance', await near(id, 'near')); await t.shot(id + '_near_open');
    await t.key('up', 60); await t.wait(1300); ok(id + ' and back down', await near(id, 'deep'));
  }
  ok('the hint was given once', (await D(() => __dbg.P.flags.scTip)) === 1);
};
