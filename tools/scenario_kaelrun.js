// Kael's second story: title entry -> prologue -> ice skills -> mines shard -> Hardun -> throne echo with Rian -> spring ending
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  const aim = async () => { const d = await D(() => { const b = __dbg.World.mons.find(m => m.boss && m.alive); const h = __dbg.World.hero; return b ? Math.sign(b.x + b.w / 2 - h.x - h.w / 2) : 0; }); if (d) await t.key(d > 0 ? 'right' : 'left', 30); };
  const pin = () => D(() => { for (const m of __dbg.World.mons) if (m.boss && m.alive) { m.hp = 3; const h = __dbg.World.hero; m.x = h.x + 90; m.y = h.y + h.h - m.h; m.cy = m.y; } });
  const fightOut = async (name) => {
    for (let i = 0; i < 12; i++) { await aim(); await t.key('atk', 120); }
    await t.shot(name + '_fight');
    await pin();
    for (let i = 0; i < 90; i++) { if (i % 3 == 0) await aim(); if (i % 15 == 14) await pin(); await t.key('atk', 120); if (!(await D(() => !!__dbg.World.fight))) break; }
  };
  const stat = async (tag) => console.log(tag, JSON.stringify(await D(() => ({ hero: __dbg.P.hero, name: __dbg.P.name, cls: __dbg.P.cls, lv: __dbg.P.lv, map: __dbg.World.id, fight: !!__dbg.World.fight, f: ['k_intro', 'k_shard1', 'k_shard2', 'k_rian', 'k_clear'].map(k => k + '=' + (__dbg.P.flags[k] || 0)).join(','), hp: Math.round(__dbg.P.hp), allies: (__dbg.World.allies || []).map(a => a.kind).join('+') }))));
  await t.wait(500);
  await D(() => { localStorage.clear(); localStorage.setItem('ember_heir_clear', '1'); });
  await t.key('ok'); await t.wait(300);
  console.log('title opts', await D(() => JSON.stringify(__dbg.TitleMode.opts())));
  await t.key('down'); await t.wait(100); await t.key('ok'); await t.wait(300);
  await t.skip(60); await t.wait(600); await t.shot('k_prologue'); await t.skip(200); await t.wait(400);
  await stat('prologue'); await t.shot('k_temple');
  console.log('basic', await D(() => basicSkill()), 'heatName', await D(() => __dbg.heatName()));
  // ice skills: learn, cast on a dummy, check freeze
  await D(() => { const P = __dbg.P; P.lv = 16; P.sp = 20; for (const id of ['shards', 'frostmind', 'glacier', 'frostarmor', 'permafrost']) { P.skills[id] = 3; } P.skills.absolutezero = 1; P.keys = ['shards', 'glacier', 'frostarmor', 'absolutezero']; __dbg.World.hero = null; __dbg.World.load('plains', 'L'); });
  await t.wait(600);
  const res = {};
  for (const id of ['icebolt', 'shards', 'glacier', 'frostarmor', 'absolutezero']) {
    await D((id) => { const d = __dbg, h = d.World.hero; d.P.keys = [id === 'icebolt' ? 'shards' : id, null, null, null]; d.P.mp = 900; d.P.hp = 900; h.heat = 100; h.cd = {}; h.x = 10 * 32; h.face = 1;
      d.World.mons = []; d.World.haz = []; d.World.hits = [];
      for (const x of [(id === 'frostarmor' ? 11 : 14), 17, 20]) d.spawnMon('slime', x * 32, 11 * 32, { respawn: false });
      for (const m of d.World.mons) { m.hp = m.max = 5000; } }, id);
    await t.wait(200); await t.key(id === 'icebolt' ? 'atk' : 's1', 100); await t.wait(id === 'absolutezero' ? 900 : 500);
    if (id === 'glacier' || id === 'absolutezero' || id === 'shards') await t.shot('k_skill_' + id);
    await t.wait(id === 'frostarmor' ? 1500 : 400);
    res[id] = await D(() => ({ keys: __dbg.P.keys.join(), sk: Object.keys(__dbg.P.skills).join(), dmg: __dbg.World.mons.reduce((a, m) => a + (m.max - Math.max(0, m.hp)), 0) | 0, frozen: __dbg.World.mons.filter(m => m.frzUntil).length, heat: Math.round(__dbg.World.hero.heat) }));
  }
  console.log('skills', JSON.stringify(res));
  await D(() => { const W = __dbg.World; for (const m of W.mons) m.alive = false; });
  await D(() => { __dbg.Game.push(makeSkillTree()); }); await t.wait(300); await t.shot('k_tree');
  await D(() => { __dbg.Game.stack = [__dbg.WorldMode]; __dbg.World.busy = 0; }); await t.wait(200);
  // shard 1
  await D(() => { const P = __dbg.P; Object.assign(P.base, { hp: 900, mag: 90, def: 40, res: 40 }); P.hp = 900; __dbg.World.hero = null; __dbg.World.load('mines2', 'Y'); __dbg.World.hero.x = 94 * 32; });
  await t.wait(600); await t.hold('right', 500); await t.skip(60); await t.wait(600); await stat('ifrit'); await fightOut('k_ifrit'); await t.skip(120); await t.wait(300); await stat('after ifrit');
  // shard 2
  await D(() => { __dbg.World.hero = null; __dbg.World.load('snow2', 'L'); __dbg.World.hero.x = 82 * 32; });
  await t.wait(600); await t.hold('right', 700); await t.skip(80); await t.wait(600); await stat('hardun'); await fightOut('k_hardun'); await t.skip(160); await t.wait(300); await stat('after hardun');
  console.log('frostheart', await D(() => __dbg.P.owned.frostheart || 0));
  // throne
  await D(() => { __dbg.World.hero = null; __dbg.World.load('citadel2', 'L'); __dbg.World.hero.x = 90 * 32 + 5; });
  await t.wait(500); await t.key('up'); await t.skip(80); await t.wait(400); await t.shot('k_throne'); await t.skip(200); await t.wait(500); await stat('echo');
  await fightOut('k_echo'); await stat('echo end'); await t.skip(120); await t.wait(1500); await t.shot('k_ending'); await t.skip(200); await t.wait(500); await stat('ending'); await t.wait(800); await t.shot('k_after_ending');
  console.log('saves', await D(() => JSON.stringify({ kael: !!localStorage.getItem('ember_heir_kael_v1'), rian: !!localStorage.getItem('ember_heir_save_v2'), opts: __dbg.TitleMode.opts() })));
};
