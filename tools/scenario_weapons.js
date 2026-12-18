// Weapons: every weapon skill (key E) against dummies, unique effects, boss gifts, and the equipment screen.
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1 }); d.P.lv = 30; Object.assign(d.P.base, { hp: 2000, mp: 900, atk: 60, mag: 120 }); d.P.skills = { firebolt: 5, fireball: 3 }; d.P.keys = ['fireball', null, null, null]; d.World.hero = null; d.World.load('plains', 'L'); });
  await t.wait(600);
  const wpns = await D(() => Object.keys(__dbg.EQUIP).filter(k => __dbg.EQUIP[k].ws));
  for (const w of wpns) {
    const r = await D((w) => {
      const d = __dbg, h = d.World.hero;
      d.P.eq.wpn = w; d.P.mp = 900; d.P.hp = 2000; h.cd = {}; h.x = 10 * 32; h.face = 1; h.inv = 0;
      d.World.mons = []; d.World.haz = []; d.World.hits = [];
      for (const x of [13, 16, 19]) d.spawnMon('slime', x * 32, 11 * 32, { respawn: false });
      for (const m of d.World.mons) { m.hp = m.max = 9000; }
      return weaponSkill();
    }, w);
    await t.wait(200); await t.key('ws', 30); await t.wait(200); await t.shot('ws_' + w + '_a'); await t.wait(350); await t.shot('ws_' + w + '_b');
    await t.wait(1400);
    const res = await D(() => ({ dmg: __dbg.World.mons.reduce((a, m) => a + (m.max - Math.max(0, m.hp)), 0) | 0, mp: Math.round(__dbg.P.mp), hp: Math.round(__dbg.P.hp), cd: JSON.stringify(__dbg.World.hero.cd), rush: !!__dbg.World.hero.buffs.rush }));
    console.log(w, r, JSON.stringify(res));
  }
  // HUD with the E slot on cooldown
  await t.shot('hud_eslot');
  // unique effects
  const u = await D(() => {
    const d = __dbg, h = d.World.hero, o = {};
    d.World.mons = []; d.World.hits = [];
    d.P.eq.wpn = 'sword3'; h.heat = 0; const m = d.spawnMon('slime', h.x + 60, h.y, { respawn: false }); killMon(m); o.sword3Heat = h.heat;
    d.P.eq.wpn = 'ifritclaw'; h.inv = 0; const n0 = d.World.hits.length; hurtHero(10, 'phys', null); o.ifritHit = d.World.hits.length - n0;
    d.P.eq.wpn = 'staff4'; o.revive = stats().p.revive; d.P.eq.wpn = 'sword4'; o.pierce = stats().p.pierce; o.crit = +stats().crit.toFixed(3);
    d.P.eq.wpn = 'staff5'; o.cdr = stats().p.cdr; o.heatGain = stats().p.heatGain;
    d.P.eq.wpn = 'frostheart'; o.frz = stats().p.freezeImm;
    d.P.eq.wpn = 'catstaff'; d.P.hp = 100; const m2 = d.spawnMon('slime', h.x + 60, h.y, { respawn: false }); killMon(m2); o.catHeal = Math.round(d.P.hp - 100);
    d.P.eq.wpn = 'oathsword'; const mx = stats().hp; d.P.hp = mx * 0.2; h.inv = 0; const b1 = d.P.hp; hurtHero(100, 'phys', null); const lowD = b1 - d.P.hp; d.P.eq.wpn = 'sword3'; d.P.hp = mx * 0.2; h.inv = 0; const b2 = d.P.hp; hurtHero(100, 'phys', null); o.oathRatio = +(lowD / (b2 - d.P.hp)).toFixed(2); d.P.hp = mx;
    o.before = { ...d.P.owned }; bossWeapon({ id: 'treant' }); bossWeapon({ id: 'treant' }); o.night = d.P.owned.nightstaff;
    return o;
  });
  console.log('uniq', JSON.stringify(u));
  // equipment screen
  await D(() => { const d = __dbg; d.P.eq.wpn = 'staff3'; d.P.owned = { staff0: 1, staff1: 1, staff2: 1, sword2: 1, nightstaff: 1, fang: 1, ifritclaw: 1, sword3: 1, frostheart: 1, staff4: 1, sword4: 1, staff5: 1, trial20: 1, robe2: 1, armor3: 1, pendant: 1 }; d.World.mons = []; d.Game.push(makeEquip()); });
  await t.wait(300); await t.shot('eq_slots');
  await t.key('ok'); await t.wait(200); await t.shot('eq_pick_top');
  for (let i = 0; i < 3; i++) { await t.key('down'); await t.wait(80); }
  await t.shot('eq_pick_3');
  for (let i = 0; i < 6; i++) { await t.key('down'); await t.wait(80); }
  await t.shot('eq_pick_9');
  await t.key('ok'); await t.wait(100); await t.shot('eq_equipped');
  console.log('eq', await D(() => JSON.stringify(__dbg.P.eq)));
  await t.key('down'); await t.key('ok'); await t.wait(200); await t.shot('eq_arm');
  await t.key('cancel'); await t.wait(80); await t.key('cancel'); await t.wait(200);
  // shop with weapons
  await D(() => { __dbg.P.gold = 5000; __dbg.ui.openShop(['potion', 'hiether', 'staff3', 'sword3', 'frostring', 'pendant'], '오토의 북방 상점'); });
  await t.wait(200); await t.shot('shop_top'); await t.key('ok'); await t.wait(150); await t.shot('shop_buy_potion');
  await t.key('down'); await t.key('down'); await t.wait(100); await t.shot('shop_buy_staff3');
  await t.key('ok'); await t.wait(100); await t.shot('shop_bought');
  console.log('shop', await D(() => JSON.stringify({ g: __dbg.P.gold, s3: __dbg.P.owned.staff3 })));
};
