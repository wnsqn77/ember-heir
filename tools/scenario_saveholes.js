// T-20261227-9: a record with null in some of its places still opens, and what is whole stays as it was.
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a), ok = (n, c, x) => console.log(c ? 'ok  ' : 'BAD ', n, x === undefined ? '' : JSON.stringify(x));
  const K = 'ember_heir_save_v2', load = async cut => {
    await D(([K, cut]) => { localStorage.clear(); const d = __dbg, P = d.newPlayer(); Object.assign(P, { lv: 7, gold: 321, map: 'plains', inv: { potion: 3, ether: 1 }, skills: { firebolt: 2, fireball: 1 } }); Object.assign(P.flags, { intro: 1, stolen: 1, igni: 1, ember1: 1 }); Object.assign(P, cut); localStorage.setItem(K, JSON.stringify(P)); }, [K, cut]);
    return D(() => { const d = __dbg; d.Game.stack = [d.WorldMode]; d.applySave(d.loadSave()); d.World.hero = null; d.World.load(d.P.map, 'L'); return new Promise(r => setTimeout(() => { const P = d.P, s = d.stats(); r({ lv: P.lv, hp: P.hp, mp: P.mp, gold: P.gold, wpn: P.eq.wpn, potion: P.inv.potion, fine: [P.hp, P.mp, P.gold, P.sp, P.exp, s.hp, s.mag].every(Number.isFinite), hero: !!d.World.hero }); }, 350)); });
  };
  const whole = await load({}); ok('a whole record is unchanged', whole.lv === 7 && whole.gold === 321 && whole.potion === 3 && whole.fine, whole);
  for (const k of ['eq', 'inv', 'hp', 'mp', 'gold', 'sp', 'exp', 'base', 'skills', 'keys', 'flags', 'owned', 'kills', 'map', 'cls', 'hero']) { const r = await load({ [k]: null }); ok(k + ' missing', r.fine && r.hero && r.lv === 7, r.fine && r.hero ? undefined : r); }
  const r = await load({ eq: { wpn: null, arm: 'robe0', acc: null }, base: { hp: null, mp: 24 }, inv: { potion: null, ether: 2 } }); ok('holes one level down', r.fine && r.hero && r.wpn, r);
};
