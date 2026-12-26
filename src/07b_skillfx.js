// ===================== SKILL FX: pixel-grid effect drawing, afterimages, prep → release → afterglow =====================
// Visual only. Nothing here touches damage, cooldowns, hitboxes or timings.
// Every shape is filled in 2x2 canvas blocks (one art pixel), so effects match the sprites' pixel size and never blur.

// ---------- pixel primitives ----------
function pxRect(x, y, w, h, col) { ctx.fillStyle = col; ctx.fillRect(R2(x), R2(y), Math.max(2, R2(w)), Math.max(2, R2(h))); }
function pxDisc(x, y, r, col) {
  if (r < 1) return; ctx.fillStyle = col; r = Math.round(r);
  for (let dy = -r; dy < r; dy += 2) { const yy = dy + 1, w = Math.sqrt(Math.max(0, r * r - yy * yy)); const a = R2(x - w), b = R2(x + w); if (b > a) ctx.fillRect(a, R2(y + dy), b - a, 2); }
}
function pxRing(x, y, r, t, col) {
  if (r < 1) return; ctx.fillStyle = col; r = Math.round(r); const ri = Math.max(0, r - t);
  for (let dy = -r; dy < r; dy += 2) {
    const yy = dy + 1, wo = Math.sqrt(Math.max(0, r * r - yy * yy)), wi = Math.abs(yy) < ri ? Math.sqrt(ri * ri - yy * yy) : 0;
    const a = R2(x - wo), b = R2(x - wi), c = R2(x + wi), d = R2(x + wo), Y = R2(y + dy);
    if (wi <= 0) { if (d > a) ctx.fillRect(a, Y, d - a, 2); } else { if (b > a) ctx.fillRect(a, Y, b - a, 2); if (d > c) ctx.fillRect(c, Y, d - c, 2); }
  }
}
// arc band between radii r-t..r from angle a0 to a1 (radians, canvas convention)
function pxArc(cx, cy, r, a0, a1, t, col) {
  ctx.fillStyle = col; const seen = new Set();
  for (let rr = r; rr > r - t; rr -= 2) {
    const n = Math.max(6, Math.ceil(Math.abs(a1 - a0) * rr / 2));
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n, X = R2(cx + Math.cos(a) * rr), Y = R2(cy + Math.sin(a) * rr), k = X * 4096 + Y; if (seen.has(k)) continue; seen.add(k); ctx.fillRect(X, Y, 2, 2); }
  }
}
function pxLine(x0, y0, x1, y1, col, s = 2) {
  ctx.fillStyle = col; const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 2));
  for (let i = 0; i <= n; i++) ctx.fillRect(R2(x0 + (x1 - x0) * i / n - s / 2 + 1), R2(y0 + (y1 - y0) * i / n - s / 2 + 1), s, s);
}
// scanline polygon fill on the 2px grid (wings, cones, fangs, flame tongues)
function pxPoly(pts, col) {
  ctx.fillStyle = col; let y0 = Infinity, y1 = -Infinity; for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  for (let y = R2(y0); y < y1; y += 2) {
    const yc = y + 1, xs = [];
    for (let i = 0; i < pts.length; i++) { const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length]; if ((ay <= yc && by > yc) || (by <= yc && ay > yc)) xs.push(ax + (yc - ay) * (bx - ax) / (by - ay)); }
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2) { const a = R2(xs[i]), b = R2(xs[i + 1]); if (b > a) ctx.fillRect(a, y, b - a, 2); }
  }
}
function pxStar(x, y, r, col, diag) { // 4-point sparkle
  for (let i = -r; i <= r; i += 2) { const a = r - Math.abs(i) > r / 2 ? 2 : 2; if (diag) { pxRect(x + i, y + i, a, a, col); pxRect(x + i, y - i, a, a, col); } else { pxRect(x + i, y, 2, 2, col); pxRect(x, y + i, 2, 2, col); } }
  pxRect(x - 2, y - 2, 4, 4, col);
}
const qa = a => a >= 0.8 ? 1 : a >= 0.5 ? 0.66 : a >= 0.2 ? 0.33 : 0; // stepped alpha: reads as pixel fades, not smooth blur

// ---------- skill identity: colour ramps (all palette colours) + shape ----------
// c[0] = hottest/core … c[n] = outer/dark
const SFXID = {
  firebolt: { c: ['#fffaf0', '#ffe070', '#ffa630', '#ef6a3a'], shape: '다트' },
  fireball: { c: ['#ffe070', '#ef6a3a', '#c63a34', '#5a1424'], shape: '구체·고리 폭발' },
  flamewall: { c: ['#fffaf0', '#ffe070', '#ffa630', '#bf9058'], shape: '회전하는 불꽃 고리' },
  scorch: { c: ['#ffe070', '#ef6a3a', '#c63a34', '#8e2230'], shape: '바닥 문양 → 톱니 기둥' },
  storm: { c: ['#fffaf0', '#ffe070', '#ffa630'], shape: '꼬리 달린 별 불티' },
  meteor: { c: ['#ffa630', '#c63a34', '#6e4630', '#2a1a18'], shape: '조준점 → 바위 → 분화구' },
  sunfall: { c: ['#fffaf0', '#ffe070', '#ffa630', '#ef6a3a'], shape: '빛살 태양' },
  rekindle: { c: ['#fffaf0', '#ffe070', '#8cae52', '#52783a'], shape: '이중 고리 + 십자' },
  purify: { c: ['#fffaf0', '#c4e8ff', '#82b6e2', '#4a7eb6'], shape: '빛기둥 + 내리는 결정' },
  holyfire: { c: ['#fffaf0', '#e6c48e', '#ffe070', '#bf9058'], shape: '지그재그 광선 + 성광' },
  descent: { c: ['#fffaf0', '#ffe070', '#ffa630', '#ef6a3a'], shape: '불사조' },
  flameblade: { c: ['#fffaf0', '#ffa630', '#ef6a3a', '#c63a34'], shape: '초승달' },
  breath: { c: ['#ffe070', '#ef6a3a', '#c63a34', '#8e2230'], shape: '불꽃 원뿔' },
  dance: { c: ['#fffaf0', '#ffe070', '#bf9058'], shape: 'X자 베기 + 잔상' },
  release: { c: ['#ffe070', '#c63a34', '#8e2230', '#5a1424'], shape: '용 이빨 대참격' },
  spirit: { c: ['#fffaf0', '#ffe070', '#ffa630', '#ef6a3a'], shape: '떠다니는 불씨' },
  golem: { c: ['#ffe070', '#ef6a3a', '#bf9058', '#6e4630'], shape: '바위 충격 고리' },
  spikes: { c: ['#e6c48e', '#bf9058', '#6e4630', '#2a1a18'], shape: '바위 송곳' },
  magma: { c: ['#ffa630', '#c63a34', '#5a1424', '#2a1a18'], shape: '끓는 웅덩이' },
  quake: { c: ['#e6c48e', '#bf9058', '#6e4630'], shape: '땅 울림 고리' },
  volcano: { c: ['#ffe070', '#ef6a3a', '#c63a34', '#5a1424'], shape: '용암 기둥' },
  icebolt: { c: ['#fffaf0', '#c4e8ff', '#82b6e2', '#4a7eb6'], shape: '얼음 다트' },
  shards: { c: ['#fffaf0', '#c4e8ff', '#82b6e2', '#2e5284'], shape: '부채꼴 조각' },
  glacier: { c: ['#fffaf0', '#c4e8ff', '#4a7eb6', '#1e3458'], shape: '얼음 쐐기' },
  frostarmor: { c: ['#fffaf0', '#c4e8ff', '#82b6e2', '#4a7eb6'], shape: '서리 고리' },
  absolutezero: { c: ['#ffffff', '#c4e8ff', '#82b6e2', '#2e5284'], shape: '화면 빙결' },
};
const fxCols = id => (SFXID[id] || SFXID.firebolt).c;

// ---------- after-effects (marks) and hero afterimages ----------
let FXM = [];
function fxMark(kind, x, y, life, o = {}) { if (FXM.length > 120) FXM.shift(); FXM.push(Object.assign({ kind, x, y, life, t0: gameTime }, o)); }
// ---- impact feel: contact flash frame, directional sparks, camera kick, kill line + slow-mo beat ----
function impactFx(m, dir, crit, o) {
  m.hitDir = dir;
  const killed = !m.alive, big = crit || killed;
  const px = m.x + m.w / 2 - dir * m.w * 0.2, py = m.y + m.h * 0.45 + rnd(-m.h, m.h) * 0.12;
  const c = o.fxid ? fxCols(o.fxid) : null, acc = (c && c[1]) || '#ffa630';
  if ((World.impT || 0) <= 0 || big) { // throttle: ticking auras don't strobe
    fxMark('impact', px, py, big ? 0.15 : 0.1, { dir, big, acc });
    emit(px, py, big ? 7 : 3, { cols: ['#fffaf0', '#ffdc78', acc], ang: dir > 0 ? -0.25 : Math.PI + 0.25, spread: 0.75, smin: 180, smax: big ? 420 : 300, size: 4, lmin: 0.08, lmax: big ? 0.26 : 0.16, grav: 700, layer: 1, solid: 1 });
    kick(dir * (big ? 5 : 2), big ? -2 : 0);
    World.impT = 0.06;
  }
  if (crit) shake(3);
  if (killed && !m.boss) {
    fxMark('killline', m.x + m.w / 2, m.y + m.h * 0.5, 0.24, { dir, ang: rnd(-0.3, 0.3), len: Math.max(120, m.w * 3) });
    slowMo(0.16, 0.3); hitStop(0.06, 1); shake(4);
  }
}
const ghostCache = {};
function heroGhost(col, life = 0.25, o = {}) {
  const h = World.hero; if (!h) return;
  fxMark('ghost', h.x, h.y, life, Object.assign({ frame: heroFrame(h), face: h.face, col, w: h.w, h: h.h, look: heroLook(), back: true }, o));
}
function fxDraw(cx, cy, back) {
  const now = gameTime;
  FXM = FXM.filter(m => now - m.t0 < m.life);
  for (const m of FXM) {
    if (!!m.back !== !!back) continue;
    const k = (now - m.t0) / m.life, x = m.x - cx, y = m.y - cy, c = m.cols || fxCols(m.id);
    switch (m.kind) {
      case 'ghost': {
        const sh = heroSheet(m.look); if (!sh) break; const key = m.look + m.col; if (!ghostCache[key]) { ghostCache[key] = silhouette(sh, m.col); ghostCache[key].facesLeft = sh.facesLeft; }
        ctx.globalAlpha = qa(0.6 * (1 - k)); if (!ctx.globalAlpha) break;
        drawHeroSpriteRaw(ghostCache[key], m.frame, x + m.w / 2, y + m.h, m.face); ctx.globalAlpha = 1; break;
      }
      case 'ring': { const r = m.r0 + (m.r1 - m.r0) * (1 - (1 - k) * (1 - k)); ctx.globalAlpha = qa(1 - k * 0.8); pxRing(x, y, r, Math.max(2, R2((m.th || 6) * (1 - k))), c[m.ci ?? 1]); ctx.globalAlpha = 1; break; }
      case 'impact': { // 2-step contact frame: solid white burst + streak, then an accent ring
        const r = m.big ? 20 : 12;
        if (k < 0.5) { pxDisc(x, y, r * 0.55, '#fffaf0'); pxStar(x, y, r, '#fffaf0'); pxLine(x - m.dir * 6, y, x + m.dir * r * 2.2, y - 2, '#fffaf0', m.big ? 4 : 2); pxLine(x, y, x + m.dir * r * 1.4, y - r * 0.9, '#fffaf0', 2); pxLine(x, y, x + m.dir * r * 1.4, y + r * 0.7, '#fffaf0', 2); }
        else { pxRing(x, y, r * (0.7 + k * 0.6), 2, m.acc); pxStar(x + m.dir * r, y, R2(r * 0.4), m.acc, 1); }
        break;
      }
      case 'killline': { // thin cut line through the kill, grows fast then thins out
        const L = m.len * Math.min(1, k * 5), dx = Math.cos(m.ang) * m.dir, dy = Math.sin(m.ang);
        const th = k < 0.35 ? 4 : 2, col = k < 0.5 ? '#fffaf0' : '#ffa630';
        pxLine(x - dx * L * 0.5, y - dy * L * 0.5, x + dx * L * 0.5, y + dy * L * 0.5, col, th);
        if (k < 0.3) pxStar(x, y, 10, '#fffaf0', 1);
        break;
      }
      case 'glint': { const r = R2((m.r || 8) * (k < 0.5 ? k * 2 : 2 - k * 2)); pxStar(x, y, Math.max(2, r), c[0], m.diag); break; }
      case 'muzzle': { const r = 4 + 10 * k; ctx.globalAlpha = qa(1 - k); pxRing(x, y, r, 4, c[1]); if (k < 0.4) pxDisc(x, y, 6 * (1 - k * 2), c[0]); ctx.globalAlpha = 1; break; }
      case 'rune': { // scorch ground mark before the pillar
        const w = m.w * (0.5 + 0.5 * Math.min(1, k * 3)), blink = Math.floor(now * 20) % 2;
        ctx.globalAlpha = 0.66; pxRing(x, y, w / 2, 4, c[3]); ctx.globalAlpha = 1;
        for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + now * 6; pxRect(x + Math.cos(a) * w / 2 - 1, y + Math.sin(a) * w / 6 - 1, 4, 2, blink ? c[1] : c[2]); }
        break;
      }
      case 'scar': { // dark burn mark on the ground, fades out in steps
        ctx.globalAlpha = qa(0.8 * (1 - k)); if (!ctx.globalAlpha) break;
        pxPoly([[x - m.w / 2, y], [x - m.w / 3, y - 4], [x + m.w / 3, y - 4], [x + m.w / 2, y], [x + m.w / 3, y + 2], [x - m.w / 3, y + 2]], '#2a1a18');
        if (k < 0.5) for (let i = -m.w / 2 + 6; i < m.w / 2 - 4; i += 10) pxRect(x + i, y - 2, 2, 2, Math.floor(now * 8 + i) % 3 ? c[2] : c[1]);
        ctx.globalAlpha = 1; break;
      }
      case 'reticle': { // meteor landing point
        const s = 18 - 8 * k, col = Math.floor(now * 16) % 2 ? c[0] : c[1];
        for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { pxRect(x + sx * s - (sx < 0 ? 0 : 6), y - 8 + sy * s * 0.5 - (sy < 0 ? 0 : 2), 8, 2, col); pxRect(x + sx * s - (sx < 0 ? 0 : 2), y - 8 + sy * s * 0.5 - (sy < 0 ? 0 : 6), 2, 8, col); }
        pxRect(x - 2, y - 10, 4, 4, col); break;
      }
      case 'rockspike': { // 대지 가시: a stone fang pushes up, holds, sinks back (3 steps)
        const s = m.s || 1, hh = R2(56 * s * (k < 0.25 ? k / 0.25 : k > 0.7 ? (1 - k) / 0.3 : 1)), w = R2(18 * s);
        if (hh < 2) break;
        pxPoly([[x - w, y], [x - 2, y - hh], [x + 2, y - hh], [x + w, y]], '#6e4630');
        pxPoly([[x - w + 6, y], [x, y - hh + 6], [x + w - 8, y]], '#bf9058');
        pxRect(x - 2, y - hh + 4, 4, R2(hh * 0.4), '#e6c48e');
        break;
      }
      case 'icespike': { // 빙하 쐐기: a clear ice fang, faster rise than stone
        const s = m.s || 1, hh = R2(64 * s * (k < 0.15 ? k / 0.15 : k > 0.75 ? (1 - k) / 0.25 : 1)), w = R2(16 * s);
        if (hh < 2) break;
        pxPoly([[x - w, y], [x - 2, y - hh], [x + 2, y - hh], [x + w, y]], '#4a7eb6');
        pxPoly([[x - w + 6, y], [x, y - hh + 6], [x + w - 8, y]], '#82b6e2');
        pxRect(x - 2, y - hh + 4, 4, R2(hh * 0.5), '#fffaf0');
        break;
      }
      case 'crater': { ctx.globalAlpha = qa(1 - k); pxPoly([[x - 36, y], [x - 20, y - 6], [x + 20, y - 6], [x + 36, y], [x + 20, y + 2], [x - 20, y + 2]], '#2a1a18'); for (let i = -28; i <= 28; i += 14) pxLine(x + i * 0.4, y - 3, x + i, y - 3 - Math.abs(i) * 0.25, c[1], 2); ctx.globalAlpha = 1; break; }
      case 'column': { // purify light column
        const w = R2(m.w * (k < 0.2 ? k * 5 : 1 - (k - 0.2) * 0.9)); ctx.globalAlpha = qa(0.7 * (1 - k)); if (!ctx.globalAlpha) break;
        pxRect(x - w / 2, y - 180, w, 180 + 4, c[2]); pxRect(x - w / 4, y - 180, w / 2, 184, c[1]); ctx.globalAlpha = 1; break;
      }
      case 'cross': { const yy = y - k * 40; ctx.globalAlpha = qa(1 - k); pxRect(x - 2, yy - 6, 4, 12, c[m.ci ?? 2]); pxRect(x - 6, yy - 2, 12, 4, c[m.ci ?? 2]); pxRect(x - 2, yy - 2, 4, 4, c[0]); ctx.globalAlpha = 1; break; }
      case 'burst': { // 8-ray starburst (holy fire origin)
        const L = (m.r || 18) * (k < 0.3 ? k / 0.3 : 1), col = k < 0.5 ? c[0] : c[2];
        for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + (m.rot || 0), l = i % 2 ? L * 0.55 : L; pxLine(x, y, x + Math.cos(a) * l * (1 - k * 0.5), y + Math.sin(a) * l * (1 - k * 0.5), col, 2); }
        break;
      }
      case 'xslash': { // dance: two crossing cuts that shrink to a hairline
        const s = m.s || 40, th = k < 0.3 ? 6 : k < 0.6 ? 4 : 2, col = k < 0.4 ? c[0] : c[1];
        pxLine(x - s, y - s * 0.6, x + s, y + s * 0.6, col, th); pxLine(x - s, y + s * 0.6, x + s, y - s * 0.6, col, th); break;
      }
      case 'pop': { // explosion core: white-hot disc that collapses in 3 steps, then a smoke puff
        const r = m.r || 30;
        if (k < 0.12) { pxDisc(x, y, r * 1.1, '#fffaf0'); break; } // one white flash frame
        if (k < 0.5) {
          for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + (m.rot || 0.3), r0 = r * 0.5, r1 = r * (1.15 + (i % 2) * 0.35) * (1 - k * 0.6); pxLine(x + Math.cos(a) * r0, y + Math.sin(a) * r0, x + Math.cos(a) * r1, y + Math.sin(a) * r1, i % 2 ? c[2] : c[1], 4); }
          pxDisc(x, y, r * (1 - k), c[1]); pxDisc(x, y, r * 0.6 * (1 - k * 2), c[0]);
        }
        else { ctx.globalAlpha = 0.66; pxDisc(x, y - (k - 0.5) * 30, r * 0.5, '#4e4264'); pxDisc(x - 6, y - (k - 0.5) * 30 - 4, r * 0.3, '#6e6284'); ctx.globalAlpha = 1; }
        break;
      }
      case 'ember': { const yy = y - k * (m.rise || 30); pxRect(x, yy, 2, 2, k < 0.5 ? c[1] : c[2]); break; }
    }
  }
}
// draw one frame of a hero-shaped sheet at feet (fx, fy)
function drawHeroSpriteRaw(src, fi, fx, fy, face) {
  const b = heroBox(src), x = R2(fx - b / 2), y = R2(fy - b + (b === 144 ? 5 : b === 96 ? 4 : 2)), c = src.height;
  if ((face < 0) !== !!src.facesLeft) { ctx.save(); ctx.translate(x + b, y); ctx.scale(-1, 1); ctx.drawImage(src, fi * c, 0, c, c, 0, 0, b, b); ctx.restore(); }
  else ctx.drawImage(src, fi * c, 0, c, c, x, y, b, b);
}

// ---------- prep (gather) + release (muzzle) for every active skill ----------
const handPos = () => { const h = World.hero; return [heroCX() + h.face * 16, h.y + 28]; };
function skillPrep(id) {
  const h = World.hero, c = fxCols(id), [hx, hy] = handPos(), sk = SKILLS[id];
  if (sk.basic) { fxMark('muzzle', hx, hy, 0.12, { id }); return; } // basic attack: release flash only, it fires too often for a gather
  // gather: sparks converge on the hand (0.1s), then the release ring pops
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, r = 30; emit(hx + Math.cos(a) * r, hy + Math.sin(a) * r, 1, { cols: [c[1], c[0]], ang: a + Math.PI, spread: 0.05, smin: r / 0.1, smax: r / 0.1, lmin: 0.1, lmax: 0.1, grav: 0, drag: 1, size: 4, layer: 1 }); }
  fxMark('glint', hx, hy - 2, 0.14, { id, r: sk.ult ? 14 : 8 });
  fxMark('muzzle', hx, hy, 0.16, { id, t0: gameTime + 0.04 });
  if (sk.ult) { HUD.ult = { name: sk.name, col: c[1], t0: gameTime }; heroGhost(c[1], 0.3); slowMo(0.22, 0.35, 1); fxMark('ring', heroCX(), h.y + 34, 0.3, { id, r0: 60, r1: 14, th: 6, ci: 1 }); } // ultimates: the ring collapses inward first
}

// ---------- per-hit renderers (replace the old vector shapes) ----------
// o: the hit, x/y: screen centre, k: 0..1 lifetime
const HITDRAW = {
  bolt(o, x, y, k) { // firebolt: a dart with a 3-dot trail
    const c = fxCols('firebolt'), d = Math.sign(o.vx) || 1, ang = Math.atan2(o.vy || 0, o.vx || d);
    if (o.ember) { for (let i = 1; i <= 5; i++) pxRect(x - Math.cos(ang) * (i * 9 + 6) - 2, y - Math.sin(ang) * (i * 9 + 6) - 2 + ((i + Math.floor(o.t * 30)) % 2) * 2, 4, 4, i < 3 ? '#fffaf0' : '#ffa630'); pxPoly([[x + d * 14, y], [x, y - 9], [x - d * 10, y], [x, y + 9]], '#ffa630'); } // 잔불: longer, wider dart
    for (let i = 3; i >= 1; i--) pxRect(x - Math.cos(ang) * i * 8 - 2, y - Math.sin(ang) * i * 8 - 2, 6 - i, 6 - i, c[Math.min(3, i)]);
    pxPoly([[x + d * 10, y], [x, y - 6], [x - d * 8, y], [x, y + 6]], c[2]); pxPoly([[x + d * 8, y], [x, y - 4], [x - d * 4, y], [x, y + 4]], c[1]); pxRect(x + d * 2 - 2, y - 2, 4, 4, c[0]);
  },
  spark(o, x, y, k) { // storm: a twinkling star with a curved tail
    const c = fxCols('storm'), sp = Math.hypot(o.vx, o.vy) || 1;
    for (let i = 1; i <= 4; i++) pxRect(x - o.vx / sp * i * 6 + Math.sin(o.t * 20 + i) * 2 - 1, y - o.vy / sp * i * 6 - 1, 2, 2, c[Math.min(2, i >> 1)]);
    pxStar(x, y, 6, Math.floor(o.t * 20) % 2 ? c[0] : c[1], Math.floor(o.t * 10) % 2);
  },
  ball(o, x, y, k) { // fireball: banded orb + 4 orbiting tongues
    const c = fxCols('fireball'), r = 10 + (Math.floor(o.t * 20) % 2) * 2;
    pxDisc(x, y, r + 2, c[3]); pxDisc(x, y, r, c[2]); pxDisc(x - 2, y - 2, r - 4, c[1]); pxDisc(x - 2, y - 2, 4, c[0]);
    for (let i = 0; i < 4; i++) { const a = o.t * 12 + i * Math.PI / 2; pxRect(x + Math.cos(a) * (r + 4) - 2, y + Math.sin(a) * (r + 4) - 2, 4, 4, c[1]); }
  },
  boom(o, x, y, k) { // explosion: a white-hot core that collapses, a ring that expands and thins
    const c = fxCols(o.fxid || 'fireball'), R = o.w * 0.5;
    if (k < 0.45) pxDisc(x, y, R * 0.5 * (1 - k / 0.45), c[0]);
    pxRing(x, y, R * (0.35 + 0.65 * k), Math.max(2, R2(12 * (1 - k))), k < 0.5 ? c[1] : c[2]);
  },
  meteor(o, x, y, k) { // rock with a crimson leading rim and a stepped trail
    const c = fxCols('meteor'), sp = Math.hypot(o.vx, o.vy) || 1, ux = o.vx / sp, uy = o.vy / sp;
    for (let i = 5; i >= 1; i--) pxDisc(x - ux * i * 12, y - uy * i * 12, 12 - i * 2, c[i > 3 ? 1 : 0]);
    pxDisc(x, y, 14, c[3]); pxDisc(x - ux * 2, y - uy * 2, 10, c[2]); pxDisc(x + ux * 6, y + uy * 6, 6, c[1]); pxRect(x + ux * 8 - 2, y + uy * 8 - 2, 4, 4, c[0]);
  },
  pillar(o, x, y, k) { // scorch: a sawtooth column (drawn behind the actors)
    const c = fxCols(o.fxid || 'scorch'), t2 = (o.t - (o.delay || 0)) / o.life, top = y - o.h / 2, bot = y + o.h / 2, rise = Math.min(1, t2 * 4), yt = bot - (bot - top) * rise;
    ctx.globalAlpha = qa(1 - t2 * 0.6);
    for (let yy = R2(yt); yy < bot; yy += 4) {
      const j = ((yy / 4 + Math.floor(o.t * 30)) % 3) * 2, w = 26 + j;
      pxRect(x - w, yy, w * 2, 4, c[3]); pxRect(x - w + 6, yy, (w - 6) * 2, 4, c[2]); pxRect(x - 8 + j / 2, yy, 16 - j, 4, c[1]);
    }
    pxRect(x - 4, yt, 8, bot - yt, c[0]); ctx.globalAlpha = 1;
  },
  beam(o, x, y, k) { // holy fire: zigzag-edged beam that narrows in steps
    const c = fxCols('holyfire'), x0 = x - o.w / 2, hh = k < 0.4 ? 12 : k < 0.7 ? 8 : 4;
    for (let i = 0; i < o.w; i += 8) { const z = ((i / 8 + Math.floor(o.t * 40)) % 2) * 2; pxRect(x0 + i, y - hh - z, 8, (hh + z) * 2, c[2]); }
    pxRect(x0, y - hh / 2, o.w, hh, c[1]); pxRect(x0, y - 1, o.w, 2, c[0]);
  },
  sun(o, x, y, k) { // sunfall: stacked pixel discs + 8 turning rays, no gradients
    const c = fxCols('sunfall'), p = Math.floor(o.t * 12) % 2 * 2, rot = o.t * 2;
    for (let i = 0; i < 8; i++) { const a = rot + i * Math.PI / 4, l = i % 2 ? 62 : 80; pxLine(x + Math.cos(a) * 40, y + Math.sin(a) * 40, x + Math.cos(a) * l, y + Math.sin(a) * l, c[i % 2 ? 2 : 1], 4); }
    pxDisc(x, y, 46 + p, c[3]); pxDisc(x, y, 38, c[2]); pxDisc(x, y, 28 + p, c[1]); pxDisc(x - 6, y - 6, 14, c[0]);
  },
  phoenix(o, x, y, k) { // descent: PixelLab phoenix at 3x with two fading afterimages (2026-12-19 user: 소환수 이펙트 고쳐줘)
    if (ASSET_MAN.pl_s_phoenix) { const fi = o.t * 12; for (const [dx, al] of [[-150, 0.25], [-75, 0.5], [0, 1]]) drawAnim('pl_s_phoenix', fi, x + dx, y + 90, { scale: 3, alpha: al }); return; }
    const c = fxCols('descent'), up = Math.floor(o.t * 10) % 2, wy = up ? -1 : 1;
    pxPoly([[x - 20, y - 2], [x - 50, y + wy * 46 - 10], [x - 28, y + wy * 30], [x + 4, y]], c[3]); // far wing
    for (let i = 0; i < 3; i++) pxPoly([[x - 50, y - 4 + i * 4], [x - 110 - i * 8, y - 18 + i * 16], [x - 96 - i * 8, y - 8 + i * 12]], c[i === 1 ? 2 : 3]); // 3 tail plumes
    pxPoly([[x - 56, y - 6], [x + 14, y - 12], [x + 28, y - 4], [x + 14, y + 8], [x - 56, y + 6]], c[2]); // body
    pxPoly([[x - 40, y - 4], [x + 10, y - 8], [x + 20, y - 2], [x - 40, y + 2]], c[1]);
    pxPoly([[x + 12, y - 12], [x + 26, y - 24], [x + 36, y - 16], [x + 48, y - 12], [x + 34, y - 6], [x + 24, y - 4]], c[0]); // head + beak
    pxRect(x + 28, y - 18, 4, 2, '#5a1424');
    pxPoly([[x - 30, y - 4], [x - 70, y + wy * 64 - 14], [x - 44, y + wy * 52], [x - 20, y + wy * 30], [x + 6, y + 2]], c[1]); // near wing
    pxPoly([[x - 30, y - 2], [x - 56, y + wy * 48 - 10], [x - 34, y + wy * 36], [x - 6, y + 2]], c[0]);
  },
  slash(o, x, y, k) { // basic blade / flame blade: a crescent arc that sweeps and thins in steps
    const c = fxCols(o.fxid || 'flameblade'), d = o.dir || 1, R = o.big ? 52 : 40, th = k < 0.35 ? 12 : k < 0.7 ? 8 : 4, sw = k * 0.5;
    const c0 = x - d * 22, a0 = d > 0 ? -1.15 + sw : Math.PI - 1.15 - sw, a1 = d > 0 ? 1.15 + sw : Math.PI + 1.15 - sw;
    pxArc(c0, y, R, a0, a1, th, c[2]); pxArc(c0, y, R - 2, a0 + 0.15 * d, a1 - 0.15 * d, Math.max(2, th - 6), c[0]);
  },
  crescent(o, x, y, k) { // flame blade wave
    const c = fxCols(o.fxid || 'flameblade'), d = o.dir || 1, c0 = x - d * 16, a0 = d > 0 ? -1.1 : Math.PI - 1.1, a1 = d > 0 ? 1.1 : Math.PI + 1.1;
    pxArc(c0 - d * 8, y, 26, a0, a1, 4, c[3]); pxArc(c0, y, 28, a0, a1, 8, c[1]); pxArc(c0, y, 27, a0 + 0.2, a1 - 0.2, 2, c[0]);
  },
  cone(o, x, y, k) { // dragon breath: a flickering fan (behind the actors)
    const c = fxCols('breath'), d = o.dir || 1, L = 200, f = Math.floor(o.t * 40) % 2 * 4, x0 = x - d * (o.w / 2 - 6);
    ctx.globalAlpha = 0.66;
    pxPoly([[x0, y - 6], [x0 + d * L, y - 40 - f], [x0 + d * (L + 16), y], [x0 + d * L, y + 40 + f], [x0, y + 6]], c[3]);
    pxPoly([[x0, y - 4], [x0 + d * L * 0.85, y - 26 + f], [x0 + d * L * 0.95, y], [x0 + d * L * 0.85, y + 26 - f], [x0, y + 4]], c[2]);
    ctx.globalAlpha = 1;
    pxPoly([[x0, y - 2], [x0 + d * L * 0.55, y - 12], [x0 + d * L * 0.65, y], [x0 + d * L * 0.55, y + 12], [x0, y + 2]], c[1]);
  },
  dragonslash(o, x, y, k) { // release: a huge crescent with teeth on the inner edge (behind the actors)
    const c = fxCols('release'), d = o.dir || 1, cx0 = x - d * 150, R = 200, th = k < 0.3 ? 30 : k < 0.6 ? 20 : 10;
    const a0 = d > 0 ? -1.0 : Math.PI - 1.0, a1 = d > 0 ? 1.0 : Math.PI + 1.0;
    ctx.globalAlpha = qa(1 - k * 0.7);
    pxArc(cx0, y, R + 4, a0, a1, th + 4, c[3]); pxArc(cx0, y, R, a0 + 0.05, a1 - 0.05, th, c[1]); pxArc(cx0, y, R - th / 2, a0 + 0.2, a1 - 0.2, 4, c[0]);
    for (let i = 1; i < 8; i++) { const a = a0 + (a1 - a0) * i / 8, rx = cx0 + Math.cos(a) * (R - th), ry = y + Math.sin(a) * (R - th); pxPoly([[rx, ry - 6], [rx - d * 18, ry], [rx, ry + 6]], c[2]); }
    ctx.globalAlpha = 1;
  },
  lavapool(o, x, y, k) { // 용암 웅덩이: flat bubbling pool, blinks out in its last second
    if (o.life - o.t < 1 && Math.floor(o.t * 8) % 2) return;
    const w = o.w, y0 = y + o.h / 2 - 6, f = Math.floor(o.t * 6) % 2;
    pxRect(x - w / 2, y0, w, 6, '#5a1424'); pxRect(x - w / 2 + 6, y0 - 2, w - 12, 4, '#c63a34');
    for (let i = 0; i < w - 16; i += 20) pxRect(x - w / 2 + 8 + i + (f ? 4 : 0), y0 - 2, 8, 2, '#ffa630');
    if (Math.random() < 0.3) emit(o.x + rnd(-w / 2, w / 2), o.y + o.h / 2 - 8, 1, { cols: ['#ffe070', '#ef6a3a'], ang: -Math.PI / 2, spread: 0.3, smin: 20, smax: 70, grav: 200, size: 2, lmax: 0.4, layer: 1 });
  },
  xslash(o, x, y, k) { const c = fxCols('dance'), th = k < 0.4 ? 6 : 2; pxLine(x - 40, y - 24, x + 40, y + 24, c[k < 0.5 ? 0 : 1], th); pxLine(x - 40, y + 24, x + 40, y - 24, c[k < 0.5 ? 0 : 1], th); },
};
// big area effects sit behind the hero and monsters so they never hide who is where
const HIT_BACK = { pillar: 1, beam: 1, cone: 1, dragonslash: 1 };

// flame-wall aura: 8 flame tongues orbiting the hero (front) over a dashed ring (back)
function drawWallAura(cx, cy, back) {
  const h = World.hero, b = h && h.buffs.wall; if (!b || h.dead) return;
  const c = fxCols('flamewall'), x = heroCX() - cx, y = h.y + 34 - cy, end = b.t < 2 && Math.floor(gameTime * 8) % 2;
  if (end) return;
  for (let i = 0; i < 8; i++) {
    const a = gameTime * 2.4 + i * Math.PI / 4, fx = x + Math.cos(a) * 30, fy = y + Math.sin(a) * 34, front = Math.sin(a) > 0;
    if (front === !!back) continue;
    const f = Math.floor(gameTime * 12 + i) % 2 * 2;
    pxPoly([[fx - 4, fy + 4], [fx, fy - 8 - f], [fx + 4, fy + 4]], c[2]); pxRect(fx - 2, fy - 2, 4, 4, c[1]);
  }
}
