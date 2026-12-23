// ===================== 「물건을 쓰는 적」 (2026-12-23, IDEAS 73차-3) =====================
// The guards of the outer citadel shoot the great bow; now others use what lies on their maps too. Next to every rolling thing stands one monster that
// keeps to it. When the hero comes into its line it sets its shoulder to it (0.8 s: the thing shakes, the way it will roll is marked on the ground) and
// sends it off. Roll through it, jump it, stun the pusher in time, or hit the thing back: then it is the hero's again and takes them all along.
const PUSH = { forest: 'shroom', mines1: 'kobold', mines2: 'kobold', snow1: 'yeti' }; // who, by map
const PSH = { wind: 0.8, see: 540, rest: 5, pw: 1.3 };
function pushFill() { // one keeper beside each thing
  const id = PUSH[World.id]; if (!id || !ENEMIES[id] || (window.__noHorde && !window.__pushTest)) return; if (logMap !== World.m) logReset();
  for (const L of logs) {
    if (Math.abs(L.hx - heroCX()) < 420 && Math.abs(L.hy - World.hero.y) < 300) continue; // not in the hero's face at the door
    for (const d of [70, -70]) {
      const tx = Math.floor((L.hx + d) / TS), ty = Math.round(L.hy / TS); if (![0, 1].every(k => solidT(tx, ty - 1 - k) === false) || !(solidT(tx, ty) || platT(tx, ty))) continue;
      const m = spawnMon(id, L.hx + d, L.hy); if (typeof hordeWeak === 'function') hordeWeak(m); m.keeper = L; m.elite = null; break;
    }
  }
}
// where the thing would run: floor height tile by tile, until a wall, water, spikes or a deep drop (planks do not carry it)
function pushPath(L, dir) {
  const out = []; let ty = Math.round(L.y / TS), tx = Math.floor(L.x / TS);
  for (let i = 1; i <= 18; i++) {
    tx += dir; if (tx < 1 || tx >= World.w - 1 || solidT(tx, ty - 1) || solidT(tx, ty - 2)) break;
    let k = 0; while (k < 9 && !solidT(tx, ty) && !(World.tileAt(tx, ty) === 'H' && World.tileAt(tx, ty - 1) !== 'H')) { ty++; k++; }
    if (k >= 9 || trbTile(tx, ty - 1)) break; out.push([tx, ty]);
  }
  return out;
}
function pushReach(L, dir) { const tx = Math.floor(heroCX() / TS), c = pushPath(L, dir).find(p => p[0] === tx), foot = World.hero.y + World.hero.h; return !!c && foot > c[1] * TS - 44 && foot < c[1] * TS + 8; }
function pushStep(m, dt) {
  const L = m.keeper; if (!m.alive || !logs.includes(L)) { m.pushW = 0; return; }
  const h = World.hero, mx = m.x + m.w / 2, dx = heroCX() - L.x, dir = Math.sign(dx) || 1;
  m.pushCd = Math.max(0, (m.pushCd || 0) - dt);
  if (m.pushW > 0) {
    if (L.st !== 'rest' || m.stun > 0.06 || Math.abs(mx - L.x) > L.K.w / 2 + 90 || h.dead) { m.pushW = 0; m.pushCd = 2; L.warn = 0; if (L.st === 'rest') L.x = L.hx; return; }
    m.pushW -= dt; m.stun = Math.max(m.stun, 0.05); m.vx = 0; m.face = m.pushD; L.warn = m.pushD; L.x = L.hx + (Math.floor(m.pushW * 30) % 2 ? 2 : -2);
    if (m.pushW <= 0) { m.pushCd = PSH.rest; L.warn = 0; Object.assign(L, { st: 'roll', vx: m.pushD * L.K.v * 0.85, vy: -140, t: 0, hit: new Set(), n: 0, foe: m }); Snd.sfx('quake'); shake(2); }
    return;
  }
  if (L.st !== 'rest' || m.stun > 0 || !m.onGround || Math.abs(m.y + m.h - L.y) > 12) return;
  if (!m.angry && Math.abs(mx - L.x) > 80) m.face = Math.sign(L.x - mx); // it does not stray
  if (m.pushCd > 0 || World.busy || World.arena || h.dead || Math.abs(dx) < L.K.w / 2 + 70 || Math.abs(dx) > PSH.see ) return;
  if (Math.abs(mx - L.x) > L.K.w / 2 + 70 || (mx - L.x) * dir > L.K.w / 2 + 10) return; // at it, and not standing in its way
  if (!h.onGround || !pushReach(L, dir)) return;
  m.pushW = PSH.wind; m.pushD = dir; Snd.sfx('buff');
}
function logFoe(L) { // called from logStep while a monster's push is on
  const h = World.hero, K = L.K, m = L.foe;
  for (const o of World.hits) {
    if (o.dead || !o.w || (o.delay && o.t < o.delay) || L.t < 0.15 || Math.abs(o.x - L.x) > (o.w + K.w) / 2 + 6 || Math.abs(o.y - (L.y - K.h / 2)) > ((o.h || 8) + K.h) / 2) continue;
    if (K.step === LOG_KIND.snow.step && o.el === 'fire' && (L.sz || 0) > 0) return; // a big one melts first (11zy0_snowslope.js)
    const d = Math.sign(L.x - heroCX()) || -Math.sign(L.vx); Object.assign(L, { vx: d * K.v, vy: -160, t: 0, hit: new Set(), n: 0, foe: null }); Snd.sfx('crit'); shake(4); floatW(L.x, L.y - K.h - 20, '되받아쳤다!', '#ffe070', 24, 1); if (!P.flags.pushTip) P.flags.pushTip = 1; return;
  }
  if (h.dead || L.hit.has(h) || Math.abs(heroCX() - L.x) > (K.w + h.w) / 2 - 8 || h.y + h.h < L.y - K.h + 8 || h.y > L.y) return;
  const was = P.hp; hurtHero(Math.round(m.d.atk * PSH.pw), 'phys', m); if (P.hp < was) { L.hit.add(h); if (!P.flags.pushTip) { P.flags.pushTip = 1; toast('굴러오는 것은 치면 되돌아간다', UI.accent); } }
}
{
  const mu = monUpdate; monUpdate = function (m, dt) { mu(m, dt); if (m.keeper) pushStep(m, dt); };
  const ld = World.load; World.load = function () { const r = ld.apply(this, arguments); if (this.hero && PUSH[this.id]) pushFill(); return r; };
  const dh = drawHits; drawHits = function (cx, cy, back) {
    const r = dh.apply(this, arguments);
    if (back && logMap === World.m) for (const L of logs) if (L.warn && L.st === 'rest') { // the way it will roll, along the ground
      ctx.fillStyle = Math.floor(gameTime * 10) % 2 ? '#c63a34' : '#ffe070';
      for (const [tx, ty] of pushPath(L, L.warn).slice(1, 13)) ctx.fillRect(R2(tx * TS + 9 - cx), R2(ty * TS - 6 - cy), 14, 4);
    }
    return r;
  };
}
window.tPath = pushPath; window.tPush = () => World.mons.filter(m => m.keeper);
