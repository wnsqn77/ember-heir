// 50차-5 지난 이야기: old save → window and any key closes it; fresh save → none; a closed chapter is remembered
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a), bad = [];
  const ok = (n, c, x) => { console.log((c ? 'ok   ' : 'BAD  ') + n, x === undefined ? '' : JSON.stringify(x)); if (!c) bad.push(n); };
  const top = () => D(() => { const m = __dbg.Game.top(); return m && m.recap ? m.recap.map(r => r[0] + ' = ' + r[1].join('/')) : null; });
  const cont = async (who, ms) => { // rewrite the save time, go back to the title, choose 이어하기
    await D(([who, ms]) => { const k = Object.keys(localStorage).find(k => { try { const d = JSON.parse(localStorage[k]); return d && d.flags && (d.hero === 'kael') === (who === 'kael'); } catch (e) { return false; } }); const d = JSON.parse(localStorage[k]); d.lastSave = Date.now() - ms; localStorage[k] = JSON.stringify(d); __dbg.Game.stack = []; __dbg.Game.push(__dbg.TitleMode); }, [who, ms]);
    await t.wait(300); await t.key('ok'); await t.wait(300);
    await D(w => { __dbg.TitleMode.i = __dbg.TitleMode.opts().indexOf(w === 'kael' ? '서리골의 봄 이어하기' : '이어하기'); }, who);
    await t.key('ok'); await t.wait(1800);
  };
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { Object.assign(__dbg.P.flags, { stolen: 1, intro: 1, ember1: 1, ember2: 1, ember3: 1, gateMine: 1, gateSnow: 1, confess: 1, kaelRival: 1, kaelAlly: 1, gateCit: 1, brQ: 1, archiveDone: 1 }); __dbg.World.hero = null; __dbg.World.load('citadel1', 'L'); });
  await t.wait(1500); await t.skip(200);
  await D(() => { __dbg.P.flags.shQ = 1; }); await t.wait(700); await D(() => { __dbg.P.flags.shDone = 1; }); await t.wait(1200);
  ok('closed chapter kept', await D(() => __dbg.P.flags.chLast) === '얼음 너머의 교대 종', await D(() => __dbg.P.flags.chLast));
  await D(() => __dbg.warpTo('snow1', 'L')); await t.wait(1500); await t.skip(120);
  await cont('rian', 2 * 864e5 + 5000); const r = await top(); ok('window after two days', r && r.length >= 3, r); await t.shot('recap');
  const x0 = await D(() => __dbg.World.hero.x); await t.key('left', 200); await t.wait(300); ok('any key closes', !(await top())); ok('hero did not jump away', Math.abs(await D(() => __dbg.World.hero.x) - x0) < 80);
  await cont('rian', 4 * 36e5); await t.shot('hours'); ok('window after four hours', !!(await top())); await t.key('ok'); await t.wait(200);
  await cont('rian', 36e5); ok('none after one hour', !(await top()));
  console.log('bad', JSON.stringify(bad));
};
