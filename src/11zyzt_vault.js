// ===================== 「뛰어넘기」 (2026-12-26, IDEAS 127차-2) =====================
// In the air, right after a blow of his own has struck a foe near him, the roll key does not roll: it carries the hero in an arc over that foe to its back. He turns to face it there; the foe loses him for a moment (bosses and heavy ones do not)
// and the first blow on it from behind is a little harder. Each foe once before he touches the ground, and it needs neither the roll's rest nor the one roll of the air: foe to foe, without landing, is counted in Tom's book (11zyzq 'vault').
// The way must be open: not over a pit, water, thorns or the map's edge, else it is the usual roll. New flag only: vltTip (1..3 blows from the air, 9 told or done).
const VLT = { win: 0.45, dx: 210, dy: 130, past: 46, max: 330, clear: 10, rise: 120, sp: 620, dur: [0.26, 0.42], lose: 0.4, back: 1, pw: 1.3, n: 0 };
function vltTo(h, m) { // the x of his middle beyond the foe; null: no way
  const c = heroCX(), mx = m.x + m.w / 2, d = Math.sign(mx - c) || h.face, to = mx + d * (m.w / 2 + VLT.past); if (Math.abs(to - c) > VLT.max || to < TS * 1.5 || to > World.w * TS - TS * 1.5) return null;
  if (World.arena && (to < World.arena[0] + 12 || to > World.arena[1] - 12)) return null;
  const x0 = h.x; h.x = to - h.w / 2; const y = slamFloor(h), wall = bodyHits(h); h.x = x0; return y == null && !World.m.vaultAir /* 11zyzv: sacks over nothing */ || wall ? null : to;
}
const bodyHits = h => { for (const y of [h.y + 4, h.y + h.h / 2, h.y + h.h - 4]) for (const x of [h.x + 1, h.x + h.w - 1]) if (solidT(Math.floor(x / TS), Math.floor(y / TS))) return true; return false; };
function vltFoe(h) {
  const m = h.vltM; if (!m || !m.alive || m.hidden || gameTime - h.vltAt > VLT.win || h.onGround || h.climb || h.dash || h.roll || h.kb || h.dead || h.auto || h.slam || h.st.stun || P.young || (h.vlt || []).includes(m)) return null;
  const d = Math.sign(m.x + m.w / 2 - heroCX()); if (d > 0 ? Input.held.left && !Input.held.right : Input.held.right && !Input.held.left) return null; // holding away from it: he wants to get away, the usual roll
  return Math.abs(m.x + m.w / 2 - heroCX()) <= VLT.dx + m.w / 2 && Math.abs(m.y + m.h / 2 - h.y - h.h / 2) <= VLT.dy + m.h / 2 ? m : null;
}
function vltGo(h, m, to) {
  const D = to - heroCX(), dur = clamp(Math.abs(D) / VLT.sp, ...VLT.dur), rise = clamp(h.y + h.h - m.y + VLT.clear, 10, VLT.rise), half = dur / 2;
  startRoll(h, Math.sign(D)); const R = h.roll; R.over = m; R.dur = dur; R.sp = Math.abs(D) / dur / 0.725; h.vy = -(rise / half + GRAV * 0.6 * half / 2);
  (h.vlt = h.vlt || []).push(m); VLT.n = h.vlt.length; h.vltM = null; P.flags.vltTip = 9; Snd.tone(392 + 66 * VLT.n, 0.14, 'triangle', 0.08, 0, null, 660 + 66 * VLT.n);
  emit(heroCX(), h.y + h.h, 8, { cols: dashCols(), ang: Math.PI / 2, spread: 0.9, smin: 60, smax: 170, grav: 0, size: 5, lmax: 0.3, layer: 1 }); if (VLT.n > 1) floatW(heroCX(), h.y - 30, `뛰어넘기 ×${VLT.n}`, '#ffe070', 24);
}
{
  const hu = heroUpdate; heroUpdate = function (h, dt, control) {
    if (h !== World.hero) return hu.apply(this, arguments);
    if (control && pr('roll')) { const m = vltFoe(h), to = m && vltTo(h, m); if (to != null) { consume('roll'); vltGo(h, m, to); } }
    const R = h.roll, r = hu.apply(this, arguments);
    if (R && R.over && !h.roll && !h.dead) { // he is past it
      const m = R.over; h.rollCd = 0.1; h.vltSafe = gameTime + 0.1; if (!h.onGround) h.vy = Math.min(h.vy, P.eq.acc === 'woodlace' ? -270 : -150); if (m.alive) { if (!Input.held.left && !Input.held.right && !m.sk /* a sack: on to the next */) h.face = Math.sign(m.x + m.w / 2 - heroCX()) || h.face; h.behind = { m, t: gameTime, d: Math.sign(heroCX() - m.x - m.w / 2) }; if (!m.boss && m.d.ai !== 'heavy') m.stun = Math.max(m.stun || 0, VLT.lose); }
    }
    if ((h.onGround || h.climb) && h.vlt) { bestNote('vault', h.vlt.length); h.vlt = null; }
    return r;
  };
  const hh = hurtHero; hurtHero = function (atk, kind, src, o) { const h = World.hero; if (h && (h.roll && h.roll.over || h.vltSafe > gameTime) && !(o && o.pct)) return; return hh.apply(this, arguments); }; // untouched on the way (no h.inv: that makes him flicker)
  const dm = dmgMon; dmgMon = function (m, o) {
    const h = World.hero, own = h && m && o && !o.prop && !o.dot && !o.fixed, B = own && h.behind, back = B && B.m === m && gameTime - B.t < VLT.back && Math.sign(heroCX() - m.x - m.w / 2) === B.d;
    const r = back ? dm.call(this, m, Object.assign({}, o, { pw: o.pw * VLT.pw })) : dm.apply(this, arguments); if (!own || !(r > 0)) return r;
    if (back) { h.behind = null; floatW(m.x + m.w / 2, m.y - 60, '등 뒤!', '#ffa630', 24); emit(m.x + m.w / 2, m.y + m.h / 2, 8, { cols: ['#fffaf0', '#ffe070', '#ffa630'], smin: 60, smax: 180, size: 5, lmax: 0.3, layer: 1 }); }
    if (!h.onGround && !h.climb && !h.slam && !h.dead) { h.vltM = m; h.vltAt = gameTime; const f = P.flags.vltTip || 0; if (f < 9 && !P.young && vltFoe(h) && !(h.vltK > gameTime)) { h.vltK = gameTime + 1; P.flags.vltTip = f + 1; if (f === 2) { P.flags.vltTip = 9; toast('공중에서 맞힌 직후 구르면 적을 뛰어넘는다', UI.accent); } } }
    return r;
  };
}
window.tVault = { S: VLT, foe: () => vltFoe(World.hero), to: m => vltTo(World.hero, m), behind: () => !!World.hero.behind }; // tests only
