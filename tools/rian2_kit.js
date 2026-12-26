// what the tests of Rian's part 2 share: the kit of Kael's chapters, started on the second story
module.exports = t => {
  const K = require('./kael_kit.js')(t), D = K.D, ok = K.ok;
  K.F = n => D(n => { const { P, World: W } = __dbg; return { map: W.id, hero: P.hero, lv: P.lv, fl: Object.keys(P.flags).filter(k => k.startsWith('r' + n)).join() }; }, n);
  K.start = async n => { await t.wait(500); await D(n => { localStorage.clear(); localStorage.setItem('ember_heir_clear', '1'); localStorage.setItem('ember_heir_kael1_clear', '1'); __r2.to(n); }, n); await t.wait(1200); await K.go(); ok(`chapter ${n} begins by itself`, await K.has(`r${n}on`), await K.F(n)); };
  K.hero = () => D(() => __dbg.P.hero);
  K.as = async who => { if (await K.hero() !== who) { await D(() => { __r2.RD.cd = 0; }); await t.key('duo'); await t.wait(250); } return (await K.hero()) === who; }; // with the key, as a player does
  // shoots at a spot with the hero asked for until the flag is set
  K.shoot = async (who, x, y, face, flag, n = 14) => { await K.as(who); for (let i = 0; i < n && !(await K.has(flag)); i++) { await D(([x, y, f]) => { const h = __dbg.World.hero; h.x = x; h.y = y - 64; h.vx = 0; h.face = f; h.inv = 9; __dbg.P.mp = 999; }, [x, y, face]); await t.key('atk', 60); await t.wait(330); } return K.has(flag); };
  K.fight = async (id, ms = 7000, shot) => { ok('fight ' + id, (await K.boss()) === id, await K.boss()); if (shot) { await t.wait(2500); await t.shot(shot); } const p = await K.pats(ms); ok('patterns ' + id, p.length >= 3, p); await K.kill(); };
  return K;
};
