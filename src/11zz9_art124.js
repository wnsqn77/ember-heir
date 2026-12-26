// ===================== THE ART OF REQ-ART-124~132 AND FREE_20261226 (2026-12-27, assets/pipeline/art_124.py) =====================
// Drawing only, but for the small ember slime of the mines. What sits inside a file's own block (slabs, lids, sacks, hands, star) is swapped there.
for (const [p, k] of [['den_hole', 'den_hole'], ['drum_hole', 'drum_hole'], ['forest_gate', 'forest_gate'], ['star_scope', 'star_scope']]) if (ASSET_MAN[k]) defImgProp(p, k);
if (ASSET_MAN.plt_star) MAPS.starhall.pltAt = () => 'plt_star'; // steps of hardened starlight

// ---- 125 the walls of the rat den: whole, split, falling ----
function denWalls(cx, cy) {
  DEN.walls.forEach((w, i) => {
    const t = gameTime - (w.fell ?? -9), up = denUp(i); if (!up && !(t >= 0 && t < 0.35)) return; const x = R2((w.side > 0 ? w.x0 : w.x1 - 1) * TS - cx), y = R2(w.y0 * TS - cy), hh = (w.y1 - w.y0 + 1) * TS; if (x < -80 || x > W + 80) return;
    const k = !up ? 2 : w.need < 2 || DEN.n[i] > 0 ? 1 : 0; if (!up) { ctx.globalAlpha = qa(1 - t / 0.35); cellS('den_wall', 2, x, y + hh - 128 + t * 60, 2); ctx.globalAlpha = 1; } else ctx.drawImage(IMG.den_wall, k * 32, 64 - hh / 2, 32, hh / 2, x, y, 64, hh);
  });
}

// ---- 132 the third blow frees the star: it rises and is gone ----
if (ASSET_MAN.fallen_star) {
  let got = null; const fb = fstBlow; fstBlow = function (s) { const r = fb.apply(this, arguments); if (!FST.S) got = { x: s.x, y: s.y - 30 + s.z, t: gameTime }; return r; };
  const ld = World.load; World.load = function () { got = null; return ld.apply(this, arguments); };
  const dh = drawHits; drawHits = function (cx, cy, back) { if (!back && got) { const t = gameTime - got.t; if (t < 0 || t > 0.9) got = null; else { ctx.globalAlpha = qa(Math.min(1, (0.9 - t) * 3)); cellS('fallen_star', 3, got.x - cx - 26, got.y - cy - 26 - t * 90, 2); ctx.globalAlpha = 1; } } return dh.apply(this, arguments); };
}

// ---- what came unasked: sparks when a good part of the life comes back (potion, rest, prayer) ----
if (ASSET_MAN.heal_spark) {
  let was = null, t0 = -9; const ld = World.load; World.load = function () { was = null; return ld.apply(this, arguments); };
  const up = World.update; World.update = function () { const r = up.apply(this, arguments); if (this.hero && P && P.hp > 0) { if (was != null && P.hp - was > stats().hp * 0.12 && gameTime - t0 > 0.6) t0 = gameTime; was = P.hp; } return r; };
  const dh = drawHits; drawHits = function (cx, cy, back) { const k = (gameTime - t0) / 0.75, h = World.hero, m = ASSET_MAN.heal_spark; if (!back && h && k >= 0 && k < 1) cellS('heal_spark', Math.floor(k * 5), heroCX() - cx - m.fw, h.y + h.h - cy - m.fh * 2 + 6, 2); return dh.apply(this, arguments); };
}

// ---- and a small foe for the mines: hops, lands flat, and burns who touches it ----
const EMS = { mines1: [[22, 23], [57, 23], [66, 43]], mines2: [[25, 25], [92, 25], [115, 16]] };
if (ASSET_MAN.g2_emberslime) {
  ENEMIES.emberslime = { name: '잿불 슬라임', art: 'slime', pal: 'slime_l', ai: 'hop', hp: 120, atk: 18, def: 6, spd: 70, exp: 15, gold: 9, fire: 0.3, burnTouch: 1, drop: [['ore', 0.08], ['potion', 0.04]],
    sp: Object.assign(stillSp('g2_emberslime', 2, m => ['g2_emberslime', !m.alive ? 3 : !m.onGround ? (m.vy < 0 ? 2 : 1) : m.hurtT > 0 || m.t % 1.2 < 0.15 ? 3 : 0]), { box: newLookBox('slime') }) };
  const ld = World.load; World.load = function () { const r = ld.apply(this, arguments), L = EMS[this.id]; if (!L || !this.m || this.arena || this.fight || P.young || P.tale) return r; for (const [x, y] of L) if ('#='.includes(this.tileAt(x, y)) && this.tileAt(x, y - 1) === '.') { packRoom(); const m = spawnMon('emberslime', x * TS + 16, y * TS); m.packed = 1; } return r; };
}
window.tArt124 = { ems: EMS, heal: () => World.hero }; // tests only
// the big blue doorway ('gate') was made of plain boxes: until its own picture comes (REQ-ART-160, no. 3) it is the drawn arch, ice in the cold lands and stone elsewhere
if (ASSET_MAN.ex_arch_ice && ASSET_MAN.ex_arch_stone) PROP.gate = { outline: false, w: 38, h: 48, get img() { const th = World.m && World.m.theme; return ['ice', 'snow', 'throne', 'lair'].includes(th) ? 'ex_arch_ice' : th === 'forest' || th === 'ashwood' ? 'ex_arch_wood' : 'ex_arch_stone'; } };
for (const [p, k] of [['barrel', 'town_barrel'], ['crate', 'town_crate']]) if (ASSET_MAN[k]) defImgProp(p, k); // the last box-drawn ones that already had a picture
// inside a house: the timber wall of the inn (town_house_b, window filled in) in place of a flat purple one, and darkness outside the room
{ const gt = groundTile; groundTile = function (th, mask, v, depth = 1) {
    if (th !== 'room' || mask & 1) return gt.apply(this, arguments);
    const k = 'grm' + (mask & 6); if (tileCache[k]) return tileCache[k]; const c = mk(16, 16 + TOV), g = c.getContext('2d');
    g.fillStyle = '#0d0a14'; g.fillRect(0, TOV, 16, 16); for (const [bit, x] of [[2, 0], [4, 12]]) if (mask & bit) { g.fillStyle = '#4a2e22'; g.fillRect(x, TOV, 4, 16); g.fillStyle = '#2a1a18'; g.fillRect(bit === 2 ? 3 : 12, TOV, 1, 16); }
    return tileCache[k] = c; };
  const bg = drawBG; drawBG = function (m, cx, cy) { bg.apply(this, arguments); const im = m.bg === 'room' && recolor('room_wall', 'dark'); if (!im) return;
    const w = im.width * 2, h = im.height * 2, y0 = (World.h - 1) * TS - cy; for (let y = R2(y0) - h; y > -h; y -= h) for (let x = -R2(cx % w) - w; x < W; x += w) ctx.drawImage(im, x, y, w, h); }; }
