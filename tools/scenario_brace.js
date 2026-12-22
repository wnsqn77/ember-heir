// 51차-1 하루 늦은 버팀쇠: Bern → slips → (keeper) → braces → Bern → Heila; hidden before the raid and in an unopened state; short route without slips
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a), bad = [];
  const ok = (n, c, x) => { console.log((c ? 'ok   ' : 'BAD  ') + n, x === undefined ? '' : JSON.stringify(x)); if (!c) bad.push(n); };
  const flag = k => D(k => __dbg.P.flags[k], k);
  const go = async (m, set = {}) => { await D(([m, set]) => { Object.assign(__dbg.P.flags, set); __dbg.World.hero = null; __dbg.World.load(m, 'L'); }, [m, set]); await t.wait(500); await t.skip(120); };
  const seen = id => D(id => __dbg.World.ents.some(e => e.id === id && __dbg.World.vis(e)), id);
  const talk = async (id, shot, skip = true) => {
    const f = await D(id => { const W = __dbg.World, e = W.ents.find(e => e.id === id && W.vis(e)); if (!e) return false; W.mons = []; W.haz = []; const h = W.hero; h.x = e.x - 28; h.y = e.y - h.h - 1; h.vx = h.vy = 0; h.face = 1; return true; }, id);
    if (!f) { ok('found ' + id, false); return; }
    await t.wait(350); if (shot) await t.shot(shot); await t.key('up'); await t.wait(250); if (skip) await t.skip(200);
  };
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { __dbg.P.lv = 14; Object.assign(__dbg.P.base, { hp: 2000 }); });
  await go('forge1', { stolen: 1, intro: 1, ember1: 1, ember2: 1, gateMine: 1, bernMet: 1 });
  ok('hidden before the raid', !(await seen('fnTag1')));
  await go('village', { havenRaid: 1, shQ: 1, shDone: 1 }); await talk('bern', 'bern'); ok('asked', await flag('fnQ'));
  await go('forge1'); await talk('fnTag1', 'slip1'); await talk('fnTag2', 'slip2'); ok('slips', await flag('fnTag1') && await flag('fnTag2'));
  await go('forge2'); ok('braces wait for the keeper', !(await seen('fnBrace')));
  await go('forge2', { forgeDone: 1 }); await talk('fnBrace', 'braces'); ok('braces', await flag('fnBrace'));
  const g = await D(() => __dbg.P.gold);
  await go('village'); await talk('bern', null); await t.wait(1500); await t.skip(200); await t.shot('done');
  ok('done', await flag('fnDone')); ok('gold', await D(() => __dbg.P.gold) - g === 200); ok('ring', await D(() => (__dbg.P.owned.bracering || 0) === 1));
  await go('plains'); await talk('shp_heila', 'heila'); ok('heila', await flag('fnHeila'));
  // short route: braces first, nobody told, no slips
  await D(() => { for (const k of Object.keys(__dbg.P.flags)) if (/^fn/.test(k)) delete __dbg.P.flags[k]; });
  await go('forge2'); await talk('fnBrace'); await go('village'); await talk('bern'); await t.wait(1500); await t.skip(200); ok('short route', await flag('fnDone') && !(await flag('fnTag1')));
  await talk('bern', null, false); await t.wait(300); ok('forge menu is back', await D(() => { const m = __dbg.Game.top(); return m !== __dbg.WorldMode && !!m; })); await t.shot('forgemenu');
  console.log('bad', JSON.stringify(bad));
};
