// Plays the whole story by itself, from a new game to an ending, one part after another with the real saves:
//   PORT=8124 node tools/whole.js <outdir> <seed> [parts=123] [minutes per part=12]   (CONT=1 goes on from <outdir>/save.json)
// A bot inside the page walks the maps, talks to everyone, picks random answers, steps on every trigger and wins every fight.
// Frames run as fast as the machine allows (game time, not clock time). It reports page errors, places where it got stuck, and how far each part came.
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const out = process.argv[2] || 'whole', seed = +(process.argv[3] || 1), parts = process.argv[4] || '123', mins = +(process.argv[5] || 12); fs.mkdirSync(out, { recursive: true });
const PART = { 1: { row: '새로운 모험', end: 'ending', clear: null, save: 'ember_heir_save_v1' }, 2: { row: '카엘의 이야기', end: 'k11done', clear: 'ember_heir_kael1_clear' }, 3: { row: '리안 2편', end: 'r10done', clear: 'ember_heir_rian2_clear' } };

const fast = () => { // frames back to back with an even clock; only one in eight is really painted
  let now = 1000, q = []; const ch = new MessageChannel(); ch.port1.onmessage = () => { const L = q; q = []; now += 1000 / 60; window.__fr = (window.__fr || 0) + 1; window.__nodraw = window.__fr % 8 !== 0; for (const f of L) f(now); if (window.__bot) Promise.resolve().then(() => 0).then(() => 0).then(() => 0).then(() => window.__bot()); }; // after the frame's own promises, like a real key press
  window.requestAnimationFrame = f => { q.push(f); if (q.length === 1) ch.port2.postMessage(0); return 1; };
  const C = CanvasRenderingContext2D.prototype; for (const k of ['fillRect', 'drawImage', 'fillText', 'strokeText', 'fill', 'stroke', 'strokeRect']) { const f = C[k]; C[k] = function (...a) { if (window.__nodraw && this.canvas && this.canvas.id === 'cv') return; return f.apply(this, a); }; }
};

const bot = ({ seed, end }) => {
  let s = seed * 7919 + 13; const R = n => { s = (s * 1103515245 + 12345) & 0x7fffffff; return Math.floor(s / 0x7fffffff * n); };
  const B = window.B = { log: [], stuck: [], visits: {}, order: [], done: {}, fights: 0, talks: 0, maps: 0, state: 'go', end: false };
  const say = m => { B.log.push(`[${window.__fr}] ${m}`); (B.keep = B.keep || []).push(m); if (B.keep.length > 30) B.keep.shift(); }, D = __dbg; let top0 = null, same = 0, busyN = 0, cool = 0, visit = 0, inVisit = {}, map0 = null, fightN = 0, act = null, flags0 = '', idle = 0;
  const nf = () => Object.keys(D.P.flags).length, tap = k => { D.pressKey(k); held.push(k); }, held = []; const put = (x, y) => { const h = D.World.hero; h.x = x; h.y = y; h.vx = h.vy = 0; h.roll = h.dash = null; };
  window.__bot = () => {
    try {
      while (held.length) D.releaseKey(held.pop()); if (B.end || !D.P) return; const T = D.Game.top(), W = D.World, P = D.P; if (P.flags[end] && !B.reached) { B.reached = window.__fr; say('reached ' + end); }
      if (T === D.TitleMode) { if (B.reached) B.end = true; return; }
      if (cool > 0) { cool--; return; } if (W.hero && !W.hero.dead) { W.hero.inv = Math.max(W.hero.inv || 0, 1); const st = D.stats(); P.hp = st.hp; P.mp = st.mp; }
      if (T !== D.WorldMode) { // a page, a choice, a menu, a small game
        if (window.__page && window.__page(T)) return; if (T !== top0) { top0 = T; same = 0; if (/opts\.forEach/.test(String(T.draw)) && R(10) < (W.id === 'trial' ? 7 : 4)) { tap('down'); return; } } same++; if (same % 2) return; const n = same / 2; if (n > 60 && n % 9 === 0) tap('cancel'); else if (R(5) === 0) tap(['down', 'up', 'right', 'left', 'jump'][R(5)]); else tap('ok');
        if (same === 6000) { B.stuck.push('page: ' + W.id + ' ' + String(T.draw).slice(0, 160)); say('STUCK page'); } if (same > 6000 && same % 1200 === 0) { D.Game.stack = [D.WorldMode]; } return;
      }
      top0 = null; if (!W.hero) return;
      if (W.fight) { fightN++; busyN = 0; if (fightN % 7 === 0) tap(['atk', 's1', 's2', 's3', 's4', 'jump', 'roll', 'duo', 'left', 'right'][R(10)]); if (fightN > 200 + R(200)) { for (const m of [...W.fight.mons]) if (m.alive) D.dmgMon(m, { fixed: 99999, el: 'phys' }); if (fightN === 3000) { B.stuck.push('fight: ' + W.id + ' ' + W.fight.mons.map(m => m.id)); say('STUCK fight'); } } return; }
      if (fightN) { B.fights++; fightN = 0; }
      if (W.busy > 0 || (D.FX && D.FX.fade > 0.05)) { busyN++; if (busyN % 40 === 0) tap(['ok', 'right', 'jump', 'atk', 'left', 'up'][R(6)]); if (busyN === 60 * 60) { B.stuck.push('scene: ' + W.id + ' busy ' + W.busy + ' after ' + (act || '')); say('STUCK scene ' + W.id + ' ' + act); } if (busyN > 60 * 90) { W.busy = 0; busyN = 0; D.FX.fade = D.FX.fadeTarget = 0; } return; }
      busyN = 0; if (W.id !== map0) { map0 = W.id; visit++; inVisit = {}; B.maps++; B.visits[map0] = (B.visits[map0] || 0) + 1; B.order.push(map0); idle = 0; act = null; cool = 6; for (const m of W.mons) if (m.alive && R(3)) D.killMon(m); return; }
      if (window.__extra && window.__extra(B, R, put, tap)) { cool = 4; return; }
      const key = e => W.id + ':' + (e.id || e.type) + ':' + Math.round(e.ox ?? e.tx ?? e.x), vis = e => W.vis(e) && !e.hidden, n0 = nf();
      if (act && act.e) { const e = act.e; if (act.n++ < 4) { if (act.n === 1 && !W.busy) { put(e.x - 11 + act.dx, e.y - 64); if (e.type !== 'trig') tap('up'); } else if (act.n === 3 && e.type === 'obj') tap('atk'); cool = 5; return; } act = null; }
      const cand = W.ents.filter(e => ['npc', 'obj', 'trig', 'sign', 'chest', 'save'].includes(e.type) && !e.dead && vis(e) && !inVisit[key(e) + (e.type === 'trig' || e.id === 'x' ? nf() : '')] && (B.done[key(e)] === undefined || B.done[key(e)] !== n0));
      if (cand.length) { const e = cand.find(e => e.type === 'trig') || cand[R(cand.length)]; inVisit[key(e) + (e.type === 'trig' || e.id === 'x' ? nf() : '')] = 1; say(key(e)); B.done[key(e)] = n0; act = { e, n: 0, dx: e.type === 'trig' ? 0 : -12, toString: () => key(e) }; B.talks++; return; }
      // on to the next map: the door or edge whose other side was seen longest ago
      const ways = W.ents.filter(e => e.type === 'door' && vis(e) && e.to).map(e => ({ to: e.to[0], e })); if (W.m.left) ways.push({ to: W.m.left[0], x: -8 }); if (W.m.right) ways.push({ to: W.m.right[0], x: W.w * 32 + 2 });
      if (window.__goal) { const g = window.__goal(P, W); if (g && g !== W.id && B.order.length - B.order.lastIndexOf(g) > 7) { act = 'travel to ' + g; D.runScript(() => D.warpTo(g, D.MAPS[g].legend && 'L' in D.MAPS[g].legend ? 'L' : 'start')); cool = 120; return; } } // like the game's own quick travel: back to where the main errand is
      const free = ways.filter(w => !inVisit['way' + w.to]); if (!free.length) { idle++; if (idle > 3) { if (!ways.length || idle > 6) { const all = Object.keys(B.visits); say('no way out of ' + W.id); const to = P.tale ? W.id : all[R(all.length)]; inVisit = {}; B.done = {}; /* a chapter's map lets go only when its story is done: look at everything again */ D.runScript(() => D.warpTo(to, D.MAPS[to].legend && 'L' in D.MAPS[to].legend ? 'L' : 'start')); cool = 120; idle = 0; return; } inVisit = {}; } cool = 20; return; }
      free.sort((a, b) => B.order.lastIndexOf(a.to) - B.order.lastIndexOf(b.to) + (R(3) - 1) * 0.5); const w = free[0]; inVisit['way' + w.to] = 1; act = 'way to ' + w.to; if (w.e) { put(w.e.x - 11, w.e.y - 64); tap('up'); } else { const y = W.hero.y; W.hero.x = w.x; W.hero.y = y; tap(w.x < 0 ? 'left' : 'right'); } cool = 30;
    } catch (e) { B.stuck.push('bot: ' + e.message + ' ' + (e.stack || '').split('\n')[1]); cool = 60; }
  };
};

(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1300, height: 900 } }), errs = new Map(); let where = '';
  const bad = m => { const k = m.slice(0, 260); errs.set(k, [(errs.get(k) || [0])[0] + 1, where]); };
  p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') bad(m.type() + ': ' + m.text()); }); p.on('pageerror', e => bad('pageerror: ' + e.message + ' | ' + (e.stack || '').split('\n').slice(1, 4).join(' | ')));
  await p.addInitScript(fast); const open = async () => { await p.goto(`http://localhost:${process.env.PORT || 8123}/index.html`); await p.waitForFunction(() => window.__dbg && __dbg.Game.stack.length > 0, null, { timeout: 30000 }); };
  await open(); const sf = path.join(out, 'save.json'); if (fs.existsSync(sf) && (process.env.CONT || !parts.startsWith('1'))) { await p.evaluate(s => { for (const k in s) localStorage.setItem(k, s[k]); }, JSON.parse(fs.readFileSync(sf))); await open(); }
  let good = true;
  for (const n of parts) {
    const S = PART[n]; if (fs.existsSync(path.join(__dirname, 'whole_extra.js'))) await p.evaluate(fs.readFileSync(path.join(__dirname, 'whole_extra.js'), 'utf8'));
    await p.evaluate(() => { const T = __dbg.TitleMode; __dbg.Game.stack = [T]; T.enter(); T.ready = true; }); const has = await p.evaluate(r => { const T = __dbg.TitleMode; T.i = T.opts().indexOf(r); return T.i; }, process.env.CONT && n === parts[0] ? { 1: '이어하기', 2: '카엘의 이야기 이어하기', 3: '리안 2편 이어하기' }[n] : S.row); if (has < 0) { console.log(`BAD  part ${n}: the title has no row ${S.row}`); good = false; break; }
    await p.evaluate(() => __dbg.pressKey('ok')); await p.waitForTimeout(200); await p.evaluate(() => __dbg.releaseKey('ok')); await p.evaluate(bot, { seed: seed * 10 + +n, end: S.end });
    const t0 = Date.now(); let st, last = '', lastT = Date.now(), noted = Date.now(), shots = 0;
    while (Date.now() - t0 < mins * 60000) { await p.waitForTimeout(1500); st = await p.evaluate(() => ({ end: B.end, reached: B.reached, map: __dbg.World.id, lv: __dbg.P.lv, fl: Object.keys(__dbg.P.flags).length, f: B.fights, t: B.talks, m: B.maps, fr: window.__fr, q: (() => { try { return __dbg.questList()[0][1]; } catch (e) { return String(e); } })(), log: B.log.splice(0) })); where = `part ${n} ${st.map}`; for (const l of st.log) if (/STUCK|reached/.test(l)) { console.log('   ' + l); if (/STUCK/.test(l) && shots++ < 6) await p.screenshot({ path: path.join(out, `p${n}_stuck${shots}.png`) }); }
      if (Date.now() - noted > 60000) { noted = Date.now(); fs.writeFileSync(sf, JSON.stringify(await p.evaluate(() => ({ ...localStorage })))); console.log(`   ${Math.round((Date.now() - t0) / 1000)} s: ${st.map} | flags ${st.fl}, maps ${st.m} | ${st.q}`); } const k = st.fl + st.q; if (k !== last) { last = k; lastT = Date.now(); } if (st.reached && (st.end || n === '1')) break; if (Date.now() - lastT > +(process.env.IDLE || 90) * 1000) { console.log(`   no progress: ${st.map} | ${st.q}\n   ` + await p.evaluate(() => JSON.stringify({ busy: __dbg.World.busy, page: __dbg.Game.top() === __dbg.WorldMode ? 0 : String(__dbg.Game.top().draw).slice(0, 120), hero: [__dbg.World.hero && __dbg.World.hero.x | 0, __dbg.World.hero && __dbg.World.hero.y | 0], ents: __dbg.World.ents.filter(e => __dbg.World.vis(e)).map(e => e.type + ':' + (e.id || '') + ':' + (e.x | 0)), visits: B.visits, log: B.keep }))); break; } }
    if (n === '1' && st.reached) for (let i = 0; i < 60; i++) { await p.waitForTimeout(500); if (await p.evaluate(() => __dbg.Game.top() === __dbg.WorldMode && !__dbg.World.busy)) break; }
    const ok = !!st.reached, stuck = await p.evaluate(() => [...new Set(B.stuck)]); good = good && ok && !stuck.length;
    console.log(`${ok ? 'ok  ' : 'BAD '} part ${n} (${S.row}) ${ok ? 'reached the ending' : 'stopped at ' + st.map + ' | ' + st.q} · Lv ${st.lv}, flags ${st.fl}, maps ${st.m}, talks ${st.t}, fights ${st.f}, ${Math.round(st.fr / 3600)} game minutes in ${Math.round((Date.now() - t0) / 1000)} s`); for (const s of stuck) console.log('   stuck: ' + s);
    await p.screenshot({ path: path.join(out, `p${n}_end.png`) }); fs.writeFileSync(path.join(out, `p${n}_order.txt`), (await p.evaluate(() => B.order)).join('\n')); fs.writeFileSync(path.join(out, `p${n}_flags.json`), JSON.stringify(await p.evaluate(() => Object.keys(__dbg.P.flags))));
    if (!ok) break; if (n === '1') await p.evaluate(() => { const { P } = __dbg; __dbg.saveNow && __dbg.saveNow(); }); fs.writeFileSync(sf, JSON.stringify(await p.evaluate(() => ({ ...localStorage })))); await open();
  }
  console.log(`--- run ${seed}: ${good && !errs.size ? 'clean' : 'problems'} · page errors (${errs.size}) ---`); for (const [k, [c, w]] of errs) console.log(`${c}x ${w}: ${k}`); await b.close();
})();
