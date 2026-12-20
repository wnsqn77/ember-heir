// losing a fight the story allows (canLose): Rian must get back up and be able to move (feedback 2026-12-20 #1)
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  const okN = async (n, w = 180) => { for (let i = 0; i < n; i++) { await t.key('ok'); await t.wait(w); } };
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; d.World.hero = null; d.World.load('village', 'start'); });
  await t.wait(800);
  // a canLose fight, then Rian falls
  await D(() => { const d = __dbg; d.runScript(async () => { const r = await d.battle(['dog', 'dog'], { canLose: 1 }); window.__r = r; }); });
  await t.wait(1500);
  await D(() => { __dbg.P.hp = 1; __dbg.hurtHero({ atk: 999, x: __dbg.World.hero.x + 30 }); });
  await t.wait(3000);
  console.log('after', await D(() => { const h = __dbg.World.hero; return 'r ' + window.__r + ' dead ' + h.dead + ' hp ' + __dbg.P.hp + ' busy ' + __dbg.World.busy + ' fight ' + !!__dbg.World.fight + ' dogs ' + __dbg.World.mons.filter(m => m.alive && m.inFight).length; }));
  const x0 = await D(() => __dbg.World.hero.x);
  await t.hold('right', 600); await t.wait(200);
  console.log('moved', await D(([x0]) => Math.round(__dbg.World.hero.x - x0), [x0]));
  await t.key('menu'); await t.wait(400); console.log('menu', await D(() => __dbg.Game.stack.length)); await t.shot('menu');
};
