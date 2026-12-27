// Plays a finished release for a minute with real keys:  node tools/release_check.js <what> [outdir]
//   what = path of 잿불의계승자.html (opened from file://) | http://... (the normal build) | exe:<command> (the PC build: started, closed, started again)
// Checks: starts, fonts, every picture and sound can be used, walking, a fight, music plays, save -> close -> open -> continue, nothing asked from the net.
// Pass = "errors (0)". The line "pictures" has one sum over all pixels: it must be the same for two builds of the same code.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), os = require('os'), { spawn } = require('child_process'), { pathToFileURL } = require('url');
const what = process.argv[2], out = path.resolve(process.argv[3] || 'shots_release'); fs.mkdirSync(out, { recursive: true });
const exe = what.startsWith('exe:') ? what.slice(4) : null, url = exe ? null : /^https?:/.test(what) ? what : pathToFileURL(path.resolve(what)).href, SLOW = +process.env.SLOW || 1;
const root = path.join(__dirname, '..'), music = fs.readdirSync(path.join(root, 'assets/game/music')).filter(f => /\.(ogg|mp3|wav)$/.test(f));
const pics = Object.keys(JSON.parse(fs.readFileSync(path.join(root, 'assets/game/manifest.json'), 'utf8')));
const errs = [], bad = (ok, msg) => { console.log(ok ? 'OK ' : 'BAD', msg); if (!ok) errs.push('check: ' + msg); }, wait = ms => new Promise(r => setTimeout(r, ms));
const dir = process.env.PROFILE || fs.mkdtempSync(path.join(os.tmpdir(), 'ember_check_')), port = +process.env.CDP || 9333;
let proc, ctx, br;
async function open() {
  const t0 = Date.now(); let p;
  if (exe) {
    proc = spawn(exe + ' --remote-debugging-port=' + port, { shell: true, detached: true, stdio: process.env.LOUD ? 'inherit' : 'ignore' });
    for (let i = 0; ; i++) { try { br = await chromium.connectOverCDP('http://127.0.0.1:' + port); if (br.contexts()[0].pages().length) break; await br.close(); } catch (e) { } if (i > 120 * SLOW) throw new Error('the program did not open'); await wait(500); }
    ctx = br.contexts()[0]; p = ctx.pages()[0];
  } else { ctx = await chromium.launchPersistentContext(dir, { viewport: { width: 1300, height: 900 } }); p = ctx.pages()[0] || await ctx.newPage(); }
  p.on('console', m => { if ((m.type() === 'error' || m.type() === 'warning') && !/Electron Security Warning/.test(m.text())) errs.push(m.type() + ': ' + m.text().slice(0, 300)); }); p.on('pageerror', e => errs.push('pageerror: ' + e.message + '\n' + (e.stack || '').split('\n').slice(0, 3).join('\n')));
  p.on('request', q => { const u = q.url(); if (!/^(data|blob|file|devtools):/.test(u) && !(url && /^http/.test(url) && u.startsWith(new URL(url).origin))) errs.push('asked the net: ' + u.slice(0, 200)); });
  if (!exe) await p.goto(url);
  await p.waitForFunction(() => window.__dbg && __dbg.Game.stack.length > 0, null, { timeout: 60000 * SLOW });
  console.log('open:', ((Date.now() - t0) / 1000).toFixed(1), 's'); return p;
}
async function close(p) {
  if (!exe) return ctx.close();
  await p.evaluate(() => window.close()).catch(() => { }); // like the window's X
  for (let i = 0; i < 60 && proc.exitCode === null; i++) await wait(250);
  if (proc.exitCode === null) { errs.push('the program did not end after its window was closed'); try { process.kill(-proc.pid); } catch (e) { } } await br.close().catch(() => { }); await wait(1000);
}
(async () => {
  let p = await open(); const key = async (k, ms = 80) => { await p.keyboard.down(k); await wait(ms * SLOW); await p.keyboard.up(k); }, shot = async n => { await p.screenshot({ path: path.join(out, n + '.png'), timeout: 60000 }); };
  const skip = async () => { for (let i = 0, idle = 0; i < 400 && idle < 6; i++) { if (await p.evaluate(() => { const d = __dbg, t = d.Game.top(); return (t && t !== d.WorldMode) || (d.World.busy > 0 && !d.World.fight) || d.FXfade > 0; })) { idle = 0; await key('KeyZ', 40); await wait(60); } else { idle++; await wait(150); } } };
  await wait(500); await p.evaluate(() => document.fonts.ready); await shot('1_title');
  console.log('page', await p.evaluate(() => [location.protocol, navigator.userAgent.match(/Chrome\/[\d.]+/)[0], window.EMBER_BUILD || '', innerWidth + 'x' + innerHeight].join(' ')));
  const f = await p.evaluate(async () => { for (const s of ['400 16px Galmuri11', '700 16px Galmuri11', '400 16px Galmuri9']) await document.fonts.load(s, '불씨'); return [...document.fonts].map(f => f.family + f.weight + ' ' + f.status); }); bad(f.length >= 3 && f.every(s => /loaded$/.test(s)), 'fonts ' + f.join(', '));
  const im = await p.evaluate(async keys => { let h = 0x811c9dc5, px = 0; const none = []; const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }); for (const k of keys) { const i = __dbg.IMG[k]; if (!i || !i.width) { none.push(k); continue; } c.width = i.width; c.height = i.height; g.drawImage(i, 0, 0); const d = new Uint32Array(g.getImageData(0, 0, c.width, c.height).data.buffer); for (let j = 0; j < d.length; j++) h = Math.imul(h ^ d[j], 16777619); px += d.length; } return { none, px, sum: (h >>> 0).toString(16) }; }, pics);
  bad(!im.none.length, `pictures ${pics.length - im.none.length}/${pics.length}, ${im.px} dots, sum ${im.sum} ${im.none.slice(0, 5)}`);
  await key('Enter'); await wait(500); // the first key opens the sound
  const au = await p.evaluate(async list => { const r = { bad: [], sec: 0, decoded: 0, silent: [] }, ac = new AudioContext(); for (const f of list) { const a = new Audio('music/' + f); a.preload = 'auto'; a.load(); const ok = await new Promise(res => { a.oncanplaythrough = () => res(1); a.onerror = () => res(0); setTimeout(() => res(0), 15000); }); if (!ok || !(a.duration > 0)) { r.bad.push(f); continue; } r.sec += a.duration; if (location.protocol === 'file:' && !window.EMBER_BUILD) continue; /* fetch does not work there and the game does not need it */ const b = await ac.decodeAudioData(await (await fetch('music/' + f)).arrayBuffer()); let m = 0; for (const v of b.getChannelData(0)) m = Math.max(m, Math.abs(v)); r.decoded++; if (m < 0.01) r.silent.push(f); } await ac.close(); return r; }, music);
  bad(!au.bad.length && !au.silent.length, `sounds ${music.length - au.bad.length}/${music.length} can play, ${au.decoded} decoded, ${au.sec.toFixed(1)} s in all ${au.bad} ${au.silent}`);
  // a new game with real keys: the opening, then a walk
  await key('Enter'); await wait(600); await skip(); await wait(300); await shot('2_start');
  const at = () => p.evaluate(() => ({ map: __dbg.World.id, x: Math.round(__dbg.World.hero.x), y: Math.round(__dbg.World.hero.y) }));
  // a field with one enemy in front of the hero
  await p.evaluate(() => { const d = __dbg; Object.assign(d.P.flags, { intro: 1, proDone: 1, stolen: 1, igni: 1 }); d.World.hero = null; d.World.load('plains', 'L'); }); await wait(800); await skip();
  const a0 = await at(); await key('ArrowRight', 700); const a1 = await at(); bad(a1.x > a0.x + 40, `walk ${JSON.stringify(a0)} -> ${JSON.stringify(a1)}`);
  await key('KeyX', 120); await wait(700); await skip();
  const hp0 = await p.evaluate(() => { const d = __dbg, h = d.World.hero; window.__m = d.World.mons.filter(m => !m.dead).sort((a, b) => Math.abs(a.x - h.x) - Math.abs(b.x - h.x))[0]; if (!__m) return null; window.__h0 = __m.hp; h.x = __m.x - 50; h.y = __m.y; h.face = 1; return __m.hp; });
  let hp = hp0; for (let i = 0; i < 25 && hp === hp0; i++) { await p.evaluate(() => { const h = __dbg.World.hero; if (!__m.dead && Math.abs(h.x - __m.x) > 60) { h.x = __m.x - 50; h.y = __m.y; } h.face = __m.x > h.x ? 1 : -1; }); await key('KeyZ', 60); if (i === 3) await shot('3_fight'); await wait(200); hp = await p.evaluate(() => __m.dead ? 0 : __m.hp); }
  bad(hp0 > 0 && hp < hp0, `fight: enemy ${hp0} -> ${hp}`); await shot('4_field');
  const m = await p.evaluate(async () => { const A = window.__audio, a = A.mus, t = a ? a.currentTime : 0; await new Promise(r => setTimeout(r, 1500)); return { name: A.musName, moved: a ? +(a.currentTime - t).toFixed(1) : 0, vol: a ? +a.volume.toFixed(2) : 0, bad: Object.keys(A.bad), played: Object.keys(A.base).length }; });
  bad(m.moved > 0.5 && m.vol > 0 && !m.bad.length, 'music ' + JSON.stringify(m));
  const fps = await p.evaluate(() => new Promise(r => { let n = 0; const t = performance.now(), f = () => { n++; performance.now() - t > 2000 ? r(Math.round(n / 2)) : requestAnimationFrame(f); }; requestAnimationFrame(f); })); console.log('frames a second here:', fps);
  // save, close the whole program, open it again, continue
  await wait(600); await skip(); const s0 = await p.evaluate(() => { const h = __dbg.World.hero; Object.assign(__dbg.P, { x: h.x, y: h.y, map: __dbg.World.id }); return { ok: __dbg.saveGame(), map: __dbg.World.id, x: Math.round(h.x), lv: __dbg.P.lv }; });
  bad(s0.ok, 'saved ' + JSON.stringify(s0)); await wait(500); await close(p);
  p = await open(); await wait(600); await key('Enter'); await wait(500); const o = await p.evaluate(() => __dbg.TitleMode.opts()); bad(o.includes('이어하기'), 'title after opening again: ' + o.join(' / ')); await shot('5_title_again');
  await key('Enter'); await wait(1500); const s1 = await p.evaluate(() => __dbg.World.hero && { map: __dbg.World.id, x: Math.round(__dbg.World.hero.x), lv: __dbg.P.lv }); await shot('6_continued');
  bad(s1 && s1.map === s0.map && Math.abs(s1.x - s0.x) < 60, 'continued ' + JSON.stringify(s1)); await close(p);
})().catch(e => errs.push('stopped: ' + e.stack)).finally(() => { console.log('--- errors (' + errs.length + ') ---'); for (const e of [...new Set(errs)].slice(0, 20)) console.log(e); if (proc && proc.exitCode === null) try { process.kill(-proc.pid); } catch (e) { } process.exit(errs.length ? 1 : 0); });
