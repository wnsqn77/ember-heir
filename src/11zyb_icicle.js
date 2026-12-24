// ===================== 「서리의 사당 고드름」 (2026-12-24, IDEAS 79차-4) =====================
// Great icicles hang in the halls under the frozen fall. Any hit cracks one: it trembles for a moment, drops, runs through whatever stands below and
// bursts along the floor. It grows back while nobody stands there. Counts for the one-go record like the bale, the cart and the chandelier. It never hurts the hero.
const ICICLE = { snow2: [[18, 33], [26, 35], [64, 34], [76, 31]] }; // tile, first open row under the ceiling
const ICL = { w: 112, h: 138, crack: 0.35, pw: 3.2, burst: 1.7, near: 46, far: 130, back: 14, grow: 1.2, cols: ['#fffaf0', '#c4e8ff', '#82b6e2', '#4a7eb6'] };
ONEGO.snow2 = ['고드름', '폭포 아래 굴의 천장에 매달린 큰 고드름을 뛰어올라 친다. 잠깐 떨다가 떨어져 바닥을 휩쓴다.'];
let iclMap = null, icls = [];
const iclReset = () => { iclMap = World.m; icls = (ICICLE[World.id] || []).map(([x, y]) => ({ tx: x, x: x * TS + TS / 2, y0: y * TS, y: y * TS, vy: 0, st: 'hang', t: 9, hit: null, n: 0 })); };
function iclHit(c, r, top, bot, pw) {
  for (const m of World.mons) {
    if (!m.alive || c.hit.has(m) || m.x > c.x + r || m.x + m.w < c.x - r || m.y > bot || m.y + m.h < top) continue;
    c.hit.add(m); c.n++; dmgMon(m, { x: c.x, y: c.y, pw, kind: 'mag', kb: m.boss ? 0 : 220, heat: 1, prop: 'icl' }); if (m.alive && !m.boss) m.stun = Math.max(m.stun || 0, 1.2);
  }
}
function iclCrack(c) {
  Object.assign(c, { st: 'crack', t: 0, hit: new Set(), n: 0 }); Snd.sfx('ice'); emit(c.x, c.y + 8, 10, { cols: ICL.cols, ang: Math.PI / 2, spread: 0.8, smin: 30, smax: 120, grav: 500, size: 4, lmax: 0.5, rx: 40, layer: 1 });
  if (!P.flags.iclTip) { P.flags.iclTip = 1; toast('고드름이 떨어진다! 밑에 적을 몰아넣자', UI.accent); }
}
function iclStep(c, dt) {
  c.t += dt;
  if (c.st === 'hang') {
    if (c.t < ICL.grow) return;
    for (const o of World.hits) {
      if (o.dead || !o.w || (o.delay && o.t < o.delay) || Math.abs(o.x - c.x) > o.w / 2 + 40) continue; const oh = (o.h || 8) / 2; if (o.y + oh < c.y + 2 || o.y - oh > c.y + ICL.h) continue;
      iclCrack(c); break;
    }
    return;
  }
  if (c.st === 'crack') { if (c.t >= ICL.crack) { c.st = 'fall'; c.t = 0; c.vy = 60; Snd.sfx('crit'); } return; }
  if (c.st === 'fall') {
    c.vy = Math.min(950, c.vy + 1700 * dt); c.y += c.vy * dt; iclHit(c, ICL.near, c.y - 6, c.y + ICL.h + 10, ICL.pw);
    const ty = Math.floor((c.y + ICL.h) / TS); if (!solidT(c.tx, ty)) { if (c.y > World.h * TS) { c.st = 'gone'; c.t = 0; } return; }
    const fy = ty * TS; c.y = fy - ICL.h; c.st = 'gone'; c.t = 0; iclHit(c, ICL.far, fy - 60, fy + 10, ICL.burst); Snd.sfx('quake'); Snd.sfx('shatter'); shake(6);
    for (let i = -3; i <= 3; i++) emit(c.x + i * 18, fy - 20, 8, { cols: ICL.cols, ang: -Math.PI / 2 + i * 0.32, spread: 0.7, smin: 90, smax: 320, grav: 700, size: 7, lmin: 0.4, lmax: 0.9, layer: 1 });
    for (const s of [-1, 1]) for (let i = 1; i < 4; i++) emit(c.x + s * i * 34, fy - 4, 4, { cols: ICL.cols, ang: s > 0 ? -0.5 : Math.PI + 0.5, spread: 0.4, smin: 60, smax: 200, grav: 500, size: 5, lmax: 0.5, layer: 1 });
    if (c.n >= 3) floatW(c.x, fy - 100, `고드름 ×${c.n}`, '#ffa630', 24, 1); c.last = c.n; sweepNote(c.n); return;
  }
  if (c.t > ICL.back && Math.abs(heroCX() - c.x) > 150) Object.assign(c, { y: c.y0, vy: 0, st: 'hang', t: 0 });
}
let iclCv = null; // the ice pillars of the snowfield (REQ-ART-073), hung from the ceiling
const iclImg = () => iclCv || (IMG.bp_ice_pillars && (iclCv = (() => { const s = IMG.bp_ice_pillars, c = mk(s.width, s.height), g = c.getContext('2d'); g.translate(0, s.height); g.scale(1, -1); g.drawImage(s, 0, 0); return c; })()));
function iclDraw(c, cx, cy) {
  if (c.st === 'gone') return; const X = R2(c.x - cx) - 56 + (c.st === 'crack' ? (Math.floor(c.t * 30) % 2 ? 2 : -2) : 0), Y = R2(c.y - cy) - (c.st === 'fall' ? 0 : 4), im = iclImg(); if (!im || X < -120 || X > W + 10 || Y > VIEW_H) return;
  const k = c.st === 'hang' && c.t < ICL.grow ? Math.max(0.15, Math.floor(c.t / ICL.grow * 6) / 6) : 1, hh = Math.round(69 * k); // grows in steps, tip first out of the ceiling
  ctx.drawImage(im, 0, 69 - hh, 56, hh, X, Y, 112, hh * 2);
}
{
  const hu = heroUpdate; heroUpdate = function (h, dt) { const r = hu.apply(this, arguments); if (h === World.hero && iclMap && iclMap === World.m) for (const c of icls) iclStep(c, dt); return r; };
  const ld = World.load; World.load = function () { iclMap = null; icls = []; const r = ld.apply(this, arguments); if (this.m && ICICLE[this.id]) iclReset(); return r; };
  const dh = drawHits; drawHits = function (cx, cy, back) { const on = iclMap && iclMap === World.m; if (back && on) for (const c of icls) if (c.st === 'hang') iclDraw(c, cx, cy); const r = dh.apply(this, arguments); if (!back && on) for (const c of icls) if (c.st !== 'hang') iclDraw(c, cx, cy); return r; };
}
window.tIcl = () => icls; // tests only
