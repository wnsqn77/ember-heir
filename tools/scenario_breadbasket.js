// 50차-1 시린의 빵 바구니. PART=1: the full road (defector → 3 cells → Sirin → defector). PART=3: the new lines before the Sirin fight. PART=2: a save past Sirin, and a save where it must stay away
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a), part = +process.env.PART || 0, bad = [];
  const ok = (n, c, x) => { console.log((c ? 'ok   ' : 'BAD  ') + n, x === undefined ? '' : JSON.stringify(x)); if (!c) bad.push(n); };
  const flag = k => D(k => __dbg.P.flags[k], k);
  const go = async (m, set = {}) => { await D(([m, set]) => { Object.assign(__dbg.P.flags, set); __dbg.World.hero = null; __dbg.World.load(m, 'L'); }, [m, set]); await t.wait(500); await t.skip(120); };
  const talk = async (id, shot) => {
    const found = await D(id => { const W = __dbg.World, e = W.ents.find(e => e.id === id && W.vis(e)); if (!e) return false; W.mons = []; W.haz = []; const h = W.hero; h.x = e.x - 30; h.y = e.y - h.h - 1; h.vx = h.vy = 0; h.inv = 0; return true; }, id);
    if (!found) { ok('found ' + id, false); return; }
    await t.wait(300); await t.key('up'); await t.wait(250); if (shot) await t.shot(shot); await t.skip(120);
  };
  const base = { stolen: 1, intro: 1, ember1: 1, ember2: 1, ember3: 1, gateMine: 1, gateSnow: 1, gateCit: 1, confess: 1, kaelRival: 1, kaelAlly: 1, archiveDone: 1 };
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { __dbg.P.lv = 22; Object.assign(__dbg.P.base, { hp: 3000, mp: 500 }); });
  if (part !== 2 && part !== 3) {
    await go('citadel1', base); await talk('defector', 'ask'); ok('asked', await flag('brQ')); ok('old gift kept', await flag('defGift'));
    await talk('cell1', 'cell1'); ok('br1', await flag('br1')); ok('bars still shut', !(await flag('cell1')));
    await talk('cell2'); await talk('cell3'); ok('all three', await flag('br2') && await flag('br3')); await t.shot('served');
    await go('citadel2', { sirinDone: 1 }); await talk('sirinD', 'sirin'); ok('sirin', await flag('brSirin'));
    await go('citadel1'); const g = await D(() => __dbg.P.gold); await talk('defector'); await t.wait(500); await t.shot('cloakoff');
    ok('done', await flag('brDone')); ok('gold', await D(() => __dbg.P.gold) - g === 250); ok('cloth', await D(() => (__dbg.P.owned.breadcloth || 0) === 1));
    ok('look', await D(() => __dbg.World.ents.find(e => e.id === 'defector').look) === 'defector2');
    await go('citadel1'); ok('name after reload', await D(() => __dbg.World.ents.find(e => e.id === 'defector').name) === '빵 나르는 사람'); ok('look after reload', await D(() => __dbg.World.ents.find(e => e.id === 'defector').look) === 'defector2');
    ok('quest', await D(() => __dbg.questList().some(q => q[0] === '시린의 빵 바구니' && q[1] === '완료')));
  }
  if (part !== 1 && part !== 3) {
    await D(() => { for (const k of Object.keys(__dbg.P.flags)) if (/^br|^cell|^sirin|defGift/.test(k)) delete __dbg.P.flags[k]; });
    await go('citadel1', Object.assign({}, base, { sirinDone: 1, rootsDone: 1, cell1: 1, cell2: 1 })); await talk('defector'); ok('late start', await flag('brQ'));
    await talk('cell3'); ok('old freeing scene still runs', await flag('cell3') && !(await flag('br3')));
    await go('citadel2'); await talk('sirinD'); ok('late sirin', await flag('brSirin'));
    await D(() => { for (const k of Object.keys(__dbg.P.flags)) if (/^br/.test(k)) delete __dbg.P.flags[k]; delete __dbg.P.flags.kaelAlly; });
    await go('citadel1', { sirinDone: 0, kaelGate: 1 }); await talk('defector'); ok('no ally: old talk only', !(await flag('brQ')));
  }
  if (!part || part === 3) {
    await D(() => { for (const k of Object.keys(__dbg.P.flags)) if (/^br|^cell|^sirin/.test(k)) delete __dbg.P.flags[k]; });
    await go('citadel2', Object.assign({}, base, { brQ: 1, br1: 1, br2: 1, br3: 1 }));
    await D(() => { const W = __dbg.World, h = W.hero; W.mons = []; h.x = 44 * 32; h.y = 14 * 32 - h.h - 1; });
    let fight = false, n = 0;
    for (; n < 90 && !fight; n++) { await t.key('ok'); await t.wait(120); if (n === 34) await t.shot('sirintalk'); fight = await D(() => !!(__dbg.World.fight && __dbg.World.mons.length)); }
    ok('sirin fight starts after the new lines', fight, n); await t.shot('sirinfight');
  }
  console.log('bad', JSON.stringify(bad));
};
