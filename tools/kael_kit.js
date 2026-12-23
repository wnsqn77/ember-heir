// what the tests of Kael's chapters share (used by scenario_kael3.js and later)
module.exports = t => {
  const K = {}, D = K.D = (f, a) => t.ev(f, a), ok = K.ok = (n, c, x) => console.log((c ? 'ok   ' : 'BAD  ') + n, x === undefined ? '' : JSON.stringify(x));
  K.F = n => D(n => { const { P, World: W } = __dbg; return { map: W.id, lv: P.lv, fl: Object.keys(P.flags).filter(k => k.startsWith('k' + n)).join() }; }, n);
  K.has = k => D(k => !!__dbg.P.flags[k], k);
  K.set = (...ks) => D(ks => { for (const k of ks) __dbg.P.flags[k] = 1; }, ks);
  K.put = async (x, y, face = 1) => { await D(([x, y, face]) => { const W = __dbg.World, h = W.hero; h.x = x; h.y = y - 64; h.vx = h.vy = 0; h.face = face; h.inv = 99; W.cam.x = W.camTarget().x; W.cam.y = W.camTarget().y; }, [x, y, face]); await t.wait(300); };
  K.near = async (id, dx = -14, face = 1) => { const p = await D(id => { const e = __dbg.World.ents.find(e => e.id === id && (!e.cond || e.cond())); return e && [e.x, e.y]; }, id); if (!p) { ok('found ' + id, false); return false; } await K.put(p[0] - 11 + dx, p[1], face); return true; };
  // through a scene to its end, or to the start of a fight
  K.go = async (n = 900, shot) => { let idle = 0; for (let i = 0; i < n && idle < 8; i++) { const s = await D(() => { const T = __dbg.Game.top(), W = __dbg.World; return { b: W.busy > 0 || T !== __dbg.WorldMode || __dbg.FXfade > 0, f: !!W.fight }; }); if (s.f) return; if (!s.b) { idle++; await t.wait(120); continue; } idle = 0; if (shot && i === shot[0]) await t.shot(shot[1]); await t.key('ok', 40); await t.wait(70); } };
  K.talk = async (id, dx, face, shot) => { if (!(await K.near(id, dx, face))) return; await t.key('up'); await t.wait(500); if (shot) await t.shot(shot); await K.go(); };
  K.start = async n => { await t.wait(500); await D(n => { localStorage.clear(); localStorage.setItem('ember_heir_clear', '1'); __k1.to(n); }, n); await t.wait(1200); await K.go(); ok(`chapter ${n} begins by itself`, await K.has(`k${n}on`), await K.F(n)); };
  K.boss = () => D(() => { const F = __dbg.World.fight; return F && F.boss ? F.boss.id : F ? 'pack' : null; });
  K.kill = async () => { for (let i = 0; i < 60; i++) { await D(() => { const F = __dbg.World.fight; if (F) F.mons.forEach(m => m.alive && __dbg.dmgMon(m, { fixed: 99999, el: 'phys' })); }); if (!(await D(() => !!__dbg.World.fight))) break; await t.wait(150); } await t.wait(500); };
  K.pats = ms => D(async ms => { const W = __dbg.World, m = W.fight.boss, seen = new Set(), t0 = performance.now(); while (performance.now() - t0 < ms && W.fight) { W.hero.inv = 9; if (m.last) seen.add(m.last); await new Promise(r => setTimeout(r, 60)); } return [...seen]; }, ms);
  // a plain player: keeps away, jumps when something is close, always shoots, refills at half health; tells how long the boss lasts and how much he bleeds
  K.fair = async (secs = 60) => { await D(() => __k1.build()); return D(async secs => { const W = __dbg.World, h = W.hero, P = __dbg.P, mx = __dbg.stats().hp; let lost = 0; const t0 = performance.now(); let last = P.hp = mx, q = 0; h.inv = 0; const k = (n, d) => window.dispatchEvent(new KeyboardEvent(d ? 'keydown' : 'keyup', { code: n, key: n, bubbles: true })), m = W.fight.boss, hp0 = m.hp;
    while (W.fight && m.alive && performance.now() - t0 < secs * 1000) { if (P.hp < last) lost += last - P.hp; if (P.hp < mx * 0.5) P.hp = mx; last = P.hp; const d = m.x + m.w / 2 - h.x - h.w / 2; const orb = [...__k1.orbs].sort((a, b) => Math.abs(a.x - h.x) - Math.abs(b.x - h.x))[0], go = orb ? orb.x - h.x - h.w / 2 : Math.abs(d) > 260 ? d : 0; // walks to lights and into range, uses what he knows
      k('ArrowLeft', go < -12); k('ArrowRight', go > 12); if (!go) h.face = Math.sign(d) || 1; if (++q % 4 === 0) { k('KeyZ', 1); setTimeout(() => k('KeyZ', 0), 40); } if (q % 14 === 0) { const c = ['KeyA', 'KeyS', 'KeyD', 'KeyF'][(q / 14) % 4]; k(c, 1); setTimeout(() => k(c, 0), 60); }
      const near = [...W.haz, ...(Math.abs(d) < 190 ? [m] : [])].some(o => Math.abs(o.x + o.w / 2 - h.x) < 110); if (near && h.onGround) { k('Space', 1); setTimeout(() => k('Space', 0), 160); } await new Promise(r => setTimeout(r, 90)); }
    k('ArrowLeft', 0); k('ArrowRight', 0);
    return { secs: Math.round((performance.now() - t0) / 100) / 10, bossLeft: m.alive ? Math.round(m.hp) : 0, of: hp0, barsLost: Math.round(lost / mx * 10) / 10, lv: P.lv }; }, secs); };
  // can every marked spot of the map be stood at, from the start? (4 tiles up, 5 across)
  K.reach = async (map, letters) => { const r = await D(([map, letters]) => {
    const R = __dbg.MAPS[map].rows.map(r => [...r]); for (const [a, b, y] of __k1plats(map)) for (let x = a; x <= b; x++) if (R[y][x] === '.') R[y][x] = '='; const H = R.length, w = R[0].length, S = (x, y) => y >= H || x < 0 || x >= w || (y >= 0 && R[y][x] === '#'), st = (x, y) => y >= 0 && y < H && !S(x, y) && !S(x, y - 1) && (S(x, y + 1) || (R[y + 1] && '=H'.includes(R[y + 1][x])) || R[y][x] === 'H');
    let s; for (let y = 0; y < H; y++) for (let x = 0; x < w; x++) if (R[y][x] === 'L') s = [x, y]; const seen = new Set([s + '']), Q = [s];
    while (Q.length) { const [x, y] = Q.pop(); for (let dx = -5; dx <= 5; dx++) for (let dy = -4; dy < H; dy++) { const X = x + dx, Y = y + dy; if (seen.has([X, Y] + '') || !st(X, Y)) continue; if (dy < 0 && Math.abs(dx) > 6 + dy) continue; const top = Math.min(y, Y) - (dy > 0 ? 0 : 0); let free = true; for (let k = 0; k <= Math.abs(dx) && free; k++) if (S(x + Math.sign(dx) * k, top) && S(x + Math.sign(dx) * k, top - 2)) free = false; if (!free) continue; seen.add([X, Y] + ''); Q.push([X, Y]); } }
    const miss = []; for (let y = 0; y < H; y++) for (let x = 0; x < w; x++) if (letters.includes(R[y][x]) && !seen.has([x, y] + '')) miss.push(R[y][x] + x + ',' + y); return miss; }, [map, letters]); ok('reach ' + map, !r.length, r.length ? r : undefined); };
  return K;
};
