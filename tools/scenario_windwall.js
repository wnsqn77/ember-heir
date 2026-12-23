// The wind ward before the shrine pushes the hero back onto the step, never into it; a hero (or a save) inside rock comes out by itself
module.exports = async t => {
  const ok = (n, c, x) => console.log((c ? 'ok   ' : 'BAD  ') + n + (x === undefined ? '' : ' ' + JSON.stringify(x)));
  const inn = () => t.ev(() => { const W = __dbg.World, h = W.hero; return [6, 30, 58].some(dy => W.tileAt(Math.floor((h.x + 11) / 32), Math.floor((h.y + dy) / 32)) === '#') ? [(h.x / 32).toFixed(1), ((h.y + h.h) / 32).toFixed(1)] : 0; });
  await t.wait(500); await t.ev(() => localStorage.clear()); await t.key('ok'); await t.wait(300); await t.key('ok'); await t.wait(300); await t.skip(300);
  const put = (x, y) => t.ev(([x, y]) => { const d = __dbg, W = d.World; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1 }); W.hero = null; W.load('forest', 'L'); W.hero.x = x * 32; W.hero.y = y * 32; W.hero.inv = 99; for (const m of W.mons) m.alive = false; }, [x, y]);
  await put(121, 7); await t.wait(800);
  for (let k = 0; k < 3; k++) { for (let i = 0; i < 8 && !await t.ev(() => !!__dbg.World.busy); i++) await t.hold('right', 250); await t.skip(40); await t.wait(200); ok('pushed back, not into the step ' + (k + 1), !await inn(), await inn()); }
  ok('the ward spoke', await t.ev(() => !!__dbg.P.flags.shrineQ)); await t.shot('ward');
  const x0 = await t.ev(() => __dbg.World.hero.x); await t.hold('left', 900); ok('he can walk away', await t.ev(() => __dbg.World.hero.x) < x0 - 60);
  await put(119.4, 12); await t.ev(() => { __dbg.World.hero.y = 14 * 32 - 64; }); await t.wait(1200); ok('a stuck hero comes out', !await inn(), await inn());
};
