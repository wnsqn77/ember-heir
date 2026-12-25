// ===================== 「연 날리는 허수아비」 (2026-12-25, IDEAS 113차-3) =====================
// A scarecrow with a patched kite on its back, tied to its own post. In the calm it sits on the post, limp: it does nothing and is hurt half as much again. When the wind gets up it shivers; when it blows it is
// lifted on its string, marks the hero for a moment and swoops once, then swings back. Three hits in the air, fire or frost cut the string: down it comes and lies there open. If it comes down over a gap it is gone.
// On the plank bridge it flies by the bridge's own wind; on the plains by one of its own that does not push the hero. The body is the practice dummy's picture (REQ-ART-103); kite and string are drawn here (REQ-ART-116).
// New flag only: kiteTip.
const KTE = { t: 0, st: 0, n: 0, L: [2.4, 0.8, 2.4], up: 4.2, reach: 9, dive: 560, cord: 8.5, tell: 0.4, soft: 1.5, down: 2.2, cut: 3,
  maps: { plains: [[61, 11], [71, 12], [103, 12]], galebridge: [[66, 14], [102, 14]] } }; // tile x, row of the ground it stands on
ENEMIES.kitecrow = { name: '연 날리는 허수아비', sp: { key: 'straw_post', fps: 1, scale: 2, box: [24, 38] }, art: 'slime', pal: 'slime', ai: 'kite', hp: 84, atk: 11, def: 2, spd: 0, exp: 12, gold: 9, fire: 1.2, aggro: 300, drop: [['potion', 0.1]] };
const kiteWind = x => World.id === GALE.map ? { st: GALE.st, d: galeDir(x) } : { st: KTE.st, d: KTE.n % 2 ? 1 : -1 };
function kiteSit(m) { Object.assign(m, { k: 'sit', kt: 0, cuts: 0, dove: 0, px: m.sx, py: m.sy, tilt: 0, fly: true, vx: 0, vy: 0 }); m.x = m.px - m.w / 2; m.y = m.py - m.h; }
function kiteCut(m) { // the string goes
  if (m.k === 'fall' || m.k === 'lie' || m.k === 'sit') return; m.k = 'fall'; m.kt = 0; m.fv = 60; Snd.sfx('shatter'); emit(m.x + m.w / 2, m.y + m.h, 10, { cols: ['#e6c48e', '#c63a34', '#fffaf0'], smin: 40, smax: 160, size: 4, lmax: 0.5, layer: 1 }); floatW(m.x + m.w / 2, m.y + m.h + 34, '줄이 끊어졌다', '#ffe070', 20);
}
function kiteStep(m, dt) {
  const w = kiteWind(m.px), T = TS, cx = m.x + m.w / 2, cy = m.y + m.h / 2, hx = heroCX(), hy = World.hero.y + 30, hold = m.stun > 0 && m.frzUntil > gameTime; m.kt += dt;
  const to = (x, y, s) => { const dx = x - (m.x + m.w / 2), dy = y - (m.y + m.h / 2), q = Math.hypot(dx, dy), k = Math.min(1, s * dt / (q || 1)); m.x += dx * k; m.y += dy * k; return q <= s * dt + 1; };
  if ((m.k === 'up' || m.k === 'aim' || m.k === 'dive' || m.k === 'back') && (m.burn || hold)) kiteCut(m);
  const rest = () => [m.px + w.d * 1.6 * T + Math.sin(m.t * 2.2) * 14, m.py - KTE.up * T + Math.sin(m.t * 3.1) * 10];
  switch (m.k) {
    case 'sit': if (hold) break; m.face = Math.sign(hx - cx) || m.face; if (w.st === 2) { m.k = 'up'; m.kt = 0; m.cuts = 0; m.dove = 0; Snd.noise(0.25, 0.05, 900, 0, 2, 1500); } break;
    case 'up': case 'back': { m.face = w.d; if (w.st !== 2) { m.k = 'land'; break; } const [x, y] = rest(); const there = to(x, y, m.k === 'up' ? 330 : 260);
      if (!m.dove && m.kt > 0.45 && there && !World.hero.dead && Math.hypot(hx - m.px, hy - m.py) < KTE.reach * T) { m.k = 'aim'; m.kt = 0; m.face = Math.sign(hx - cx) || 1; } break; }
    case 'aim': m.face = Math.sign(hx - cx) || m.face; if (w.st !== 2) { m.k = 'land'; break; } if (m.kt > KTE.tell) { const a = Math.atan2(hy - m.py + 0, hx - m.px), q = Math.min(KTE.cord * T, Math.hypot(hx - m.px, hy - m.py)); m.k = 'dive'; m.kt = 0; m.dove = 1; m.to = [m.px + Math.cos(a) * q, m.py + Math.sin(a) * q]; Snd.sfx('dash'); } break;
    case 'dive': { const a = Math.atan2(m.to[1] - cy, m.to[0] - cx), nx = cx + Math.cos(a) * 24, ny = cy + Math.sin(a) * 24; if (to(m.to[0], m.to[1], KTE.dive) || m.kt > 0.9 || solidT(Math.floor(nx / T), Math.floor(ny / T))) { m.k = 'back'; m.kt = 0; }
      if (!World.hero.dead && ov(shrink(m, 0.15), World.hero)) { hurtHero(m.d.atk, 'phys', m); m.k = 'back'; m.kt = 0; } break; }
    case 'land': if (to(m.px, m.py - m.h / 2, 300)) { const k = m.cuts; kiteSit(m); m.cuts = k; } break;
    case 'fall': { m.fv = Math.min(MAXFALL, m.fv + GRAV * dt); const b = { x: m.x, y: m.y, w: m.w, h: m.h, vx: 0, vy: m.fv, onGround: false }; physStep(b, dt); m.y = b.y; m.x = b.x;
      if (b.onGround) { m.k = 'lie'; m.kt = 0; m.px = m.x + m.w / 2; m.py = m.y + m.h; Snd.sfx('hit'); emit(m.px, m.py, 10, { cols: ['#e6c48e', '#bf9058'], ang: -Math.PI / 2, spread: 1.2, smin: 40, smax: 140, size: 4, lmax: 0.4, layer: 1 }); } else if (m.y > World.h * T) { floatW(clamp(m.px, World.cam ? World.cam.x + 60 : 0, 1e9), World.hero.y - 40, '바람에 날려 갔다', '#ffe070', 20); m.hitDir = 0; m.hp = 0; killMon(m); } break; }
    case 'lie': if (m.kt > KTE.down) { const k = kiteSit; m.sx0 = m.sx; const x = m.px, y = m.py, s = [m.sx, m.sy]; m.sx = x; m.sy = y; k(m); m.sx = s[0]; m.sy = s[1]; } break; // it props itself up where it fell; one that comes back later starts from the old place
  }
  m.tilt = approach(m.tilt || 0, m.k === 'dive' ? 2 : m.k === 'up' || m.k === 'back' ? 1 : 0, dt * 8);
}
const kiteSoft = m => m.k === 'sit' || m.k === 'lie';
{
  const ld = World.load; World.load = function () {
    const r = ld.apply(this, arguments); KTE.t = 0; KTE.st = 0; const L = KTE.maps[this.id]; if (!L || !this.m || this.arena || !ASSET_MAN.straw_post) return r;
    for (const [x, y] of L) { if (!'#='.includes(this.tileAt(x, y)) || this.tileAt(x, y - 1) === '#') continue; packRoom(); const m = spawnMon('kitecrow', x * TS + 16, y * TS); m.elite = null; m.packed = 1; kiteSit(m); m.home = [m.x, m.y]; if (this.m.bigp) this.m.bigp = this.m.bigp.filter(p => p[0] === 'bp_windmill' || Math.abs(p[1] - x) > 4 || Math.abs(p[2] - y) > 5); /* nothing brown behind it */ } return r;
  };
  const mu = monUpdate; monUpdate = function (m, dt) {
    if (m.id !== 'kitecrow') return mu.apply(this, arguments); const was = m.alive, sp = m.spawnT || 0; m.vx = m.vy = 0; if (was) m.spawnT = Math.max(sp, dt * 2); /* its touch is its own business (kiteStep) */ const x = m.x, y = m.y, r = mu.apply(this, arguments);
    if (!was) { if (m.alive) { m.elite = null; kiteSit(m); } return r; } m.spawnT = Math.max(0, sp - dt); if (!m.alive) return r; m.x = x; m.y = y; if (!m.k) kiteSit(m); kiteStep(m, dt); return r;
  };
  const hu = heroUpdate; heroUpdate = function (h, dt) { const r = hu.apply(this, arguments); if (h === World.hero && !World.busy && KTE.maps[World.id]) {
    if (World.id !== GALE.map) { KTE.t += dt; if (KTE.t > KTE.L[KTE.st]) { KTE.t = 0; KTE.st = (KTE.st + 1) % 3; if (KTE.st === 0) KTE.n++; } }
    if (!P.flags.kiteTip && World.mons.some(m => m.id === 'kitecrow' && m.alive && m.k !== 'sit' && Math.abs(m.x - h.x) < 420 && Math.abs(m.y - h.y) < 300)) { P.flags.kiteTip = 1; toast('바람이 멎으면 허수아비는 힘을 못 쓴다', UI.accent); } } return r; };
  const dg = dmgMon; dmgMon = function (m, o) {
    if (!m || m.id !== 'kitecrow' || !m.alive) return dg.apply(this, arguments); const soft = kiteSoft(m), d = soft ? dg.call(this, m, Object.assign({}, o, { pw: (o.pw || 0) * KTE.soft, fixed: o.fixed ? o.fixed * KTE.soft : o.fixed })) : dg.apply(this, arguments);
    if (d && m.alive && !soft && m.k !== 'fall') { m.cuts = (m.cuts || 0) + 1; if (m.cuts >= KTE.cut || o.pw >= 1.6) kiteCut(m); } return d;
  };
  const dm = drawMon; drawMon = function (m, cx, cy) { return m.id === 'kitecrow' ? kiteDraw(m, cx, cy) : dm.apply(this, arguments); };
}
function kiteCloth(X, Y, d, open, wob) { // a patched diamond; folded and hanging in the calm
  const w = open ? 30 : 12, h = open ? 40 : 34, C = ['#c63a34', '#8e2230', '#e6c48e', '#bf9058'];
  for (let y = -h; y < h; y += 4) { const k = 1 - Math.abs(y + (open ? 8 : 0)) / (h + (open ? 8 : 0)), half = Math.max(0, Math.round(w * k / 2) * 2); if (half <= 0) continue; const s = Math.round(Math.sin(gameTime * (open ? 16 : 2) + y * 0.12) * wob / 2) * 2; ctx.fillStyle = '#2a1a18'; ctx.fillRect(R2(X - half - 2 + s), R2(Y + y), half * 2 + 4, 4); ctx.fillStyle = y < -8 ? C[0] : C[2]; ctx.fillRect(R2(X - half + s), R2(Y + y), half, 4); ctx.fillStyle = y < -8 ? C[2] : C[1]; ctx.fillRect(R2(X + s), R2(Y + y), half, 4); ctx.fillStyle = '#4a2e22'; ctx.fillRect(R2(X - 1 + s), R2(Y + y), 2, 4); }
  if (open) for (let i = 0; i < 5; i++) { const x = X - d * (4 + i * 9), y = Y + h + i * 5 + Math.sin(gameTime * 14 - i) * 4; ctx.fillStyle = i % 2 ? C[2] : C[0]; ctx.fillRect(R2(x), R2(y), 8, 4); } // the tail
}
function kiteDraw(m, cx, cy) {
  if (!m.alive && m.deadT > 0.4) return; const s = BODY_K, fly = !(m.k === 'sit' || m.k === 'lie'), w = kiteWind(m.px || m.x), px = R2(m.px - cx), py = R2(m.py - cy), X = R2(m.x + m.w / 2 - cx) + (m.hurtT > 0 ? (m.hitDir || 0) * 4 : 0), Y = R2(m.y + m.h - cy);
  if (X < -500 || X > W + 500) return; const im = i => animFrame('straw_post', i, null), cut = 34; ctx.globalAlpha = !m.alive ? qa(Math.max(0, 1 - m.deadT / 0.4)) : m.spawnT > 0 ? 1 - m.spawnT / 0.6 : 1;
  const part = (i, sy, sh, x, y, fl) => { let c = im(i); if (m.hurtT > 0 || (m.k === 'aim' && Math.floor(gameTime * 20) % 2)) c = whiteOf(c); ctx.save(); ctx.translate(R2(x), R2(y)); if (fl) ctx.scale(-1, 1); ctx.drawImage(c, 0, sy, 60, sh, -30 * s, 0, 60 * s, sh * s); ctx.restore(); };
  const sh = m.alive && m.k === 'sit' && w.st === 1 ? (Math.floor(gameTime * 24) % 2) * 2 - 1 : 0;
  if (fly && m.alive) { part(0, cut, 48 - cut, px, py - (48 - cut) * s, false); if (m.k !== 'fall') { const x1 = X, y1 = Y - 26, n = 14, sag = m.k === 'dive' ? 6 : 22; ctx.fillStyle = '#e6c48e'; let ax = px, ay = py - 20; for (let i = 1; i <= n * 3; i++) { const k = i / (n * 3), x = px + (x1 - px) * k, y = py - 20 + (y1 - py + 20) * k + Math.sin(k * Math.PI) * sag; ctx.fillRect(R2(x) - 1, R2(y) - 1, 2, 2); ax = x; ay = y; } } }
  if (m.k === 'lie') { ctx.save(); ctx.translate(X, Y - 14); ctx.rotate(Math.PI / 2); kiteCloth(4, 0, 1, false, 0); ctx.restore(); ctx.save(); ctx.translate(X - 30, Y); ctx.rotate(-Math.PI / 2); ctx.drawImage(m.hurtT > 0 ? whiteOf(im(0)) : im(0), 0, 0, 60, cut, -14 - 30 * s + 30, 0, 60 * s, cut * s); ctx.restore(); }
  else if (fly) { kiteCloth(X - m.face * 4, Y - 62, w.d, m.k !== 'fall', m.k === 'dive' ? 5 : 3); part(m.tilt > 1.4 ? 2 : m.tilt > 0.5 ? 1 : 0, 0, cut, X, Y - cut * s - 8, m.face < 0); }
  else { kiteCloth(X - m.face * 12, Y - 40, 1, false, 2 + Math.abs(sh) * 3); part(0, 0, 48, X + sh * 2, Y - 48 * s, m.face < 0); }
  if (m.burn && m.alive && Math.random() < 0.3) emit(m.x + rnd(0, m.w), m.y + rnd(0, m.h), 1, { ang: -Math.PI / 2, spread: 0.3, smin: 20, smax: 60, size: 4, lmax: 0.4, layer: 1 });
  ctx.globalAlpha = 1; if (m.alive && m.hp < m.max) bar(m.x + m.w / 2 - 18 - cx, m.y - 14 - cy, 36, 4, m.hp, m.max, '#e8504a');
}
window.tKite = { S: KTE, all: () => World.mons.filter(m => m.id === 'kitecrow' && m.alive), cut: kiteCut }; // tests only
