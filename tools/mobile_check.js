const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ ...devices['iPhone 13'] }); const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('http://localhost:8123/index.html'); await p.waitForTimeout(2500);
  await p.tap('[data-k="atk ok"]'); await p.waitForTimeout(400); await p.tap('[data-k="atk ok"]'); await p.waitForTimeout(800);
  await p.screenshot({ path: process.argv[2] + '/mobile.png' });
  await p.setViewportSize({ width: 844, height: 390 }); await p.waitForTimeout(500); await p.screenshot({ path: process.argv[2] + '/mobile_land.png' });
  console.log('errors', errs); await b.close();
})();
