// Consistent before/after captures: node tools/capture.js <outdir>
// Needs `python3 -m http.server 8123` inside dist/.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
(async () => {
  const out = process.argv[2] || 'screenshots/now'; fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('http://localhost:8123/index.html'); await p.waitForFunction(() => window.__dbg && __dbg.Game.stack.length > 0);
  await p.waitForTimeout(1500);
  const shot = async n => p.locator('canvas#cv').screenshot({ path: path.join(out, n + '.png') });
  await shot('00_title'); await p.screenshot({ path: path.join(out, '00_page.png') });
  const key = async (k, ms) => { await p.evaluate(k => __dbg.pressKey(k), k); await p.waitForTimeout(ms); await p.evaluate(k => __dbg.releaseKey(k), k); };
  const scene = async (name, map, walk, o = {}) => {
    await p.evaluate(([map, o]) => { const d = __dbg; d.P = d.newPlayer(); Object.assign(d.P.flags, { intro: 1, stolen: 1, igni: 1, ember1: 1 }); d.P.lv = o.lv || 10; d.P.hp = 9999; d.P.base.hp = 9999; d.Game.stack = [d.WorldMode]; d.World.hero = null; d.World.load(map, o.sp || 'L'); d.World.banner = null; }, [map, o]);
    await p.waitForTimeout(300);
    if (walk) await key('right', walk);
    if (o.atk) { for (let i = 0; i < 6; i++) { await key('atk', 90); await p.waitForTimeout(60); } }
    if (o.jump) { await p.evaluate(() => __dbg.pressKey('jump')); await p.waitForTimeout(220); }
    await p.waitForTimeout(o.wait || 200);
    await shot(name);
    if (o.jump) await p.evaluate(() => __dbg.releaseKey('jump'));
  };
  await scene('01_village', 'village', 1400);
  await scene('02_plains', 'plains', 2600, { atk: 1 });
  await scene('03_forest', 'forest', 1800, { jump: 1 });
  await scene('04_mines', 'mines1', 2000, { atk: 1 });
  await scene('05_snow', 'snow1', 1200);
  await scene('06_citadel', 'citadel1', 1500, { atk: 1 });
  // boss fight
  await p.evaluate(() => { const d = __dbg; d.P = d.newPlayer(); Object.assign(d.P.flags, { intro: 1, stolen: 1, igni: 1 }); d.P.lv = 10; d.P.base.hp = 9999; d.P.hp = 9999; d.Game.stack = [d.WorldMode]; d.World.hero = null; d.World.load('forest', 'L'); d.World.banner = null; d.World.mons = []; const h = d.World.hero; h.x = 30 * 32; h.y = 0; d.World.dropToFloor(h); d.World.cam.x = h.x - 300; d.runScript(() => d.battle(['treant'], { x: h.x + 260 })); });
  await p.waitForTimeout(2500);
  for (let i = 0; i < 8; i++) { await key('atk', 90); await p.waitForTimeout(60); }
  await shot('07_boss');
  await p.evaluate(() => { __dbg.openMenu && __dbg.openMenu(); }); await p.waitForTimeout(500); await shot('08_menu');
  console.log('errors', errs.length, errs.slice(0, 5).join('\n'));
  await b.close();
})();
