// ===================== 「불티 줍기」 (2026-12-25, IDEAS 116차-1) =====================
// Measured first (tools/scenario_mana.js): Rian at Lv 6 in the forest had no mana for a ready skill in 84% of the fighting time, Kael at Lv 18 in the snow in 53%; from Lv 15 on Rian has plenty.
// So: a foe finished with the basic attack, or one that falls while it burns (Kael: frozen), leaves a small spark; walking over it gives back a little mana. A dry hero uses the basic attack anyway and gets
// sparks; a hero with mana to spare gets none (nothing falls while the bar is nearly full), so the late game does not change. Not from bosses or from foes that pay nothing.
// No skill cost, damage or natural recovery is changed. New flag only: cinTip.
const CIN = { L: [], flat: 5, n: 0, pct: 0.05, elite: 3, full: 0.95, life: 9, max: 12, wait: 0.3, near: 96, runT: -9, run: 0 };
const cinIce = () => P.hero === 'kael', cinWorth = () => CIN.flat + Math.round(stats().mp * CIN.pct);
function cinDrop(m) {
  if (P.mp >= stats().mp * CIN.full) return; const n = m.elite ? CIN.elite : 1, x = m.x + m.w / 2, y = m.y + m.h / 2;
  for (let i = 0; i < n && CIN.L.length < CIN.max; i++) (CIN.n++, CIN.L).push({ x: x - 6, y: y - 8, w: 12, h: 16, vx: rnd(-50, 50) + (i - (n - 1) / 2) * 70, vy: rnd(-300, -220), t: 0, p: rnd(0, 6) });
  if (!P.flags.cinTip) { P.flags.cinTip = 1; toast(`기본 공격으로 마무리하면 ${cinIce() ? '서리 조각이' : '불티가'} 남는다. 밟으면 MP가 찬다`, UI.accent); }
}
function cinTake(c) {
  const s = stats(), n = Math.min(cinWorth(), s.mp - P.mp); c.dead = 1; P.mp += n; CIN.run = gameTime - CIN.runT < 1.2 ? Math.min(7, CIN.run + 1) : 0; CIN.runT = gameTime;
  Snd.tone(523 * Math.pow(2, [0, 2, 4, 7, 9, 12, 14, 16][CIN.run] / 12), 0.09, 'triangle', 0.06); floatW(heroCX(), World.hero.y - 8, `+${Math.max(1, Math.round(n))}`, '#6ab0ff', 16); // one after the other: the notes climb
  emit(c.x + 6, c.y + 6, 6, { cols: cinIce() ? ['#fffaf0', '#c4e8ff', '#82b6e2'] : ['#fffaf0', '#ffa630', '#82b6e2'], ang: -Math.PI / 2, spread: 0.9, smin: 40, smax: 120, size: 4, lmax: 0.35, grav: 0, layer: 1 });
}
function cinStep(dt) {
  const h = World.hero, max = stats().mp, hb = { x: h.x - 14, y: h.y - 8, w: h.w + 28, h: h.h + 16 };
  for (const c of CIN.L) {
    const full = P.mp >= max; c.t += dt; const dx = heroCX() - c.x - 6, dy = h.y + 40 - c.y, d = Math.hypot(dx, dy);
    if (!full && !h.dead && c.t > CIN.wait && d < CIN.near) { c.x += dx / d * 260 * dt; c.y += dy / d * 260 * dt; } // the last step it comes by itself
    else { c.vy = Math.min(MAXFALL, c.vy + GRAV * dt); c.vx *= c.onGround ? 0.8 : 0.99; physStep(c, dt); }
    if (c.t > CIN.life || c.y > World.h * TS + 40) c.dead = 1; else if (!full && !h.dead && c.t > CIN.wait && ov(hb, c)) cinTake(c);
  }
  CIN.L = CIN.L.filter(c => !c.dead);
}
function cinDraw(cx, cy) {
  const ice = cinIce(), im = IMG[ice ? 'cinder_ice' : 'cinder'];
  for (const c of CIN.L) {
    if (c.t > CIN.life - 2 && Math.floor(c.t * 8) % 2) continue; const x = R2(c.x - cx), y = R2(c.y - cy) + (c.onGround ? R2(Math.sin(c.t * 5 + c.p) * 2) - 2 : 0), f = Math.floor(c.t * 8 + c.p) % 2, R = (a, b, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x + a, y + b, w, h); };
    if (im && im.width) { const w = im.width / 2; ctx.drawImage(im, f * w, 0, w, im.height, x + 6 - w, y + 16 - im.height * 2, w * 2, im.height * 2); continue; } // REQ-ART-119
    if (ice) { R(2, 0, 8, 16, '#0d0a14'); R(0, 4, 12, 8, '#0d0a14'); R(4, 2, 4, 12, '#82b6e2'); R(2, 6, 8, 4, '#4a7eb6'); R(4, 4, 2, 8, '#c4e8ff'); if (f) R(6, 6, 2, 2, '#fffaf0'); }
    else { R(f ? 2 : 4, -2, 6, 6, '#0d0a14'); R(0, 4, 12, 12, '#0d0a14'); R(f ? 4 : 6, 0, 2, 6, '#ef6a3a'); R(2, 6, 8, 8, '#ef6a3a'); R(4, 6, 4, 8, '#ffa630'); R(4, 10, 4, 4, '#82b6e2'); R(f ? 4 : 6, 10, 2, 2, '#fffaf0'); }
  }
}
{
  let byBasic = null; const dm = dmgMon; dmgMon = function (m, o) { const was = byBasic; byBasic = o && o.basicHit ? m : null; try { return dm.apply(this, arguments); } finally { byBasic = was; } };
  const km = killMon; killMon = function (m) { const c = m && m.alive && !m.boss && !m.noReward && (byBasic === m || (cinIce() ? isFrozen(m) : m.burn)), r = km.apply(this, arguments); if (c && !m.alive && World.hero) cinDrop(m); return r; };
  const du = dropsUpdate; dropsUpdate = function (dt) { const r = du.apply(this, arguments); if (CIN.L.length) cinStep(dt); return r; };
  const dd = drawDrops; drawDrops = function (cx, cy) { const r = dd.apply(this, arguments); if (CIN.L.length) cinDraw(cx, cy); return r; };
  const ld = World.load; World.load = function () { CIN.L = []; return ld.apply(this, arguments); };
}
window.tMana = { SKILLS, MAPS, CIN, exp: n => gainExp(n), next: l => expNext(l), can: id => canLearn(id).ok, learn: id => learnSkill(id), stats: () => stats(), worth: () => cinWorth() }; // tests only
