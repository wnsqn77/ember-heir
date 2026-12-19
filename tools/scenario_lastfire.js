// 「마지막 장작」: the last phase opens with the boss's signature pattern; every signature runs without errors
module.exports = async (t) => {
  const D = f => t.ev(f);
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(300); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1 }); Object.assign(d.P.base, { hp: 99999, mag: 60, def: 30 }); d.P.lv = 8; d.P.hp = 99999; d.World.hero = null; d.World.load('forest', 'L'); });
  await t.wait(600);
  await D(() => { const h = __dbg.World.hero; h.x = 130 * 32; h.y -= 64; });
  await t.wait(400);
  // real flow on the forest boss: drop to the last phase, the first pattern must be the signature
  await D(() => { __dbg.battle(['treant'], { arena: [126 * 32, 146 * 32], music: 'boss' }); });
  await t.wait(2400);
  await D(() => { const m = __dbg.World.mons.find(m => m.boss); m.inv = 0; m.hp = m.max * 0.48; });
  await t.wait(2600);
  await D(() => { const m = __dbg.World.mons.find(m => m.boss); m.inv = 0; m.hp = m.max * 0.2; window.__seen = []; const B = m.boss, f = B.thicket; B.thicket = function (mm) { window.__seen.push('thicket'); return f.call(this, mm); }; });
  await t.wait(4200);
  console.log('treant final', JSON.stringify(await D(() => { const m = __dbg.World.mons.find(m => m.boss); return { ph: m.phase, last: m.last, seen: window.__seen, pats: m.boss.pats(m).join(',') }; })));
  await t.shot('lf_thicket');
  // the other signatures, run straight on the same arena boss
  for (const sig of ['cross', 'vents', 'pincer2', 'mirror', 'sweep']) {
    await D(() => { __dbg.World.haz.length = 0; __dbg.World.warns.length = 0; });
    await t.ev(s => { const m = __dbg.World.mons.find(m => m.boss); m.next = 99; m.busy = true; window.__done = 0; LF_PATS[s].call(m.boss, m).finally(() => { m.busy = false; window.__done = 1; }); }, sig);
    await t.wait(1700); await t.shot('lf_' + sig);
    for (let i = 0; i < 20 && !(await D(() => window.__done)); i++) await t.wait(500);
    console.log(sig, 'done', await D(() => window.__done), 'hp', await D(() => Math.round(__dbg.P.hp)));
  }
};
