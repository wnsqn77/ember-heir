// ===================== 「깃발 든 해골」 (2026-12-24, IDEAS 85차-3) =====================
// In the mines and the citadel one or two of a pack carry a tall red banner on the back. While it stands, monsters near it walk faster and notice the hero
// from farther off (they do not hit harder). The bearer itself is slow and tougher, so it trails behind the pack: a target to choose first.
// Strike it down and those around stagger; it comes back without the banner until the map is entered again. The picture is REQ-ART-073's banner. New flag only: bearTip.
const BRR = { who: { mines1: 'kobold', mines2: 'kobold', citadel1: 'knight', citadel2: 'knight' }, r: 300, dy: 150, spd: 1.35, see: 1.25, slow: 0.6, hp: 1.8, pay: 3, daze: 1.6, gap: 30, max: 2, need: 3 };
let brrMap = null, brrs = [], brrFall = [];
const brrNear = (b, m) => Math.abs(b.x + b.w / 2 - m.x - m.w / 2) < BRR.r && Math.abs(b.y + b.h - m.y - m.h) < BRR.dy;
function bearerMake(m) {
  m.bearD = m.d; m.d = Object.assign({}, m.d, { hp: Math.round(m.d.hp * BRR.hp), spd: m.d.spd * BRR.slow, exp: Math.round(m.d.exp * BRR.pay), gold: Math.round((m.d.gold || 0) * BRR.pay) }); m.hp = m.max = m.d.hp; m.bearer = 1; brrs.push(m); return m;
}
function bearerFill() { // the ones with the most company, well apart, not at the door
  const id = BRR.who[World.id]; brrMap = World.m; if (!id || (window.__noHorde && !window.__bearTest)) return;
  const L = World.mons.filter(m => m.alive && m.id === id && !m.elite && !m.boss && !m.keeper && !m.roost && Math.abs(m.x - heroCX()) > 500).map(m => ({ m, n: World.mons.filter(o => o !== m && o.alive && !o.boss && brrNear(m, o)).length })).filter(a => a.n >= BRR.need).sort((a, b) => b.n - a.n);
  for (const a of L) { if (brrs.length >= BRR.max) break; if (!brrs.some(b => Math.abs(b.x - a.m.x) < BRR.gap * TS)) bearerMake(a.m); }
}
function bearerDown(m) {
  brrs = brrs.filter(b => b !== m); m.bearer = 0; m.d = m.bearD; m.max = m.d.hp; let n = 0;
  for (const o of World.mons) if (o !== m && o.alive && !o.boss && brrNear(m, o)) { o.stun = Math.max(o.stun || 0, BRR.daze); o.rally = 0; n++; }
  brrFall.push({ x: m.x + m.w / 2, y: m.y + m.h, dir: Math.sign(m.hitDir) || 1, t: 0 }); Snd.sfx('crit'); emit(m.x + m.w / 2, m.y - 20, 14, { cols: ['#c63a34', '#ef6a3a', '#6e4630'], smin: 60, smax: 220, grav: 500, size: 6, lmax: 0.8, layer: 1 });
  if (n) floatW(m.x + m.w / 2, m.y - 60, '깃발이 쓰러졌다', '#ffa630', 24, 1);
}
{
  const ld = World.load; World.load = function () { brrMap = null; brrs = []; brrFall = []; const r = ld.apply(this, arguments); if (this.m && this.hero && BRR.who[this.id]) bearerFill(); return r; };
  const km = killMon; killMon = function (m) { const was = m && m.alive && m.bearer, r = km.apply(this, arguments); if (was && !m.alive) bearerDown(m); return r; };
  const mu = monUpdate; monUpdate = function (m, dt) {
    if (!brrs.length || brrMap !== World.m || !m.alive || m.boss || m.bearer || m.asleep) { m.rally = 0; return mu(m, dt); }
    m.rally = brrs.some(b => b.alive && brrNear(b, m)) ? 1 : 0; if (!m.rally) return mu(m, dt);
    const d = m.d; if (m.rallyOf !== d) { m.rallyOf = d; m.rallyD = Object.assign({}, d, { spd: d.spd * BRR.spd, aggro: Math.round((d.aggro || 180) * BRR.see) }); }
    m.d = m.rallyD; try { return mu(m, dt); } finally { if (m.d === m.rallyD) m.d = d; }
  };
  const up = World.update; World.update = function (dt) {
    if (brrs.length) brrs = brrs.filter(b => this.mons.includes(b)); // one taken off the map without a fight leaves no banner behind
    const r = up.call(this, dt); for (const f of brrFall) f.t += dt; if (brrFall.length) brrFall = brrFall.filter(f => f.t < 1.6);
    if (brrs.length && !P.flags.bearTip && !this.busy && this.hero && brrs.some(b => b.alive && Math.abs(b.x - heroCX()) < 420 && Math.abs(b.y - this.hero.y) < 160)) { P.flags.bearTip = 1; toast('깃발 둘레의 적은 더 빠르다. 깃발부터 쓰러뜨리자', UI.accent); }
    return r;
  };
  const pic = (x, y, a, fl) => { const im = IMG.bp_tattered_banner; if (!im) return; ctx.save(); ctx.translate(R2(x), R2(y)); if (a) ctx.rotate(a); if (fl) ctx.scale(-1, 1); ctx.drawImage(im, -24, -152, 72, 152); ctx.restore(); }; // the pole's foot at 0, 0
  const dm = drawMon; drawMon = function (m, cx, cy) {
    if (m.bearer && m.alive) pic(m.x + m.w / 2 - cx - m.face * 6, m.y + m.h - cy - 26 + (Math.abs(m.vx) > 5 && Math.floor(m.t * 5) % 2 ? 2 : 0), 0, m.face > 0); // behind the bearer, cloth to its back
    const r = dm.apply(this, arguments);
    if (m.rally && m.alive && !(m.spawnT > 0)) { const x = R2(m.x + m.w / 2 - cx), y = R2(m.y - cy) - 24 - (Math.floor(gameTime * 4) % 2) * 2; ctx.fillStyle = '#0d0a14'; ctx.fillRect(x - 8, y - 2, 16, 10); ctx.fillStyle = '#ef6a3a'; ctx.fillRect(x - 2, y, 4, 2); ctx.fillRect(x - 4, y + 2, 8, 2); ctx.fillRect(x - 6, y + 4, 12, 2); } // a small red mark: hurried on
    return r;
  };
  const dh = drawHits; drawHits = function (cx, cy, back) { if (back) for (const f of brrFall) if (f.t < 1.1 || Math.floor(f.t * 16) % 2) pic(f.x - cx, f.y - cy - 4, Math.min(1.5, Math.round(f.t / 0.45 * 6) / 6 * 1.5) * f.dir, f.dir > 0); return dh.apply(this, arguments); };
}
window.tBear = () => brrs; window.bearerMakeT = m => { brrMap = World.m; return bearerMake(m); }; // tests only
