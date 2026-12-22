// 화염구 손질 묶음: ↑/↓ fireball throws (44차-2), firebolt puts out enemy shots (45차-2), boss weak window (42차-2)
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1 }); d.World.hero = null; d.World.load('forest', 'L'); d.World.hero.x += 200; });
  await t.wait(800);
  const thr = await D(() => { const { Input, SKILLS, World } = __dbg; const out = []; for (const [u, dn] of [[0, 0], [1, 0], [0, 1]]) { Input.held.up = !!u; Input.held.down = !!dn; SKILLS.fireball.cast(1); const o = World.hits[World.hits.length - 1]; out.push([o.toss || 'flat', Math.round(o.vx), Math.round(o.vy), o.grav]); } Input.held.up = Input.held.down = false; return out; });
  console.log('throws', JSON.stringify(thr));
  await t.wait(300); await t.shot('throws');
  // counterfire: an enemy ice shot flying at Rian, a firebolt flying at it
  const cf = await D(() => { const { SKILLS, World } = __dbg; const h = World.hero; World.haz.push({ x: h.x + 200, y: h.y + 22, w: 18, h: 18, vx: -200, vy: 0, t: 0, life: 4, atk: 10, kind: 'mag', draw: 'ice' }); const heat0 = h.heat; h.face = 1; SKILLS.firebolt.cast(1); return heat0; });
  await t.wait(600);
  console.log('counter', await D((h0) => [__dbg.World.haz.length, Math.round(__dbg.World.hero.heat - h0)].join(), cf));
  // weak window on a boss: hand-made stance, then a fire hit on the upper body
  const wk = await D(() => { const { World, spawnMon, dmgMon } = __dbg; const h = World.hero; const m = spawnMon('giant', h.x + 160, h.y + h.h); m.boss = { pats: () => ['stomp'] }; Object.assign(m, { stg: 0, stgMax: 100, max: m.max || m.hp, stance: 'low', stT: 0.3, snapT: 0, stPhase: 0, stT0: 5, inv: 0 });
    const o = { x: m.x + m.w / 2, y: m.y + 4, w: 10, h: 10, pw: 1, el: 'fire', heat: 0 }; const d1 = dmgMon(m, o), s1 = m.stg;
    m.stMark = null; m.stT0 = 6; m.stance = null; m.stg = 0; const d2 = dmgMon(m, o), s2 = m.stg; m.alive = false; return [d1 > 0, +(s1 / Math.max(0.001, s2)).toFixed(2)]; });
  console.log('weak', JSON.stringify(wk));
};
