// IDEAS 23차-4 「얼어붙은 서리골」: archive done -> barrier sends Rian and Elda to Frostvale -> gate scene -> houses, Serin's house,
// cellar -> plaza boss 「그날 밤의 불」 -> frostDone; then the barrier goes on to the sigil (M3)
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  const okN = async (n, w = 180) => { for (let i = 0; i < n; i++) { await t.key('ok'); await t.wait(w); } };
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1, proDone: 1, ember1: 1, tombDone: 1, mainSeal: 1, gateMine: 1, ember2: 1, havenRaid: 1, doorDone: 1, confess: 1, beacon1: 1, beacon2: 1, beacon3: 1, gateSnow: 1, ember3: 1, kaelRival: 1, archiveQ: 1, arcRec1: 1, arcRec2: 1, arcRec3: 1, archiveDone: 1, bk_eldaFv2: 1, bk_eldaFv3: 1, bk_eldaFv4: 1 }); d.P.lv = 24; Object.assign(d.P.base, { hp: 9000, mag: 300 }); d.P.hp = 9000; d.World.hero = null; d.World.load('snow2', 'L'); });
  await t.wait(800);
  await D(() => { __dbg.runScript(() => __dbg.MAPS.snow2.legend.G.e.locked()); }); await okN(10);
  console.log('frostQ', await D(() => __dbg.P.flags.frostQ + ' execQ ' + __dbg.P.flags.execQ + ' ' + __dbg.questList()[0][1]));
  await D(() => { __dbg.runScript(() => __dbg.warpTo('frost1', 'D')); }); await t.wait(2000); await t.shot('frost1');
  await D(() => { const d = __dbg, tr = d.World.ents.filter(o => o.type === 'trig').sort((a, b) => a.x - b.x), e = tr[tr.length - 1]; d.World.hero.x = e.x; }); await t.wait(800); await okN(16, 200); await t.wait(400);
  console.log('in', await D(() => __dbg.P.flags.fvIn + ' elda ' + __dbg.World.allies.filter(a => a.kind === 'elda').length + ' embers ' + __dbg.P.flags.eldaEmbers));
  await D(() => { const d = __dbg, e = d.World.ents.find(o => o.gate === 'fvMelt1'); d.runScript(() => e.locked()); }); await okN(10, 250); await t.wait(1500);
  await D(() => { __dbg.runScript(() => __dbg.warpTo('frost2', 'L')); }); await t.wait(2000); await t.shot('frost2'); console.log('busy@frost2', await D(() => __dbg.World.busy));
  // the plaza gate refuses before the side visits
  await D(() => { const d = __dbg, e = d.World.ents.find(o => o.gate === 'fvMelt2'); d.runScript(() => e.locked()); }); await okN(4);
  console.log('melt2 early', await D(() => __dbg.P.flags.fvMelt2));
  const talkAt = async (pick, n) => { await D(([pick]) => { const d = __dbg, e = d.World.ents.filter(o => o.type === 'obj' && o.talk)[pick]; d.World.hero.x = e.x - 40; d.runScript(() => e.talk()); }, [pick]); await t.wait(300); await okN(n, 200); };
  console.log('objs', await D(() => __dbg.World.ents.filter(o => o.type === 'obj' && o.talk).map(o => Math.round(o.x / 32)).join(',')));
  for (let i = 0; i < 5; i++) await talkAt(i, 2);
  console.log('busy@houses', await D(() => __dbg.World.busy));
  await talkAt(5, 16); await t.shot('serin'); console.log('busy@serin', await D(() => __dbg.World.busy)); await talkAt(6, 22);
  console.log('visits', await D(() => { const f = __dbg.P.flags; return [0, 1, 2, 3, 4].map(k => f['fvH' + k] || 0).join('') + ' serin ' + f.fvSerin + ' cellar ' + f.fvCellar + ' | ' + __dbg.questList()[0][1]; }));
  // Elda's veil: under 30% HP she spends an ember
  console.log('busy before veil', await D(() => __dbg.World.busy)); await D(() => { __dbg.P.hp = 200; }); await t.wait(800);
  console.log('veil', await D(() => 'embers ' + __dbg.P.flags.eldaEmbers + ' def ' + JSON.stringify(__dbg.World.hero.buffs.def || null)));
  await D(() => { __dbg.P.hp = 9000; });
  // melt it myself: the shades wake
  await D(() => { const d = __dbg, e = d.World.ents.find(o => o.gate === 'fvMelt2'); d.World.hero.x = e.x - 40; d.runScript(() => e.locked()); }); await t.wait(400); await t.key('down'); await t.wait(150); await t.key('ok'); await t.wait(200); await okN(2); await t.wait(1500);
  console.log('shades', await D(() => __dbg.World.mons.filter(m => m.alive && m.inFight).length + ' melt1 ' + __dbg.P.flags.fvMelt1 + ' hp ' + __dbg.P.hp + '/' + __dbg.stats().hp + ' dead ' + __dbg.World.hero.dead)); await t.shot('shades');
  await D(() => { for (const m of __dbg.World.mons) if (m.alive) __dbg.killMon(m); }); await t.wait(2500); await okN(10, 250); await t.wait(1500);
  console.log('melt2', await D(() => __dbg.P.flags.fvMelt2 + ' embers ' + __dbg.P.flags.eldaEmbers + ' busy ' + __dbg.World.busy));
  await D(() => { __dbg.runScript(() => __dbg.warpTo('frost3', 'L')); }); await t.wait(2000);
  await D(() => { const d = __dbg, tr = d.World.ents.filter(o => o.type === 'trig').sort((a, b) => a.x - b.x), e = tr[tr.length - 1]; d.World.hero.x = e.x; }); await t.wait(800); await okN(14, 200); await t.wait(2500); await t.shot('boss');
  console.log('trigs', await D(() => __dbg.World.id + ' busy ' + __dbg.World.busy + ' ' + __dbg.World.ents.filter(o => o.type === 'trig').map(o => Math.round(o.x / 32) + ':' + (o.cond ? o.cond() : 'nc')).join(',') + ' hero ' + Math.round(__dbg.World.hero.x / 32)));
  console.log('boss', await D(() => { const m = __dbg.World.mons.find(o => o.id === 'nightfire'); return m ? m.hp + '/' + m.max : 'none'; }));
  // 「먹는 불」: phase 2, fire hits fill the heat, full heat -> self-burst groggy
  await D(() => { const m = __dbg.World.mons.find(o => o.id === 'nightfire'); m.hp = Math.round(m.max * 0.45); }); await t.wait(2500);
  console.log('heat0', await D(() => { const m = __dbg.World.mons.find(o => o.id === 'nightfire'); const h = __dbg.World.hero; let d1 = 0; for (let i = 0; i < 30 && !m.heatBurst; i++) { m.inv = 0; d1 = __fv.hit(m, { pw: 1, el: 'fire', x: h.x }); } return 'phase ' + m.phase + ' heat ' + Math.round(m.heat) + ' burst ' + !!m.heatBurst + ' lastDmg ' + d1; }));
  await t.wait(400); await t.shot('heat_full'); await t.wait(800);
  console.log('burst', await D(() => { const m = __dbg.World.mons.find(o => o.id === 'nightfire'); return 'groggy ' + (m.groggy || 0).toFixed(1) + ' heat ' + m.heat + ' hp ' + m.hp; }));
  // vent: hold heat at 60+ for 10 s
  await t.wait(4500);
  await D(() => { const m = __dbg.World.mons.find(o => o.id === 'nightfire'); m.heat = 99; m.heatHold = 9.5; }); await t.wait(900); await t.shot('vent_warn');
  console.log('vent', await D(() => 'warns ' + __dbg.World.warns.length));
  await D(() => { for (const m of __dbg.World.mons) if (m.alive) __dbg.killMon(m); }); await t.wait(3500); await okN(34, 220); await t.wait(800); await t.shot('well');
  console.log('done', await D(() => __dbg.P.flags.frostDone + ' glove ' + (__dbg.P.owned.eldaglove || 0) + ' busy ' + __dbg.World.busy + ' ' + Object.keys(__dbg.P.owned).slice(-4)));
  await okN(10, 300); console.log('done2', await D(() => 'elda ' + __dbg.World.allies.filter(a => a.kind === 'elda').length + ' end ' + endingLines().filter(l => /촛불/.test(l)).length + ' ' + (__dbg.P.owned.eldaglove || 0) + ' busy ' + __dbg.World.busy + ' stack ' + __dbg.Game.stack.map(m => m.name || m.constructor.name).join('/')));
  await D(() => { __dbg.World.hero = null; __dbg.World.load('snow2', 'L'); }); await t.wait(800);
  await D(() => { __dbg.runScript(() => __dbg.MAPS.snow2.legend.G.e.locked()); }); await okN(6);
  console.log('next', await D(() => 'execQ ' + __dbg.P.flags.execQ + ' ' + __dbg.questList()[0][1]));
};
