// ---------- 「무게 있는 불」 (IDEAS 13차-2): wind-up -> burst -> mark left behind ----------
// Draw-only. No hitbox, damage or timing changes. Flat palette colours, no glow or gradients.
const FXW = window.FXW = { blastR: 0.48, golemScale: 1.5, golemDrop: 90 };

// fireball: a filled blast the size of its hitbox (150x130), rock bits, and a scorch on the floor
const _fxMarkW = fxMark;
fxMark = function (kind, x, y, life, o = {}) {
  _fxMarkW(kind, x, y, life, o);
  if (kind === 'pop' && o.id === 'fireball' && !o.weight) {
    _fxMarkW('blast', x, y, 0.22, { id: 'fireball', r: 150 * FXW.blastR });
    emit(x, y, 12, { cols: ['#8a7a6a', '#5a4a3a', '#ffa630'], smin: 140, smax: 320, size: 4, grav: 900, lmin: 0.3, lmax: 0.6, solid: 1, layer: 1 });
    const fy = floorY(x, y - 10);
    if (fy - y < 90) _fxMarkW('soot', x, fy - 1, 1.5, { w: 110 }); // front layer so the grass tufts don't hide it
  }
};

// golem: a floor rune, then it drops in and lands hard; its slam cracks the floor
const _golemW = A.golem;
A.golem = function (r) {
  _golemW(r);
  const a = allies().find(o => o.kind === 'golem'); if (!a) return;
  const gx = a.x + a.w / 2, fy = floorY(gx, a.y + a.h);
  a.y = Math.max(a.y - FXW.golemDrop, fy - a.h - 220); a.drop = 1.2; a.vy = 0;
  fxMark('rune', gx, fy - 1, 0.5, { back: true });
};
const _allyUpdateW = allyUpdate;
allyUpdate = function (dt) {
  const pre = new Map(); for (const a of allies()) if (a.kind === 'golem' && a.drop > 0) pre.set(a, a.vy);
  _allyUpdateW(dt);
  for (const [a, vy] of pre) {
    a.drop -= dt;
    if (vy > 150 && a.onGround) {
      a.drop = 0; shake(4); Snd.sfx('quake');
      const x = a.x + a.w / 2, y = a.y + a.h;
      for (const s of [-1, 1]) emit(x + s * 20, y - 2, 8, { cols: ['#bf9058', '#6e4630', '#9a90aa'], ang: s > 0 ? -0.3 : Math.PI + 0.3, spread: 0.35, smin: 80, smax: 220, grav: 300, size: 4, lmin: 0.3, lmax: 0.6, layer: 1 });
      fxMark('crack', x, y - 1, 0.45, { len: 50, back: true });
    }
  }
};
const _golemSlamW = golemSlam;
golemSlam = function (a) {
  _golemSlamW(a);
  const x = a.x + a.w / 2 + a.face * 40;
  fxMark('crack', x, floorY(x, a.y + a.h - 8) - 1, 0.5, { len: 80, back: true });
  shake(4); hitStop(0.05);
};

// extra mark kinds, drawn after the stock ones
const SOOT_PAT = [1, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 0, 1];
const _fxDrawW = fxDraw;
fxDraw = function (cx, cy, back) {
  _fxDrawW(cx, cy, back);
  const now = gameTime;
  for (const m of FXM) {
    if (!!m.back !== !!back) continue;
    const k = (now - m.t0) / m.life; if (k < 0 || k >= 1) continue;
    const x = R2(m.x - cx), y = R2(m.y - cy);
    switch (m.kind) {
      case 'blast': { // 1 white frame, 1 orange frame, then a thick broken rim
        const r = m.r;
        if (k < 0.25) pxDisc(x, y, r, '#fffaf0');
        else if (k < 0.5) { pxDisc(x, y, r, '#ffa630'); pxDisc(x, y, r * 0.6, '#ffe070'); }
        else { const rr = r * (1 + (k - 0.5) * 0.5); for (let i = 0; i < 16; i++) if (i % 3) { const a = i / 16 * Math.PI * 2; pxRect(R2(x + Math.cos(a) * rr) - 3, R2(y + Math.sin(a) * rr) - 3, 6, 6, i % 2 ? '#ef6a3a' : '#ffa630'); } }
        break;
      }
      case 'soot': { // checker scorch on the floor that fades in steps
        if (k > 0.66 && Math.floor(now * 10) % 2) break;
        const w = m.w, n = Math.floor(w / 4);
        for (let i = 0; i < n; i++) for (let row = 0; row < 2; row++) {
          const edge = Math.abs(i - n / 2) / (n / 2); if (edge > 0.6 + row * -0.2 + (k < 0.33 ? 0.4 : 0.2)) continue;
          if (SOOT_PAT[(i + row * 5) % SOOT_PAT.length]) pxRect(x - w / 2 + i * 4, y - 4 + row * 4, 4, 4, row ? '#1e1830' : '#0d0a14');
        }
        if (k < 0.4) for (let i = 0; i < 4; i++) pxRect(x - 30 + i * 20 + (i % 2) * 4, y - 4, 2, 2, '#ffa630');
        break;
      }
      case 'crack': { // three zigzag cracks each way, glowing core shown as a flat orange line
        const g = Math.min(1, k / 0.3), L = m.len * g;
        for (const s of [-1, 1]) for (let b = 0; b < 3; b++) {
          let px = x, py = y; const steps = 4;
          for (let j = 1; j <= steps; j++) {
            const nx = x + s * L * j / steps * (1 - b * 0.22), ny = y - (b === 1 ? 0 : (b ? -1 : 1) * j * 2) + ((j % 2) ? 2 : -1);
            pxLine(px, py, nx, ny, k < 0.6 ? '#ffa630' : '#0d0a14', 2); px = nx; py = ny;
          }
        }
        break;
      }
      case 'rune': { // flat ellipse of dots on the floor that opens, with 6 ticks
        const rx = 18 + 30 * Math.min(1, k / 0.4), ry = rx * 0.25, on = k < 0.8 || Math.floor(now * 16) % 2;
        if (!on) break;
        for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; pxRect(R2(x + Math.cos(a) * rx) - 1, R2(y + Math.sin(a) * ry) - 1, i % 4 ? 2 : 4, 2, i % 4 ? '#ef6a3a' : '#ffe070'); }
        for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + k * 2; pxRect(R2(x + Math.cos(a) * rx * 0.55) - 1, R2(y + Math.sin(a) * ry * 0.55) - 1, 2, 2, '#ffa630'); }
        break;
      }
    }
  }
};

// flame wall: a band of fire columns as wide as its hit (76 px), heights rolling; it dies down from the base
drawWallAura = function (cx, cy, back) {
  const h = World.hero, b = h && h.buffs.wall; if (!b || h.dead) return;
  const fx = heroCX() - cx, fy = h.y + h.h - cy, die = b.t < 1 ? b.t : 1;
  const cols = ['#ef6a3a', '#ffa630', '#ffe070'];
  for (let i = 0; i < 6; i++) {
    const side = i < 3 ? -1 : 1, j = i % 3, ox = side * (14 + j * 12); // 6 columns, 3 each side, hero stays clear
    if ((j === 0) !== !!back) continue; // inner columns behind the hero, outer ones in front
    const ht = R2((26 + j * -4 + Math.sin(gameTime * 9 + i * 1.7) * 8 + (Math.floor(gameTime * 12 + i) % 2) * 2) * die);
    if (ht < 4) continue;
    const base = R2(fy - (1 - die) * 10), x0 = R2(fx + ox - 4);
    pxRect(x0, base - ht, 8, ht, cols[0]);
    pxRect(x0 + 2, base - R2(ht * 0.75), 4, R2(ht * 0.6), cols[1]);
    pxRect(x0 + 2, base - ht - 4, 4, 4, cols[1]);
    if (Math.floor(gameTime * 10 + i) % 3 === 0) pxRect(x0 + 2, base - ht - 8, 2, 2, cols[2]);
  }
  if (back && Math.random() < 0.3) emit(heroCX() + rnd(-40, 40), h.y + h.h - 10, 1, { cols: ['#ffe070', '#ffa630'], ang: -Math.PI / 2, spread: 0.2, smin: 40, smax: 90, lmax: 0.4, size: 2, layer: 0 });
};
