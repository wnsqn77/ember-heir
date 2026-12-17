const lightCv = mk(W, H), lctx = lightCv.getContext('2d');
function drawLighting(dark, lights, col = '6,4,14') {
  lctx.globalCompositeOperation = 'source-over';
  lctx.clearRect(0, 0, W, H);
  lctx.fillStyle = `rgba(${col},${dark})`; lctx.fillRect(0, 0, W, H);
  lctx.globalCompositeOperation = 'destination-out';
  for (const [x, y, L] of lights) {
    const r = L.r * (1 + Math.sin(gameTime * 7 + x) * 0.03);
    const g = lctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.5, 'rgba(0,0,0,0.75)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    lctx.fillStyle = g; lctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  ctx.drawImage(lightCv, 0, 0);
  ctx.globalCompositeOperation = 'lighter';
  for (const [x, y, L] of lights) { const r = L.r * 0.7; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, L.col + '0.22)'); g.addColorStop(1, L.col + '0)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); }
  ctx.globalCompositeOperation = 'source-over';
}
