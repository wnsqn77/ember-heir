// ===================== One hand (2026-12-27 user: 「그림체를 좀 비슷하게」, 「한 사람이 만든 것처럼」) =====================
// The foes and people come from several deliveries. Measured on screen, their colours already agree (32-colour palette); what gave them
// away were the edges: some have a full dark outline, some half of one, some none. This closes the outline of every foe and person at load
// time: where the picture ends in a pixel that is not dark, the empty pixel beside it becomes the outline colour. The foes'
// black outline takes the dark purple (#1e1830) that the heroes and townspeople have. Nothing inside a figure changes. Four very blue foes are calmed a little. The dot size (1 / 1.5 / 2 times)
// can only be fixed by new pictures: REQ-ART-164~166, and the common rule 「그림체 기준」 at the top of handoff/gemini/requests.md.
const ONEHAND = { who: /^(g2_|gm_|pl_m_|pl_b_|pl_n_|fk_|npc_)/, not: /_howl$|_sleep$|^g2_gloom/, calm: { g2_tombwisp: 0.35, g2_tombwisp_act: 0.35, g2_frostslime: 0.35, g2_frostslime_act: 0.35, pl_m_icewisp: 0.3 }, n: 0 };
function closeOutline(c, fw, fh, key) { // works cell by cell, so that no outline runs over into the next frame
  qScratch.width = c.width; qScratch.height = c.height; qg.drawImage(c, 0, 0); const d = qg.getImageData(0, 0, c.width, c.height), p = d.data, W0 = c.width, H0 = c.height, add = [], own = [];
  if (key && !bboxCache[key]) { // hitboxes and feet are measured on the picture as it was drawn, without the new line
    let x0 = fw, y0 = fh, x1 = -1, y1 = -1; for (let y = 0; y < Math.min(fh, H0); y++) for (let x = 0; x < Math.min(fw, W0); x++) if (p[(y * W0 + x) * 4 + 3] > 40) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    if (x1 >= x0) bboxCache[key] = { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
  }
  for (let y = 0; y < H0; y++) for (let x = 0; x < W0; x++) {
    const i = (y * W0 + x) * 4, solid = p[i + 3] >= 128; let lit = 0; if (solid && Math.max(p[i], p[i + 1], p[i + 2]) > 24) continue;
    for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      const X = x + a, Y = y + b; if (X < 0 || Y < 0 || X >= W0 || Y >= H0 || Math.floor(X / fw) !== Math.floor(x / fw) || Math.floor(Y / fh) !== Math.floor(y / fh)) continue;
      const j = (Y * W0 + X) * 4; if (solid) { if (p[j + 3] < 128) { own.push(i); break; } } else if (p[j + 3] >= 128 && Math.max(p[j], p[j + 1], p[j + 2]) > 72) { lit = 1; break; }
    }
    if (lit) add.push(i);
  }
  for (const L of [own, add]) for (const i of L) { p[i] = 30; p[i + 1] = 24; p[i + 2] = 48; p[i + 3] = 255; } // #1e1830, the line round Rian, Kael and the townspeople
  if (add.length + own.length) { qg.putImageData(d, 0, 0); const cg = c.getContext('2d'); cg.clearRect(0, 0, W0, H0); cg.drawImage(qScratch, 0, 0); } return add.length + own.length;
}
{
  const pa = paletteAssets; paletteAssets = function () {
    const r = pa.apply(this, arguments);
    for (const k in ONEHAND.calm) if (IMG[k] && IMG[k].getContext) quantizeCanvas(IMG[k], { mute: ONEHAND.calm[k] });
    for (const k in IMG) { const A = ASSET_MAN[k], c = IMG[k]; if (!A || !c || !c.getContext || !ONEHAND.who.test(k) || ONEHAND.not.test(k)) continue; if (closeOutline(c, A.fw || c.width, A.fh || c.height, k)) ONEHAND.n++; }
    return r;
  };
}
