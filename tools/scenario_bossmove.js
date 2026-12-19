// Boss movement patterns (leap/charge/hop/stalk, glide/blink, drift, strafe) + no phase counter text
module.exports = async (t) => {
  const D = f => t.ev(f);
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(300); await t.key('ok'); await t.wait(300); await t.skip(400);
  const runs = [['treant', ['leap', 'charge', 'hop', 'stalk']], ['giant', ['leap', 'charge']], ['sirin', ['glide', 'blink']], ['heart', ['drift']], ['dragon', ['strafe']]];
  for (const [id, moves] of runs) {
    await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1 }); Object.assign(d.P.base, { hp: 99999, mag: 60, def: 30 }); d.P.lv = 8; d.P.hp = 99999; d.World.hero = null; d.World.fight = null; d.World.load('forest', 'L'); });
    await t.wait(600);
    await D(() => { const h = __dbg.World.hero; h.x = 130 * 32; h.y -= 64; });
    await t.wait(300);
    await t.ev(id => { __dbg.battle([id], { arena: [126 * 32, 146 * 32], music: 'boss' }); }, id);
    await t.wait(2600);
    console.log(id, 'kind', await D(() => { const m = __dbg.World.mons.find(m => m.boss); return m && m.bm + ' pats=' + m.boss.pats(m).join(','); }));
    for (const mv of moves) {
      await t.ev(mv => { const d = __dbg, m = d.World.mons.find(m => m.boss); d.World.haz.length = 0; m.next = 99; window.__done = 0; window.__x0 = Math.round(m.x); const go = () => { if (m.busy) return setTimeout(go, 100); m.busy = true; BOSS_MOVES[mv].call(m.boss, m).finally(() => { m.busy = false; window.__done = 1; }); }; go(); }, mv);
      await t.wait(1300); await t.shot(id + '_' + mv);
      for (let i = 0; i < 16 && !(await D(() => window.__done)); i++) await t.wait(400);
      console.log(' ', mv, 'done', await D(() => window.__done), 'x', await D(() => window.__x0), '->', await D(() => { const m = __dbg.World.mons.find(m => m.boss); return Math.round(m.x) + ' gm=' + !!m.gm; }));
    }
  }
  // phase change shows no counter text
  await D(() => { const m = __dbg.World.mons.find(m => m.boss); m.inv = 0; m.hp = m.max * 0.45; });
  await t.wait(1500);
  console.log('phase text', await D(() => (__dbg.floats || []).filter(f => /페이즈/.test(f.text || '')).length));
};
