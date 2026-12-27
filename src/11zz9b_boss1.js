// ===================== THE BOSSES' OWN PICTURES: REQ-ART-133, 138, 143~147 (2026-12-27, assets/pipeline/last_boss1.py) =====================
// Drawing only: every hit box stays what the old picture gave (B1_LOOK is put on after newLookApply, 11zy, and measured there), and so do numbers, timings and stories.
// Not used: g2_kaelbound (another man, in armour with a sword: the boss 「심장에 묶인 카엘」 stays Kael himself), g2_whitehand (a walking man; only his gauntlets are cut out, for the hands that float), g2_gravekeeper (long white hair, unlike his other two sheets).
// The poses follow the fight itself: while a warning lies on the ground (or a pattern has begun and nothing has flown yet) the wind-up, when a blow or a shot leaves the strike, then the recovery.
// fr = [ready, held wind-up, strike, recovery] in the _act sheet; idle: a frame of the _act sheet to stand on (where the walk sheet shows him dressed differently), 'loop' = the walk sheet never stops (breath, flight); fl = drawn facing left.
const B1_LOOK = {
  r7mask: { k: 'g2_morkan', fr: [0, 1, 2, 3], idle: 'loop', fps: 3, fl: 1 }, r10mor2: { k: 'g2_morkan2', fr: [0, 1, 2, 3], idle: 'loop', fps: 3, fl: 1 },
  r8captain: { k: 'g2_morkangeneral', fr: [0, 1, 2, 3], fps: 6 }, r8white: { k: 'g2_whitesoldier', fr: [0, 1, 2, 3], fps: 7, ds: BODY_K },
  r6arten: { k: 'g2_stonehearth', fr: [0, 1, 2, 3], fps: 5 }, r6stone: { k: 'g2_stonegate', fr: [0, 1, 2, 3], fps: 5 }, k3statue: { k: 'g2_firestatue', fr: [3, 0, 1, 2], idle: 3, fps: 5 },
  r4gate: { k: 'g2_whitekeeper', fr: [1, 0, 2, 3], fps: 5 }, k9hand: { k: 'g2_whiteclaw', a: 'g2_whiteclaw', fr: [3, 3, 1, 3], idle: 'loop', fps: 4 },
  nightfire: { k: 'g2_nightfire', fr: [1, 0, 2, 3], fps: 5 }, k6night: { k: 'g2_nightshades', fr: [0, 0, 2, 3], idle: 'loop', fps: 5 },
  k2hunter: { k: 'g2_whitehunter', fr: [0, 1, 2, 3], fps: 7 }, k5duel: { k: 'g2_whiteexam', fr: [0, 1, 2, 3], fps: 7 }, r2chief: { k: 'g2_whitechief', fr: [1, 0, 2, 3], fps: 7 },
  k1alpha: { k: 'g2_alphawolf', fr: [0, 1, 2, 3], fps: 8 }, k4beast: { k: 'g2_fiendking', fr: [0, 1, 2, 3], fps: 5 }, r9yeti: { k: 'g2_yeti', fr: [0, 1, 2, 3], fps: 5 },
  k_ifrit: { k: 'g2_frostifrit', fr: [0, 1, 2, 3], fps: 6 }, k_hardun: { k: 'g2_shardhardun', fr: [0, 1, 2, 3], idle: 3, fps: 6 },
  k_echo: { k: 'gm_heartecho', a: 'gm_heartecho', fr: [0, 1, 2, 3], idle: 'loop', fps: 5, beat: 1 }, r9heart: { k: 'gm_heartborn', a: 'gm_heartborn_atk', fr: [0, 1, 2, 3], idle: 'loop', fps: 5, ds: 2 },
  r9red: { k: 'g2_heartshard_red', a: 'g2_heartshard_red', idle: 'loop', fps: 5, ds: 2, beat: 1 }, r9blue: { k: 'g2_heartshard_blue', a: 'g2_heartshard_blue', idle: 'loop', fps: 5, ds: 2, beat: 1 },
};
B1_LOOK.r7mask2 = B1_LOOK.r10mor = B1_LOOK.r7mask; B1_LOOK.k5fake = B1_LOOK.k5duel;
for (const id in B1_LOOK) { const L = B1_LOOK[id]; L.a = L.a || L.k + '_act'; if (!ENEMIES[id] || !ASSET_MAN[L.k] || !ASSET_MAN[L.a]) delete B1_LOOK[id]; }
{
  const ap = newLookApply; newLookApply = function () {
    const was = newLookDone; ap.apply(this, arguments); if (was) return;
    for (const id in B1_LOOK) { // the same numbers spawnMon would have made of the old picture
      const L = B1_LOOK[id], d = ENEMIES[id], o = d.sp, sc = o.scale || 2, b = o.box ? { w: o.box[0], h: o.box[1] } : animBBox(o.key);
      d.sp = { key: L.k, atk: L.a, fr: L.fr, idle: L.idle, beat: L.beat, fps: L.fps, ds: L.ds || 1, fl: L.fl, scale: sc, box: [b.w, b.h], gm: 1, b1: 1 };
    }
  };
  // what the fight is doing, for the bosses among them
  const bu = bossUpdate; bossUpdate = function (m, dt) {
    const x0 = m.b1x ?? m.x, r = bu.apply(this, arguments); if (!m.d.sp || !m.d.sp.b1) return r;
    let blow = 0; for (const o of World.haz) if (!o.b1 && !(o.delay && o.t < o.delay)) { o.b1 = 1; if (!o.hero && !o.harmless) blow = 1; }
    const v = Math.abs(m.x - x0) / Math.max(dt, 0.001), wind = m.busy && (World.warns.length || !m.b1hit); m.b1x = m.x; m.b1v = v < 1500 ? v : 0; if (!m.busy) m.b1hit = 0;
    if (blow) { m.b1s = 0.34; m.b1r = 0.3; m.b1hit = 1; } else if (m.b1s > 0) m.b1s -= dt; else if (m.b1r > 0) m.b1r -= dt;
    m.b1w = m.alive && wind ? (m.b1w || 0) + dt : 0; return r;
  };
  const g0 = gmPose0; gmPose0 = function (m, sp) { return sp.b1 ? (m.b1p = b1Pose(m, sp)) : g0(m, sp); };
  const b1Pose = (m, sp) => {
    const f = sp.fr, A = sp.atk, n = Math.floor(m.t * (sp.fps || 6)), still = sp.idle === 'loop' ? [sp.key, n % 4] : sp.idle != null ? [A, sp.idle] : [sp.key, 0];
    if (sp.beat) return [sp.key, !m.alive ? 0 : m.b1w > 0 ? Math.floor(m.t * 11) % 4 : n % 4]; // no act sheet: it beats faster while something is coming
    if (!m.alive || m.groggy > 0 || m.stun > 0 || (!m.boss && m.hurtT > 0)) return [A, f[3]];
    if (m.boss) {
      if (m.b1s > 0) return [A, f[2]]; if (m.b1w > 0) return [A, m.b1w < 0.14 ? f[0] : f[1]]; if (m.b1v > 330) return [A, f[2]]; if (m.b1r > 0) return [A, f[3]];
      return sp.idle !== 'loop' && m.b1v > 14 ? [sp.key, n % 4] : still;
    }
    if (m.st === 'wind') return [A, f[1]]; if (m.st === 'dash') return [A, f[2]]; if (m.st === 'rec') return [A, m.wT > 0.25 ? f[2] : f[3]]; if (m.st === 'cast') return [A, Math.floor(m.t * 4) % 2 ? f[2] : f[1]];
    if (m.atkAnim > 0) { const t = m.atkT || 0; return [A, t < 0.55 ? f[1] : t < 0.95 ? f[2] : f[3]]; }
    if (m.d.shot) { const q = m.b1q; m.b1q = m.shotT; if (q != null && m.shotT > q + 0.3) m.b1sh = gameTime; if (gameTime - (m.b1sh ?? -9) < 0.3) return [A, f[2]]; if (q !== m.shotT && m.shotT > 0 && m.shotT < 0.35) return [A, f[1]]; } // a thrower lifts his arm before the shot
    return sp.idle !== 'loop' && Math.abs(m.vx) > 8 ? [sp.key, n % 4] : still;
  };
}

// ---- 138 the gravekeeper ghoul: the heap, the hand out of the ash, and the digger hauled up to the waist, then standing with his shovel ----
if (ASSET_MAN.g2_gravekeeper_out && ASSET_MAN.g2_gravekeeper_act && ASSET_MAN.grave_hands && ASSET_MAN.grave_heap && ASSET_MAN.grave_ash) {
  const puffs = []; let sunk = null;
  const pic = (key, i, X, Y, o = {}) => { if (!o.white) return drawAnim(key, i, X, Y, { scale: o.s || 1, flip: o.flip, alpha: o.a }); const M = ASSET_MAN[key], c = whiteOf(animFrame(key, i)); ctx.save(); ctx.translate(R2(X - M.fw / 2) + (o.flip ? M.fw : 0), R2(Y - M.fh)); if (o.flip) ctx.scale(-1, 1); ctx.drawImage(c, 0, 0); ctx.restore(); };
  GKP.art = {
    heap: (X, Y) => pic('grave_heap', gameTime % 2.6 < 0.7 ? 1 : 0, X, Y + 4, { s: 2 }),
    hands: (X, Y, t, hurt) => pic('grave_hands', t < 0.05 ? 0 : t < 0.11 ? 1 : t < 0.55 || t % 0.9 < 0.4 ? 2 : 3, X + (hurt ? (Math.floor(gameTime * 30) % 2 ? 2 : -2) : 0), Y + 6, { white: hurt && Math.floor(gameTime * 20) % 2 }),
    land: o => puffs.push({ x: o.x + o.w / 2, y: o.y + o.h / 2, t: gameTime }),
    mon(m, cx, cy) {
      if (!m.alive && m.deadT > 2.2) return; const X = R2(m.x + m.w / 2 - cx), Y = R2(gkFloor(m) - cy), flip = m.face < 0, white = m.alive && m.hurtT > 0;
      if (sunk && m.gk === 'under' && gameTime - sunk.t < 0.24) pic('grave_hands', gameTime - sunk.t < 0.12 ? 1 : 0, sunk.x - cx, Y + 6);
      if (m.alive && m.gk === 'under') return pic('grave_heap', Math.floor(gameTime * 6) % 2, X, Y + 4);
      if (m.alive && m.gk === 'hand') { sunk = { x: m.x + m.w / 2, t: gameTime }; return this.hands(X, Y, m.gkT, white); }
      if (!m.alive) return pic('g2_gravekeeper_out', m.deadT < 0.5 ? 2 : m.deadT < 1 ? 1 : 0, X, Y + 10, { flip, a: Math.max(0, 1 - m.deadT / 2.2) });
      const up = m.busy && m.last === 'wake' && !(m.groggy > 0); if (!up) m.wakeT = 0; else if (!m.wakeT) { m.wakeT = gameTime; m.gkB = null; }
      let hit = 0; if (up) for (const o of World.haz) if (!o.gkb) { o.gkb = 1; hit = 1; } if (hit) m.gkB = gameTime;
      if (!up || gameTime - m.wakeT < 0.18) pic('g2_gravekeeper_out', up ? 3 : m.gkT < 0.09 ? 0 : m.gkT < 0.2 ? 1 : 2, X, Y + 10, { flip, white });
      else { const b = m.gkB == null ? 9 : gameTime - m.gkB; pic('grave_heap', 2, X, Y + 4); pic('g2_gravekeeper_act', m.gkB == null ? 1 : b < 0.35 ? 2 : b < 0.55 ? 3 : 0, X, Y + 2, { flip, white }); }
      if (m.gkT < GKP.daze && !(m.groggy > 0)) for (let i = 0; i < 3; i++) { const a = gameTime * 4 + i * 2.1; pxRect(R2(X + Math.cos(a) * 30) - 2, R2(m.y - cy - 6 + Math.sin(a) * 8), 4, 4, '#ffe070'); }
    } };
  const sh = shatter; shatter = function (o) { if (o.draw !== 'graveash') return sh.apply(this, arguments); gkAsh(o.x + o.w / 2, o.y + o.h, 6, 140); };
  const dz = drawHaz; drawHaz = function (cx, cy) {
    const r = dz.apply(this, arguments); for (const o of World.haz) if (o.draw === 'graveash') drawAnim('grave_ash', 0, o.x + o.w / 2 - cx, o.y + o.h / 2 - cy + 14, { scale: 1 });
    for (let i = puffs.length - 1; i >= 0; i--) { const q = puffs[i], k = (gameTime - q.t) / 0.36; if (k >= 1 || k < 0) puffs.splice(i, 1); else drawAnim('grave_ash', 1 + Math.floor(k * 3), q.x - cx, q.y - cy + 16, { scale: 1 }); } return r; };
}
// the charm he leaves behind
if (ASSET_MAN.icon_gravebone) { const gi = drawItemGlyph, ei = drawEqIcon, put = (x, y) => ctx.drawImage(IMG.icon_gravebone, Math.round(x), Math.round(y)); drawItemGlyph = function (id, x, y) { return id === 'gravebone' ? put(R2(x - 6), R2(y - 4)) : gi.apply(this, arguments); }; drawEqIcon = function (id, x, y) { return id === 'gravebone' ? put(x, y) : ei.apply(this, arguments); }; }
