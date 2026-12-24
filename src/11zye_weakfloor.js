// ===================== 「무너지는 바닥」 + 「몇 번 띄웠나」 (2026-12-24, IDEAS 83차-4·83차-5) =====================
// Four cracked stretches of the mine floors. An enemy slammed onto one (11zm) or the quake skill brings it down: everybody on it drops to the storey
// below and the stones strike whatever stands there, once. Rian falls too but is not hurt. It is whole again the next time the map is entered.
// Also: each hit that keeps an enemy up sounds one note higher and lights one of four dots under it; four lit dots mean that the next hit slams.
// New flag only: wfTip.
const WEAKF = { mines1: [[60, 63, 23], [79, 82, 23]], mines2: [[13, 16, 25], [81, 84, 25]] }; // x0, x1, top row; down to the next open row
const WFL = { pw: 1.7, fall: 0.45, daze: 1.2, cols: ['#9a90aa', '#6e6284', '#4e4264', '#6e4630'] };
let wfMap = null, wfs = [];
function wfReset() { wfMap = World.m; wfs = (WEAKF[World.id] || []).map(([x0, x1, y0]) => { let y1 = y0; while (World.tileAt(x0, y1 + 1) === '#') y1++; return { x0, x1, y0, y1, st: 0, t: 0, on: null, n: 0 }; }); }
function weakFloorHit(x, y, r = 0, by) { // x, y: where the blow meets the ground; by: the enemy that was slammed
  if (wfMap !== World.m) return false;
  const F = wfs.find(f => !f.st && x + r > f.x0 * TS - 8 && x - r < (f.x1 + 1) * TS + 8 && Math.abs(y - f.y0 * TS) < 10); if (!F) return false;
  F.st = 1; F.t = 0; F.on = new Set(World.mons.filter(m => m.alive && !m.fly && !m.boss && m.x + m.w / 2 > F.x0 * TS && m.x + m.w / 2 < (F.x1 + 1) * TS && Math.abs(m.y + m.h - F.y0 * TS) < 40));
  if (by && by.alive) F.on.add(by);
  for (const m of F.on) { const a = F.x0 * TS + 2, b = (F.x1 + 1) * TS - m.w - 2; if (b > a) m.x = clamp(m.x, a, b); /* off the rim */ m.stun = Math.max(m.stun || 0, WFL.daze); m.onGround = false; m.vx = 0; }
  for (let ty = F.y0; ty <= F.y1; ty++) for (let tx = F.x0; tx <= F.x1; tx++) { World.grid[ty][tx] = '.'; emit(tx * TS + 16, ty * TS + 16, 6, { cols: WFL.cols, ang: Math.PI / 2, spread: 1, smin: 40, smax: 260, grav: 800, size: 8, lmin: 0.5, lmax: 1, layer: 1 }); }
  Snd.sfx('boom'); Snd.sfx('quake'); shake(8); if (!P.flags.wfTip) { P.flags.wfTip = 1; toast('금 간 바닥이 꺼졌다. 아래에 있던 적도 돌에 맞는다', UI.accent); } return true;
}
function wfStep(F, dt) {
  if (F.st !== 1) return; F.t += dt; if (F.t < WFL.fall) return; F.st = 2; let fy = F.y1 + 1; while (fy < World.h && !/[#=]/.test(World.tileAt((F.x0 + F.x1) >> 1, fy))) fy++;
  const a = F.x0 * TS - 20, b = (F.x1 + 1) * TS + 20; let n = F.on.size;
  for (const m of World.mons) if (m.alive && !F.on.has(m) && m.x + m.w > a && m.x < b && m.y + m.h > (F.y1 + 1) * TS && m.y < fy * TS + 8) { n++; dmgMon(m, { x: (a + b) / 2, y: m.y, pw: WFL.pw, kind: 'mag', kb: 0, heat: 1, prop: 'floor' }); if (m.alive && !m.boss) m.stun = Math.max(m.stun || 0, WFL.daze); }
  F.n = n; Snd.sfx('quake'); shake(5); for (let x = F.x0; x <= F.x1; x++) emit(x * TS + 16, fy * TS - 6, 7, { cols: WFL.cols, ang: -Math.PI / 2, spread: 1.2, smin: 60, smax: 220, grav: 600, size: 6, lmax: 0.7, layer: 1 });
  if (n >= 2) floatW((a + b) / 2, fy * TS - 90, `무너진 바닥 ×${n}`, '#ffa630', 24, 1);
}
{
  const ld = World.load; World.load = function () { wfMap = null; wfs = []; const r = ld.apply(this, arguments); if (this.m && WEAKF[this.id]) wfReset(); return r; };
  const hu = heroUpdate; heroUpdate = function (h, dt) { const r = hu.apply(this, arguments); if (h === World.hero && wfMap && wfMap === World.m) for (const F of wfs) wfStep(F, dt); return r; };
  const qk = A.quake; A.quake = function () { const h = World.hero, r = qk.apply(this, arguments); if (h && wfMap) weakFloorHit(heroCX(), h.y + h.h, 70); return r; };
  const dh = drawHits; drawHits = function (cx, cy, back) {
    if (back && wfMap === World.m && IMG.floor_crack) for (const F of wfs) if (!F.st) { const w = (F.x1 - F.x0 + 1) * TS, X = R2(F.x0 * TS - cx); if (X > -w && X < W) ctx.drawImage(IMG.floor_crack, 8, 0, w / 2, 20, X, R2(F.y0 * TS - cy) + 4, w, 40); }
    return dh.apply(this, arguments);
  };
  const dm = drawMon; drawMon = function (m, cx, cy) {
    const r = dm.apply(this, arguments); if (!m.jug || !m.alive || m.jug.slam) return r;
    const n = m.jug.n, full = n >= JUG.max, x = R2(m.x + m.w / 2 - cx) - 22, y = R2(m.y + m.h - cy) + 8; /* under it: the damage numbers rise above */ ctx.fillStyle = '#0d0a14'; ctx.fillRect(x - 2, y - 2, 48, 12);
    for (let i = 0; i < JUG.max; i++) { ctx.fillStyle = i >= n ? '#4e4264' : full && Math.floor(gameTime * 12) % 2 ? '#fffaf0' : '#ffa630'; ctx.fillRect(x + i * 12, y, 8, 8); } return r;
  };
}
window.tWeak = () => wfs; // tests only
