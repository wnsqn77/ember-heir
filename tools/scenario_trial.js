// 불씨의 시련: talk to the brazier, clear waves 1-5 (debug kill), take the reward, continue, lose on wave 6, return to the temple.
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  await D(() => { const d = __dbg; d.P = d.newPlayer(); Object.assign(d.P.flags, { intro: 1, stolen: 1, igni: 1, ember1: 1 }); d.P.lv = 12; d.Game.stack = [d.WorldMode]; d.World.hero = null; d.World.load('temple', 'trialsp'); });
  await t.wait(500); await t.shot('temple_trial_fire');
  await D(() => { __dbg.runScript(() => __dbg.trialTalk()); });
  // dialogs + choose 도전한다
  for (let i = 0; i < 25; i++) { if (await D(() => __dbg.World.id) === 'trial') break; await t.key('ok'); await t.wait(300); }
  await t.wait(1500); await t.shot('after_talk');
  console.log('stack', await D(() => __dbg.Game.stack.map(m => m.constructor && m.name || Object.keys(m).slice(0,3).join('/')).join(' | ')));
  console.log('map', await D(() => __dbg.World.id));
  let shotDone = false;
  for (let wave = 1; wave <= 6; wave++) {
    await t.p.waitForFunction(() => !!__dbg.World.fight, null, { timeout: 15000 });
    await t.wait(1200);
    const info = await D(() => __dbg.World.fight.mons.map(m => m.d.name + ':' + m.max));
    console.log('wave', wave, info.join(', '));
    if (!shotDone && wave === 5) { await t.shot('wave5_elite'); shotDone = true; }
    if (wave < 6) await D(() => { for (const m of __dbg.World.fight.mons) { m.hp = 0; m.alive = false; } });
    else { await t.shot('wave6'); await D(() => { __dbg.P.hp = 0; __dbg.heroDown(); }); }
    await t.wait(1800);
    if (wave === 5) { for (let i = 0; i < 6; i++) { await t.key('ok'); await t.wait(300); } }
  }
  await t.wait(2500); await t.skip(40); await t.wait(800);
  const end = await D(() => [__dbg.World.id, __dbg.P.flags.trialBest, __dbg.P.flags.trialR5, __dbg.P.owned.trial5, __dbg.P.hp, __dbg.World.hero.dead]);
  console.log('end', JSON.stringify(end));
  await t.shot('back_temple');
};
