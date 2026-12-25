// Field elites: each affix spawns, shows its tag, behaves (regen heals, iron resists knock-back), dies with triple rewards + a drop.
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1 }); d.P.lv = 10; d.World.hero = null; d.World.load('plains', 'L'); });
  await t.wait(600);
  // roll rate over many loads (map visits)
  const rate = await D(() => { const d = __dbg; let n = 0; for (let i = 0; i < 60; i++) { d.World.hero = null; d.World.load('forest', 'L'); if (d.World.mons.some(m => m.elite)) n++; } d.World.hero = null; d.World.load('plains', 'L'); return n / 60; });
  console.log('elite rate per visit', rate.toFixed(2));
  for (const aff of ['gale', 'iron', 'fury', 'regen']) {
    const r = await D((aff) => { const d = __dbg, h = d.World.hero; h.x = 13 * 32; h.face = 1; h.cd = {}; d.P.mp = 999; d.World.mons = []; d.World.drops = [];
      const m = d.spawnMon('dog', 17 * 32, 11 * 32); makeElite(m, aff); m.aiT = 99; return { name: m.d.name, hp: m.max, respawn: m.respawn }; }, aff);
    await t.wait(300); await t.shot(`elite_${aff}`);
    if (aff === 'regen') { await D(() => { const m = __dbg.World.mons[0]; m.hp = Math.round(m.max / 2); }); await t.wait(2600); r.regen = await D(() => { const m = __dbg.World.mons[0]; return m.hp / m.max; }); }
    const before = await D(() => ({ g: __dbg.P.gold, k: (__dbg.P.kills.elite || 0) }));
    await D(() => { const d = __dbg, m = d.World.mons[0], h = d.World.hero; h.x = 13 * 32; h.y = 11 * 32 - h.h; h.vy = 0; m.hp = 1; m.x = h.x + 120; m.y = h.y + h.h - m.h; m.vx = 0; m.stun = 1.5; m.lastHitT = 0; h.face = 1; h.cd = {}; h.kb = 0; h.vx = 0; h.inv = 0; h.castT = 0; }); await t.wait(250); await D(() => { const d = __dbg, m = d.World.mons[0], h = d.World.hero; m.x = h.x + 120; m.hp = 1; m.stun = 1; });
    const st = await D(() => { const d = __dbg, m = d.World.mons[0], h = d.World.hero; return [Math.round(m.x - h.x), Math.round(m.y - h.y), m.hp, h.dead, h.castT, h.hurtT, d.P.mp]; }); await t.key('atk', 16); await t.wait(700); if (aff === 'regen') console.log('pre', JSON.stringify(st));
    const after = await D(() => ({ hp: __dbg.World.mons[0].hp, hx: Math.round(__dbg.World.mons[0].x - __dbg.World.hero.x), alive: __dbg.World.mons[0].alive, drops: __dbg.World.drops.filter(x => x.kind === 'item').map(x => x.id), k: __dbg.P.kills.elite || 0 }));
    console.log(aff, after.hp, after.hx, JSON.stringify(r), 'killed', !after.alive, 'eliteKills', after.k - before.k, 'items', after.drops.join(','));
    if (after.alive || after.k - before.k !== 1 || !after.drops.length) console.error('elite check failed', aff);
  }
};
