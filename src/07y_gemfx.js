// ===================== Gemini skill effect stills (REQ-ART-004 / 017, 2026-12-22) =====================
// One still per skill (drawn 2x or 3x on whole pixels). Motion comes from the hit itself (it moves, grows, rises)
// plus a 2 px bob and stepped fades, never smooth scaling of the art grid. Falls back to the old vector draw
// when an image is missing. Hit boxes, damage and timings are untouched.
function gfx(key, x, y, sc, ax, ay, flip, alpha) { // (ax, ay) = anchor inside the image, 0..1
  const im = IMG[key]; if (!im || !im.width) return false;
  const w = im.width * sc, h = im.height * sc, X = R2(x - (flip ? 1 - ax : ax) * w), Y = R2(y - ay * h);
  if (alpha != null) ctx.globalAlpha = alpha;
  if (flip) { ctx.save(); ctx.translate(X + w, Y); ctx.scale(-1, 1); ctx.drawImage(im, 0, 0, w, h); ctx.restore(); }
  else ctx.drawImage(im, X, Y, w, h);
  ctx.globalAlpha = 1; return true;
}
{
  const NOP = () => {}, H0 = Object.assign({}, HITDRAW), bob = o => (Math.floor(o.t * 12) % 2) * 2;
  HITDRAW.ball = function (o, x, y, k) { // fireball in flight: the head leads
    const id = o.fxid || 'fireball';
    if (id !== 'fireball' || Math.abs(o.vy || 0) > Math.abs(o.vx || 0) * 0.6 || !gfx('fx_s_fireball', x, y + bob(o) - 1, 2, 0.84, 0.5, (o.vx || 1) < 0)) return (H0.ball || NOP)(o, x, y, k);
  };
  HITDRAW.meteor = function (o, x, y, k) { // the rock leads, the tail trails up and back
    if (!gfx('fx_s_meteor', x, y, 2, 0.3, 0.72, (o.vx || 0) > 0)) return (H0.meteor || NOP)(o, x, y, k);
  };
  HITDRAW.boom = function (o, x, y, k) {
    if ((o.fxid || '') !== 'meteor' || !IMG.fx_s_meteor_boom) return (H0.boom || NOP)(o, x, y, k);
    const sc = k < 0.25 ? 1.5 : k < 0.6 ? 2 : 2; // flash small, then full
    gfx('fx_s_meteor_boom', x, y + o.h / 2, sc, 0.5, 1, false, qa(1 - k * 0.7));
  };
  HITDRAW.sun = function (o, x, y, k) {
    if (!gfx('fx_s_sunfall', x, y + bob(o) - 1, 1.5, 0.5, 0.5)) return (H0.sun || NOP)(o, x, y, k);
  };
  HITDRAW.pillar = function (o, x, y, k) { // scorch: the column rises out of the floor, then thins out
    const im = IMG.fx_s_pillar; if (!im || !im.width || (o.fxid && o.fxid !== 'scorch')) return (H0.pillar || NOP)(o, x, y, k);
    const t2 = (o.t - (o.delay || 0)) / o.life, rise = Math.min(1, t2 * 4), bot = y + o.h / 2, sc = 2, w = im.width * sc, h = im.height * sc, vis = Math.round(h * rise / 2) * 2;
    ctx.globalAlpha = qa(1 - t2 * 0.6);
    ctx.drawImage(im, 0, 0, im.width, Math.max(1, Math.round(im.height * rise)), R2(x - w / 2), R2(bot - vis), w, vis);
    ctx.globalAlpha = 1;
  };
  HITDRAW.phoenix = function (o, x, y, k) { // descent: the bird with two stepped afterimages
    if (!IMG.fx_s_phoenix || !IMG.fx_s_phoenix.width) return (H0.phoenix || NOP)(o, x, y, k);
    const fl = (o.vx || 1) < 0;
    for (const [dx, al] of [[-150, 0.33], [-75, 0.66], [0, 1]]) gfx('fx_s_phoenix', x + (fl ? -dx : dx), y + 40 + bob(o), 3, 0.6, 0.5, fl, al);
  };
  HITDRAW.dragonslash = function (o, x, y, k) {
    const d = o.dir || 1;
    if (!gfx('fx_s_dragonslash', x - d * 40, y, 3, 0.5, 0.5, d < 0, qa(1 - k * 0.65))) return (H0.dragonslash || NOP)(o, x, y, k);
  };
  HITDRAW.bomb = function (o, x, y, k) {
    if (!gfx('fx_s_bomb', x, y, 2, 0.5, 0.6, (o.vx || 1) < 0)) return (H0.bomb || NOP)(o, x, y, k);
    if (Math.random() < 0.5) emit(o.x, o.y - 14, 1, { cols: FIRE, ang: -Math.PI / 2, spread: 0.6, smin: 10, smax: 40, lmax: 0.25, size: 2, layer: 1 });
  };
  const sl = HITDRAW.slash;
  HITDRAW.slash = function (o, x, y, k) { // flame blade: one crescent, stepped out in three widths
    if ((o.fxid || 'flameblade') !== 'flameblade' || !IMG.fx_s_flameblade) return sl(o, x, y, k);
    const d = o.dir || 1;
    gfx('fx_s_flameblade', x + d * 6, y, o.big ? 2.5 : 2, 0.5, 0.5, d < 0, qa(1 - k * 0.7));
  };
}

// heal burst (Gemini free pick): a green swirl rises around Rian for 0.5 s when a heal item is used
{
  const use0 = useItemNow;
  useItemNow = function (id) { const it = ITEMS[id]; use0(id); if (it && (it.kind === 'heal' || it.kind === 'full') && World.hero) World.hero.healFxT = 0.5; };
  const dh = drawHeroSprite;
  drawHeroSprite = function (h, cx, cy, look, o = {}) {
    dh(h, cx, cy, look, o);
    if (!(h.healFxT > 0) || h !== World.hero || o.white) return;
    const k = 1 - h.healFxT / 0.5; h.healFxT = Math.max(0, h.healFxT - 1 / 60);
    gfx('fx_heal_burst', h.x + h.w / 2 - cx, h.y + h.h - cy - Math.round(k * 8) * 2, 2, 0.5, 1, false, qa(1 - k * 0.8));
  };
}

// boss attack strips (REQ-ART-013/015): play the strip once each time a pattern starts (42차 기획이 찾음:
// drawMonAsset only shows sp.atk for 'wind'/'cast' or atkAnim, which boss patterns never set)
{
  const bu = bossUpdate;
  bossUpdate = function (m, dt) {
    const was = m.busy; bu(m, dt);
    const sp = m.d && m.d.sp, man = sp && sp.atk && ASSET_MAN[sp.atk];
    if (!man) return;
    if (m.busy && !was) { m.atkT = 0; m.atkAnim = sp.gm ? 1.1 : man.n / (sp.fps || 8); }
    else if (m.atkAnim > 0) { m.atkT += dt; m.atkAnim = Math.max(0, m.atkAnim - dt); }
  };
}
