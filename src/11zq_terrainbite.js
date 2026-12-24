// ===================== 「밀면 빠진다」 (IDEAS 61차-1): spikes, water and lava bite monsters too =====================
// Only a monster that was knocked in, or that dashed in by itself, is hurt: they stop at the edge on their own, so nothing dies alone.
// Spikes 25 % of max HP, water no damage but 1.5 s of floundering, lava 25 % and a burn; elites 12 %. Twice at most for each monster, then it
// only climbs out. Not for bosses, flyers or spared ones. Fire-proof monsters do not mind lava. New flags only: trbTip, trbN (up to 3, for the hint).
const TRB = { push: 1.2, stay: { spike: 0.6, water: 1.5, lava: 0.4 }, max: 2 };
const trbTile = (x, y) => { const c = World.tileAt(x, y); return c === '^' || c === '~' ? c : null; };
const trbKind = c => c === '^' ? 'spike' : THEMES[World.m.theme].liquid === 'lava' ? 'lava' : 'water';
const trbSafe = (m, c) => m.boss || m.fly || m.spared || !m.d || (c === '~' && trbKind(c) === 'lava' && (m.d.fire ?? 1) <= 0.45);
{
  const ga = groundAhead;
  groundAhead = function (b, dir) { // walkers stop at the brink; a dash goes over it
    const r = ga(b, dir); if (!b.d || b.boss) return r;
    const tx = Math.floor((dir > 0 ? b.x + b.w + 2 : b.x - 2) / TS), fy = Math.floor((b.y + b.h - 4) / TS), c = trbTile(tx, fy) || trbTile(tx, fy + 1);
    if (!c || trbSafe(b, c) || hazardUnder(b)) return r;
    return b.st === 'dash';
  };
  const dm = dmgMon;
  dmgMon = function (m, o) { const d = dm(m, o); if (o.kb && d && m.alive && !m.boss) m.pushT = gameTime; return d; };
  const mu = monUpdate;
  monUpdate = function (m, dt) {
    mu(m, dt);
    if (!m.alive) { m.hzN = 0; m.hzT = 0; m.pushT = -9; return; }
    if (m.boss || m.fly) return;
    if (m.hzT > 0) {
      m.hzT -= dt; m.stun = Math.max(m.stun, 0.05); m.vx = 0;
      if (m.hzK === 'water' && Math.random() < 0.25) emit(m.x + rnd(0, m.w), m.y + m.h - 14, 1, { cols: ['#82b6e2', '#c4e8ff'], ang: -Math.PI / 2, spread: 0.7, smin: 60, smax: 150, grav: 600, size: 4, lmax: 0.5, layer: 1 });
      if (m.hzT <= 0) trbOut(m);
      return;
    }
    if (m.st === 'dash') m.pushT = gameTime;
    if (gameTime - (m.pushT ?? -9) > TRB.push) return;
    const c = hazardUnder(m); if (c && !trbSafe(m, c)) trbBite(m, trbKind(c));
  };
}
function trbBite(m, k) {
  const f = P.flags, n = m.hzN || 0, first = n < TRB.max; m.hzN = n + 1; m.pushT = -9; m.hzK = k; m.vx = 0; m.vy = 0; m.jug = null;
  if (m.st === 'dash' || m.st === 'wind') { m.st = 'move'; m.dashCD = 1.6; } m.lg = null;
  m.hzT = first ? TRB.stay[k] : 0.4;
  const x = m.x + m.w / 2, y = m.y + m.h;
  if (k === 'water') { Snd.sfx('ice'); emit(x, y - 10, 18, { cols: ['#82b6e2', '#c4e8ff', '#fffaf0'], ang: -Math.PI / 2, spread: 0.6, smin: 120, smax: 320, grav: 900, size: 5, lmax: 0.7, layer: 1 }); }
  else if (k === 'spike') { Snd.sfx('crit'); emit(x, y - 8, 14, { cols: ['#d4cede', '#9a90aa', '#fffaf0'], ang: -Math.PI / 2, spread: 1.1, smin: 60, smax: 200, grav: 700, size: 4, lmax: 0.5, layer: 1 }); }
  else { Snd.sfx('melt'); emit(x, y - 8, 18, { cols: FIRE, ang: -Math.PI / 2, spread: 0.7, smin: 60, smax: 220, size: 5, lmax: 0.6, layer: 1 }); }
  if (!first) return;
  floatW(x, m.y - 50, { water: '풍덩', spike: '푹', lava: '치익' }[k], { water: '#c4e8ff', spike: '#d4cede', lava: '#ffa630' }[k], 24);
  if ((f.trbN || 0) < 3) f.trbN = (f.trbN || 0) + 1;
  if (!f.trbTip) { f.trbTip = 1; toast('밀려난 적은 가시와 물에도 당한다', UI.accent); }
  if (k !== 'water') { if (k === 'lava') m.burn = { t: 3, k: 0, dps: Math.max(1, Math.round(hstat('mag') * 0.3)), prop: 'trap' }; bookAs('trap', () => monTakeDmg(m, Math.max(1, Math.round(m.max * (m.elite ? 0.12 : 0.25))), false, k === 'lava' ? '#ffa630' : '#d4cede')); }
}
function trbOut(m) { // hop to the nearer, lower brink
  const fy = Math.floor((m.y + m.h - 4) / TS), cx = Math.floor((m.x + m.w / 2) / TS); let best = null;
  for (const dir of [-1, 1]) for (let k = 1; k <= 14; k++) {
    const x = cx + dir * k; if (trbTile(x, fy)) continue;
    let u = 0; while (u < 5 && solidT(x, fy - u)) u++;
    const cost = k + u * 2; if (u < 4 && (!best || cost < best.cost)) best = { dir, k, u, cost }; break;
  }
  if (!best) return;
  const v = Math.max(400, Math.sqrt(2 * GRAV * (best.u * TS + 24))) + best.k * 10, T = (v + Math.sqrt(Math.max(0, v * v - 2 * GRAV * best.u * TS))) / GRAV;
  m.vy = -v; m.vx = best.dir * Math.min(460, (best.k * TS + m.w / 2 + 6) / T); m.face = Math.sign(heroCX() - m.x) || 1; m.stun = Math.max(m.stun, T); m.onGround = false;
}
{ // the hint: two white points at the brink when a push from here would do it (gone after three)
  const da = drawAllies;
  drawAllies = function (cx, cy) {
    da(cx, cy);
    if (!World.hero || (P.flags.trbN || 0) >= 3 || Math.floor(gameTime * 5) % 5 > 2 || Math.floor(gameTime * 5) % 2) return;
    for (const m of World.mons) {
      if (!m.alive || m.boss || m.fly || !m.onGround || !(m.angry > 0) || m.hzT > 0) continue;
      const dir = Math.sign(m.x + m.w / 2 - heroCX()) || 1, fy = Math.floor((m.y + m.h - 4) / TS), e = Math.floor((dir > 0 ? m.x + m.w : m.x) / TS);
      if (Math.abs(m.x - heroCX()) > 300) continue;
      for (let k = 0; k <= 2; k++) { const x = e + dir * k, y = trbTile(x, fy) ? fy : trbTile(x, fy + 1) ? fy + 1 : -1; if (y < 0 || trbSafe(m, trbTile(x, y))) continue;
        ctx.fillStyle = '#fffaf0'; const px = R2(x * TS - cx), py = R2(y * TS - cy); ctx.fillRect(px + 6, py - 6, 4, 4); ctx.fillRect(px + 20, py - 6, 4, 4); break; }
    }
  };
}
// monsters placed inside a hazard left a harmless hole in it: lift them and put the tile back
for (const [id, x, y, ny] of [['forest', 101, 14, 12], ['forest', 104, 14, 12], ['mines2', 45, 16, 13], ['snow2', 68, 13, 11], ['citadel1', 44, 15, 12]]) {
  const r = MAPS[id].rows, ch = r[y][x], nb = r[y][x - 1]; if (!(MAPS[id].mons[ch] || ch === 'n') || r[ny][x] !== '.' || !/[\^~]/.test(nb)) continue;
  patchCell(id, x, y, nb); patchCell(id, x, ny, ch);
}
