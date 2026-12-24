// ===================== SKILL ART (2026-12-24, REQ-ART-044~050, assets/pipeline/skill_044.py) =====================
// Pictures in place of the shapes drawn in code. Hits, damage, timing and sizes of the hit boxes stay as they were.
if (ASSET_MAN.skicons2) {
  const IDS = ['firebolt', 'mana', 'ignite', 'focus', 'fireball', 'flamewall', 'absorb', 'surge', 'flarecut', 'blink', 'heatwave', 'updraft', 'cinder', 'tether', 'kindling',
    'scorch', 'amp', 'storm', 'hotspot', 'meteor', 'overload', 'sunfall', 'spirit', 'pact', 'golem', 'feather', 'legion', 'bond', 'descent',
    'flameblade', 'ashguard', 'breath', 'counter', 'dance', 'scales', 'release', 'spikes', 'ashfall', 'magma', 'earthheart', 'quake', 'obsidian', 'volcano'];
  const si = skillIcon, made = {};
  skillIcon = function (id) {
    const i = IDS.indexOf(id); if (i < 0 || !IMG.skicons2) return si.apply(this, arguments); if (made[id]) return made[id];
    const c = mk(17, 17); c.getContext('2d').drawImage(IMG.skicons2, i * 17, 0, 17, 17, 0, 0, 17, 17); return made[id] = c;
  };
}
if (ASSET_MAN.sk_golem) {
  Object.assign(FXV2, { sk_storm: [12, 24, 70], sk_legion: [9, 28, 76], sk_revive: [6, 30, 70, BODY_K], sk_dance: [16, 38, 28], sk_counter: [12, 30, 30], sk_spike: [11, 17, 46], sk_quake: [11, 56, 14], sk_volcano: [6, 42, 79], sk_hot: [10, 28, 20], sk_armor: [12, 25, 60, BODY_K], sk_obsid: [6, 23, 61, BODY_K], sk_ash: [6, 32, 30] });
  // a mark that plays a sheet over a life of its own (fxv2Play keeps the sheet's own speed)
  const play = (key, x, y, life, o = {}) => fxMark('anim', x, y, life, Object.assign({ key }, o));
  const fire = () => World.hero && !isKael();
  const wrap = (id, f) => { const a = A[id]; if (a) A[id] = function (...q) { const n0 = World.hits.length, r = a.apply(this, q); f(q[0], n0); return r; }; };

  // stone fangs, ground marks and crossed cuts
  const fm = fxMark;
  fxMark = function (kind, x, y, life, o = {}) {
    if (kind === 'rockspike') return play('sk_spike', x, y + 2, life + 0.12);
    if (kind === 'rune' && (o.id === 'scorch' || o.id === 'w_lava' || !o.id)) return play('sk_hot', x, y, life + 0.12, { back: true });
    if (kind === 'xslash') return play('sk_dance', x, y, life + 0.05, { flip: (o.flip || World.hero && World.hero.face < 0) });
    return fm.apply(this, arguments);
  };
  wrap('storm', () => play('sk_storm', heroCX(), World.hero.y + World.hero.h, 0.8, { back: true, loop: 1 }));
  wrap('spirit', () => play('sk_legion', heroCX(), World.hero.y + World.hero.h, 0.4, { back: true }));
  wrap('counter', () => fxv2Play('sk_counter', heroCX(), World.hero.y + 32));
  wrap('quake', () => play('sk_quake', heroCX(), World.hero.y + World.hero.h, 0.45));
  wrap('volcano', () => { const h = World.hero; play('sk_volcano', heroCX(), h.y + h.h, 1.1, { back: true }); play('sk_ash', heroCX(), h.y - 70, 1.3, { back: true }); });
  wrap('breath', () => { World.hero.breathFx = gameTime; });
  wrap('flarecut', (r, n0) => { World.hero.whipFx = gameTime; for (let i = n0; i < World.hits.length; i++) World.hits[i].draw = 'none'; });
  {
    const t0 = A.tether;
    A.tether = function (r) { const x0 = heroCX(), y0 = World.hero.y + 30, n0 = World.hits.length, was = World.mons.map(m => [m, m.x]), q = t0.apply(this, arguments), o = World.hits[n0]; if (o && World.hits.length > n0) { const m = was.find(([m]) => Math.abs(m.x + m.w / 2 - o.x) < 2); World.hero.chainFx = { t: gameTime, x0, y0, x1: m ? m[1] + m[0].w / 2 : o.x, y1: o.y }; } return q; };
  }
  HITDRAW.cone = () => {};
  HITDRAW.lavapool = function (o, x, y) {
    if (o.life - o.t < 1 && Math.floor(o.t * 8) % 2) return; const im = IMG.sk_pool, w = R2(o.w), fr = Math.floor(o.t * 6) % 4, X = R2(x - w / 2), Y = R2(y + o.h / 2) - 12;
    for (let i = 0; i < w; i += 128) { const c = Math.min(128, w - i); ctx.drawImage(im, fr * 64, 0, c / 2, 12, X + i, Y, c, 24); }
    if (Math.random() < 0.25) emit(o.x + rnd(-w / 2, w / 2), o.y + o.h / 2 - 8, 1, { cols: ['#fffaf0', '#ffe070', '#ef6a3a'], ang: -Math.PI / 2, spread: 0.3, smin: 20, smax: 75, grav: 200, size: 2, lmax: 0.4, layer: 1 });
  };
  // a column of fire: rises, stands, thins (the hit keeps its name for everything else that looks at it)
  HIT_BACK.skpillar = 1;
  HITDRAW.skpillar = (o, x, y) => { const t = (o.t - (o.delay || 0)) / o.life; if (t < 0 || t > 1) return; const fi = t < 0.18 ? 0 : t < 0.7 ? 1 : 4, hh = Math.min(o.h * 1.25, 230), k = hh / 74; ctx.drawImage(IMG.sk_release, fi * 60 + 8, 30, 44, 78, R2(x - 22 * k * 0.8), R2(y + o.h / 2 - 78 * k) + 4, R2(44 * k * 0.8), R2(78 * k)); };
  { const dh = drawHits; drawHits = function () { const L = World.hits.filter(o => o.draw === 'pillar'); for (const o of L) o.draw = 'skpillar'; try { return dh.apply(this, arguments); } finally { for (const o of L) o.draw = 'pillar'; } }; }
  // the wall of fire stands round the hero: flames that circle, the far ones behind
  drawWallAura = function (cx, cy, back) {
    const h = World.hero, b = h && h.buffs.wall; if (!b || h.dead || (b.t < 2 && Math.floor(gameTime * 8) % 2)) return;
    if (b.ice) { // Kael's frost armour: ice shards circle him, never fire
      for (let i = 0; i < 6; i++) { const a = gameTime * 1.6 + i * Math.PI / 3; if ((Math.sin(a) > 0) === !!back) continue; ctx.drawImage(IMG.fx_m_ice_shard, R2(heroCX() - cx + Math.cos(a) * 44) - 5, R2(h.y + h.h / 2 - cy + Math.sin(a) * 12) - 15 + (i % 2) * 8); }
      return;
    }
    for (let i = 0; i < 4; i++) { const a = gameTime * 2 + i * Math.PI / 2; if ((Math.sin(a) > 0) === !!back) continue; dvCell('sk_wall', 2 + (Math.floor(gameTime * 10) + i) % 3, R2(heroCX() - cx + Math.cos(a) * 44) - 14, R2(h.y + h.h - cy + Math.sin(a) * 8) - 46, 28, 48, 1); }
  };
  const fd = fxDraw;
  fxDraw = function (cx, cy, back) {
    fd.apply(this, arguments); const h = World.hero; if (!h || h.dead) return; const now = gameTime, X = heroCX() - cx, d = h.face, fl = d < 0;
    if (back) {
      if (fire() && h.heat >= 100) drawAnim('sk_aura', now * 9, X, h.y + h.h - cy + 6, { scale: BODY_K }); // the ultimate is ready
      if (h.breathFx && now - h.breathFx < 0.95) drawAnim('sk_breath', now * 14, X + d * 128, h.y + 30 - cy + 48, { scale: 2, flip: fl });
      return;
    }
    const w = now - (h.whipFx ?? -9); if (w < 0.26) drawAnim('sk_whip', Math.min(3, w / 0.065), X + d * 66, h.y + 32 - cy + 24, { scale: 2, flip: fl });
    const c = h.chainFx; if (c && now - c.t < 0.3) {
      const k = Math.min(1, (now - c.t) / 0.08), dir = Math.sign(c.x1 - c.x0) || 1, x1 = c.x0 + (c.x1 - c.x0) * k, y = R2((c.y0 + (c.y1 - c.y0) * 0) - cy);
      for (let x = c.x0 + dir * 20, i = 0; (x1 - x) * dir > 10; x += dir * 30, i++) dvCell('sk_chain', i % 2, R2(x - cx) - 20, y - 10, 20, 10); dvCell('sk_hook', 0, R2(x1 - cx) - 20, y - 20, 20, 20, 2, dir < 0);
    }
  };
  // summons
  const da = drawAllies;
  drawAllies = function (cx, cy) {
    const all = World.allies; if (!all) return da.apply(this, arguments); const mine = all.filter(a => a.kind === 'spirit' || a.kind === 'golem');
    if (!mine.length) return da.apply(this, arguments);
    World.allies = all.filter(a => !mine.includes(a)); try { da.apply(this, arguments); } finally { World.allies = all; }
    for (const a of mine) {
      if (a.life < 1.5 && Math.floor(gameTime * 8) % 2) continue;
      if (a.kind === 'spirit') { const shot = a.lastShot !== undefined && gameTime - a.lastShot < 0.25; drawAnim('sk_spirit', shot ? 4 + Math.floor((gameTime - a.lastShot) / 0.13) : Math.floor(a.t * 7 + a.slot) % 4, a.x - cx, a.y - cy + 18, { scale: BODY_K, flip: World.hero.face < 0 }); continue; }
      const wind = a.st === 'wind', fi = wind ? (a.wT > 0.17 ? 6 : 7) : a.slamT > 0 ? 8 : Math.abs(a.vx) > 5 ? 2 + Math.floor(a.t * 8) % 4 : Math.floor(a.t * 2) % 2;
      const bx = a.x + a.w / 2 - cx + (wind ? (Math.floor(gameTime * 30) % 2 ? 1 : -1) : 0), by = a.y + a.h - cy + 2, top = R2(by - 56 * BODY_K);
      if (a.hitT > 0) { const fr = whiteOf(animFrame('sk_golem', fi)), w = 64 * BODY_K, hh = 56 * BODY_K; ctx.save(); ctx.translate(R2(bx - w / 2) + (a.face < 0 ? w : 0), R2(by - hh)); ctx.scale(a.face < 0 ? -1 : 1, 1); ctx.drawImage(fr, 0, 0, w, hh); ctx.restore(); }
      else drawAnim('sk_golem', fi, bx, by, { scale: BODY_K, flip: a.face < 0 });
      const bw = 36, f = clamp(a.life / a.max, 0, 1); ctx.fillStyle = UI.ink; ctx.fillRect(R2(bx - bw / 2 - 2), top - 10, bw + 4, 6); ctx.fillStyle = '#8cae52'; ctx.fillRect(R2(bx - bw / 2), top - 8, R2(bw * f), 2);
    }
  };
  const sh = sumHit; sumHit = function (o) { const s = o && o.draw === 'bolt' && (World.allies || []).find(a => a.kind === 'spirit' && a.x === o.x && a.y === o.y); if (s) s.lastShot = gameTime; return sh.apply(this, arguments); };
  // rising from the feather; armour that shows when it takes a blow
  const hd = heroDown; heroDown = function () { const h = World.hero, f = h.featherT, r = hd.apply(this, arguments); if (!h.dead && h.featherT > f) fxMark('anim', heroCX(), h.y + h.h, 0.9, { key: 'sk_revive', follow: 1 }); return r; };
  const hu = heroUpdate;
  heroUpdate = function (h) {
    const was = h.hurtT || 0, r = hu.apply(this, arguments);
    if (h === World.hero && (h.hurtT || 0) > was + 0.05 && !h.dead && fire()) { if (skillRank('obsidian')) fxMark('anim', heroCX(), h.y + h.h, 0.3, { key: 'sk_obsid', follow: 1 }); else if (skillRank('ashguard')) fxMark('anim', heroCX(), h.y + h.h, 0.35, { key: 'sk_armor', follow: 1 }); }
    return r;
  };
}
