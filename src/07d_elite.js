// ---------- Field elites ----------
// On a map visit, one ordinary monster may come back as an elite with one affix.
// Elites have more HP, one changed trait, triple rewards and a better drop, and they do not respawn.
const ELITE_CHANCE = 0.5; // 2026-12-18 harder (was 0.35)
const ELITE_AFF = {
  gale:  { name: '질풍', col: '#8ad0ff', hp: 2.2, spd: 1.6, desc: '빠르다' },
  iron:  { name: '강철', col: '#d4cede', hp: 3.2, def: 1.6, kb: 0.25, desc: '단단하다' },
  fury:  { name: '광폭', col: '#ff5a3a', hp: 2.2, atk: 1.45, desc: '아프다' },
  regen: { name: '재생', col: '#7ad860', hp: 2.6, regen: 0.04, desc: '회복한다' },
};
function makeElite(m, aff) {
  const a = ELITE_AFF[aff]; if (!a || m.boss) return m;
  const d = m.d;
  m.d = Object.assign({}, d, {
    name: '정예 ' + d.name, hp: Math.round(d.hp * a.hp), atk: Math.round(d.atk * (a.atk || 1)), def: Math.round((d.def || 0) * (a.def || 1) + (a.def ? 2 : 0)),
    spd: d.spd * (a.spd || 1), exp: d.exp * 3, gold: d.gold * 3, aggro: (d.aggro || 180) * 1.25,
  });
  m.hp = m.max = m.d.hp; m.elite = aff; m.respawn = false; m.lastHitT = 0;
  return m;
}
// called once per map load with the freshly spawned monsters
function rollElites(list, hero) {
  if (World.arena || !list.length || P.lv < 2 || World.id === 'plains') return; // feedback #8: no elites in the first field
  if (Math.random() >= ELITE_CHANCE) return;
  const far = list.filter(m => !m.boss && m.alive && Math.abs(m.x - hero.x) > 320);
  if (!far.length) return;
  const keys = Object.keys(ELITE_AFF);
  makeElite(far[Math.floor(Math.random() * far.length)], keys[Math.floor(Math.random() * keys.length)]);
}
function eliteUpdate(m, dt) {
  if (!m.elite || !m.alive) return;
  const a = ELITE_AFF[m.elite];
  m.lastHitT = m.hurtT > 0 ? 0 : (m.lastHitT || 0) + dt;
  if (a && a.regen && m.lastHitT > 2 && m.hp < m.max) { m.regAcc = (m.regAcc || 0) + m.max * a.regen * dt; if (m.regAcc >= 1) { const v = Math.floor(m.regAcc); m.regAcc -= v; m.hp = Math.min(m.max, m.hp + v); } }
  // affix specks rising off the body (square, palette colour, no glow)
  if (Math.random() < dt * 10) emit(m.x + rnd(0, m.w), m.y + m.h * rnd(0.2, 0.9), 1, { cols: [a ? a.col : UI.accent, '#fffaf0'], ang: -Math.PI / 2, spread: 0.2, smin: 20, smax: 50, grav: 0, size: 4, lmax: 0.5, layer: 1 });
}
function eliteReward(m) {
  if (!m.elite || m.noReward) return;
  const x = m.x + m.w / 2, y = m.y + m.h / 2;
  // one extra roll on the monster's own drop table at triple chance, else a potion
  let got = false;
  for (const [id, ch] of (m.d.drop || [])) if (!got && Math.random() < Math.min(0.6, ch * 3)) { dropItem(x, y, id); got = true; }
  if (!got) dropItem(x, y, P.lv >= 12 ? 'hipotion' : 'potion');
  P.kills.elite = (P.kills.elite || 0) + 1;
  if (!World.arena) toast(`${m.d.name} 처치!`, UI.accent);
}
// marker over an elite: affix tag (accent-framed ink plate) + always-visible HP bar
function drawEliteMark(m, cx, cy) {
  if (!m.elite || !m.alive || m.spawnT > 0) return;
  const a = ELITE_AFF[m.elite], col = a ? a.col : UI.accent;
  const bx = Math.round(m.x + m.w / 2 - cx), top = Math.round(m.y - cy);
  const bw = Math.max(44, Math.round(m.w / 2) * 2);
  bar(bx - bw / 2, top - 10, bw, 4, m.hp, m.max, '#e8504a');
  const h = World.hero, near = h && Math.abs(heroCX() - (m.x + m.w / 2)) < 260;
  const label = near ? (a ? a.name : '정예') : '';
  setFont(20); const tw = label ? Math.ceil(ctx.measureText(label).width) : 0;
  const pw = 12 + (label ? tw + 8 : 0), ph = 24, px = bx - Math.round(pw / 2), py = top - 40;
  ctx.fillStyle = UI.ink; ctx.fillRect(px, py, pw, ph);
  ctx.fillStyle = UI.accent; ctx.fillRect(px, py, pw, 2); ctx.fillRect(px, py + ph - 2, pw, 2); ctx.fillRect(px, py, 2, ph); ctx.fillRect(px + pw - 2, py, 2, ph);
  // affix pip
  ctx.fillStyle = col; ctx.fillRect(px + 4, py + 8, 6, 8);
  if (label) txt(label, px + 14, py + 2, col, 20, 'left', false);
}
// 1-art-pixel outline in the affix colour, drawn under the sprite (4 offset silhouettes; hard edge, no glow)
const eliteSilCache = new Map();
function eliteOutline(m, img, x, y, w, h, flip) {
  if (!m.elite || !m.alive || m.boss) return;
  const col = (ELITE_AFF[m.elite] || {}).col || UI.accent;
  let byCol = eliteSilCache.get(img); if (!byCol) { byCol = {}; eliteSilCache.set(img, byCol); }
  const sil = byCol[col] || (byCol[col] = silhouette(img, col));
  const a = ctx.globalAlpha;
  for (const [ox, oy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) {
    ctx.save(); ctx.translate(R2(x) + ox + (flip ? w : 0), R2(y) + oy); if (flip) ctx.scale(-1, 1); ctx.globalAlpha = a; ctx.drawImage(sil, 0, 0, w, h); ctx.restore();
  }
}
