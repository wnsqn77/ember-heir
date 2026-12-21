// Save on every map, reload the page, continue from the title, and check where we land. Also the return stone.
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  const maps = process.env.MAPS ? process.env.MAPS.split(',') : ['home', 'village', 'inn', 'shop', 'temple', 'plains', 'forest', 'mines1', 'mines2', 'lair', 'snow1', 'snow2', 'citadel1', 'citadel2', 'throne'];
  for (const id of maps) {
    await t.p.goto('http://localhost:' + (process.env.PORT || 8123) + '/index.html'); await t.p.waitForFunction(() => window.__dbg && __dbg.Game.stack.length > 0);
    await t.wait(300);
    await D(id => { localStorage.clear(); const d = __dbg; d.P = d.newPlayer(); Object.assign(d.P.flags, { intro: 1, stolen: 1, igni: 1, ember1: 1, ember2: 1, ember3: 1, sirinDone: 1, kaelDone: 1, ending: 1, confess: 1 }); d.Game.stack = [d.WorldMode]; d.World.hero = null; d.World.load(id, 'L'); d.World.hero.x += 64; }, id);
    await t.wait(400);
    const before = await D(() => { const h = __dbg.World.hero; __dbg.P.x = h.x; __dbg.P.y = h.y; localStorage.setItem('ember_heir_save_v2', JSON.stringify(__dbg.P)); return [__dbg.World.id, Math.round(h.x), Math.round(h.y)]; });
    await t.p.reload(); await t.p.waitForFunction(() => window.__dbg && __dbg.Game.stack.length > 0); await t.wait(600);
    const opts = await D(() => __dbg.Game.top().opts ? __dbg.Game.top().opts() : []);
    // title: index 1 = continue (enter() preselects it)
    await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(250);
    const after = await D(() => { const h = __dbg.World.hero; return h ? [__dbg.World.id, Math.round(h.x), Math.round(h.y), __dbg.World.standable ? 1 : 0] : null; });
    const ok = after && after[0] === before[0] && Math.abs(after[1] - before[1]) < 40 && Math.abs(after[2] - before[2]) < 80;
    console.log(ok ? 'OK ' : 'BAD', id, JSON.stringify(before), JSON.stringify(after), opts.join('/'));
    if (!ok) await t.shot('bad_' + id);
  }
  // return stone from the forest
  await D(() => { const d = __dbg; d.P.inv.warp = 1; d.World.hero = null; d.World.load('forest', 'L'); });
  await t.wait(400);
  await D(() => { __dbg.runScript(() => __dbg.useFieldItem ? __dbg.useFieldItem('warp') : null); });
  await t.wait(2500); await t.skip(30);
  console.log('warp ->', await D(() => [__dbg.World.id, __dbg.P.inv.warp]));
};
