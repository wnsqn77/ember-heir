// ===================== SKILL POSES AND THE ART OF REQ-ART-097~104 (2026-12-25, assets/pipeline/hero_093.py and art_097.py) =====================
// Drawing only: hit boxes, speeds, damage and timings are where they were.

// ---- the heroes: another movement for each kind of skill ----
// sheet cells 40-43 breath, 44-47 burst, 48-51 slam, 52-55 slash, 56-59 summon
const SKPOSE = { breath: 40, flamewall: 44, storm: 44, w_backdraft: 44, w_rush: 44, spikes: 48, magma: 48, quake: 48, w_lava: 48, w_volcano: 48, flameblade: 52, dance: 52, w_dragoncut: 52, w_fangrush: 52, w_claw: 52, w_oath: 52,
  scorch: 56, meteor: 56, spirit: 56, golem: 56, w_wing: 56, w_ignar: 56, shards: 40, glacier: 48, frostarmor: 44 };
const SK_AFTER = 0.14; // he comes back to rest a moment later when nothing else is asked of him
if (ASSET_MAN.hero && ASSET_MAN.hero.n >= 60) {
  const tc = tryCast; tryCast = function (id) {
    const h = World.hero, at = h && h.castAt, t0 = h && h.castT, r = tc.apply(this, arguments); if (!h || !(h.castT > 0) || (h.castAt === at && h.castT === t0)) return r;
    h.skPose = SKILLS[id].basic ? 0 : SKPOSE[id] || 0; h.skT0 = h.castT; h.skAt = h.anim; return r;
  };
  const hf = heroFrame; heroFrame = function (h) {
    const f = hf(h); if (!h.skPose) return f; const t = h.anim - h.skAt, k = t / h.skT0, casting = h.castT > 0 && (f === 25 || (f >= 12 && f <= 14));
    if (casting && t >= 0) { const s = h.skPose; if (s === 40 && h.skT0 > 0.6) return t < 0.08 ? 40 : t < 0.18 ? 41 : 42 + Math.floor(h.anim * 7) % 2; return s + (k < 0.16 ? 0 : k < 0.42 ? 1 : k < 0.85 ? 2 : 3); }
    if (!(h.castT > 0) && t >= 0 && t < h.skT0 + SK_AFTER) return f < 4 || f === 36 || f === 37 ? h.skPose + 3 : f;
    if (!(h.castT > 0)) h.skPose = 0; return f;
  };
}

// ---- monsters that pick their own picture ----
{ const gp = gmPose; gmPose = function (m, sp) { return sp.still ? sp.still(m) : gp.apply(this, arguments); }; }
const stillSp = (key, ds, still) => ({ key, atk: key, ds, fps: 1, scale: 1, gm: 1, g2: 1, still });
if (ASSET_MAN.g2_foreman) { // the foreman: whistle to the mouth, blow, point, stagger
  const FSP = stillSp('g2_foreman', BODY_K, m => {
    if (!m.alive || m.stun > 0.06 || m.hurtT > 0) return ['g2_foreman_act', 3];
    if (m.whT > 0) return ['g2_foreman_act', m.whT > FRM.wind * 0.55 ? 0 : 1]; if (m.waitT > 0) return ['g2_foreman_act', m.waitT > FRM.call - 0.35 ? 1 : 2];
    if (m.atkAnim > 0 || m.st === 'wind' || m.st === 'cast') return ['g2_foreman_act', 2]; return ['g2_foreman', Math.abs(m.vx) > 8 ? Math.floor(m.t * 7) % 4 : 1];
  });
  const fm = frmMake; frmMake = function (m) { const r = fm.apply(this, arguments); m.d.sp = FSP; return r; };
  const ff = frmFill; frmFill = function () { const r = ff.apply(this, arguments); if (foremen.length) World.mons = World.mons.filter(m => !m.foreman).concat(foremen); return r; }; // drawn in front of his diggers
}
const HOWLS = { dog: 'g2_wilddog_howl', wolf: 'g2_forestwolf_howl', frostwolf: 'g2_frostwolf_howl' };
const howlOn = m => m.lead && m.alive && (m.howlT > 0 || gameTime - (m.howlAt ?? -9) < 0.35);
{
  const D = new Map(), howlD = m => { let d = D.get(m.d); if (!d) D.set(m.d, d = Object.assign({}, m.d, { sp: stillSp(HOWLS[m.id], 1, o => [HOWLS[o.id], !(o.howlT > 0) ? 2 : o.howlT > LEAD.wind * 0.72 ? 0 : o.howlT > LEAD.wind * 0.45 ? 1 : 2]) })); return d; };
  const dm = drawMon; drawMon = function (m, cx, cy) {
    if (!m.alive && m.fell && m.d !== m.fellD) { const d = m.d; m.d = Object.assign({}, d, { sp: m.fell }); try { return dm.apply(this, arguments); } finally { m.d = d; } } // he falls as the foreman, and comes back as a digger
    if (m.alive) m.fell = null; if (!howlOn(m) || !HOWLS[m.id] || !ASSET_MAN[HOWLS[m.id]]) return dm.apply(this, arguments);
    const d = m.d; m.d = howlD(m); try { return dm.apply(this, arguments); } finally { m.d = d; const t = gameTime - (m.howlAt ?? -9); if (t < 0.35 && IMG.fx_howl) { // the howl goes out ring by ring
      const n = Math.max(1, Math.ceil(t / 0.35 * 4)), w = n * 14, X = R2(m.x + m.w / 2 - cx + m.face * 26), Y = R2(m.y + m.h - cy) - 116; ctx.save(); ctx.translate(X, Y); if (m.face < 0) ctx.scale(-1, 1); ctx.drawImage(IMG.fx_howl, w - 14, 0, 14, 58, w * 2 - 28, 0, 28, 116); if (n > 1) ctx.drawImage(IMG.fx_howl, w - 28, 0, 14, 58, w * 2 - 56, 0, 28, 116); ctx.restore(); } }
  };
}

// ---- rolling things ----
if (ASSET_MAN.roll_hay) {
  LOG_KIND.hay.draw = (L, cx, cy) => {
    if (L.st === 'gone') return; const X = R2(L.x - cx), Y = R2(L.y - cy) + 2, i = ((Math.floor((L.ang || 0) / (Math.PI / 2)) % 4) + 4) % 4; if (X < -100 || X > W + 100) return;
    if (L.lit) { const k = Math.min(3, Math.floor(L.lit * 1.6)); dvCell('hay_fire', k, L.vx < 0 ? X - 30 : X - 50, Y - 78 + (Math.floor(L.lit * 12) % 2) * 2, 40, 40, 2, L.vx < 0); return; } // the fire lies back and grows
    dvCell('roll_hay', i, X - 24, Y - 48, 24, 24);
  };
  LOG_KIND.log.draw = (L, cx, cy) => { if (L.st === 'gone') return; const i = L.st === 'roll' ? Math.floor(L.t * 12) % 4 : 0; dvCell('roll_log2', L.vx < 0 ? (4 - i) % 4 : i, R2(L.x - cx) - 44, R2(L.y - cy) - 58, 44, 30, 2); };
  // a cart that Rian himself has set going carries burning coal; one the diggers push does not
  const cd = LOG_KIND.cart.draw, hot = L => L.st === 'roll' && !L.foe && !isKael();
  LOG_KIND.cart.draw = (L, cx, cy) => {
    if (!hot(L)) return cd(L, cx, cy); const X = R2(L.x - cx), Y = R2(L.y - cy) + 2; dvCell('cart_fire', 0, X - 50, Y - 100 - (Math.floor(L.t * 10) % 2) * 2, 50, 50);
    if (Math.random() < 0.3) emit(L.x + rnd(-24, 24), L.y - 84, 1, { cols: FIRE, ang: -Math.PI / 2 - Math.sign(L.vx) * 0.6, spread: 0.5, smin: 30, smax: 110, grav: -60, size: 5, lmax: 0.5, layer: 1 });
  };
}

// ---- the great icicle: it cracks, tears off, bursts on the floor and leaves its stump ----
if (ASSET_MAN.icicle_big) iclDraw = function (c, cx, cy) {
  const X = R2(c.x - cx), Y0 = R2(c.y0 - cy) - 4; if (X < -140 || X > W + 140) return; const grow = c.st === 'hang' && c.t < ICL.grow;
  if (c.st === 'fall' || c.st === 'gone' || grow) dvCell('icicle_stump', 0, X - 56, Y0, 56, 16);
  if (c.st !== 'gone') c.brk = 0; else { c.brk = c.brk || gameTime; const t = gameTime - c.brk, i = t < 0.09 ? 0 : t < 0.32 ? 1 : t < 0.75 ? 2 : -1; if (i >= 0) dvCell('icicle_break', i, X - 96, R2(c.y + ICL.h - cy) - 94, 96, 48); return; }
  const hh = grow ? Math.max(12, Math.round(70 * Math.floor(c.t / ICL.grow * 6) / 6)) : 70, dx = c.st === 'crack' ? (Math.floor(c.t * 30) % 2 ? 2 : -2) : 0;
  ctx.drawImage(IMG.icicle_big, (c.st === 'hang' ? 0 : c.st === 'crack' ? 1 : 2) * 56, 70 - hh, 56, hh, X - 56 + dx, c.st === 'fall' ? R2(c.y - cy) : Y0, 112, hh * 2);
};

// ---- the wall the wind blows through: a hair crack from near by, a wide one from close to ----
if (ASSET_MAN.wall_crack) {
  const dh = drawHits; drawHits = function (cx, cy, back) {
    const N = wwNow; if (back && N && N.m === World.m && World.hero) { const b = N.b, d = Math.hypot((b.x0 + b.x1 + 1) / 2 * TS - heroCX(), (b.y0 + b.y1 + 1) / 2 * TS - World.hero.y - 32); if (d < 270) dvCell('wall_crack', d < 130 ? 1 : 0, R2(b.x0 * TS - cx), R2(b.y0 * TS - cy), 32, 48); }
    return dh.apply(this, arguments);
  };
}

// ---- Tom's yard: scarecrows, a fence, his own signs. The board in Harven, lanterns in the stone-throwers' tunnel ----
for (const k of ['yard_sign', 'yard_fence', 'pr_board', 'pr_qlamp']) if (ASSET_MAN[k]) PROP[k] = { img: k, outline: false };
if (ASSET_MAN.straw_post) {
  ENEMIES.post.sp = Object.assign(stillSp('straw_post', BODY_K, m => ['straw_post', m.sumT < 0.1 ? 1 : m.sumT < 0.22 ? 2 : m.sumT < 0.4 ? 3 : 0]), { box: [24, 30], scale: 2 }); // as wide and high to hit as the barrel was
  MAPS.tomyard.props = [4, 8, 12, 16, 35, 39, 54, 58, 70, 74, 85, 89, 107, 111].map(x => ['yard_fence', x, 12]).concat(MAPS.tomyard.props);
}
{ const dp = drawProp; drawProp = function (k) { if (k === 'gsign' && World.id === 'tomyard' && PROP.yard_sign) { arguments[0] = 'yard_sign'; return dp.apply(this, arguments); } return dp.apply(this, arguments); }; }
if (PROP.pr_board && MAPS.village.legend.Y) MAPS.village.legend.Y.e.prop = 'pr_board';
if (PROP.pr_qlamp) MAPS.mines2.props.push(['pr_qlamp', 93, 24], ['pr_qlamp', 98, 24]);
window.frmMakeT = m => frmMake(m); window.tArt = { eq: EQUIP, cast: id => tryCast(id), pose: SKPOSE, frame: h => heroFrame(h || World.hero), howl: howlOn }; // tests only
