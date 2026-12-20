// 30차-4 지워진 이름의 묘실: carve Serin's name in the tomb -> ice room -> melt wall -> hanging ice refreezes -> bridge -> coffin
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  const okN = async (n, w = 200) => { for (let i = 0; i < n; i++) { await t.key('ok'); await t.wait(w); } };
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1, ember1: 1, tombQ: 1, tombDone: 1, gateMine: 1, ember2: 1, ember3: 1, archiveDone: 1 }); d.P.lv = 26; Object.assign(d.P.base, { hp: 4000, mag: 300 }); d.P.hp = 4000; d.P.mp = 999; d.P.skills.fireball = 1; d.P.keys[0] = 'fireball'; d.World.hero = null; d.World.load('tomb', 'D'); });
  await t.wait(800);
  console.log(await D(() => { const d = __dbg, e = d.World.ents.find(o => o.type === 'trig' && o.fn && String(o.fn).includes('tombCarve')); if (!e) return 'no carve trig'; d.World.hero.x = e.x - 10; d.World.hero.y = e.y - d.World.hero.h - 4; return 'carve at ' + Math.round(e.x / 32); }));
  await t.wait(500); await t.skip(400); await t.wait(600);
  console.log('tombName', await D(() => __dbg.P.flags.tombName + ' door ' + !!__dbg.World.ents.find(o => o.type === 'door' && o.to && o.to[0] === 'tombice' && __dbg.World.vis(o))));
  await t.shot('ti_carve');
  await D(() => { const d = __dbg; d.World.load('tombice', 'D'); }); await t.wait(900); await t.skip(200);
  await t.shot('ti_enter');
  // melt the wall: stand left of it and fire right
  await D(() => { const d = __dbg, h = d.World.hero; h.x = 9 * 32; h.face = 1; for (const m of d.World.mons) d.killMon(m); });
  for (let i = 0; i < 6; i++) { await t.key('atk', 120); await t.wait(150); }
  console.log('busy', await D(() => __dbg.World.busy + ' ' + __dbg.World.fight));
  console.log('wall', await D(() => [8, 9, 10, 11, 12].map(y => __dbg.World.grid[y][11] + __dbg.World.grid[y][12]).join(' ')));
  // hanging ice: melt directly, check refreeze
  await D(() => { const g = __dbg.World.grid; g[8][18] = 'I'; }); 
  console.log('hang', await D(async () => { const d = __dbg, h = d.World.hero; h.x = 17 * 32; h.y = 12 * 32 - h.h; d.World.hits.push({ x: 18 * 32 + 16, y: 8 * 32 + 16, w: 16, h: 16, vx: 0, vy: 0, t: 0, life: 0.2, pw: 0, el: 'fire' }); await new Promise(r => setTimeout(r, 3600)); return d.World.grid[8][18] + d.World.grid[9][18]; }));
  // bridge melts and grows back
  console.log('bridge', await D(async () => { const d = __dbg; d.World.hits.push({ x: 35 * 32 + 16, y: 13 * 32 + 16, w: 16, h: 16, vx: 0, vy: 0, t: 0, life: 0.2, pw: 0, el: 'fire' }); await new Promise(r => setTimeout(r, 300)); const a = d.World.grid[13][35]; await new Promise(r => setTimeout(r, 6600)); return a + '->' + d.World.grid[13][35]; }));
  await t.shot('ti_bridge');
  // the coffin
  await D(() => { const d = __dbg, e = d.World.ents.find(o => o.type === 'trig'); d.World.hero.x = e.x - 6; d.World.hero.y = e.y - d.World.hero.h - 4; });
  await t.wait(500); await okN(12); await t.wait(600);
  console.log('done', await D(() => [__dbg.P.flags.tombIceDone, (__dbg.P.inv.serinfrost || 0)].join()));
  await t.shot('ti_coffin');
};
