// Parts can run side by side: PART=1 (forest, mines) · PART=2 (snow, citadel) · PART=3 (equip preview); none = all
// 49차-1 「네 가지 손길」: six attribute doors (too low → hint, enough → opens, chest inside), 49차-5 equip preview
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const P = __dbg.P; Object.assign(P.flags, { stolen: 1, intro: 1, igni: 1, ember1: 1, ember2: 1, gateMine: 1, gateSnow: 1, kaelRival: 1, kaelAlly: 1 }); P.lv = 14; P.skills = { firebolt: 1 }; P.eq.wpn = 'staff0'; P.owned.staff5 = 1;
    window.__t = []; const T = __dbg.World.toasts; });
  const clear = () => D(() => { const W = __dbg.World; W.mons = []; W.hits = []; W.haz = []; W.hero.inv = 0; W.hero.vx = 0; __dbg.P.hp = __dbg.stats().hp; });
  const go = async m => { await D(m => { window.__noHorde = 1; __dbg.World.hero = null; __dbg.World.load(m, 'L'); __dbg.World.mons = []; /* or the golem at the mine door fells him while the test waits */ }, m); await t.wait(500); await t.skip(60); await clear(); };
  const at = async (n, off = 0) => { await clear(); await D(([n, off]) => { const W = __dbg.World, e = W.ents.find(e => e.id === 'touch' + n), s = [1, 1, 1, 1, -1, 1][n - 1], h = W.hero; h.x = e.x + s * (28 + off) - h.w / 2; h.y = e.y - h.h - 0.5; h.vy = 0; h.face = -s; }, [n, off]); await t.wait(500); };
  const spots = [['forest', 1], ['mines1', 2], ['mines2', 3], ['snow1', 4], ['snow2', 5], ['citadel1', 6]];
  const bad = [];
  const part = +process.env.PART || 0;
  if (part === 2) await D(() => { for (let i = 1; i < 4; i++) __dbg.P.flags['tch' + i] = 1; }); // so the sixth door still ends the set
  for (const [m, n] of spots) {
    if (part === 3 || (part === 1 && n > 3) || (part === 2 && n < 4)) continue;
    // too low: stays shut
    await D(() => { __dbg.P.skills = { firebolt: 1 }; __dbg.P.eq.wpn = 'staff0'; });
    await go(m); await at(n); await t.shot('shut_' + m);
    const near = await D(() => (__dbg.World.nearEnt() || {}).id); if (near !== 'touch' + n) bad.push(m + ' near=' + near);
    await t.key('up'); await t.wait(200); await t.skip(40); if (n === 1) await t.shot('low_hint');
    if (await D(n => __dbg.P.flags['tch' + n], n)) bad.push(m + ' opened too early');
    // walking into the shut door must not pass
    const dir = n === 5 ? 'right' : 'left';
    const x0 = await D(() => __dbg.World.hero.x); await t.hold(dir, 600); const x1 = await D(() => __dbg.World.hero.x); if (Math.abs(x1 - x0) > 20) bad.push(m + ' walked through ' + (x1 - x0));
    // enough: opens, walk in, reach the chest
    await D(() => { const e = __dbg.EQUIP; e.__t = e.__t || { slot: 'wpn', name: '시험', str: 9, int: 9, spi: 9, end: 9, look: 'staff' }; __dbg.P.eq.wpn = '__t'; });
    await at(n); await t.key('up'); await t.wait(200); await t.skip(60); await t.wait(200);
    if (!await D(n => __dbg.P.flags['tch' + n], n)) bad.push(m + ' did not open');
    await clear(); await t.hold(dir, 900); await t.wait(100); await t.shot('open_' + m);
    const box = await D(() => { const e = __dbg.World.nearEnt(); return e && e.type + ':' + e.id; }); if (box !== 'chest:tch' + n) bad.push(m + ' chest=' + box);
    await t.key('up'); await t.wait(200); await t.skip(40);
    if (!await D(n => __dbg.P.flags['chest_tch' + n], n)) bad.push(m + ' chest not opened');
    // still open after a reload, and the hero can walk back out
    await t.hold(dir === 'left' ? 'right' : 'left', 900); const out = await D(n => { const T = [27, 17, 3, 49, 75, 17][n - 1] * 32, x = __dbg.World.hero.x; return n === 5 ? x < T : x > T; }, n); if (!out) bad.push(m + ' stuck inside');
    await D(m => { __dbg.World.hero = null; __dbg.World.load(m, 'L'); }, m);
    if (await D(n => { const W = __dbg.World, c = [[27, 22], [17, 22], [3, 24], [49, 20], [75, 22], [17, 22]][n - 1]; return W.grid[c[1]][c[0]]; }, n) !== '.') bad.push(m + ' shut again');
  }
  console.log('bad', JSON.stringify(bad));
  console.log('done', await D(() => __dbg.P.flags.tchDone), 'quest', await D(() => __dbg.questList().filter(e => e[0] === '네 가지 손길').map(e => e[1]).join('|')));
  if (part && part !== 3) return;
  // a new game must find the doors shut again
  await D(() => { for (let i = 1; i < 7; i++) delete __dbg.P.flags['tch' + i]; __dbg.World.hero = null; __dbg.World.load('forest', 'L'); });
  console.log('reshut', await D(() => __dbg.World.grid[22][27]));
  // equip preview
  await D(() => { const P = __dbg.P; P.eq.wpn = 'staff0'; ['sword3', 'staff5', 'trial20', 'forgehammer', 'staff4'].forEach(k => P.owned[k] = 1); __dbg.Game.push(__dbg.ui.makeEquip()); });
  await t.wait(300); await t.key('ok'); await t.wait(200); for (let i = 0; i < 5; i++) { await t.shot('equip' + i); await t.key('down'); await t.wait(150); }
  console.log('weapons without attributes', await D(() => Object.keys(__dbg.EQUIP).filter(k => { const e = __dbg.EQUIP[k]; return e.slot === 'wpn' && !k.startsWith('kael') && !(e.str || e.int || e.spi || e.end); }).join(',') || 'none'));
  console.log('maxspec', await D(() => Object.keys(__dbg.EQUIP).filter(k => k !== '__t').map(k => { const e = __dbg.EQUIP[k]; return [k, ['str', 'int', 'spi', 'end', 'atk', 'mag', 'hp', 'mp', 'def', 'res', 'spd', 'luk', 'crit', 'cdr', 'heatGain', 'freezeImm'].filter(x => e[x]).length]; }).sort((a, b) => b[1] - a[1]).slice(0, 6).join(' ')));
};
