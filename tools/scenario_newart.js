// 2026-12-23: the drawn cast, pack animals, land pictures and big structures of REQ-ART-066~081. Hitboxes must stay what they were.
module.exports = async t => { const D = (f, a) => t.ev(f, a), ok = (n, c, x) => console.log((c ? 'ok   ' : 'BAD  ') + n, x === undefined ? '' : JSON.stringify(x));
  await t.wait(500); await D(() => localStorage.clear()); await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1, ember1: 1, ember2: 1, gateMine: 1 }); d.P.lv = 20; d.P.base.hp = 90000; d.P.hp = 90000; window.tPose = {}; });
  const box = { bella1: [29, 53], iska: [69, 111], executor: [69, 111], vaylen: [69, 111], archwarden: [90, 141], tombwarden: [90, 141], wardenchief: [90, 141], forgekeeper: [162, 123], runeguard1: [45, 70], towerguard: [45, 70],
    archguard: [45, 70], tombskel: [45, 70], raidcult: [29, 53], bat: [48, 69], frostminer: [36, 55], iceslime: [40, 42], frostwolf: [41, 42], raidhound: [41, 42], fvhound: [41, 42], tombwisp: [38, 70], dog: [41, 42] };
  const got = await D(ids => { const W = __dbg.World; window.__noHorde = 1; W.hero = null; W.load('forest', 'L'); return ids.map(id => { W.mons.length = 0; spawnMon(id, 900, 300); const m = W.mons[0]; return [id, m.w, m.h, m.d.sp.key]; }); }, Object.keys(box));
  const off = got.filter(g => g[1] !== box[g[0]][0] || g[2] !== box[g[0]][1] || !/^g[23]_/.test(g[3])); ok('21 kinds have new pictures and old hitboxes', !off.length, off);
  for (const id of ['tombskel', 'dog', 'raidcult', 'frostwolf']) { // poses in a real fight
    await D(id => { const d = __dbg, W = d.World; W.hero = null; W.load('forest', 'L'); W.mons.length = 0; W.hero.x = 60 * 32; W.hero.inv = 0; d.P.hp = 90000; const f = floorY(W.hero.x + 90, W.hero.y); W.hero.y = f - W.hero.h; spawnMon(id, W.hero.x + 90, f); W.mons[0].hp = W.mons[0].max = 1e6; }, id);
    await t.wait(5500); await D(() => { const m = __dbg.World.mons[0]; m.stun = 1; }); await t.wait(200);
    const p = await D(id => Object.keys(tPose[id] || {}).sort(), id); ok(id + ' poses', p.length >= 3 && p.includes('_act:2') && (!['dog', 'frostwolf'].includes(id) || p.includes('_act:1')), p);
  }
  for (const [map, id, th] of [['plains', 'swarmrat'], ['forest', 'swarmsprout'], ['mines1', 'swarmcoal'], ['snow1', 'swarmrabbit'], ['citadel1', 'swarmtoy']]) {
    const r = await D(([map, id]) => { window.__noHorde = 0; const W = __dbg.World; W.hero = null; W.load(map, 'L'); const M = W.mons.filter(m => m.id === id), T = W.m.theme;
      const bad = (W.m.bigp || []).filter(p => W.tileAt(p[1], p[2]) !== '.' || W.tileAt(p[1], p[2] + 1) !== '#'); return { n: M.length, all: W.mons.length, h: M.every(m => m.horde), big: (W.m.bigp || []).length, bad: bad.length, pic: ['ter_', 'plt_', 'leg_'].every(k => TERIMG[k + T]) }; }, [map, id]);
    ok(map + ' pack animals, structures, land', r.n >= 2 && r.n < r.all * .6 && r.h && r.big >= 4 && !r.bad && r.pic, r); await t.wait(500); await t.shot('na_' + map);
  }
};
