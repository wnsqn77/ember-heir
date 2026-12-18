// 출구 표시: 문(아치+화살표+행선지 이름표), 맵 끝 출구(쉐브론+이름표)
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(300); await t.key('ok'); await t.wait(300); await t.skip(400);
  const at = async (map, sp, fx, name) => {
    await D(([map, sp, fx]) => { const d = __dbg; d.World.hero = null; d.World.load(map, sp); d.World.mons = []; const h = d.World.hero; if (fx != null) h.x = fx; d.World.busy = 0; d.Game.stack = [d.WorldMode]; }, [map, sp, fx]);
    await t.wait(700); await t.shot(name);
  };
  const ent = (map, to) => D(([map, to]) => { const d = __dbg; d.World.hero = null; d.World.load(map, 'L'); const e = d.World.ents.find(e => e.type === 'door' && e.to[0] === to); return e ? e.x : null; }, [map, to]);
  await at('plains', 'L', 60, 'plains_left_edge');
  await at('forest', 'L', 40, 'forest_left_edge');
  const x1 = await ent('mines2', 'mines2'); const x2 = await ent('temple', 'village');
  console.log('door xs', x1, x2);
  await at('temple', 'start', x2 != null ? x2 - 60 : null, 'temple_door');
  await at('home', 'start', null, 'home_door');
  await at('mines1', 'L', 50 * 32, 'mines1_right');
};
