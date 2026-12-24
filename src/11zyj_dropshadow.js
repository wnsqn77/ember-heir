// ===================== 「그림자 먼저」 (2026-12-24, IDEAS 88차-5) =====================
// Where a great icicle (11zyb) or a chandelier (11zy3) is about to land, a flat square shadow lies on the floor first and widens in steps as it comes down.
// Pale corner marks keep it readable on dark floors. Drawing only: nothing about the fall itself changes.
const DSH = { icl: 112, ch: 168, h: 10 };
function dropFloor(c, y) { if (c.shF === undefined || c.shFor !== World.m) { let ty = Math.floor(y / TS); while (ty < World.h && !solidT(c.tx, ty)) ty++; c.shF = ty < World.h ? ty * TS : -1; c.shFor = World.m; } return c.shF; }
function dropShadows() { // [x, floor, width now, full width]
  const L = [];
  const add = (c, top, tall, full) => { const f = dropFloor(c, c.y + tall * 0.5); if (f < 0) return; const way = Math.max(1, f - top - tall), k = clamp((c.y - top) / way, 0, 1); L.push([c.x, f, Math.round(full * (0.35 + 0.65 * Math.floor(k * 6 + 0.01) / 6) / 8) * 8, full]); };
  if (iclMap === World.m) for (const c of icls) if (c.st === 'crack' || c.st === 'fall') add(c, c.y0, ICL.h, DSH.icl); else c.shF = undefined;
  if (chMap === World.m) for (const c of chans) if (c.st === 'fall') add(c, c.ty * TS, CH.h, DSH.ch); else c.shF = undefined;
  return L;
}
{
  const dh = drawHits; drawHits = function (cx, cy, back) {
    if (back && World.m) for (const [x, f, w, full] of dropShadows()) {
      const X = R2(x - cx), Y = R2(f - cy); if (X < -full || X > W + full || Y < 0 || Y > VIEW_H + 20) continue;
      ctx.fillStyle = 'rgba(13,10,20,0.6)'; ctx.fillRect(X - w / 2, Y - 2, w, DSH.h); ctx.fillRect(X - w / 2 + 8, Y + DSH.h - 2, w - 16, 4);
      ctx.fillStyle = '#fffaf0'; for (const s of [-1, 1]) { const ex = X + s * full / 2; ctx.fillRect(s < 0 ? ex : ex - 10, Y - 4, 10, 2); ctx.fillRect(s < 0 ? ex : ex - 2, Y - 10, 2, 8); }
    }
    return dh.apply(this, arguments);
  };
}
window.tShadow = () => dropShadows(); // tests only
