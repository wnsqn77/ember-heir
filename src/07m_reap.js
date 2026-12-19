// 2026-12-19 IDEAS 9차 TOP 1 「불씨 거두기」: a nearly dead monster shows a flickering ember;
// rolling through it finishes it and gives back MP and heat. Kael shatters frozen monsters the same way.
const REAP = { pct: 0.2, elitePct: 0.1, kaelPct: 0.4, mp: 5, heat: 6, drop: 0.25 };
function reapable(m) {
  if (!m.alive || m.boss || m.spawnT > 0 || !m.max) return false;
  if (isKael()) return typeof isFrozen === 'function' && isFrozen(m) && m.hp <= m.max * REAP.kaelPct;
  return m.hp <= m.max * (m.elite ? REAP.elitePct : REAP.pct);
}
function reap(h, m) {
  const x = m.x + m.w / 2, y = m.y + m.h / 2;
  m.hitDir = h.roll ? h.roll.dir : h.face; m.reaped = 1;
  killMon(m);
  const s = stats(); P.mp = Math.min(s.mp, P.mp + REAP.mp);
  h.heat = Math.min(100, h.heat + REAP.heat);
  hitStop(0.08, 1); shake(3); Snd.sfx(isKael() ? 'ishot' : 'crit');
  floatW(x, m.y - 30, isKael() ? '깨뜨림!' : '거둠!', isKael() ? '#9ad8ff' : '#ffa630', 24, 1);
  emit(x, y, 18, { cols: isKael() ? ['#fffaf0', '#cfeaff', '#7ab8f0'] : ['#fffaf0', '#ffa630', '#ef6a3a'], smin: 80, smax: 260, size: 5, lmax: 0.45, grav: 300, layer: 1 });
  if (!m.noReward && Math.random() < REAP.drop) for (const [id] of (m.d.drop || [])) { dropItem(x, y, id); break; }
  if (isKael() && typeof frostResonance === 'function') { m.frzUntil = gameTime + 1; frostResonance(m, { el: 'ice' }); }
}
{ // during a roll, the first reapable monster the hero passes through is finished (one per roll)
  const hu = heroUpdate;
  heroUpdate = function (h, dt, control) {
    const r = hu(h, dt, control);
    const R = h.roll;
    if (R && !R.reaped) for (const m of World.mons) {
      if (!reapable(m)) continue;
      if (h.x < m.x + m.w && h.x + h.w > m.x && h.y < m.y + m.h && h.y + h.h > m.y) { R.reaped = 1; reap(h, m); break; }
    }
    return r;
  };
}
{ // the ember mark over a reapable monster
  const dm = drawMon;
  drawMon = function (m, cx, cy) {
    dm(m, cx, cy);
    if (!reapable(m) || World.busy > 0) return;
    const on = Math.floor(gameTime * 6) % 2; // 10차 확인: never blank, swap two colours instead
    const x = Math.round(m.x + m.w / 2 - cx), y = Math.round(m.y - 22 - cy);
    ctx.fillStyle = UI.ink; ctx.fillRect(x - 4, y - 4, 8, 8);
    ctx.fillStyle = on ? UI.text : isKael() ? '#9ad8ff' : UI.accent; ctx.fillRect(x - 2, y - 2, 4, 4);
  };
}
