// 2026-12-28: map sound loudness and monster voices in the settings, the one-time word about an empty skill slot, the credits page
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a), ok = (n, c, x) => console.log((c ? 'ok   ' : 'BAD  ') + n, c || x === undefined ? '' : JSON.stringify(x));
  const boot = async () => { await t.p.reload({ waitUntil: 'commit' }); await t.p.waitForFunction(() => window.__dbg && __dbg.Game.stack.length > 0); await t.wait(500); };
  await t.key('ok'); await t.wait(300);
  await D(() => { const T = __dbg.TitleMode; T.i = T.opts().indexOf('만든 사람들'); }); await t.key('ok'); await t.wait(400); ok('the title opens the credits', await D(() => __dbg.Game.stack.length === 2)); await t.shot('credits');
  await t.key('cancel'); await t.wait(200); ok('and they close', await D(() => __dbg.Game.top() === __dbg.TitleMode));
  // settings from before these two rows: the place stays as loud as the effects were
  await D(() => localStorage.setItem(__set.key, JSON.stringify({ v: 1, all: 10, mus: 10, sfx: 4, mute: 0 }))); await boot(); ok('old settings: map sound = effects', await D(() => __set.CFG.amb === 4 && __set.CFG.mob === 1 && Math.abs(__set.Snd.vAmb - __set.Snd.vSfx) < 1e-9));
  await D(() => localStorage.removeItem(__set.key)); await boot(); await t.key('ok'); await t.wait(300);
  const start = keys => D(keys => { const d = __dbg; d.P = null; d.applySave(d.newPlayer()); Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1, ember1: 1, chSeen: {} }); Object.assign(d.P.skills, { fireball: 1 }); d.P.keys = keys; d.Game.stack = [d.WorldMode]; d.World.hero = null; d.World.load('plains', 'L'); d.World.toasts = []; }, keys);
  await D(() => { __dbg.Game.stack = [__dbg.TitleMode]; });
  await start(['fireball', null, null, null]); await t.wait(500); ok('every skill in a slot: no word', await D(() => !__dbg.P.flags.slotTip));
  await start([null, null, null, null]); await t.wait(500); ok('a skill in no slot: said', await D(() => __dbg.P.flags.slotTip === 1 && __dbg.World.toasts.some(q => /빈 스킬 칸/.test(q.text)))); await t.shot('slot');
  await D(() => { __dbg.World.toasts = []; }); await t.wait(400); ok('only once', await D(() => !__dbg.World.toasts.some(q => /빈 스킬 칸/.test(q.text))));
  // → held down while going into a page changed the first row by itself (the keys became WASD, the picture another size)
  const first = () => D(() => JSON.stringify([__set.CFG.all, __set.CFG.keys, __set.CFG.hint, localStorage.getItem('emberheir_view3')]));
  await D(() => { __set.CFG.all = 5; __set.open(); }); await t.wait(200);
  for (let pg = 0; pg < 4; pg++) { await D(pg => { const s = __dbg.Game.top(); s.inside = false; s.pg = pg; }, pg); const a = await first(); await t.hold('right', 900); await t.wait(80); ok('page ' + pg + ': → held only goes in', await D(() => __dbg.Game.top().inside) && a === await first(), [a, await first()]); }
  await D(() => { const s = __dbg.Game.top(); s.pg = 0; s.goIn(0); }); await t.hold('right', 900); ok('→ held on a loudness still runs on', await D(() => __set.CFG.all) > 7, await D(() => __set.CFG.all));
  await D(() => { __set.CFG.all = 10; __dbg.Game.top().close(); }); await t.wait(200);
  // sounds
  await t.wait(3000); const v = () => D(() => tSongs.Amb.a ? tSongs.Amb.a.volume : -1); const v1 = await v(); ok('the map has its sound', v1 > 0.01, v1);
  await D(() => { __set.open(); const s = __dbg.Game.top(); s.pg = 0; s.goIn(3); }); for (let i = 0; i < 10; i++) { await t.key('left', 40); await t.wait(60); } await t.shot('sound'); await t.wait(1500); ok('맵 바탕 소리 0 is silent, effects are not', await D(() => __set.CFG.amb === 0 && __set.CFG.sfx === 10 && __set.Snd.vSfx === 1) && await v() < 0.002, await v());
  await t.key('down'); await t.wait(80); await t.key('right'); await t.wait(80); ok('몬스터 소리 off', await D(() => __set.CFG.mob === 0));
  await t.key('cancel'); await t.wait(100); await t.key('cancel'); await t.wait(200);
  const speak = () => D(() => { tSongs.hush(); const h = __dbg.World.hero; return tSongs.mobSpeak({ d: { name: '슬라임' }, x: h.x + 60, w: 30 }); });
  ok('a monster is quiet', await speak() === false); await D(() => { __set.CFG.mob = 1; }); let s = false; for (let i = 0; i < 20 && !s; i++) { s = await speak(); await t.wait(150); } ok('and speaks when it is on', s);
};
