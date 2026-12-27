// ===================== 「내려찍기」 (2026-12-25, IDEAS 117차-2) =====================
// Down + a fresh press of the attack key in the air: the hero hangs for a blink, drops straight down and strikes the ground. A branch of the basic attack: free, no skill point, same element, counts as a basic
// hit (sparks 11zyzi, knots 11zyzg). The further the fall, counted from the top of the jump, the harder and the wider. From 4 tiles on the ground gives too: cracked floors, hanging stones and ice (11zyi).
// Not over a pit, water or thorns, and not lower than 1.5 tiles: there the key is the usual attack. HOLDING attack while falling never starts it. Roll cancels it. No skill number changes.
// New flag only: plungeTip (slamTip belongs to 11zm_handfeel.js). Launching and carrying down: 11zyzo_carry.js.
const SLM = { low: 1.5, hang: 0.11, pw: 1, per: 0.3, max: 4, r: 58, rPer: 8, rMax: 130, ground: 4, rec: 0.24, up: -230, plumb: 1.35, far: 40, n: 0 };
EQUIP.ironplumb.uniq = EQUIP.ironplumb.uniq.concat(['내려찍기가 더 넓어진다']);
function slamFloor(h) { // y of the ground straight below; null: nothing to strike
  const c = Math.floor(heroCX() / TS), y0 = Math.floor((h.y + h.h) / TS); let best = null;
  const R = rideL(); if (R) for (const b of R) if (heroCX() > b.x && heroCX() < b.x + b.w && b.y >= h.y + h.h - 2) best = Math.min(best ?? 1e9, b.y);
  for (let y = y0; y < Math.min(World.h, y0 + SLM.far); y++) { const k = World.tileAt(c, y); if (k === '^' || k === '~') return best; if (solidT(c, y) || platT(c, y) && y * TS >= h.y + h.h - 2) return best == null ? y * TS : Math.min(best, y * TS); }
  return best;
}
function slamCan(h) {
  if (h.onGround || h.climb || h.dash || h.roll || h.kb || h.dead || h.auto || h.slam || h.drop > 0 || h.castT > 0.12 || h.st.stun || P.young) return false;
  const y = slamFloor(h); return y != null && y - (h.y + h.h) >= SLM.low * TS;
}
const slamN = h => Math.max(0, (h.y - h.slam.top) / TS), slamPw = n => Math.min(SLM.max, SLM.pw + SLM.per * n), slamR = n => Math.min(SLM.rMax, SLM.r + SLM.rPer * n) * (P.eq.acc === 'ironplumb' ? SLM.plumb : 1);
function slamLand(h) {
  const n = slamN(h) + (P.eq.acc === 'thudstone' ? UBF.stone : 0), r = slamR(n), ice = isKael(), x = heroCX(), y = h.y + h.h, id = basicSkill(), big = n >= SLM.ground, mul = carryMul(h); h.slam = null; P.flags.plungeTip = 1; h.vx = 0; h.castT = SLM.rec; h.castAt = -9; h.landT = 0.2; SLM.n++; SLM.last = { n, r, pw: slamPw(n), mul };
  addHit({ x, y: y - 30, w: r * 2, h: 68, life: 0.1, pw: SKILLS[id].pw(skillRank(id) || 1) * slamPw(n) * mul, kind: isBlade() ? 'hyb' : undefined, el: ice ? 'ice' : 'fire', tree: SKILLS[id].tree, pierce: 99, heat: 2, kb: 140, basicHit: 1, slam: 1, draw: 'none', light: 90,
    onHit: (o, m) => slamToss(m, n) });
  Snd.sfx(big ? 'quake' : 'land'); Snd.sfx(ice ? 'ishot' : 'fire'); shake(big ? 5 : 3); hitStop(0.05); fxMark('slam', x, y, 0.34, { r, ice, big });
  for (const d of [-1, 1]) emit(x + d * 10, y - 4, 8 + R2(n), { cols: ice ? ['#fffaf0', '#c4e8ff', '#82b6e2'] : ['#d4cede', '#9a90aa', '#ffa630'], ang: d < 0 ? Math.PI + 0.3 : -0.3, spread: 0.4, smin: 80, smax: 160 + r, grav: 300, size: 5, lmax: 0.45, layer: 1 });
  if (big) groundBlow(x, y);
}
{
  const hu = heroUpdate; heroUpdate = function (h, dt, control) {
    if (h !== World.hero) return hu.apply(this, arguments);
    if (h.onGround && !P.flags.plungeTip && control && !P.young && h.y - (h.slTop ?? h.y) > 3.5 * TS && World.mons.some(m => m.alive && !m.fly && Math.abs(m.x - h.x) < 220 && Math.abs(m.y + m.h - h.y - h.h) < 60)) { P.flags.plungeTip = 1; toast(`공중에서 ${keyName('down')} + 공격: 내려찍기. 높을수록 세다`, UI.accent); } // once: after a good drop beside a foe
    if (h.onGround || h.climb) h.slTop = h.y; else h.slTop = Math.min(h.slTop ?? h.y, h.y);
    if (control && pr('atk') && Input.held.down && slamCan(h)) { consume('atk'); h.atkLock = true; h.castBuf = null; h.slam = { t: 0, top: h.slTop, y: h.y }; h.jumpBuf = 0; h.vx *= 0.2; Snd.sfx('dash'); h.sqx = 0.86; h.sqy = 1.12; }
    const S = h.slam; if (!S) return hu.apply(this, arguments);
    S.t += dt; h.vy = S.t < SLM.hang ? -GRAV * dt : MAXFALL; h.castBuf = null; if (S.t >= SLM.hang && Math.random() < dt * 60) emit(heroCX() + rnd(-8, 8), h.y + h.h - 4, 1, { cols: isKael() ? ['#fffaf0', '#c4e8ff', '#82b6e2'] : ['#ffe070', '#ffa630', '#ef6a3a'], ang: -Math.PI / 2, spread: 0.3, smin: 20, smax: 90, grav: 0, size: 5, lmax: 0.3, layer: 0 });
    if (S.t > (S.g || 0) && S.t > SLM.hang) { S.g = S.t + 0.04; heroGhost(isKael() ? '#82b6e2' : '#ffa630', 0.16); }
    const r = hu.call(this, h, dt, !!(control && pr('roll'))); if (!h.slam) return r;
    if (h.onGround) { if (World.busy || h.dead) h.slam = null; else slamLand(h); } else if (h.roll || h.kb || h.dead || h.climb || h.dash || S.t > 2.5) h.slam = null;
    return r;
  };
  const tc = tryCast; tryCast = function () { if (World.hero && World.hero.slam) return; return tc.apply(this, arguments); };
  const hf = heroFrame; heroFrame = function (h) { if (h.slam && !h.dead && !(h.hurtT > 0)) return h.slam.t < SLM.hang ? 12 : 11; return hf.apply(this, arguments); };
  // the strike: tongues of fire (Kael: teeth of ice) that run outward along the ground
  const slDraw = function (f, x, y, k) {
    const im = IMG[f.ice ? 'slam_ice' : 'slam_fire']; if (im) { const w = R2(f.r * 1.15) * 2, h = f.big ? 88 : 66; ctx.drawImage(im, Math.min(4, Math.floor(k * 5)) * 130, 0, 130, 44, R2(x) - w / 2, R2(y) - h + 2, w, h); return; } // 120
    const step = 16, N = Math.floor(f.r / step); for (let i = 0; i <= N; i++) for (const d of i ? [-1, 1] : [1]) {
      const t = k * (N + 5) - i; if (t < 0 || t > 5) continue; const hgt = R2((f.big ? 40 : 28) * (1 - i / (N + 2) * 0.6) * (t < 1 ? 0.6 : t < 3 ? 1 : 0.5) / 4) * 4, X = R2(x + d * i * step), Y = R2(y);
      if (f.ice) { pxRect(X - 6, Y - hgt + 4, 12, hgt - 4, '#0d0a14'); pxRect(X - 4, Y - hgt + 6, 8, hgt - 6, '#4a7eb6'); pxRect(X - 2, Y - hgt, 4, hgt, '#82b6e2'); pxRect(X - 2, Y - hgt + 4, 2, hgt - 8, '#fffaf0'); }
      else { pxRect(X - 7, Y - hgt * 0.6, 14, hgt * 0.6, '#ef6a3a'); pxRect(X - 4 + d * 2, Y - hgt, 6, hgt, '#ef6a3a'); pxRect(X - 4, Y - hgt * 0.7, 8, hgt * 0.7, '#ffa630'); pxRect(X - 2, Y - hgt * 0.4, 4, hgt * 0.4, '#ffe070'); }
    }
  };
  const fd = fxDraw; fxDraw = function (cx, cy, back) { const r = fd.apply(this, arguments); if (back === !!IMG.slam_fire) for (const m of FXM) if (m.kind === 'slam') { const k = (gameTime - m.t0) / m.life; if (k >= 0 && k < 1) slDraw(m, m.x - cx, m.y - cy, k); } return r; };
}
window.tSlam = { S: SLM, can: () => slamCan(World.hero), floor: () => slamFloor(World.hero) }; // tests only
