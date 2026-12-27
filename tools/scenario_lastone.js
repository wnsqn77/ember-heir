// The last thing in the last row: using it, or taking the last piece of gear apart, leaves the screen drawing; taking apart asks once.
module.exports = async t => {
  const ok = (n, c, x) => console.log((c ? 'ok   ' : 'BAD  ') + n + (x !== undefined ? ' ' + JSON.stringify(x) : '')), D = (f, a) => t.ev(f, a);
  await t.wait(600);
  await D(() => { const d = __dbg; d.applySave(d.newPlayer()); Object.assign(d.P.flags, { intro: 1, stolen: 1, proDone: 1 }); d.P.hp = 5; d.P.inv = { potion: 1 }; d.Game.stack = [d.WorldMode]; d.World.load('plains'); d.World.busy = 0; d.Game.push(makeItems()); });
  await t.wait(300); await t.key('ok'); await t.wait(500); ok('the last potion is drunk', !(await D(() => __dbg.P.inv.potion)), await D(() => __dbg.P.inv)); await t.shot('empty_bag');
  await D(() => { const d = __dbg; d.Game.stack = [d.WorldMode]; d.P.gold = 0; for (const id of ['g_a1', 'g_a2']) { d.P.gen[id] = { b: 'staff', rar: 2, ilvl: 5, st: { atk: 5 }, pass: {}, sock: [null], name: '시험 지팡이' }; } d.applySave(d.P); d.P.owned.g_a1 = 1; d.P.owned.g_a2 = 1; d.Game.push(makeSocket()); });
  const n = () => D(() => ['g_a1', 'g_a2'].filter(i => __dbg.P.owned[i] > 0).length);
  await t.wait(300); await t.key('down'); await t.wait(150); await t.key('s1'); await t.wait(200); ok('one press only asks', (await n()) === 2); await t.shot('ask');
  await t.key('up'); await t.wait(150); await t.key('s1'); await t.wait(150); ok('moving on asks anew', (await n()) === 2); await t.key('down'); await t.wait(150);
  await t.key('s1'); await t.wait(150); await t.key('s1'); await t.wait(300); ok('the second press does it', (await n()) === 1); await t.key('s1'); await t.wait(150); await t.key('s1'); await t.wait(300); ok('the last one too', (await n()) === 0, await D(() => __dbg.P.gold)); await t.shot('none_left');
};
