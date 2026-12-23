// 「서리의 사당 고드름」: hangs from a real ceiling in four halls, a hit cracks it, it falls and catches the pack under it, leaves the hero alone, writes the record and grows back only when nobody is near
module.exports = async (t) => { await t.wait(700); const D = (f, a) => t.ev(f, a), ok = (n, c, x) => console.log((c ? 'ok   ' : 'BAD  ') + n, c || x === undefined ? '' : JSON.stringify(x));
  await D(() => localStorage.clear()); await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1, ember1: 1, ember2: 1, shrineDone: 1 }); d.P.lv = 12; Object.assign(d.P.base, { hp: 9000 }); d.P.hp = 9000; });
  const go = (tx, ty) => D(([tx, ty]) => { const W = __dbg.World; W.hero = null; W.load('snow2', Object.keys(W.sps || {})[0] || 'start'); const h = W.hero; h.x = tx * 32; h.y = ty * 32 - h.h; W.mons.forEach(m => { m.alive = false; m.respawn = false; }); }, [tx, ty]);
  await go(24, 42); await t.wait(400);
  const g = await D(() => tIcl().map(c => { const s = (x, y) => __dbg.World.tileAt(x, y) === '#', y = c.y0 / 32; let d = 0; while (!s(c.tx, y + d) && d < 20) d++; return [s(c.tx, y - 1), s(c.tx - 1, y - 1), s(c.tx + 1, y - 1), d]; }));
  ok('four, each under a flat ceiling with room to walk below', g.length === 4 && g.every(a => a[0] && a[1] && a[2] && a[3] >= 7), g); await t.shot('hang');
  await D(() => { const W = __dbg.World, c = tIcl()[1]; for (const dx of [-90, -40, 0, 50, 95]) { const m = spawnMon('frostwolf', c.x + dx, 42 * 32); m.stun = 9; m.hp = m.max = 99999; m.elite = null; m.respawn = false; if (!W.mons.includes(m)) W.mons.push(m); } W.hero.x = c.x - 20; W.hero.inv = 0; W.hits.push({ x: c.x - 30, y: c.y + 60, w: 18, h: 14, vx: 0, vy: 0, t: 0, life: 0.2, pw: 1, el: 'fire', hit: new Set(), draw: 'bolt' }); });
  await t.wait(200); ok('a hit cracks it first', ['crack', 'fall'].includes(await D(() => tIcl()[1].st)), await D(() => tIcl()[1].st)); await t.shot('crack'); 
  await t.wait(260); await t.shot('fall'); await t.wait(500); await t.shot('burst');
  const r = await D(() => ({ st: tIcl()[1].st, n: tIcl()[1].last, rec: (__dbg.P.sweep || {}).snow2, hp: __dbg.P.hp, stun: __dbg.World.mons.filter(m => m.alive).length }));
  ok('it catches the whole pack', r.st === 'gone' && r.n === 5, r); ok('and writes the record', r.rec === 5, r); 
  await go(62, 42); await t.wait(300); const own = await D(async () => { const W = __dbg.World, h = W.hero, c = tIcl()[2], a = __dbg.P.hp; h.x = c.x - h.w / 2; h.inv = 0; W.hits.push({ x: c.x, y: c.y + 60, w: 18, h: 14, vx: 0, vy: 0, t: 0, life: 0.2, pw: 1, el: 'fire', hit: new Set(), draw: 'bolt' }); for (let i = 0; i < 40 && c.st !== 'gone'; i++) await new Promise(r => setTimeout(r, 100)); return [c.st, a, __dbg.P.hp]; });
  ok('the hero under one is not hurt', own[0] === 'gone' && own[2] >= own[1], own); await go(24, 42); await t.wait(300); await D(() => { const c = tIcl()[1]; c.st = 'gone'; c.t = 0; __dbg.World.hero.x = c.x - 20; });

  await D(() => { __dbg.World.mons.forEach(m => { m.alive = false; m.respawn = false; }); tIcl()[1].t = 20; }); await t.wait(200); ok('nobody near: only then it grows back', await D(() => tIcl()[1].st) === 'gone');
  await D(() => { __dbg.World.hero.x = 21.2 * 32; tIcl()[1].t = 20; }); await t.wait(500); const k = await D(() => [tIcl()[1].st, tIcl()[1].y === tIcl()[1].y0, Math.abs(__dbg.World.hero.x - tIcl()[1].x)]); ok('it hangs again', k[0] === 'hang' && k[1], k);
  for (const [i, x, y] of [[0, 15, 40], [2, 60, 42], [3, 73, 40]]) { await go(x, y); await t.wait(350); await t.shot('hall' + i); }
};
