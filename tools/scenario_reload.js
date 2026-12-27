// A record made at the door of a walk-in scene: 이어하기 starts the scene again; with the 'last time' card it waits until the card is closed.
module.exports = async t => {
  const ok = (n, c, x) => console.log((c ? 'ok   ' : 'BAD  ') + n + (x !== undefined ? ' ' + JSON.stringify(x) : ''));
  await t.wait(600);
  const load = async (flags, map, hours) => { await t.ev(([fl, map, hours]) => { const d = __dbg; localStorage.clear(); d.applySave(d.newPlayer()); for (const f of fl.split(' ')) d.P.flags[f] = 1; d.P.lv = 20; const on = d.MAPS[map].onEnter; d.MAPS[map].onEnter = null; d.World.busy = 0; d.World.hero = null; d.World.load(map); d.MAPS[map].onEnter = on; d.P.map = map; d.P.x = d.World.hero.x; d.P.y = d.World.hero.y; d.saveGame(); const K = 'ember_heir_save_v2', s = JSON.parse(localStorage.getItem(K)); s.lastSave = Date.now() - hours * 3600e3; localStorage.setItem(K, JSON.stringify(s)); d.Game.stack = []; d.Game.push(d.TitleMode); }, [flags, map, hours]); await t.wait(300); await t.key('ok'); await t.wait(200); await t.ev(() => { __dbg.TitleMode.i = __dbg.TitleMode.opts().indexOf('이어하기'); }); await t.key('ok'); await t.wait(1800); };
  const S = () => t.ev(() => ({ map: __dbg.World.id, busy: __dbg.World.busy, scene: !!__dbg.P.flags.kScene, recap: !!(__dbg.Game.top() && __dbg.Game.top().recap) }));
  const base = 'stolen intro proDone ember1 ember2 ember3 gateMine mainSeal gateSnow confess havenRaid kaelRival kaelGate2 citSigil gateCit archiveDone frostDone execQ sirinDone';
  await load(base, 'throne', 0); let s = await S(); ok('the throne scene starts from a record', s.map === 'throne' && s.scene && s.busy > 0, s);
  await load(base, 'throne', 30); s = await S(); ok('the card comes first', s.recap && !s.scene, s); await t.wait(400); await t.key('ok'); await t.wait(900); s = await S(); ok('then the scene', !s.recap && s.scene, s);
  await load(base + ' kaelDone ending', 'throne', 0); s = await S(); ok('after the ending nothing starts', !s.scene && !s.busy, s);
  await load(base, 'village', 0); s = await S(); ok('the village is quiet', !s.busy, s);
};
