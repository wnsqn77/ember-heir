// ===================== KAEL'S SKILL ART (2026-12-27, REQ-ART-139~142, assets/pipeline/last_133.py) =====================
// Pictures and movements only: hits, damage, timing and the sizes of the hit boxes stay as they were.
if (ASSET_MAN.skicons_kael) {
  const IDS = ['icebolt', 'frostmind', 'coldpool', 'iceheart', 'crackice', 'shards', 'longeye', 'frostlance', 'frostmark', 'iciclerain', 'splinter', 'winterspear', 'frostfield', 'glacier', 'avalanche', 'absolutezero', 'permafrost',
    'shatter', 'contagion', 'frostblink', 'snowleap', 'iceglide', 'coldstep', 'frostdance', 'coldchase', 'whiteout', 'frostarmor', 'frostskin', 'icemirror', 'frostthorn', 'icewall', 'deepwinter', 'frostkeep'];
  const si = skillIcon, made = {};
  skillIcon = function (id) {
    const i = IDS.indexOf(id); if (i < 0 || !IMG.skicons_kael) return si.apply(this, arguments); if (made[id]) return made[id];
    const c = mk(17, 17); c.getContext('2d').drawImage(IMG.skicons_kael, i * 17, 0, 17, 17, 0, 0, 17, 17); return made[id] = c;
  };
}
// ---- movements: cells 63 throw, 67 raise, 71 glide, 75 spin, 79 guard, 83 kneel ----
if (ASSET_MAN.hero_kael && ASSET_MAN.hero_kael.n >= 87) {
  Object.assign(SKPOSE, { frostlance: 63, iciclerain: 67, frostfield: 67, glacier: 67, avalanche: 67, icewall: 67, iceglide: 71, frostdance: 75, icemirror: 79, frostarmor: 79 });
  const ULT = { winterspear: 63, whiteout: 75, absolutezero: 83, frostkeep: 83 };
  const tc = tryCast; tryCast = function (id) { const h = World.hero, r = tc.apply(this, arguments); if (h && ULT[id] && h.poseT > 0 && h.pose === 'ult') { h.kUlt = ULT[id]; h.kUltM = h.poseT; } else if (h && !(h.poseT > 0)) h.kUlt = 0; return r; };
  const hf = heroFrame; heroFrame = function (h) {
    const f = hf.apply(this, arguments);
    if (h.kUlt && (f === 19 || f === 39)) { const k = 1 - h.poseT / h.kUltM; return h.kUlt + (h.kUlt === 75 ? Math.floor(gameTime * 14) % 4 : k < 0.2 ? 0 : k < 0.45 ? 1 : k < 0.88 ? 2 : 3); }
    if (h.dash && f === 18 && h.skPose === 71) return 71 + Math.min(3, Math.floor(h.dash.t / 0.056));
    if (h === World.hero && h.buffs && h.buffs.mirror && h.onGround && (f < 4 || (f >= 79 && f < 83))) return h.buffs.mirror.t > 0.75 ? 79 : 80;
    if (h === World.hero && (h.whiteT || 0) > gameTime && h.onGround && f < 4) return 75 + Math.floor(gameTime * 9) % 4;
    return f;
  };
}
// ---- effects ----
if (ASSET_MAN.fx_k_lance) {
  // a picture with a time table: seq = [[until, cell], ...]; (x, y) is its foot, or its middle with mid
  const KFX = []; let kMap = null;
  const kfx = (key, x, y, seq, o = {}) => { const e = Object.assign({ key: 'fx_k_' + key, x, y, seq, t0: gameTime, scale: 1 }, o); if (KFX.length > 60) KFX.shift(); KFX.push(e); return e; };
  const even = (n, life, from = 0) => Array.from({ length: n }, (_, i) => [life * (i + 1) / n, from + i]);
  const cell = (key, i, x, y, o = {}) => { const M = ASSET_MAN[key]; if (M) drawAnim(key, i, x, o.mid ? y + M.fh * (o.scale || 1) / 2 : y, { scale: o.scale || 1, flip: o.flip, alpha: o.alpha }); };
  const half = (key, i, x, y, top, cut) => { const M = ASSET_MAN[key], im = IMG[key], X = R2(x - M.fw / 2), Y = R2(y), c = R2(M.fh * cut); if (top) ctx.drawImage(im, i * M.fw, 0, M.fw, c, X, Y, M.fw, c); else ctx.drawImage(im, i * M.fw, c, M.fw, M.fh - c, X, Y + c, M.fw, M.fh - c); };
  const feet = () => World.hero.y + World.hero.h, mine = () => World.hero && isKael();
  const fd = fxDraw;
  fxDraw = function (cx, cy, back) {
    fd.apply(this, arguments); const h = World.hero, now = gameTime; if (kMap !== World.id) { kMap = World.id; KFX.length = 0; }
    for (let i = KFX.length - 1; i >= 0; i--) {
      const e = KFX[i], t = now - e.t0, s = e.seq.find(q => t < q[0]); if (!s || t < 0) { KFX.splice(i, 1); continue; } if (!!e.back !== !!back) continue;
      if (e.follow && h) { e.x = heroCX() + (e.dx || 0); e.y = (e.mid ? h.y + 34 : feet()) + (e.dy || 0); } cell(e.key, s[1], e.x - cx, e.y - cy, e);
    }
    if (!h || h.dead || !mine()) return; const X = heroCX() - cx, b = h.buffs.wall, M = h.buffs.mirror;
    if ((h.whiteT || 0) > now) half('fx_k_whiteout', Math.floor(now * 14) % 6, X, h.y + 12 - 95 - cy, back, 0.52); // half of the storm goes behind him, half before him
    if (b && b.keep && !(b.t < 1 && Math.floor(now * 8) % 2)) { const a = 6 - b.t; /* it closes round him, then only its foundations stay: he must be seen */ half('fx_k_keep', a < 0.12 ? 0 : a < 0.28 ? 1 : a < 0.9 ? 2 : a % 1 < 0.14 ? 1 : 0, X, feet() - 176 + 22 - cy, back, 0.56); }
    if (back) return;
    if (M) { const a = 0.9 - M.t; cell('fx_k_mirror', a < 0.05 ? 0 : a < 0.12 ? 1 : M.t < 0.2 ? 3 : 2, X + h.face * 52, h.y + 22 - cy, { mid: 1 }); }
    if (skillRank('frostmark')) for (const m of World.mons) if (m.alive && !m.hidden && m.markN > 0 && (m.markT || 0) > now) cell('fx_k_mark', m.markN - 1, m.x + m.w / 2 - cx, m.y - cy - 24);
  };
  // the marks drawn in code give way to the pictures
  const fm = fxMark; let thornAt = -9;
  fxMark = function (kind, x, y, life, o = {}) {
    if (mine()) {
      if (kind === 'icespike') {
        if (o.s === 1.3) return kfx('glacier', x, y + 4, [[0.05, 0], [0.11, 1], [0.4, 2], [0.68, 3], [0.9, 4]]); if (o.s === 0.7 || o.s === 0.8) return;
        if (o.s === 1.4) { const big = (World.mons.find(m => Math.abs(m.x + m.w / 2 - x) < 2 && Math.abs(m.y + m.h - y) < 2) || {}).h > 110; return kfx('freeze', x, y + 4, [[0.1, 0], [0.2, 1], [0.7, 2], [0.95, 3]], { scale: big ? 2 : 1 }); }
        if (o.s === 0.9) return; if (o.s === 0.6) { if (gameTime - thornAt > 0.05) kfx('thorn', heroCX(), World.hero.y + 34, even(4, 0.36), { mid: 1, follow: 1 }); thornAt = gameTime; return; }
      }
      if (kind === 'ring') switch (o.id) {
        case 'contagion': return kfx('spread', x, y, even(4, 0.4), { mid: 1 });
        case 'absolutezero': return kfx('zero', x, y, [[0.1, 0], [0.22, 1], [0.38, 2], [0.56, 3], [0.8, 4]], { mid: 1, scale: 2, back: 1 });
        case 'frostkeep': return kfx('keep_wave', x, World.hero.y + World.hero.h + 4, even(4, 0.4));
        case 'shards': return kfx('shardfan', heroCX() + World.hero.face * 54, y, even(4, 0.22), { mid: 1, flip: World.hero.face < 0 });
        case 'icemirror': if (o.r1 > 100) return kfx('mirror_break', x, y, even(4, 0.36), { mid: 1 }); return;
        case 'iceglide': case 'frostdance': return;
      }
    }
    return fm.apply(this, arguments);
  };
  // spears
  const kl = HITDRAW.klance, at = (o, x, y, key, i, w, h) => { ctx.save(); ctx.translate(R2(x), R2(y)); if (o.vx < 0) ctx.scale(-1, 1); const a = Math.atan2(o.vy, Math.abs(o.vx)); if (a) ctx.rotate(a); ctx.drawImage(IMG[key], i * w, 0, w, h, (o.w >> 1) + 6 - w, -h / 2, w, h); ctx.restore(); };
  HITDRAW.klance = function (o, x, y) { if (!mine()) return kl.apply(this, arguments); if (o.big) return at(o, x, y, 'fx_k_winterspear', o.t < 0.06 ? 0 : o.t < 0.13 ? 1 : 2, 320, 160); at(o, x, y, 'fx_k_lance', Math.floor(o.t * 14) % 4, 128, 40); };
  HITDRAW.ksplinter = (o, x, y) => { ctx.save(); ctx.translate(R2(x), R2(y)); ctx.scale(o.vx < 0 ? -1 : 1, 1); ctx.drawImage(IMG.fx_k_splinter, Math.min(3, Math.floor(o.t / o.life * 4)) * 40, 0, 40, 40, -20, -20, 40, 40); ctx.restore(); };
  const wrap = (id, f) => { const a = A[id]; if (a) A[id] = function (...q) { const n0 = World.hits.length, r = a.apply(this, q); f(World.hits.slice(n0), q[0]); return r; }; };
  wrap('frostlance', L => { for (const o of L) { const on = o.onHit, end = o.onEnd; o.onHit = function (q, m) { const n = World.hits.length; if (on) on.apply(this, arguments); for (const s of World.hits.slice(n)) s.draw = 'ksplinter'; kfx('lance_hit', q.x + Math.sign(q.vx) * 10, q.y, even(4, 0.24), { mid: 1, flip: q.vx < 0 }); }; o.onEnd = function (q) { if (end) end.apply(this, arguments); kfx('lance_hit', q.x, q.y, even(2, 0.16, 2), { mid: 1, flip: q.vx < 0 }); }; } });
  // icicles hang, fall, stick and break
  HITDRAW.kicicle = (o, x, y) => cell('fx_k_icicle', 1, x, y + 30);
  wrap('iciclerain', L => { for (const o of L) { const end = o.onEnd, fy = o.y + 250; kfx('icicle', o.x, o.y + 30, [[o.delay || 0.01, 0]]); o.onEnd = function (q) { if (end) end.apply(this, arguments); kfx('icicle', q.x, fy + 2, [[0.12, 2], [0.3, 3]]); }; } });
  // frozen ground, a rolling mound, a wall that rises, cracks and falls
  HITDRAW.kfield = (o, x, y) => { if (o.life - o.t < 1 && Math.floor(o.t * 8) % 2) return; const i = o.t < 0.12 ? 0 : o.t < 0.24 ? 1 : 2 + Math.floor(o.t * 2.5) % 2, w = R2(o.w), X = R2(x - w / 2), Y = R2(y + o.h / 2) - 16; for (let k = 0; k < w; k += 96) { const c = Math.min(96, w - k); ctx.drawImage(IMG.fx_k_field, i * 96, 0, c, 24, X + k, Y, c, 24); } };
  HITDRAW.ksnow = (o, x, y) => cell('fx_k_avalanche', Math.min(3, o.t / 0.14), x - Math.sign(o.vx) * 24, y + o.h / 2 + 6 - Math.floor(o.t * 12) % 2 * 2, { flip: o.vx < 0 });
  HITDRAW.kwall = (o, x, y) => cell('fx_k_wall', o.t < 0.08 ? 0 : o.t < 0.18 ? 1 : o.life - o.t < 1.2 ? 3 : 2, x, y + o.h / 2 + 4);
  wrap('icewall', L => { for (const o of L) if (o.draw === 'kwall') { const end = o.onEnd; o.onEnd = function (q) { if (end) end.apply(this, arguments); kfx('wall', q.x, q.y + 64, [[0.4, 4]]); }; } });
  // cuts: front, back, front, and once all the way round
  const cr = HITDRAW.crescent;
  HITDRAW.crescent = function (o, x, y) { if (o.fxid !== 'frostdance' || !mine()) return cr.apply(this, arguments); if (o.kSeen) return; o.kSeen = 1; const f = World.hero.face, last = o.w > 150, d = o.dir || f; kfx('dance', 0, 0, [[last ? 0.24 : 0.14, last ? 3 : d === f ? 0 : 1]], { mid: 1, follow: 1, dx: last ? 0 : d * 34, flip: f < 0, back: d !== f }); };
  wrap('iceglide', () => { const f = World.hero.face; kfx('glide', 0, 0, even(4, 0.3), { follow: 1, dx: -f * 40, dy: 4, flip: f < 0 }); });
  const hg = heroGhost; heroGhost = function (col, ...a) { return hg.call(this, mine() && col === '#ffe070' ? '#c4e8ff' : col, ...a); }; // no gold behind him
  // frozen feet, broken ice, frost in the footprints
  drawFrozen = function (m, cx, cy) { // ice up to the waist, for whoever froze it; it blinks before it breaks
    const on = m.alive && isFrozen(m), wide = m.w > 90 ? 2 : 1;
    if (on) { m.kIce = 1; const left = m.frzUntil - gameTime; if (left < 0.4 && Math.floor(gameTime * 12) % 2) return; cell('fx_k_freeze', m.h > 52 ? 1 : 0, m.x + m.w / 2 - cx, m.y + m.h - cy + 6, { scale: wide }); }
    else if (m.kIce) { m.kIce = 0; if (m.alive) kfx('freeze', m.x + m.w / 2, m.y + m.h + 6, [[0.16, 3]], { scale: wide }); }
  };
  let stepX = 0;
  const hu = heroUpdate; heroUpdate = function (h) { const d0 = h && h.djUsed, r = hu.apply(this, arguments); if (h === World.hero && h.djUsed && !d0 && mine()) kfx('leap', heroCX(), feet() + 64, even(4, 0.4), { back: 1 }); if (h === World.hero && mine() && (h.stepT || 0) > gameTime && skillRank('coldstep') && h.onGround && Math.abs(h.x - stepX) > 30) { stepX = h.x; kfx('step', heroCX() - h.face * 8, feet() + 4, even(4, 0.6), { back: 1, flip: h.face < 0 }); } return r; };
  const wa = drawWallAura; drawWallAura = function () { const b = World.hero && World.hero.buffs.wall; if (b && b.keep && mine()) return; return wa.apply(this, arguments); };
  window.tKfx = () => KFX.map(e => e.key); // tests only
}
