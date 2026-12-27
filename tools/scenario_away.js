// Another window in front stops the game; a broken or old record never loses the journey.
module.exports = async t => {
  const ok = (n, c, x) => console.log((c ? 'ok   ' : 'BAD  ') + n + (x !== undefined ? ' ' + JSON.stringify(x) : ''));
  await t.wait(600);
  await t.ev(() => { localStorage.clear(); const d = __dbg; d.applySave(d.newPlayer()); Object.assign(d.P.flags, { intro: 1, stolen: 1, proDone: 1 }); d.Game.stack = [d.WorldMode]; d.World.load('plains'); d.World.busy = 0; }); await t.wait(700);
  const clock = () => t.ev(() => __dbg.World.mons.map(m => Math.round(m.x)).join());
  await t.ev(() => dispatchEvent(new Event('blur'))); await t.wait(100); const a = await clock(); await t.wait(1500); const b = await clock();
  ok('foes stand still while another window is in front', a === b); await t.shot('away');
  await t.ev(() => dispatchEvent(new Event('focus'))); await t.wait(1500); ok('and go on when it is back', (await clock()) !== b);
  await t.ev(() => dispatchEvent(new Event('blur'))); await t.key('left'); await t.ev(() => dispatchEvent(new KeyboardEvent('keydown', { code: 'F1' }))); await t.wait(1200); ok('a key wakes it too', (await clock()) !== b);
  const K = 'ember_heir_save_v2';
  const r = await t.ev(K => { const d = __dbg, o = {}; d.P.gold = 111; d.saveGame(); d.P.gold = 222; d.saveGame(); o.good = d.loadSave('rian').gold;
    localStorage.setItem(K, localStorage.getItem(K).slice(0, 300)); o.cut = (d.loadSave('rian') || {}).gold; localStorage.setItem(K, 'null'); o.empty = (d.loadSave('rian') || {}).gold; localStorage.removeItem(K); o.none = d.loadSave('rian');
    d.applySave(Object.assign(d.newPlayer(), { map: 'nowhere', x: 50, y: 50 })); o.map = d.P.map; return o; }, K);
  ok('the good record is read', r.good === 222, r.good); ok('a cut or empty one falls back to the one before', r.cut === 111 && r.empty === 111, r); ok('no record stays no record', r.none === null); ok('an unknown map puts you in the village', r.map === 'village', r.map);
  const f = await t.ev(() => { const d = __dbg, s = Storage.prototype.setItem; Storage.prototype.setItem = () => { throw new Error('full'); }; const r = d.saveGame(); Storage.prototype.setItem = s; return r; }); await t.wait(300); ok('a write that fails says so', f === false); await t.shot('full');
  // a new start over a record asks first
  await t.ev(() => { const d = __dbg; d.applySave(d.newPlayer()); d.P.lv = 9; d.P.map = 'village'; d.World.load('village'); d.saveGame(); d.Game.stack = []; d.Game.push(d.TitleMode); }); await t.wait(400); await t.key('ok'); await t.wait(300);
  const T = () => t.ev(() => ({ o: __dbg.TitleMode.opts(), i: __dbg.TitleMode.i, top: __dbg.Game.top() === __dbg.TitleMode })); await t.ev(() => { __dbg.TitleMode.i = 0; }); await t.key('ok'); await t.wait(300); const q = await T(); await t.shot('sure');
  ok('a new start over a record asks first', q.top && q.o.length === 2 && q.i === 0, q); await t.key('ok'); await t.wait(300); const q2 = await T(); ok('no: back to the list, nothing lost', q2.top && q2.o[q2.i] === '새로운 모험' && (await t.ev(() => __dbg.loadSave('rian').lv)) === 9, q2);
  await t.key('ok'); await t.wait(200); await t.key('down'); await t.wait(200); await t.key('ok'); await t.wait(500); ok('yes: the new story starts', !(await T()).top);
  // saved inside what is a wall today: the hero must be able to walk
  const w = await t.ev(async () => { const d = __dbg, W = d.World, z = ms => new Promise(r => setTimeout(r, ms)), bad = []; for (const m of ['plains', 'forest', 'mines1', 'archive']) { let s = null; W.load(m); for (let x = 40; x < 80 && !s; x++) for (let y = 4; y < 60 && !s; y++) if (W.tileAt(x, y) === '#' && W.tileAt(x, y + 1) === '#' && W.tileAt(x, y - 1) === '#') s = [x, y]; if (!s) continue; W.load(m, [s[0] * 32 + 16, s[1] * 32 + 32]); d.Game.stack = [d.WorldMode]; W.busy = 0; await z(300); const x0 = W.hero.x; d.hold('right', 1); await z(500); d.hold('right', 0); const a = Math.abs(W.hero.x - x0); d.hold('left', 1); await z(900); d.hold('left', 0); if (Math.max(a, Math.abs(W.hero.x - x0)) < 20) bad.push(m + s); } return bad; });
  ok('a record inside a wall still lets you walk', !w.length, w);
};
