// UI captures: node tools/capture_ui.js <outdir>   (dist served on :8123)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
(async () => {
  const out = process.argv[2] || 'screenshots/ui/now'; fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('http://localhost:8123/index.html'); await p.waitForFunction(() => window.__dbg && __dbg.Game.stack.length > 0);
  await p.waitForTimeout(1200);
  const shot = n => p.locator('canvas#cv').screenshot({ path: path.join(out, n + '.png') });
  const key = async (k, ms = 80) => { await p.evaluate(k => __dbg.pressKey(k), k); await p.waitForTimeout(ms); await p.evaluate(k => __dbg.releaseKey(k), k); await p.waitForTimeout(120); };
  await shot('01_title'); await p.screenshot({ path: path.join(out, '00_page.png') });
  await key('ok'); await p.waitForTimeout(300); await shot('02_title_menu');
  const setup = () => p.evaluate(() => { const d = __dbg; d.P = d.newPlayer(); Object.assign(d.P.flags, { intro: 1, stolen: 1, igni: 1, ember1: 1 }); d.P.lv = 9; d.P.sp = 3; d.P.gold = 820; d.P.inv.potion = 3; d.P.inv.ether = 2; d.Game.stack = [d.WorldMode]; d.World.hero = null; d.World.load('village', 'L'); d.World.banner = null; });
  await setup(); await p.waitForTimeout(400); await shot('03_hud');
  await p.evaluate(() => { __dbg.World.hero.inv = 0; __dbg.P.hp = 20; }); await p.waitForTimeout(200); await shot('04_hud_lowhp');
  await p.evaluate(() => { __dbg.runScript(async () => { await __dbg.ui.say('엘다', '첫 불씨는 평원 너머 속삭임 숲에 있다. 마을 동쪽 길로 나가 평원을 따라 쭉 가거라.'); }); }); await p.waitForTimeout(1500); await shot('05_dialog'); await key('ok'); await key('ok');
  await p.evaluate(() => { __dbg.runScript(async () => { await __dbg.ui.say('', '모험을 기록할까?'); await __dbg.ui.choose(['기록한다', '그만둔다'], { cancel: 1 }); }); }); await p.waitForTimeout(900); await key('ok'); await p.waitForTimeout(400); await shot('06_choice'); await key('cancel');
  await p.evaluate(() => __dbg.ui.toast('잿불 포션을 얻었다')); await p.waitForTimeout(400); await shot('07_toast');
  await p.waitForTimeout(2500);
  await p.evaluate(() => __dbg.openMenu()); await p.waitForTimeout(400); await shot('08_menu');
  for (const [i, n] of [[0, 'status'], [1, 'skills'], [2, 'items'], [3, 'equip'], [4, 'quests'], [6, 'settings']]) {
    await p.evaluate(([i]) => { const d = __dbg; d.Game.stack = [d.WorldMode]; const f = [d.ui.makeStatus, d.ui.makeSkillTree, d.ui.makeItems, d.ui.makeEquip, d.ui.makeQuests, null, d.ui.makeSettings][i]; d.Game.push(f()); }, [i]);
    await p.waitForTimeout(400); await shot('09_' + n);
  }
  await p.evaluate(() => { const d = __dbg; d.Game.stack = [d.WorldMode]; d.runScript(() => d.ui.openShop(['potion', 'hipotion', 'ether', 'staff1', 'robe1'], '보리의 잡화점')); }); await p.waitForTimeout(600); await shot('10_shop');
  await p.evaluate(() => { const d = __dbg; d.Game.stack = [d.WorldMode]; d.World.hero = null; d.World.load('forest', 'L'); d.World.banner = null; const h = d.World.hero; h.x = 960; h.y = 0; d.World.dropToFloor(h); d.runScript(() => d.battle(['treant'], { x: h.x + 260 })); }); await p.waitForTimeout(2200); await shot('11_boss');
  await p.evaluate(() => { const d = __dbg; d.Game.stack = [d.WorldMode]; d.World.fight = null; d.runScript(() => d.ui.gameOver()); }); await p.waitForTimeout(4500); await key('ok'); await key('ok'); await p.waitForTimeout(800); await shot('12_gameover');
  console.log('errors', errs.length, errs.slice(0, 5).join('\n'));
  await b.close();
})();
