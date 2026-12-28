// Playtest driver: node tools/play.js <outdir> <scenario.js>
// Serves nothing itself: run `python3 -m http.server 8123` inside dist/ first.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
(async () => {
  const out = process.argv[2] || 'shots'; fs.mkdirSync(out, { recursive: true });
  const scen = require(path.resolve(process.argv[3]));
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1300, height: 900 } });
  const errs = []; // a check that fails counts too: BAD lines, console.error in a scenario, and `bad [...]` lists that are not empty (T-20261225-2)
  const log = console.log, cerr = console.error; console.error = (...a) => { errs.push('check: ' + a.join(' ')); cerr(...a); };
  console.log = (...a) => { if (/^(check: )?BAD\b/.test(String(a[0])) || (a[0] === 'bad' && String(a[1]) !== '[]')) errs.push('check: ' + a.join(' ')); log(...a); };
  p.on('console', m => { if (/error from the audio device/.test(m.text())) return log('note', m.text()); /* the PC's sound device, not the game; the next key press wakes the sound again */ if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
  p.on('pageerror', e => errs.push('pageerror: ' + e.message + '\n' + (e.stack || '').split('\n').slice(0, 4).join('\n')));
  await p.goto('http://localhost:' + (process.env.PORT || 8123) + '/index.html');
  await p.waitForFunction(() => window.__dbg && window.__dbg.Game.stack.length > 0, null, { timeout: 20000 });
  if (process.env.SLOW) await (await p.context().newCDPSession(p)).send('Emulation.setCPUThrottlingRate', { rate: +process.env.SLOW }); // SLOW=8: like a busy PC
  if (process.env.STALL) await p.evaluate(ms => setInterval(() => { const t = performance.now(); while (performance.now() - t < ms); }, 700), +process.env.STALL); // STALL=250: stops for a moment again and again
  let n = 0;
  // the game steps at most 0.05 s a picture, so when the PC is busy or stops for a moment its time falls behind the clock: a wait also lasts that much game time
  const pass = ([ms, k]) => new Promise(r => { // in the page; a key is let go here too, or a slow answer to the driver turns one press into a repeating one
    if (k) __dbg.pressKey(k); const t0 = performance.now(); let last = t0, sum = 0;
    const f = t => { sum += Math.max(0, Math.min(50, t - last)); last = Math.max(last, t); const real = performance.now() - t0; if ((sum >= ms && real >= ms) || real > ms * 4 + 1000) { if (k) __dbg.releaseKey(k); r(); } else requestAnimationFrame(f); }; requestAnimationFrame(f); });
  const wait = ms => Promise.all([p.waitForTimeout(ms), Promise.race([p.waitForTimeout(ms * 4 + 1000), p.evaluate(pass, [ms]).catch(() => { })])]);
  const press = (k, ms) => p.evaluate(pass, [ms, k]).catch(e => { if (!/context was destroyed|navigation/i.test(e.message)) throw e; }); // a key that opens the page anew
  const api = {
    p, wait,
    key: (k, ms = 80) => press(k, ms),
    hold: press,
    shot: async name => { n++; const f = path.join(out, String(n).padStart(2, '0') + '_' + name + '.png'); await p.locator('canvas#cv').screenshot({ path: f }); console.log('shot', f); },
    ev: (fn, arg) => p.evaluate(fn, arg),
    // press ok until no dialog/narration is on top (max n)
    skip: async (max = 400) => {
      const busyNow = () => p.evaluate(() => { const t = __dbg.Game.top(); return (t && t !== __dbg.WorldMode && t !== __dbg.TitleMode) || (__dbg.World.busy > 0 && !__dbg.World.fight) || __dbg.FXfade > 0; });
      // a slow machine can miss the two presses that start a new game: with no record at all, press on until there is a player (T-20261227-11)
      for (let i = 0; i < 40 && await p.evaluate(() => !__dbg.P && __dbg.Game.top() === __dbg.TitleMode && !Object.keys(localStorage).some(k => /_v\d$/.test(k))); i++) { await api.key('ok'); await p.waitForTimeout(250); }
      let idle = 0;
      for (let i = 0; i < max && idle < 8; i++) { if (await busyNow()) { idle = 0; await api.key('ok', 40); await wait(70); } else { idle++; await p.waitForTimeout(150); } }
    },
  };
  try { await scen(api); } catch (e) { errs.push('scenario: ' + e.message); }
  console.log = log; console.log('--- errors (' + errs.length + ') ---'); for (const e of [...new Set(errs)].slice(0, 30)) console.log(e);
  await b.close();
})();
