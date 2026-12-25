// 「풍차 안」: a door on the plank bridge; boards stand still in the calm and carry the hero in the wind; down+jump drops through; a robot that only watches the boards climbs to the chest; the way back; the belt; the outing map
module.exports = async (t) => { await t.wait(600); const D = (f, a) => t.ev(f, a), ok = (n, c, x) => console.log((c ? 'ok   ' : 'BAD  ') + n, c || x === undefined ? '' : JSON.stringify(x));
  const until = async (f, a, n = 140) => { for (let i = 0; i < n; i++) { if (await D(f, a)) return true; await t.wait(50); } return false; };
  await D(() => localStorage.clear()); await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; window.__noHorde = 1; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1, galeTip: 1, chSeen: {} }); d.P.lv = 8; Object.assign(d.P.base, { hp: 900 }); const W = d.World; W.hero = null; W.load('galebridge', 'millIn'); d.P.hp = 900; });
  await t.wait(700); await t.shot('door'); await t.key('up', 90); ok('the door leads in', await until(() => __dbg.World.id === 'millinside' && __dbg.World.hero && !__dbg.World.busy)); await t.wait(500); await t.shot('start');
  const put = (i, st) => D(([i, st]) => { const S = tMill.S, h = __dbg.World.hero, b = S.B[i]; S.st = st; S.t = 0; S.w = st === 2 ? 1 : 0; h.x = b.x + b.w / 2 - h.w / 2; h.y = b.y - h.h - 6; h.vx = h.vy = 0; window.__y = b.y; }, [i, st]);
  await put(0, 0); await t.wait(500); let r = await D(() => { const S = tMill.S, h = __dbg.World.hero; return { on: S.on === S.B[0], still: S.B[0].y === __y, feet: Math.abs(h.y + h.h - S.B[0].y), g: h.onGround }; }); ok('stands on a still board in the calm', r.on && r.still && r.feet < 1 && r.g, r); await t.shot('calm');
  await put(0, 2); await t.wait(900); r = await D(() => { const S = tMill.S, h = __dbg.World.hero; return { on: S.on === S.B[0], moved: __y - S.B[0].y, feet: Math.abs(h.y + h.h - S.B[0].y) }; }); ok('carried up by the wind', r.on && r.moved > 32 && r.feet < 3, r);
  const x0 = await put(2, 2).then(() => D(() => __dbg.World.hero.x)); await t.wait(800); r = await D(() => ({ on: tMill.S.on === tMill.S.B[2], x: __dbg.World.hero.x })); ok('carried across', r.on && Math.abs(r.x - x0) > 32, r);
  await put(0, 0); await t.wait(400); await D(() => __dbg.pressKey('down')); await t.wait(60); await t.key('jump', 60); await t.wait(250); await D(() => __dbg.releaseKey('down')); ok('down and jump drops through', await D(() => tMill.S.on === null));
  // the climb: decided each frame from the boards alone
  await D(() => { const W = __dbg.World; W.hero = null; W.load('millinside', 'D'); __dbg.P.hp = 900; window.__log = [];
    const K = { left: 0, right: 0, up: 0, jump: 0 }, set = (k, v) => { if (!!K[k] === !!v) return; K[k] = v; v ? __dbg.pressKey(k) : __dbg.releaseKey(k); }; let air = null, jT = 0, last = '', t0 = performance.now(); window.__stop = 0;
    const go = () => { const S = tMill.S, h = W.hero, T = 32; if (__stop || !h || W.id !== 'millinside') { for (const k in K) set(k, 0); return; } requestAnimationFrame(go); if (W.busy) return;
      const c = h.x + 11, f = (h.y + h.h) / T, now = performance.now(), mv = x => { const d = x - c; set('left', d < -7); set('right', d > 7); return Math.abs(d) <= 14; }, mid = b => b.x + b.w / 2, B = S.B, J = tx => { air = tx; jT = now + 380; set('jump', 1); };
      if (jT && now > jT) { jT = 0; set('jump', 0); } if (h.climb || (f <= 9.1 && f > 4.1 && Math.abs(c - 26.5 * T) < 20 && c > 23 * T)) { set('left', 0); set('right', 0); set('up', 1); return; } set('up', 0);
      if (!h.onGround) { if (air != null) mv(typeof air === 'function' ? air() : air); return; } if (jT) return; const at = S.on ? 'b' + Math.min(3, B.indexOf(S.on)) : 'f' + Math.round(f); if (at !== last) { last = at; __log.push(at + '@' + ((now - t0) / 1000).toFixed(1)); }
      const y = i => B[i].y / T; let b;
      if (at === 'f42') { if (mv(22.5 * T) && y(0) > 38.2) J(22.5 * T); }
      else if (at === 'b0') { mv(mid(B[0])); if (y(0) < 32.6) J(18 * T); }
      else if (at === 'f32') { if (mv(15.6 * T) && y(1) > 29.5) J(() => mid(B[1])); }
      else if (at === 'b1') { mv(mid(B[1])); if (y(1) < 24.2) J(8 * T); }
      else if (at === 'f23') { if (mv(9.3 * T) && B[2].x < 12 * T) J(() => mid(B[2])); }
      else if (at === 'b2') { mv(mid(B[2])); if (B[2].x > 17 * T) J(24.5 * T); }
      else if (at === 'f22') { if (mv(23.6 * T) && (b = B.slice(3).find(b => mid(b) > 19 * T && mid(b) < 22.5 * T && b.y > 17.6 * T && b.y < 20 * T))) J(() => mid(b)); }
      else if (at === 'b3') { mv(mid(S.on)); if (mid(S.on) > 19.8 * T && S.on.y < 12.6 * T) J(24.5 * T); }
      else if (at === 'f9') mv(26.5 * T); else if (at === 'f4') { if (mv(9.5 * T)) window.__stop = 1; } }; go(); });
  let up = false; for (let i = 0; i < 60 && !up; i++) { up = await D(() => !!window.__stop); await t.wait(1500); if (i === 9 || i === 16) await t.shot('climb'); } r = await D(() => { window.__stop = 1; return { log: __log.join(' '), hp: __dbg.P.hp }; }); ok('climbs to the top by the boards', up, r); console.log('     ' + r.log); ok('nothing hurt', r.hp >= 900, r.hp);
  await t.wait(300); await t.shot('top'); await t.key('up', 80); await t.wait(300); await t.skip(1500); ok('the chest', await until(() => !!__dbg.P.flags.chest_ml1)); ok('the belt', await D(() => __dbg.P.owned.cogbelt > 0)); ok('on the outing map', await D(() => tOut.done('mill') && tOut.ids.includes('mill'))); await t.wait(400); await t.shot('told');
  const cd = async on => { await D(on => { const h = __dbg.World.hero; __dbg.P.eq.acc = on ? 'cogbelt' : null; h.x = 15 * 32; h.y = 4 * 32 - h.h - 1; h.rollCd = 0; h.roll = null; }, on); await t.wait(400); return D(() => new Promise(res => { let was = 0; __dbg.pressKey('roll'); const f = () => { const h = __dbg.World.hero; if (h.roll) was = 1; else if (was) { __dbg.releaseKey('roll'); return res(h.rollCd); } requestAnimationFrame(f); }; f(); setTimeout(() => res(-1), 3000); })); };
  const c1 = await cd(false), c2 = await cd(true); ok('the belt shortens the wait after a roll', c1 > 0.35 && c2 > 0 && c2 <= 0.3, [c1, c2]);
  await D(() => { const h = __dbg.World.hero; h.x = 7 * 32; h.y = 42 * 32 - h.h - 1; h.vx = h.vy = 0; }); await t.wait(400); await t.key('up', 90); ok('back out by the same door', await until(() => __dbg.World.id === 'galebridge' && __dbg.World.hero && Math.abs(__dbg.World.hero.x / 32 - 48) < 2));
};
