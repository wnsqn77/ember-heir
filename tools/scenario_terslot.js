// the terrain picture slots: a numbered dummy picture must land in the right places; no picture = old tiles
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  await t.wait(500); await D(() => localStorage.clear()); await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => {
    const mk2 = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); return c; };
    const cols = ['#c63a34', '#ef6a3a', '#30502e', '#52783a', '#4a7eb6', '#2e5284'];
    window.TERIMG.ter_plains = mk2(160, 104, g => { for (let r = 0; r < 6; r++) for (let c = 0; c < 10; c++) { g.fillStyle = cols[r]; g.fillRect(c * 16, 8 + r * 16, 16, 16); g.fillStyle = c < 2 ? '#fffaf0' : c > 7 ? '#ffe070' : '#0d0a14'; g.fillRect(c * 16 + (c > 7 ? 12 : 1), 10 + r * 16, 3, 12); } g.fillStyle = '#8cae52'; for (let x = 0; x < 160; x += 4) g.fillRect(x, 2, 2, 6); });
    window.TERIMG.plt_plains = mk2(96, 24, g => { g.fillStyle = '#94663e'; g.fillRect(0, 0, 96, 14); g.fillStyle = '#c63a34'; g.fillRect(0, 0, 6, 22); g.fillRect(90, 0, 6, 22); });
    window.TERIMG.leg_plains = mk2(16, 32, g => { g.fillStyle = '#4a2e22'; g.fillRect(6, 0, 4, 32); });
    const W = __dbg.World; W.hero = null; W.load('plains', 'L'); W.hero.x = 52 * 32; W.hero.y = 200; W.hero.inv = 99;
  });
  await t.wait(1200); await t.shot('slot');
};
