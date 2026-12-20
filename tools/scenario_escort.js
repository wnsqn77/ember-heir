// 29차-1 남쪽으로 가는 천막: Vaylen -> walk the three refugees through forest (wolves) and plains (scouts) to Bram
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  const okN = async (n, w = 180) => { for (let i = 0; i < n; i++) { await t.key('ok'); await t.wait(w); } };
  const kill = async () => { await D(() => { for (const m of __dbg.World.mons) if (m.alive) __dbg.killMon(m); }); await t.wait(2200); };
  const goTrig = async (ch) => D((ch) => { const d = __dbg, e = d.World.ents.find(o => o.type === 'trig' && o.cond && o.fn && o.tx != null && d.World.m.rows[o.ty] && d.World.m.rows[o.ty][o.tx] === ch) || d.World.ents.find(o => o.type === 'trig' && o.ch === ch); if (!e) return 'no trig ' + ch; d.World.hero.x = e.x + 40; d.World.hero.y = e.y - d.World.hero.h - 4; d.World.hero.vy = 0; return 'at ' + Math.round(e.x); }, ch);
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1, ember1: 1, bella1: 1, tombDone: 1, mainSeal: 1, gateMine: 1, ember2: 1, havenRaid: 1, doorDone: 1, confess: 1, beaconQ: 1, beacon1: 1, beacon2: 1 }); d.P.lv = 16; Object.assign(d.P.base, { hp: 3000, mag: 250 }); d.P.hp = 3000; d.World.hero = null; d.World.load('ashpath', 'L'); });
  await t.wait(800);
  await D(() => { const d = __dbg, e = d.World.ents.find(o => o.id === 'beacon3'); d.World.hero.x = e.x - 30; d.World.hero.y = e.y - d.World.hero.h; d.runScript(() => e.talk()); }); await okN(24, 200); await t.wait(1800);
  await D(() => { for (const m of __dbg.World.mons) if (m.alive && m.boss) __dbg.killMon(m); }); await t.wait(2500); await okN(30, 200); await t.wait(800);
  console.log('after vaylen', await D(() => [__dbg.P.flags.vaylenDone, __dbg.P.flags.escortQ, __dbg.World.allies.filter(a => a.kind === 'refugee').length].join()));
  await t.shot('escort_start');
  // crouch + help up
  console.log('crouch', await D(() => { const a = __dbg.World.allies.find(a => a.kind === 'refugee'); a.hp = 0; a.down = 1; __dbg.World.hero.x = a.x; return a.down; }));
  await t.wait(400); await t.shot('escort_crouch'); await t.wait(2600);
  console.log('up', await D(() => { const a = __dbg.World.allies.find(a => a.kind === 'refugee'); return a.down + ' ' + a.hp; }));
  // forest ambush
  await D(() => { const d = __dbg; d.World.load('forest', 'R'); }); await t.wait(900);
  console.log('forest folk', await D(() => __dbg.World.allies.filter(a => a.kind === 'refugee').length));
  console.log(await D(() => { const d = __dbg, e = d.World.ents.find(o => o.type === 'trig' && o.cond && String(o.cond).includes('escAmbF') || (o.type === 'trig' && o.fn && String(o.fn).includes('escort') )); if (!e) return 'no trig'; d.World.hero.x = e.x; d.World.hero.y = e.y - d.World.hero.h - 4; return 'trig at ' + Math.round(e.x); }));
  await t.wait(600); await okN(3, 250); await t.wait(1200); await t.shot('escort_ambush'); await kill(); await okN(3, 250);
  console.log('ambF', await D(() => __dbg.P.flags.escAmbF));
  // village arrival
  await D(() => { const d = __dbg; d.World.load('village', 'R'); }); await t.wait(900);
  await D(() => { const d = __dbg, b = d.World.ents.find(o => o.id === 'bram'); d.World.hero.x = b.x + 60; d.World.hero.y = b.y - d.World.hero.h - 4; }); await t.wait(700);
  await t.shot('escort_bram'); await okN(16, 220); await t.wait(800);
  console.log('done', await D(() => [__dbg.P.flags.escortDone, __dbg.P.flags.escortQ, __dbg.World.allies.filter(a => a.kind === 'refugee').length, __dbg.P.flags.escortHurt].join()));
  await t.shot('escort_done');
};
