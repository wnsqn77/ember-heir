// REQ-ART-161, 162, 169: every item, piece of gear and weapon skill with its picture and name; the same in the menus, the shop and on the ground
module.exports = async t => {
  const D = (f, a) => t.ev(f, a), ok = (n, c, x) => console.log((c ? 'ok   ' : 'BAD  ') + n, x === undefined ? '' : JSON.stringify(x));
  await t.wait(500); await D(() => localStorage.clear()); await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  const n = await D(() => window.tIcons.all().length); ok('things listed', n > 90, n);
  ok('every id is real', (await D(() => [...Object.keys(tIcons.PIC), ...Object.keys(tIcons.WPN)].filter(k => !tIcons.all().includes(k)))).length === 0);
  for (let p = 0; p * 84 < n; p++) {
    await D(p => { const L = tIcons.all().slice(p * 84, p * 84 + 84), g = document.getElementById('cv').getContext('2d'); __dbg.Game.push({ opaque: true, icons: 1, update() { }, draw() { g.fillStyle = '#1e1830'; g.fillRect(0, 0, 1280, 720); L.forEach((id, i) => { const x = 12 + i % 7 * 180, y = 10 + Math.floor(i / 7) * 58; tIcons.draw(id, x, y); g.fillStyle = '#fffaf0'; g.font = '15px sans-serif'; g.textAlign = 'left'; g.textBaseline = 'top'; g.fillText(tIcons.name(id), x + 38, y + 6); }); } }); }, p);
    await t.wait(300); await t.shot('all' + p); await D(() => { const G = __dbg.Game; G.pop(G.top()); }); await t.wait(100);
  }
  // menus
  await D(() => { const d = __dbg, f = d.P.flags; Object.assign(f, { stolen: 1, intro: 1, igni: 1, proDone: 1, ember1: 1, ending: 1 }); d.P.lv = 30; d.P.gold = 50000; for (const k of ['hipotion', 'megapotion', 'hiether', 'antidote', 'warp', 'frostshard', 'gem_fire', 'gem_ice', 'rune_hwa']) d.P.inv[k] = 3; for (const k of Object.keys(tIcons.WPN).concat(Object.keys(tIcons.PIC))) if (d.EQUIP[k]) d.P.owned[k] = 1; d.P.eq.wpn = 'forgehammer'; d.P.eq.acc = 'trial10'; });
  await D(() => __dbg.Game.push(__dbg.ui.makeItems())); await t.wait(400); await t.shot('items'); await t.key('cancel'); await t.wait(200);
  await D(() => __dbg.Game.push(__dbg.ui.makeEquip())); await t.wait(400); await t.shot('equip'); await t.key('ok'); await t.wait(300); await t.shot('equip_wpn'); for (let i = 0; i < 8; i++) await t.key('down', 40); await t.wait(200); await t.shot('equip_wpn2'); await t.key('cancel'); await t.wait(150); await t.key('down'); await t.key('down'); await t.key('ok'); await t.wait(300); await t.shot('equip_acc');
  for (let i = 0; i < 4; i++) { await t.key('cancel'); await t.wait(120); }
  // on the ground
  await D(() => { const d = __dbg; while (d.Game.stack.length > 1) d.Game.stack.pop(); d.World.hero = null; d.World.load('plains', 'start'); d.Game.stack = [d.WorldMode]; }); await t.wait(900);
  await D(() => { const h = __dbg.World.hero; h.inv = 9; ['trial10', 'gravebone', 'forgehammer', 'armor2', 'antidote', 'hipotion', 'minerlamp', 'dagger'].forEach((id, i) => window.dropItem && dropItem(h.x + 90 + i * 44, h.y, id)); }); await t.wait(700); await t.shot('ground');
};
