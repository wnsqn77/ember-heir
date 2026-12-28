// 56차-4 마른 풀밭 + 56차-3 들개: light by a real shot, spread, burn, Rian unhurt, pouch once, regrow, reload; dog into a wall is dizzy, a miss is not
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a), bad = [];
  const ok = (n, c, x) => { console.log((c ? 'ok   ' : 'BAD  ') + n, x === undefined ? '' : JSON.stringify(x)); if (!c) bad.push(n); };
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1 }); d.P.lv = 1; });
  const go = async (x, face, keep) => { await D(([x, face, keep]) => { const W = __dbg.World; W.hero = null; W.load('plains', 'L'); const h = W.hero; h.x = x * 32; h.y = 12 * 32 - h.h; h.face = face; W.mons = W.mons.filter(m => keep && Math.abs(m.x / 32 - keep) < 2); W.cam.x = h.x - 640; }, [x, face, keep]); await t.wait(250); };
  const gold = () => D(() => __dbg.P.gold);
  await go(7.5, 1, 14); await D(() => { const m = __dbg.World.mons[0]; m.x = 14 * 32; m.stun = 9; }); await t.shot('grass'); const hp0 = await D(() => [__dbg.P.hp, __dbg.World.mons[0].hp]);
  await D(() => { __dbg.World.hero.x = 9.5 * 32; }); await t.key('atk'); await t.wait(550); await t.shot('spread');
  ok('hint', await D(() => __dbg.P.flags.grsTip) === 1); await t.wait(700); ok('monster burns', await D(hp => !!__dbg.World.mons[0].burn || __dbg.World.mons[0].hp < hp, hp0[1])); await t.shot('burn');
  await t.wait(500); const a = await D(() => __dbg.World.mons[0] ? __dbg.World.mons[0].hp : 0); ok('burn damage', a < hp0[1], [hp0[1], a]);
  await D(() => { __dbg.World.mons = []; /* only the fire: the slime wakes up and bumps into him */ __dbg.World.hero.x = 11.5 * 32; __dbg.World.hero.inv = 0; window.__hp = __dbg.P.hp; }); await t.wait(500); ok('Rian unhurt', await D(() => __dbg.P.hp >= __hp));
  await t.wait(400); await t.shot('burnt');
  await go(96.9, 1); const g0 = await gold(); await t.key('atk'); await t.wait(3800); ok('pouch', await D(() => __dbg.P.flags.grsBox) === 1); // the coins fly apart: go to each
  await D(() => { __dbg.World.hero.x = 103 * 32; }); await t.wait(900); for (let i = 0; i < 5 && await D(() => { const W = __dbg.World, d = W.drops.find(d => d.kind === 'gold'); if (d) W.hero.x = d.x; return !!d; }); i++) await t.wait(300); const g1 = await gold(); ok('gold', g1 > g0, [g0, g1]); await t.shot('pouch');
  await go(96.9, 1); await t.key('atk'); await t.wait(3800); ok('pouch only once', await D(() => __dbg.World.drops ? __dbg.World.drops.length : 0) === 0);
  // dogs: x110 is a two-tile wall; the hero hops onto the ledge out of the way
  const dash = async (id, x, face, hx, hy) => { await go(hx, -face); await D(([id, x, face, hx, hy]) => { const W = __dbg.World; W.mons = []; const m = __dbg.spawnMon(id, x * 32, 12 * 32); m.face = face; m.st = 'dash'; m.wT = 0.5; m.spawnT = 0; const h = W.hero; h.x = hx * 32; h.y = hy * 32 - h.h; h.inv = 3; }, [id, x, face, hx, hy]); };
  for (const id of ['dog', 'wolf']) { await dash(id, 107.5, 1, 112, 10); await t.wait(420); const s = await D(() => { const m = __dbg.World.mons[0]; return { dizzy: m.dizzy, stun: m.stun, x: m.x / 32 }; }); ok(id + ' dizzy at the wall', s.dizzy > 0 && s.stun > 0, s); if (id === 'dog') await t.shot('dizzy'); await t.wait(1400); ok(id + ' recovers', await D(() => !(__dbg.World.mons[0].dizzy > 0) && !(__dbg.World.mons[0].stun > 0))); }
  await dash('dog', 100, 1, 112, 10); await t.wait(700); ok('no wall, no dizzy', !(await D(() => __dbg.World.mons[0].dizzy > 0)));
  console.log('bad', JSON.stringify(bad));
};
