// 2026-12-19 히어로 시즈식 아이템(등급·옵션·소켓·룬 문장·세트) + 특성(스킬 특화·화맥도)
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1, proDone: 1, ember1: 1, ending: 1 }); d.P.lv = 20; d.P.gold = 5000; d.World.hero = null; d.World.load('plains', 'start'); });
  await t.wait(800);
  // drops: 30 elite-grade items, 3 boss-grade; pick them all up by walking the hero over them
  const r = await D(() => {
    const h = __dbg.World.hero, x = h.x + 11, y = h.y + 20, ids = [];
    for (let i = 0; i < 30; i++) ids.push(dropGen(x, y, 1));
    for (let i = 0; i < 3; i++) ids.push(dropGen(x, y, 2));
    for (const g of ['gem_fire', 'gem_ice', 'rune_hwa', 'rune_hoe', 'rune_myeong']) dropItem(x, y, g);
    return ids.length;
  });
  await t.wait(2600); await t.shot('drops');
  console.log('dropped', r, 'gen kept', await D(() => Object.keys(__dbg.P.gen || {}).length), 'rar', await D(() => Object.values(__dbg.P.gen).map(g => g.rar).sort().join('')));
  // force a 2-socket item and spell 「잿불의 맹세」 (화-회)
  await D(() => { const d = __dbg; d.P.inv.rune_hwa = 2; d.P.inv.rune_hoe = 2; const id = Object.keys(d.P.gen)[0]; d.P.gen[id].sock = [null, null]; d.P.gen[id].b = 'staff'; genMaterialize(id); d.P.eq.wpn = id; d.P.owned[id]--; window._rw = id; });
  await D(() => { const d = __dbg; d.Game.push(makeSocket()); });
  await t.wait(300);
  // equipped item is first in the list
  await t.key('ok'); await t.wait(150); // pick item
  const gems = await D(() => Object.keys(__loot.GEM_FX).filter(k => __dbg.P.inv[k] > 0).join());
  const idx = g => gems.split(',').indexOf(g);
  for (let i = 0; i < idx('rune_hwa'); i++) { await t.key('down'); await t.wait(80); }
  await t.key('ok'); await t.wait(200);
  await t.key('ok'); await t.wait(150);
  const gems2 = await D(() => Object.keys(__loot.GEM_FX).filter(k => __dbg.P.inv[k] > 0).join());
  for (let i = 0; i < gems2.split(',').indexOf('rune_hoe'); i++) { await t.key('down'); await t.wait(80); }
  await t.key('ok'); await t.wait(400); await t.shot('socket');
  console.log('runeword', await D(() => { const e = __dbg.EQUIP[window._rw]; return (e.uniq ? e.uniq[0] : 'none') + ' pass ' + JSON.stringify(e.pass) + ' p.dmgHi ' + __dbg.stats().p.dmgHi; }));
  await t.key('cancel'); await t.wait(200);
  // set: wear all three ashguard parts
  const def0 = await D(() => __dbg.stats().def);
  await D(() => { const d = __dbg; d.P.eq.wpn = 'ash_w'; d.P.eq.arm = 'ash_a'; d.P.eq.acc = 'ash_c'; });
  console.log('set', await D(() => setCount('ashguard') + ' dmgRed ' + __dbg.stats().p.dmgRed + ' def ' + __dbg.stats().def), 'def0', def0);
  await D(() => { const d = __dbg; d.Game.push(makeEquip()); }); await t.wait(300); await t.shot('equip_set'); await t.key('cancel'); await t.wait(200);
  await D(() => { const d = __dbg; d.P.eq.wpn = window._rw; });
  // talents: spec firebolt power x2, then the grid: start + 3 nodes
  await D(() => { __dbg.Game.push(makeTalent()); }); await t.wait(300);
  await t.key('ok'); await t.wait(120); await t.key('ok'); await t.wait(120);
  await t.key('right'); await t.wait(80); await t.key('ok'); await t.wait(200); await t.shot('spec');
  await t.key('s1'); await t.wait(200);
  await t.key('ok'); await t.wait(120); await t.key('up'); await t.wait(80); await t.key('ok'); await t.wait(120); await t.key('up'); await t.wait(80); await t.key('ok'); await t.wait(120);
  await t.key('left'); await t.wait(80); await t.key('ok'); await t.wait(300); await t.shot('grid');
  // a node not connected must be refused
  await t.key('down'); await t.wait(80); await t.key('down'); await t.wait(80); await t.key('down'); await t.wait(80); await t.key('down'); await t.wait(80); await t.key('ok'); await t.wait(200);
  console.log('spec', await D(() => JSON.stringify(__dbg.P.spec)), 'tal', await D(() => Object.keys(__dbg.P.tal).join(' ')), 'magPct', await D(() => __dbg.stats().p.magPct));
  // cast with spec: firebolt hits carry the power bonus
  await t.key('cancel'); await t.wait(200);
  console.log('cast pw', await D(() => { const d = __dbg, n0 = d.World.hits.length; d.World.hero.cd.firebolt = 0; d.World.hero.castT = 0; __loot.tryCast('firebolt'); const o = d.World.hits[n0]; return o ? o.pw.toFixed(3) : 'nohit'; }));
  // reset grid for gold
  await D(() => { __dbg.Game.push(makeTalent()); }); await t.wait(200); await t.key('s1'); await t.wait(100); await t.key('s2'); await t.wait(100); await t.key('s2'); await t.wait(200);
  console.log('reset', await D(() => Object.keys(__dbg.P.tal).length + ' gold ' + __dbg.P.gold)); await t.key('cancel'); await t.wait(200);
  // save -> load keeps generated items and sockets
  const back = await D(() => { const d = __dbg; const s = JSON.stringify(__loot.saveData()); for (const k in __dbg.EQUIP) if (k.startsWith('g_')) delete __dbg.EQUIP[k]; __loot.applySave(JSON.parse(s)); const e = __dbg.EQUIP[d.P.eq.wpn]; return [Object.keys(d.P.gen).length, e && e.uniq ? e.uniq[0] : 'none', JSON.stringify(d.P.spec)].join(' | '); });
  console.log('reload', back);
  // a real elite kill drops a generated item
  console.log('elite', await D(() => { const d = __dbg, h = d.World.hero; const m = d.spawnMon('slime', h.x + 60, h.y, {}); m.elite = 'iron'; const n = d.World.drops.length; d.killMon(m); return d.World.drops.slice(n).filter(o => o.kind === 'item' && o.id.startsWith('g_')).length; }));
};
