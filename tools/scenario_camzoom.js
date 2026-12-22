// 「다가서는 카메라」: boss down and dialogs pull the camera in, then it eases back to the everyday view (1.25; a boss arena is 1)
module.exports = async (t) => {
  const D = f => t.ev(f);
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(300); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1 }); Object.assign(d.P.base, { hp: 99999, mag: 60, def: 30 }); d.P.lv = 8; d.P.hp = 99999; d.World.hero = null; d.World.load('forest', 'L'); });
  await t.wait(600);
  await D(() => { const h = __dbg.World.hero; h.x = 130 * 32; h.y -= 64; });
  await t.wait(300);
  await D(() => { __dbg.battle(['treant'], { arena: [126 * 32, 146 * 32], music: 'boss' }); });
  await t.wait(2600);
  console.log('z idle', await D(() => CAMZ.z.toFixed(2)));
  await D(() => { const m = __dbg.World.mons.find(m => m.boss); m.inv = 0; m.hp = 1; m.next = 99; });
  for (let i = 0; i < 8 && await D(() => !!__dbg.World.mons.find(m => m.boss && m.alive)); i++) await t.key('atk', 120);
  console.log('alive', await D(() => !!__dbg.World.mons.find(m => m.boss && m.alive)));
  await D(() => { const m = __dbg.World.mons.find(m => m.boss && m.alive); if (m) __dbg.killMon(m); });
  await t.wait(350); console.log('z boss down', await D(() => CAMZ.z.toFixed(2))); await t.shot('cz_bossdown');
  await t.wait(2500); console.log('z after', await D(() => CAMZ.z.toFixed(2)));
  await D(() => { __dbg.ui.say('이그니', '카메라가 조금 다가온다. 대화 중에만.'); });
  await t.wait(700); console.log('z dialog', await D(() => CAMZ.z.toFixed(2))); await t.shot('cz_dialog');
  await t.key('ok'); await t.wait(200); await t.key('ok'); await t.wait(900);
  console.log('z closed', await D(() => CAMZ.z.toFixed(2)));
};
