// ===================== 「눈에 숨은 늑대」 (2026-12-26, IDEAS 136차-5) =====================
// 1) On snow and ash the monsters leave prints too: paws, boots, the dents of those that hop. Look only.
// 2) On the snowfields, now and then, prints come with nobody in them. A wolf the colour of the snow goes round behind the hero, shows two eyes and a growl, and leaps. Any blow before that uncovers it and staggers it.
//    One at a time, only on level ground it can walk. Worth more than an ordinary frost wolf; the first one gives foot wraps: monsters notice the wearer from nearer by.
// New flags only: veilTip, veilN (wolves taken).
const VWF = { first: 25, again: 70, far: 480, near: 170, sp: 105, wait: [0.7, 1.5], wind: 0.62, leap: 0.5, leapV: 430, up: 300, show: 2.6, off: 1.5, stag: 1.3, lose: 1000, pay: 2.5, see: 330, soft: 0.65, cd: 25, t: 0 };
const MPR = { list: [], max: 110, keep: 5, long: 8, near: 760, map: null, last: 0 };
ENEMIES.veilwolf = Object.assign({}, ENEMIES.frostwolf, { name: '눈에 숨은 늑대', exp: R2(ENEMIES.frostwolf.exp * VWF.pay), gold: R2(ENEMIES.frostwolf.gold * VWF.pay) }); HORDE_NO.veilwolf = 1;
EQUIP.hushwraps = { slot: 'acc', name: '눈늑대 발싸개', spd: 4, def: 2, price: 0, uniq: ['적이 더 가까이 와야 알아챈다'] };
// ---- prints of monsters ----
const mprKind = m => /wolf|dog|rabbit|rat/.test(m.id) ? 'paw' : m.d.ai === 'hop' ? 'dent' : 'boot';
function mprStep(m) {
  const T = FPR.soft[World.m.theme]; if (!T || m.fly || m.ghost || !m.onGround || Math.abs(m.x - World.hero.x) > MPR.near) { m.prX = m.x; return; }
  const k = mprKind(m), d = m.x - (m.prX ?? m.x), step = m.vw ? 34 : k === 'paw' ? 26 : k === 'dent' ? 30 : clamp(m.w * 0.55, 26, 60); if (Math.abs(d) > 200) { m.prX = m.x; return; } if (Math.abs(d) < step) { m.prX ??= m.x; return; }
  m.prX = m.x; const x = m.x + m.w / 2 - Math.sign(d) * m.w * 0.2, y = m.y + m.h, ty = Math.floor((y + 4) / TS); if (!solidT(Math.floor(x / TS), ty)) return;
  MPR.list.push({ x, y: ty * TS, k, T, t: 0, d: Math.sign(d), w: k === 'paw' ? 10 : clamp(R2(m.w * 0.2) * 2, 10, 26), L: m.vw ? MPR.long : MPR.keep, v: m.vw ? 1 : 0 }); if (MPR.list.length > MPR.max) MPR.list.shift();
}
function mprDraw(cx, cy) {
  const dt = clamp(gameTime - MPR.last, 0, 0.1); MPR.last = gameTime; if (MPR.map !== World.m) { MPR.map = World.m; MPR.list.length = 0; return; } for (const p of MPR.list) p.t += dt; MPR.list = MPR.list.filter(p => p.t < p.L);
  for (const p of MPR.list) { const X = R2(p.x - cx), Y = R2(p.y - cy) + 4; if (X < -30 || X > W + 30) continue; const [a, b] = p.T === 'ash' ? ['#1e1830', '#9a90aa'] : ['#4a7eb6', '#82b6e2']; ctx.globalAlpha = qa(Math.min(1, (p.L - p.t) / (p.L * 0.4)) * 0.9);
    if (p.v) { pxRect(X - 6, Y, 12, 6, '#2e5284'); for (const q of [-6, 0, 6]) pxRect(X + q - 1, Y - 4 + (q ? 2 : 0), 4, 4, '#2e5284'); pxRect(X - 6, Y + 6, 12, 2, '#82b6e2'); if (p.t < 0.5) for (const q of [-10, 8]) pxRect(X + q, Y - 6 - R2(p.t * 12), 4, 4, '#fffaf0'); } // the hidden one's: deep, with toes, snow still flying
    else if (p.k === 'paw') { pxRect(X - 4, Y, 8, 4, a); pxRect(X + p.d * 6 - 1, Y, 2, 2, a); pxRect(X - 4, Y + 4, 8, 2, b); } else { pxRect(X - p.w / 2, Y, p.w, 4, a); pxRect(X - p.w / 2, Y + 4, p.w, 2, b); if (p.k === 'boot') pxRect(X - p.d * p.w / 4 - 1, Y, 2, 4, b); } }
  ctx.globalAlpha = 1;
}
// ---- the hidden wolf ----
const vwfHid = m => m.vw && (m.vw.st === 'prowl' || m.vw.st === 'wait' || m.vw.st === 'wind');
function vwfCome() {
  const h = World.hero; if (!h.onGround) return null; const row = Math.round((h.y + h.h) / TS), c = Math.floor(heroCX() / TS); if (!thfFirm(c, row)) return null; let best = null;
  for (const s of [-h.face, h.face]) { let q = c, n = 0; while (n * TS < VWF.far && thfFirm(q + s, row)) { q += s; n++; } if (n * TS >= VWF.see) { best = [q, s]; break; } }
  if (!best || !packRoom()) return null; const m = spawnMon('veilwolf', best[0] * TS + 16 - best[1] * 30, row * TS, { respawn: false }); m.elite = null; m.packed = 1; m.vw = { st: 'prowl', t: 0, row, side: best[1], all: 0, hold: 1 }; m.face = -best[1]; return m;
}
const vwfPuff = (m, n) => emit(m.x + m.w / 2, m.y + m.h, n, { cols: ['#fffaf0', '#c4e8ff', '#82b6e2'], ang: -Math.PI / 2, spread: 1.1, smin: 40, smax: 160, grav: 400, size: 5, lmax: 0.5, layer: 1 });
function vwfSet(m, st) { m.vw.st = st; m.vw.t = 0; m.vw.hit = 0; }
function vwfGo(m, d, v, dt) { const q = Math.floor((d > 0 ? m.x + m.w + 4 : m.x - 4) / TS); if (!thfFirm(q, m.vw.row)) return false; m.x += d * v * dt; m.vx = d * v; m.face = d; return true; }
function vwfStep(m, dt) {
  const V = m.vw, h = World.hero, mx = m.x + m.w / 2, dx = heroCX() - mx, level = Math.abs(h.y + h.h - V.row * TS) < 100; V.t += dt; V.all += dt; m.vx = 0; if (m.stun > 0) return;
  if (vwfHid(m) && (Math.abs(dx) > VWF.lose || V.all > 45 || h.dead)) { m.gone = 1; World.mons = World.mons.filter(o => o !== m); return; }
  if (V.st === 'prowl') { // to the hero's back, in a wide line past him when he turns
    if (V.back) { if (V.t < VWF.off) { vwfGo(m, -Math.sign(dx) || 1, VWF.sp * 1.3, dt); return; } V.back = 0; } // after it was seen it runs off first, so there are always prints before a leap
    const to = heroCX() - h.face * VWF.near, e = to - mx; if (Math.abs(e) < 16 || !vwfGo(m, Math.sign(e), Math.abs(e) > 320 ? VWF.sp * 1.7 : VWF.sp, dt)) { if (level && Math.abs(dx) < VWF.see && Math.sign(-dx) === -h.face) { vwfSet(m, 'wait'); V.hold = rnd(...VWF.wait); } }
    if (!P.flags.veilTip && V.all > 1.2 && Math.abs(dx) < 420) { P.flags.veilTip = 1; toast('눈 위에 발자국만 찍힌다. 무언가 등 뒤로 돌아온다', UI.accent); }
  } else if (V.st === 'wait') { m.face = Math.sign(dx) || 1; if (Math.abs(dx) > VWF.near + 80 || !level) return vwfSet(m, 'prowl'); if (V.t > V.hold) { vwfSet(m, 'wind'); Snd.tone(98, 0.5, 'sawtooth', 0.06, 0, null, 72); Snd.noise(0.4, 0.05, 500); vwfPuff(m, 8); } }
  else if (V.st === 'wind') { m.face = Math.sign(dx) || 1; if (V.t > VWF.wind) { vwfSet(m, 'leap'); V.dir = m.face; m.vy = -VWF.up; Snd.sfx('dash'); vwfPuff(m, 16); } }
  else if (V.st === 'leap') { vwfGo(m, V.dir, VWF.leapV, dt); if (!V.hit && !h.dead && ov(shrink(m, 0.15), h)) { V.hit = 1; hurtHero(R2(m.d.atk * 1.1), 'phys', m, {}); } if (V.t > VWF.leap && m.onGround) vwfSet(m, 'show'); }
  else if (V.st === 'show') { m.angry = 0; if (V.t > 0.7) vwfGo(m, -Math.sign(dx) || 1, 70, dt); if (V.t > VWF.show) { vwfSet(m, 'prowl'); V.back = 1; V.all = 0; vwfPuff(m, 10); } }
}
{
  const ld = World.load; World.load = function () { VWF.cd = VWF.first; VWF.t = 0; const r = ld.apply(this, arguments); ENEMIES.veilwolf.sp = ENEMIES.frostwolf.sp; return r; }; // its new picture is put on at a load
  const up = World.update; World.update = function (dt) {
    const r = up.apply(this, arguments); if (!this.hero || this.busy) return r; VWF.cd -= dt; if ((VWF.t -= dt) > 0) return r; VWF.t = 0.5;
    if (VWF.cd <= 0 && this.m.theme === 'snow' && !this.hero.dead && !P.young && !this.mons.some(m => m.vw && m.alive) && thfMap() && vwfCome()) VWF.cd = VWF.again; return r;
  };
  const mu = monUpdate; monUpdate = function (m, dt) {
    if (!m.alive) return mu.apply(this, arguments); let r;
    if (m.vw) { const x = m.x, f = m.face; m.spawnT = 1; m.lgCD = m.dashCD = m.atkCD = m.shotT = m.aiT = 9; m.st = 'move'; r = mu.apply(this, arguments); m.spawnT = 0; m.x = x; m.face = f; if (!m.gone && m.alive) vwfStep(m, dt); }
    else if (P.eq.acc === 'hushwraps' && !m.boss && !(m.angry > 0)) { const d = m.d, a = d.aggro; d.aggro = (a || 180) * VWF.soft; try { r = mu.apply(this, arguments); } finally { if (a === undefined) delete d.aggro; else d.aggro = a; } }
    else r = mu.apply(this, arguments);
    if (m.alive && !m.gone) mprStep(m); return r;
  };
  const dg = dmgMon; dmgMon = function (m) { const hid = m && m.alive && vwfHid(m), r = dg.apply(this, arguments); if (hid && r > 0) { vwfSet(m, 'show'); if (m.alive) m.stun = Math.max(m.stun || 0, VWF.stag); floatW(m.x + m.w / 2, m.y - 34, '드러났다!', '#ffe070', 24); vwfPuff(m, 18); } return r; };
  const km = killMon; killMon = function (m) {
    const v = m && m.alive && m.vw, r = km.apply(this, arguments); if (!v || m.alive) return r; P.flags.veilN = (P.flags.veilN || 0) + 1;
    if (P.flags.veilN === 1) { give('hushwraps', 1, true); toast(`${itemName('hushwraps')}를 얻었다. 장비 창에서 낄 수 있다`, UI.accent); } return r;
  };
  const dm = drawMon; drawMon = function (m, cx, cy) {
    if (!m.vw || !m.alive || !vwfHid(m)) { if (m.vw && m.alive) { const w = m.st; m.st = m.vw.st === 'leap' ? 'dash' : 'move'; dm.apply(this, arguments); m.st = w; return; } return dm.apply(this, arguments); }
    const X = R2(m.x + m.w / 2 - cx), Y = R2(m.y + m.h - cy); if (Math.abs(m.vx) > 20 && Math.random() < 0.12) emit(m.x + m.w / 2, m.y + m.h, 1, { cols: ['#fffaf0', '#c4e8ff'], ang: -Math.PI / 2, spread: 0.8, smin: 20, smax: 60, grav: 200, size: 4, lmax: 0.4, layer: 1 });
    if (m.vw.st !== 'wind') return; const E = FEAR.eye.frostwolf, on = Math.floor(m.vw.t * 16) % 5 !== 4; if (on) for (const k of [0, 12]) { const x = X + m.face * (E[0] + 6 - k) - 3, y = Y - E[1] - 6; pxRect(x - 2, y - 2, 10, 8, '#0d0a14'); pxRect(x, y, 6, 4, '#ef6a3a'); pxRect(x + 2, y, 2, 4, '#ffe070'); }
  };
  const dh = drawHits; drawHits = function (cx, cy, back) { if (!back) mprDraw(cx, cy); return dh.apply(this, arguments); };
}
window.tVeil = { S: VWF, come: () => vwfCome(), all: () => World.mons.filter(m => m.vw && m.alive), prints: () => MPR.list.map(p => [Math.round(p.x), p.k, p.T]) }; // tests only
