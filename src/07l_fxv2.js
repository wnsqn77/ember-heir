// 2026-12-18 user: "스킬 이펙트도 좀 이쁘게" -- hand-timed effect sheets (assets/specs/fx_redesign.md).
// Sheets are drawn at scale 2 (same pixel size as the hero and tiles). Falls back to the old vector draw when a sheet is missing.
const FXV2 = {
  // key: [fps, pivotX, pivotY] in art pixels
  // 2026-12-19: bolts, hits and the fireball blast are PixelLab stills moved by tools/pl_fx_anim.py, drawn at 1x (4th value; the blast stays 2x so it still covers its hit area)
  fx_s_firebolt: [12, 19, 10, 1], fx_s_icebolt: [12, 28, 9, 1],
  fx_s_firebolt_hit: [20, 28, 29, 1], fx_s_icebolt_hit: [20, 22, 21, 1],
  fx_s_fireball_boom: [16, 28, 32, 2], fx_s_slash: [24, 12, 24],
  fx_s_blink_out: [20, 16, 46], fx_s_blink_in: [20, 16, 46], fx_s_frostblink_out: [20, 16, 46], fx_s_frostblink_in: [20, 16, 46],
  fx_s_heatwave: [18, 48, 40], fx_levelup: [12, 24, 92],
};
// draw frame i of a sheet so that its pivot lands on (x, y) in screen space
function fxv2(key, i, x, y, flip) {
  const M = ASSET_MAN[key], P2 = FXV2[key]; if (!M || !P2) return false;
  return drawAnim(key, Math.min(M.n - 1, Math.max(0, Math.floor(i))), x, y, { scale: P2[3] || 2, flip, ox: M.fw / 2 - P2[1], oy: M.fh - P2[2] });
}
function fxv2Play(key, x, y, o = {}) { const M = ASSET_MAN[key], P2 = FXV2[key]; if (!M || !P2) return false; fxMark('anim', x, y, M.n / P2[0], Object.assign({ key }, o)); return true; }

// one-shot sheet marks ride on the existing FXM list
{
  const fd0 = fxDraw;
  fxDraw = function (cx, cy, back) {
    fd0(cx, cy, back);
    const now = gameTime;
    for (const m of FXM) {
      if (m.kind !== 'anim' || !!m.back !== !!back) continue;
      const M = ASSET_MAN[m.key]; if (!M) continue;
      const k = (now - m.t0) / m.life, fx = m.follow && World.hero ? heroCX() : m.x, fy = m.follow && World.hero ? World.hero.y + World.hero.h : m.y;
      fxv2(m.key, k * M.n, fx - cx, fy - cy, m.flip);
    }
  };
}

// projectiles and swings
{
  const bolt0 = HITDRAW.bolt, boom0 = HITDRAW.boom, slash0 = HITDRAW.slash;
  HITDRAW.bolt = function (o, x, y, k) {
    if (o.ember || o.ice || !ASSET_MAN.fx_s_firebolt) return bolt0(o, x, y, k);
    if (Math.abs(o.vy || 0) > Math.abs(o.vx || 0) * 0.4) return bolt0(o, x, y, k); // steep shots keep the vector dart (sheet is horizontal)
    fxv2('fx_s_firebolt', o.t * 12 % 4, x, y, (o.vx || 1) < 0);
  };
  HITDRAW.boom = function (o, x, y, k) {
    const id = o.fxid || 'fireball';
    if ((id === 'fireball' || id === 'meteor' || id === 'w_volcano' || id === 'cinder') && ASSET_MAN.fx_s_fireball_boom) { fxv2('fx_s_fireball_boom', k * 8, x, y); return; }
    return boom0(o, x, y, k);
  };
  HITDRAW.slash = function (o, x, y, k) {
    const id = o.fxid || 'flameblade';
    if (!ASSET_MAN.fx_s_slash || /^(ice|frost)/.test(id)) return slash0(o, x, y, k);
    const d = o.dir || 1; fxv2('fx_s_slash', k * 5, x - d * 22, y, d < 0);
  };
}

// contact flash for fire / ice projectiles
{
  const imp0 = impactFx;
  impactFx = function (m, dir, crit, o) {
    const r = imp0(m, dir, crit, o);
    if (o && (o.draw === 'bolt' || o.draw === 'ball')) fxv2Play(o.el === 'ice' ? 'fx_s_icebolt_hit' : 'fx_s_firebolt_hit', m.x + m.w / 2 - dir * Math.min(14, m.w / 3), m.y + m.h * 0.45);
    else if (o && o.el === 'ice' && o.draw !== 'boom') fxv2Play('fx_s_icebolt_hit', m.x + m.w / 2 - dir * Math.min(14, m.w / 3), m.y + m.h * 0.45);
    return r;
  };
}

// swap the plain rings of blink / heatwave for their sheets
{
  const mk0 = fxMark;
  fxMark = function (kind, x, y, life, o = {}) {
    if (kind === 'ring' && o.id === 'blink' && ASSET_MAN.fx_s_blink_in) { const ice = isKael && isKael(); fxv2Play(ice ? 'fx_s_frostblink_in' : 'fx_s_blink_in', x, y + (World.hero ? World.hero.h / 2 : 30)); return; }
    if (kind === 'ring' && o.id === 'fireball' && o.r1 === 96 && ASSET_MAN.fx_s_heatwave) { fxv2Play('fx_s_heatwave', x, y); return; }
    return mk0(kind, x, y, life, o);
  };
}
// blink departure: a burst where the hero stood
if (typeof blinkMove === 'function') {
  const bm0 = blinkMove;
  blinkMove = function (...a) { const h = World.hero; if (h) fxv2Play(isKael() ? 'fx_s_frostblink_out' : 'fx_s_blink_out', heroCX(), h.y + h.h); return bm0(...a); };
}
// level up column
{
  const ge0 = gainExpW;
  gainExpW = function (n) {
    const lv0 = P.lv, r = ge0(n);
    if (P.lv > lv0 && World.hero) {
      fxv2Play('fx_levelup', heroCX(), World.hero.y + World.hero.h, { follow: 1 });
      // feedback #5: point at a new active skill the moment one opens up
      const fresh = Object.keys(SKILLS).filter(id => SKILLS[id].act && !SKILLS[id].wsk && !skillRank(id) && canLearn(id).ok);
      if (fresh.length) setTimeoutW(1.0, () => toast(`새 기술을 배울 수 있다: ${fresh.slice(0, 2).map(id => SKILLS[id].name).join(', ')} (${keyName('menu')} → 스킬 트리)`, '#ffa630'));
      if (typeof autoSave === 'function') autoSave(); // feedback #9
    }
    return r;
  };
}
