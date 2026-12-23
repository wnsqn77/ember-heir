// 대격변 1: packs on every field map, fast return, none on camps/NPCs
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a), bad = [];
  const ok = (n, c, x) => { console.log((c ? 'ok   ' : 'BAD  ') + n, x === undefined ? '' : JSON.stringify(x)); if (!c) bad.push(n); };
  await t.wait(500); await D(() => localStorage.clear()); await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1, ember1: 1, gateMine: 1, ember2: 1, gateSnow: 1, ember3: 1 }); d.P.lv = 25; Object.assign(d.P.base, { hp: 9000 }); d.P.hp = 9000; window.__noHorde = 0; });
  for (const id of ['plains', 'forest', 'ashpath', 'mines1', 'mines2', 'snow1', 'snow2', 'citadel1', 'hotcave', 'frost2']) {
    const r = await D(id => { const W = __dbg.World; W.hero = null; W.load(id, 'L'); const M = W.mons, near = W.ents.filter(e => e.type === 'npc' || e.type === 'save').filter(e => M.some(m => m.horde && Math.abs(m.sx - e.x) < 150 && Math.abs(m.sy - e.y) < 90)).length;
      let view = 0, cnt = 0; for (let x = 0; x < W.w * 32 - 1280; x += 320) { view += M.filter(m => m.x > x && m.x < x + 1280).length; cnt++; }
      return { placed: M.filter(m => !m.horde).length, all: M.length, perView: +(view / cnt).toFixed(1), near, stuck: M.filter(m => m.horde && !m.fly && W.grid[Math.floor((m.sy - 4) / 32)][Math.floor(m.sx / 32)] === '#').length }; }, id);
    ok(id, r.all >= r.placed * 1.5 && !r.near && !r.stuck, r);
  }
  await D(() => { const W = __dbg.World; W.hero = null; W.load('forest', 'L'); W.hero.x = 40 * 32; W.hero.y = 200; W.hero.inv = 99; }); await t.wait(1500); await t.shot('forest');
  await D(() => { __dbg.P.hunt = { id: 'plains', left: 60, n: 0 }; const W = __dbg.World; W.hero = null; W.load('forest', 'L'); W.hero.x = 40 * 32; W.hero.y = 200; W.hero.inv = 99; }); await t.wait(500); // the nail (11zyf) is elsewhere: ordinary return time
  const k = await D(() => { const W = __dbg.World, m = W.mons.filter(m => m.horde && Math.abs(m.x - W.hero.x) > 900)[0]; __dbg.dmgMon(m, { pw: 1, fixed: 99999, x: m.x, el: 'fire' }); window.__k = m; return m.alive; }); await t.wait(5000); const mid = await D(() => window.__k.alive); await t.wait(3500); ok('returns after 7 s off screen', !k && !mid && await D(() => window.__k.alive), [k, mid]);
  await D(() => { __dbg.P.hunt = { id: 'forest', left: 60, n: 0 }; const W = __dbg.World; W.hero = null; W.load('forest', 'L'); W.hero.x = 40 * 32; W.hero.y = 200; W.hero.inv = 99; const m = W.mons.filter(m => m.horde && Math.abs(m.x - W.hero.x) > 900)[0]; __dbg.killMon(m); window.__k = m; });
  await t.wait(2500); const early = await D(() => window.__k.alive); await t.wait(3000); ok('on the hunting ground after 4 s', !early && await D(() => window.__k.alive), early); await D(() => { __dbg.P.hunt = { id: 'mines2', left: 60, n: 0 }; });
  for (const [id, x] of [['plains', 60], ['mines1', 60], ['snow2', 50], ['citadel1', 45]]) { await D(([id, x]) => { const W = __dbg.World; W.hero = null; W.load(id, 'L'); W.hero.x = x * 32; W.hero.y = 200; W.hero.inv = 99; }, [id, x]); await t.wait(1500); await t.shot(id); }
  console.log('bad', JSON.stringify(bad));
};
