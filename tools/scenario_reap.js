// 불씨 거두기: roll through a nearly dead monster to finish it (MP + heat back); plains beacon is on screen
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1 }); d.P.lv = 6; d.World.hero = null; d.World.load('plains', 'L'); });
  await t.wait(800);
  const r = await D(() => {
    const d = __dbg, h = d.World.hero, m = d.World.mons.find(o => o.alive && !o.fly && !o.elite);
    m.x = h.x + 70; m.y = h.y + h.h - m.h; m.vx = 0; m.hp = Math.floor(m.max * 0.15); m.angry = 0; m.stun = 2;
    h.face = 1; h.heat = 0; d.P.mp = 0; window.__m = m;
    return m.id + ' hp ' + m.hp + '/' + m.max;
  });
  await t.wait(200); await t.shot('ember_mark');
  const x0 = await D(() => Math.round(__dbg.World.hero.x));
  await t.key('roll', 120); await t.wait(500);
  console.log('rolled', x0, await D(() => Math.round(__dbg.World.hero.x)), 'mx', await D(() => Math.round(window.__m.x)));
  console.log('target', r, '| after', await D(() => [window.__m.alive, window.__m.reaped, __dbg.P.mp, Math.round(__dbg.World.hero.heat)].join(' ')));
  await t.shot('reaped');
  // a healthy monster is not reaped
  await D(() => { const d = __dbg, h = d.World.hero, m = d.World.mons.find(o => o.alive && !o.fly && !o.elite); m.x = h.x + 70 * h.face; m.y = h.y + h.h - m.h; m.hp = m.max; m.stun = 2; window.__m2 = m; });
  await t.key('roll', 120); await t.wait(500);
  console.log('healthy', await D(() => [window.__m2.alive, !!window.__m2.reaped].join(' ')));
  // plains beacon placement
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { ember1: 1, ember2: 1, beaconQ: 1, beacon1: 1 }); d.World.hero = null; d.World.load('plains', 'L'); });
  await t.wait(600);
  await D(() => { const d = __dbg, e = d.World.ents.find(o => o.id === 'beacon1'); d.World.hero.x = e.x - 40; d.World.hero.y = e.y - 64; console.log(e.tx, e.ty); });
  await t.wait(1200); await t.shot('beacon_plains');
  console.log('beacon', await D(() => { const e = __dbg.World.ents.find(o => o.id === 'beacon1'); return e.tx + ',' + e.ty + ' screenY ' + Math.round(e.y - __dbg.World.cam.y); }));
};
