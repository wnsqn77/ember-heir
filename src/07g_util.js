// ===================== UTILITY MOVES (사용자 지시: 텔레포트 같은 유틸 스킬) =====================
// blinkTo: 바라보는 쪽(↑/↓를 누르면 위·아래 대각)으로 벽에 막히기 직전까지 순간이동.
// 몸이 벽·천장에 끼지 않는 마지막 자리로 간다(한 칸씩 검사). 짧은 무적, 양 끝에 잔상·불티.
function heroFits(h, x, y) {
  const x0 = Math.floor((x + 2) / TS), x1 = Math.floor((x + h.w - 2) / TS), y0 = Math.floor((y + 2) / TS), y1 = Math.floor((y + h.h - 2) / TS);
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) if (solidT(tx, ty)) return false;
  const [L, R] = World.bounds(h); return x >= L && x + h.w <= R;
}
function blinkTo(h, dist, o = {}) {
  const dx = h.face, dy = o.dy || 0, n = Math.ceil(dist / 8);
  let bx = h.x, by = h.y;
  for (let i = 1; i <= n; i++) { const nx = h.x + dx * i * 8, ny = h.y + dy * i * 8 * 0.6; if (!heroFits(h, nx, ny)) break; bx = nx; by = ny; }
  if (bx === h.x && by === h.y) return false;
  const cols = o.cols || ['#fffaf0', '#ffa630', '#ef6a3a'];
  heroGhost(cols[1], 0.3);
  emit(heroCX(), h.y + h.h / 2, 12, { cols, smin: 40, smax: 160, size: 4, lmax: 0.35, grav: 0, layer: 1 });
  h.x = bx; h.y = by; h.vx = 0; if (dy < 0 || !h.onGround) h.vy = Math.min(h.vy, 0) * 0.2;
  h.inv = Math.max(h.inv, o.inv || 0.3); h.roll = null; h.dash = null;
  emit(heroCX(), h.y + h.h / 2, 16, { cols, smin: 60, smax: 220, size: 4, lmax: 0.4, grav: 0, layer: 1 });
  fxMark('ring', heroCX(), h.y + h.h / 2, 0.22, { id: 'blink', cols, r0: 10, r1: 44, th: 4, ci: 1 });
  Snd.sfx('dash'); return true;
}
