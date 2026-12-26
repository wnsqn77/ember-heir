// ===================== 주인공과 마을 사람 크기 · 배경과 어울리는 색 · 몸짓 (2026-12-23 사용자: 「너무 커졌는데 중간이 없노; 배경에 비해 너무 이질적이야 모션도 별로고」) =====================
// Size: 104 px on screen was "too small", 180 "too large", so the heroes are 48 art dots = 144 px (hero_match.py). Townsfolk go down by the same 0.8, feet in place.
// Colour: every body takes a little of the colour of the place it stands in, so the figures stop looking pasted on.
// Motion: running bobs with the stride and keeps time with the ground, casting leans back, lunges and settles. Drawing only: hit boxes, speeds and numbers are untouched.
const FOLK_K = 0.8;
const MOOD = { forest: ['#4a2e22', 0.13], ashwood: ['#342a48', 0.13], plains: ['#6e6284', 0.10], town: ['#6e6284', 0.09], cave: ['#342a48', 0.13], ice: ['#2e5284', 0.10], snow: ['#2e5284', 0.10], temple: ['#342a48', 0.12], throne: ['#2e5284', 0.12], lair: ['#5a1424', 0.12], room: ['#4a2e22', 0.09] };
const moodName = () => (World.m && MOOD[World.m.theme] ? World.m.theme : '');
function moodPaint(c, name) { const t = MOOD[name]; if (!t) return c; const g = c.getContext('2d'); g.save(); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = t[1]; g.fillStyle = t[0]; g.fillRect(0, 0, c.width, c.height); g.restore(); return c; }
// a smaller copy in the same cells, feet kept: each new dot takes the commonest colour of the dots it covers (dark outline dots count less, so lines stay thin)
function folkKey(key, mode, f) {
  const mood = moodName(), nk = key + '~' + (mode || '') + '~' + f + '~' + mood; if (ASSET_MAN[nk]) return nk;
  const m = ASSET_MAN[key], src = recolor(key, mode); if (!m || !src || !src.width) return null;
  if (f === 1) { // already the right size: only the darkest line colour changes
    const c = mk(m.fw * m.n, m.fh), g = c.getContext('2d'); g.drawImage(src, 0, 0); const d = g.getImageData(0, 0, c.width, c.height), p = d.data; for (let i = 0; i < p.length; i += 4) { p[i + 3] = p[i + 3] < 128 ? 0 : 255; if (p[i] === 13 && p[i + 1] === 10 && p[i + 2] === 20) { p[i] = 30; p[i + 1] = 24; p[i + 2] = 48; } }
    g.putImageData(d, 0, 0); IMG[nk] = moodPaint(c, mood); ASSET_MAN[nk] = Object.assign({}, m); return nk;
  }
  const c = mk(m.fw * m.n, m.fh), g = c.getContext('2d'), t = mk(src.width, src.height), tg = t.getContext('2d'); tg.drawImage(src, 0, 0);
  const p = tg.getImageData(0, 0, t.width, t.height).data, out = g.createImageData(c.width, c.height), q = out.data, bb = animBBox(key), foot = bb.y + bb.h, W1 = t.width;
  for (let i = 0; i < m.n; i++) for (let y = 0; y < m.fh; y++) for (let x = 0; x < m.fw; x++) {
    const x0 = m.fw / 2 + (x - m.fw / 2) / f, x1 = x0 + 1 / f, y0 = foot + (y - foot) / f, y1 = y0 + 1 / f, w = new Map(); let on = 0, all = 0;
    for (let sy = Math.floor(y0); sy < y1; sy++) for (let sx = Math.floor(x0); sx < x1; sx++) {
      const a = (Math.min(sx + 1, x1) - Math.max(sx, x0)) * (Math.min(sy + 1, y1) - Math.max(sy, y0)); all += a; if (sx < 0 || sy < 0 || sx >= m.fw || sy >= m.fh) continue;
      const k = (sy * W1 + i * m.fw + sx) * 4; if (p[k + 3] < 128) continue; on += a; const v = (p[k] << 16) | (p[k + 1] << 8) | p[k + 2], dark = p[k] + p[k + 1] + p[k + 2] < 70 ? 0.7 : 1; w.set(v, (w.get(v) || 0) + a * dark);
    }
    if (on < all * 0.5) continue; let best = 0, bw = -1; for (const [v, a] of w) if (a > bw) { bw = a; best = v; }
    const k = (y * c.width + i * m.fw + x) * 4; if (best === 0x0d0a14) best = 0x1e1830; q[k] = best >> 16; q[k + 1] = (best >> 8) & 255; q[k + 2] = best & 255; q[k + 3] = 255;
  }
  g.putImageData(out, 0, 0); IMG[nk] = moodPaint(c, mood); ASSET_MAN[nk] = Object.assign({}, m); return nk;
}
{
  folkDraw = function (e, cx, cy, L) { // called from drawNPC itself, so the poses added around it (hammering, crouching) still come first
    const move = Math.abs(e.vx || 0) > 5, key = npcAnimKey(e.look, move), own = L.fit, small = own || /^pl_/.test(key), k2 = ASSET_MAN[key] && folkKey(key, L.mode, own ? 1 : Math.round(FOLK_K * (L.scale || 2) * 50) / 100); if (!k2) return false;
    const s = ASSET_MAN[key].hd ? 1 : L.ds || (small ? BODY_K : 2), fi = L.still && key === L.still ? 0 : Math.floor((e.t || 0) * (small && !move ? (own ? 1.6 : 2.5) : 7)), bb = animBBox(k2), foot = Math.max(0, ASSET_MAN[k2].fh - (bb.y + bb.h));
    if (!e.noShadow) { const sw = Math.max(8, Math.round(bb.w * s * 0.6)); ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(R2(e.x - cx - sw / 2), R2(e.y - cy - 2), sw, 3); }
    drawAnim(k2, fi, e.x - cx, e.y - cy, { scale: s, flip: L.fl ? e.face > 0 : e.face < 0, oy: foot }); return true;
  };
  const nh = npcHeight; npcHeight = function (e) { const L = NPC_LOOK[e.look]; return !L ? nh(e) : L.hero ? 74 : L.fit ? Math.round(nh(e)) : Math.round(nh(e) * FOLK_K); };
  // the hero sheets, once per place
  const hs = heroSheet, moods = {}; heroSheet = function (look) { const sh = hs(look), md = moodName(); if (!sh || !md || sh.height < 96) return sh; const k = look + '~' + md; if (moods[k] && moods[k].of === sh) return moods[k]; const c = mk(sh.width, sh.height); c.getContext('2d').drawImage(sh, 0, 0); moodPaint(c, md); c.of = sh; c.facesLeft = sh.facesLeft; return moods[k] = c; };
  // running: the picture follows the ground covered (Rian short quick steps, Kael long calm ones), and rises between steps
  const STRIDE = { hero: 27, kael: 34 }, BOB = { hero: [3, 0, 1.5, 3, 0, 1.5], kael: [1, 0, 1.5, 0, 1.5, 1] }, hf = heroFrame;
  const kin = h => /^kael/.test(h.lookNow || '') ? 'kael' : 'hero';
  heroFrame = function (h) { const f = hf(h); return f >= 4 && f <= 9 && h.runD != null ? 4 + Math.floor(h.runD / STRIDE[kin(h)]) % 6 : f; };
  const dh = drawHeroSprite; drawHeroSprite = function (h, cx, cy, look, o = {}) {
    if (o.frame != null || h.dead) return dh(h, cx, cy, look, o);
    h.lookNow = look; if (h.lastX != null && h.onGround && Math.abs(h.x - h.lastX) < 40) h.runD = (h.runD || 0) + Math.abs(h.x - h.lastX); h.lastX = h.x;
    if (Math.abs(h.vx || 0) <= 20) h.runD = 0;
    const f = heroFrame(h); let dx = 0, dy = 0;
    if (f >= 4 && f <= 9) dy = BOB[kin(h)][f - 4];
    else if (f === 25) dx = -3; else if (f === 12) dx = h.castT > 0.26 ? -4.5 : h.castT > 0.2 ? -1.5 : h.castT > 0.05 ? 3 : 1.5; else if (f === 13) dx = 4.5; else if (f === 14) dx = h.castT > 0.05 ? 3 : 1.5;
    return dh(h, cx - dx * (h.face || 1), cy + dy, look, o);
  };
}
window.tFit = { npc: (e, x, y) => drawNPC(e, x, y), look: NPC_LOOK, folk: l => npcHeight({ look: l }), sheet: k => heroSheet(k) }; // test hook
