// ===================== 「깃발 든 해골」 + 「깃발을 태우다」 + 「북소리」 (2026-12-24, IDEAS 85차-3·87차-2·87차-5) =====================
// In the mines and the citadel one or two of a pack carry a tall red banner on the back. While it stands, monsters near it walk faster and notice the hero
// from farther off (they do not hit harder). The bearer itself is slow and tougher, so it trails behind the pack: a target to choose first.
// Strike it down and those around stagger; it comes back without the banner until the map is entered again. The picture is REQ-ART-073's banner. New flag only: bearTip.
// Fire that touches the cloth, a bearer that is alight, or a third fire hit on it (bolts bend toward the body) sets the banner burning: it is gone five seconds later and the pack staggers as if it had fallen, but the
// bearer lives on as an ordinary one (without the threefold pay). Two low drum beats are heard while a banner is near, also from off the screen. New flag: flagTip.
// 「불똥」 + 「식은 북」 (IDEAS 89차-2·89차-5): while it burns, sparks drop from the cloth and set other monsters under it alight (never the hero, nobody twice at a time);
// when the last banner near goes, the drum stumbles once and stops.
const BRR = { who: { mines1: 'kobold', mines2: 'kobold', citadel1: 'knight', citadel2: 'knight' }, r: 300, dy: 150, spd: 1.35, see: 1.25, slow: 0.6, hp: 1.8, pay: 3, daze: 1.6, gap: 30, max: 2, need: 3, burn: 5, hits: 3, spark: 0.4, last: 7, drum: 950, beat: 1.15 };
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
const clothBox = m => ({ x: m.x + m.w / 2 - m.face * 32 - 26, y: m.y + m.h - 144, w: 52, h: 84 }); // where the cloth hangs, behind the bearer
let flagSparks = [];
function sparkDrop(c, k) { flagSparks.push({ x: c.x + c.w / 2 + rnd(-22, 22), y: c.y + c.h * (1 - k), vx: rnd(-85, 85), vy: rnd(-60, 20), t: 0 }); }
function sparkStep(dt) {
  for (const s of flagSparks) {
    s.t += dt; s.vy = Math.min(260, s.vy + 420 * dt); s.x += s.vx * dt; s.y += s.vy * dt; if (s.t > 2.5 || solidT(Math.floor(s.x / TS), Math.floor(s.y / TS))) { s.dead = 1; if (s.t <= 2.5) sparkLand(s); continue; } // 11zyl
    const m = World.mons.find(m => m.alive && !m.boss && !m.burn && m !== s.from && !(m.inv > 0) && !(m.spawnT > 0) && (m.d.fire ?? 1) >= 0.5 && s.x > m.x - 5 && s.x < m.x + m.w + 5 && s.y > m.y && s.y < m.y + m.h); if (!m) continue;
    s.dead = 1; m.burn = { t: 3, k: 0, dps: Math.max(1, Math.round(hstat('mag') * 0.3)), prop: s.prop || 'flag' }; Snd.sfx('fire'); emit(s.x, s.y, 7, { cols: ['#ffe070', '#ffa630', '#ef6a3a'], smin: 30, smax: 110, size: 5, lmax: 0.4, layer: 1 }); // the same burning as the grass fire (11zk)
  }
  flagSparks = flagSparks.filter(s => !s.dead);
}
function coldDrum() { window.__cold = (window.__cold || 0) + 1; for (const [f, g, w] of [[96, 0.1, 0.1], [74, 0.07, 0.62], [58, 0.04, 1.3]]) Snd.tone(f, 0.22, 'triangle', g, w, null, f * 0.5); }
function flagStep(m, dt) {
  const c = clothBox(m);
  if (!m.flagT) {
    const lit = m.burn || m.fireN >= BRR.hits || World.hits.some(o => !o.dead && o.w && o.el === 'fire' && !o.noDmg && !(o.delay && o.t < o.delay) && Math.abs(o.x - c.x - c.w / 2) < (o.w + c.w) / 2 && Math.abs(o.y - c.y - c.h / 2) < ((o.h || 8) + c.h) / 2); if (!lit) return;
    m.flagT = BRR.burn; Snd.sfx('fire'); if (!P.flags.flagTip) { P.flags.flagTip = 1; toast('깃발에 불이 붙었다! 다 타면 떼가 흩어진다', UI.accent); }
  }
  m.flagT -= dt; const k = 1 - m.flagT / BRR.burn; if (Math.random() < dt * 26) emit(c.x + c.w / 2, c.y + c.h * (1 - k), 1, { cols: ['#ffe070', '#ffa630', '#ef6a3a'], ang: -Math.PI / 2, spread: 0.4, smin: 30, smax: 90, size: 5, lmax: 0.5, rx: 18, layer: 1 });
  m.sparkT = (m.sparkT || 0) + dt; if (m.sparkT > BRR.spark) { m.sparkT = 0; sparkDrop(c, k); flagSparks[flagSparks.length - 1].from = m; }
  if (m.flagT <= 0) { for (let i = 0; i < BRR.last; i++) { sparkDrop(c, 0.7); flagSparks[flagSparks.length - 1].from = m; } bearerDown(m, 1); }
}
let flagCv = null; // the banner with its cloth eaten away from below, in eight steps
function flagFrame(k) {
  const im = IMG.bp_tattered_banner; if (!im) return null; const i = clamp(Math.floor(k * 8), 0, 7); if (!i) return im; if (!flagCv) flagCv = [];
  if (!flagCv[i]) { const c = mk(im.width, im.height), g = c.getContext('2d'), cut = Math.round(62 - i * 5.5); g.drawImage(im, 0, 0); for (let y = cut - 2; y < im.height; y++) { const x0 = 11 + Math.round(y * 5 / 76), dn = y - cut; for (let x = x0; x < im.width; x++) { const edge = dn - ((x * 7) % 5 - 2); if (edge > 0) g.clearRect(x, y, 1, 1); } }
    const d = g.getImageData(0, 0, im.width, im.height); for (let x = 16; x < im.width; x++) for (let y = cut + 4; y > cut - 6; y--) if (d.data[(y * im.width + x) * 4 + 3] > 100) { g.fillStyle = x % 3 ? '#ffa630' : '#ffe070'; g.fillRect(x, y, 1, 1); break; } flagCv[i] = c; }
  return flagCv[i];
}
let drumT = 0;
function drumStep(dt) {
  let v = 0; for (const b of brrs) if (b.alive && Math.abs(b.y - World.hero.y) < 420) v = Math.max(v, 1 - Math.abs(b.x - heroCX()) / BRR.drum); if (v <= 0) { drumT = Math.min(drumT, 0.3); return; }
  drumT -= dt; if (drumT > 0) return; drumT = BRR.beat; const g = 0.05 + 0.1 * v; window.__drum = (window.__drum || 0) + 1; Snd.tone(96, 0.16, 'triangle', g, 0, null, 52); Snd.tone(82, 0.2, 'triangle', g * 0.8, 0.24, null, 46);
}
function bearerDown(m, burnt) {
  brrs = brrs.filter(b => b !== m); m.bearer = 0; m.flagT = 0; m.fireN = 0; m.d = m.bearD; m.max = m.d.hp; if (burnt) m.hp = Math.min(m.hp, m.max); let n = 0;
  for (const o of World.mons) if (o !== m && o.alive && !o.boss && brrNear(m, o)) { o.stun = Math.max(o.stun || 0, BRR.daze); o.rally = 0; n++; }
  if (!burnt) brrFall.push({ x: m.x + m.w / 2, y: m.y + m.h, dir: Math.sign(m.hitDir) || 1, t: 0 }); Snd.sfx('crit'); emit(m.x + m.w / 2, m.y - 20, 14, { cols: ['#c63a34', '#ef6a3a', '#6e4630'], smin: 60, smax: 220, grav: 500, size: 6, lmax: 0.8, layer: 1 });
  if (World.hero && Math.abs(m.x - heroCX()) < BRR.drum && !brrs.some(b => b.alive && Math.abs(b.x - heroCX()) < BRR.drum && Math.abs(b.y - World.hero.y) < 420)) coldDrum();
  if (n) floatW(m.x + m.w / 2, m.y - 60, burnt ? '깃발이 다 탔다' : '깃발이 쓰러졌다', '#ffa630', 24, 1);
}
{
  const ld = World.load; World.load = function () { brrMap = null; brrs = []; brrFall = []; flagSparks = []; const r = ld.apply(this, arguments); if (this.m && this.hero && BRR.who[this.id]) bearerFill(); return r; };
  const km = killMon; killMon = function (m) { const was = m && m.alive && m.bearer, r = km.apply(this, arguments); if (was && !m.alive) bearerDown(m); return r; };
  const dg = dmgMon; dmgMon = function (m, o) { if (m && m.bearer && m.alive && o && o.el === 'fire') m.fireN = (m.fireN || 0) + 1; return dg.apply(this, arguments); };
  const mu = monUpdate; monUpdate = function (m, dt) {
    if (!brrs.length || brrMap !== World.m || !m.alive || m.boss || m.bearer || m.asleep) { m.rally = 0; return mu(m, dt); }
    m.rally = brrs.some(b => b.alive && brrNear(b, m)) ? 1 : 0; if (!m.rally) return mu(m, dt);
    const d = m.d; if (m.rallyOf !== d) { m.rallyOf = d; m.rallyD = Object.assign({}, d, { spd: d.spd * BRR.spd, aggro: Math.round((d.aggro || 180) * BRR.see) }); }
    m.d = m.rallyD; try { return mu(m, dt); } finally { if (m.d === m.rallyD) m.d = d; }
  };
  const up = World.update; World.update = function (dt) {
    if (brrs.length) brrs = brrs.filter(b => this.mons.includes(b)); // one taken off the map without a fight leaves no banner behind
    const r = up.call(this, dt); if (brrs.length && this.hero && !this.busy && brrMap === this.m) { drumStep(dt); for (const b of brrs.slice()) if (b.alive) flagStep(b, dt); } if (flagSparks.length && !this.busy) sparkStep(dt); for (const f of brrFall) f.t += dt; if (brrFall.length) brrFall = brrFall.filter(f => f.t < 1.6);
    if (brrs.length && !P.flags.bearTip && !this.busy && this.hero && brrs.some(b => b.alive && Math.abs(b.x - heroCX()) < 420 && Math.abs(b.y - this.hero.y) < 160)) { P.flags.bearTip = 1; toast('깃발 둘레의 적은 더 빠르다. 깃발부터 쓰러뜨리자', UI.accent); }
    return r;
  };
  const pic = (x, y, a, fl, k = 0) => { const im = flagFrame(k); if (!im) return; ctx.save(); ctx.translate(R2(x), R2(y)); if (a) ctx.rotate(a); if (fl) ctx.scale(-1, 1); ctx.drawImage(im, -24, -152, 72, 152); ctx.restore(); }; // the pole's foot at 0, 0
  const dm = drawMon; drawMon = function (m, cx, cy) {
    if (m.bearer && m.alive) pic(m.x + m.w / 2 - cx - m.face * 6, m.y + m.h - cy - 26 + (Math.abs(m.vx) > 5 && Math.floor(m.t * 5) % 2 ? 2 : 0), 0, m.face > 0, m.flagT ? 1 - m.flagT / BRR.burn : 0); // behind the bearer, cloth to its back
    const r = dm.apply(this, arguments);
    if (m.rally && m.alive && !(m.spawnT > 0)) { const x = R2(m.x + m.w / 2 - cx), y = R2(m.y - cy) - 24 - (Math.floor(gameTime * 4) % 2) * 2; ctx.fillStyle = '#0d0a14'; ctx.fillRect(x - 8, y - 2, 16, 10); ctx.fillStyle = '#ef6a3a'; ctx.fillRect(x - 2, y, 4, 2); ctx.fillRect(x - 4, y + 2, 8, 2); ctx.fillRect(x - 6, y + 4, 12, 2); } // a small red mark: hurried on
    return r;
  };
  const dh = drawHits; drawHits = function (cx, cy, back) { if (back) for (const f of brrFall) if (f.t < 1.1 || Math.floor(f.t * 16) % 2) pic(f.x - cx, f.y - cy - 4, Math.min(1.5, Math.round(f.t / 0.45 * 6) / 6 * 1.5) * f.dir, f.dir > 0); const r = dh.apply(this, arguments); if (!back) for (const s of flagSparks) { const X = R2(s.x - cx), Y = R2(s.y - cy); ctx.fillStyle = '#ef6a3a'; ctx.fillRect(X - 2, Y - 10, 4, 6); ctx.fillStyle = '#ffa630'; ctx.fillRect(X - 4, Y - 4, 8, 8); ctx.fillStyle = '#ffe070'; ctx.fillRect(X - 2, Y - 2, 4, 4); } return r; };
}
window.tBear = () => brrs; window.tSparks = () => flagSparks; window.clothBoxT = m => clothBox(m); window.bearerMakeT = m => { brrMap = World.m; return bearerMake(m); }; // tests only
