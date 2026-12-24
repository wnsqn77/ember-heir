// ===================== 「해골 십장」 (2026-12-24, IDEAS 97차-3) =====================
// In the mines a foreman stands on the way every loose cart would take, with four diggers about him. When Rian comes near he blows a whistle: the diggers run to
// his side and stand in a heap for a moment, then come on together and throw their stones all at once, and faster for a while. The heap is on the cart's way: that is the time to send the cart.
// A blow while he blows breaks it off. When he falls the diggers near him stand lost for a while. Twice the life, three times the pay; back as an ordinary digger.
// His own figure and marks: REQ-ART-104 (11zz6). New flag: bossTip2.
const FRM = { id: 'kobold', maps: ['mines1', 'mines2'], at: 6, crew: 4, hp: 2, pay: 3, see: 420, r: 430, wind: 0.8, every: 11, call: 2.8, run: 3.4, rush: 4, rspd: 1.6, cd: 0.6, broke: 0.9, lost: 1.8 };
let foremen = [];
const frmNear = (f, m) => m !== f && m.alive && m.id === FRM.id && !m.boss && !m.keeper && !m.bearer && !m.foreman && Math.abs(m.x + m.w / 2 - f.x - f.w / 2) < FRM.r && Math.abs(m.y + m.h - f.y - f.h) < 60;
function frmMake(m) { m.frmD = m.d; m.d = Object.assign({}, m.d, { name: '해골 십장', hp: Math.round(m.d.hp * FRM.hp), exp: Math.round(m.d.exp * FRM.pay), gold: Math.round((m.d.gold || 0) * FRM.pay) }); m.hp = m.max = m.d.hp; m.elite = null; m.foreman = 1; m.whCD = 1.5; m.whT = 0; foremen.push(m); return m; }
function frmFill() {
  if (!FRM.maps.includes(World.id) || (window.__noHorde && !window.__frmTest)) return; if (logMap !== World.m) logReset();
  const keep = World.ents.filter(e => ['npc', 'save', 'door', 'portal', 'trig', 'obj'].includes(e.type)).map(e => [e.x, e.y]).concat(Object.values(World.sps || {})), foot = World.hero.y + World.hero.h; // as in hordeFill
  const clear = ([tx, ty]) => { const x = tx * TS + TS / 2, y = ty * TS; return !solidT(tx, ty - 1) && !solidT(tx, ty - 2) && solidT(tx, ty) && !keep.some(k => Math.abs(k[0] - x) < 6 * TS && Math.abs(k[1] - y) < 4 * TS) && !(Math.abs(heroCX() - x) < 12 * TS && Math.abs(foot - y) < 6 * TS); };
  for (const L of logs) {
    if (L.K !== LOG_KIND.cart) continue;
    const ways = [1, -1].map(d => pushPath(L, d)).map(p => p.slice(p.length >= FRM.at + 4 ? FRM.at - 3 : 2, FRM.at + 8).filter(clear)).filter(p => p.length >= 5).sort((a, b) => b.length - a.length), W0 = ways[0]; if (!W0) continue;
    const mid = W0[Math.min(3, W0.length - 1)], mk = ([tx, ty]) => { packRoom(); const m = hordeWeak(spawnMon(FRM.id, tx * TS + TS / 2, ty * TS)); m.elite = null; m.packed = 1; return m; }, f = frmMake(mk(mid));
    let n = World.mons.filter(m => frmNear(f, m)).length; for (const c of W0) { if (n >= FRM.crew) break; if (c === mid) continue; mk(c); n++; }
  }
}
function frmBlow(f) {
  f.whCD = FRM.every; Snd.tone(1480, 0.16, 'square', 0.05); Snd.tone(1760, 0.42, 'square', 0.05, 0.18, null, 1560); fxMark('ring', f.x + f.w / 2, f.y + 6, 0.5, { id: 'fireball', r0: 24, r1: 130, th: 5, ci: 1 });
  let i = 0; for (const m of World.mons) if (frmNear(f, m)) { m.callT = FRM.call; m.callBy = f; m.callX = [-34, 34, -62, 62, -18, 18, -48, 48][i++ % 8]; m.rushT = 0; }
}
function frmDown(f) {
  foremen = foremen.filter(o => o !== f); f.foreman = 0; f.whT = 0; f.fell = f.d.sp; f.d = f.frmD; f.max = f.d.hp; let n = 0;
  for (const m of World.mons) if (frmNear(f, m)) { m.callT = 0; m.rushT = 0; m.stun = Math.max(m.stun || 0, FRM.lost); n++; } if (n) floatW(f.x + f.w / 2, f.y - 50, '어쩔 줄 모른다', '#c4e8ff', 24, 1);
}
{
  const ld = World.load; World.load = function () { foremen = []; const r = ld.apply(this, arguments); if (this.m && this.hero) frmFill(); return r; };
  const up = World.update; World.update = function (dt) { if (foremen.length) foremen = foremen.filter(f => this.mons.includes(f)); return up.call(this, dt); };
  const km = killMon; killMon = function (m) { const was = m && m.alive && m.foreman, r = km.apply(this, arguments); if (was && !m.alive) frmDown(m); return r; };
  const dg = dmgMon; dmgMon = function (m) {
    const r = dg.apply(this, arguments); if (r > 0 && m && m.foreman && m.alive && m.whT > 0) { m.whT = 0; m.whCD = FRM.every * 0.6; m.stun = Math.max(m.stun || 0, FRM.broke); floatW(m.x + m.w / 2, m.y - 40, '호루라기를 놓쳤다', '#ffa630', 20); } return r;
  };
  const mu = monUpdate; monUpdate = function (m, dt) {
    if (m.id !== FRM.id || !m.alive || m.boss) { m.callT = 0; m.rushT = 0; return mu.apply(this, arguments); }
    const legs = (vx, face) => { if (face) m.face = face; m.vx = vx; m.stun = dt * 2; const r = mu.apply(this, arguments); m.stun = 0; return r; }, mx = m.x + m.w / 2, free = !(m.stun > 0) && m.onGround && !(m.spawnT > 0) && m.st === 'move';
    if (m.foreman) {
      if (m.stun > 0 || !m.onGround || m.spawnT > 0) return mu.apply(this, arguments); const h = World.hero, dx = Math.abs(heroCX() - mx);
      if (m.whT > 0) { m.whT -= dt; const r = legs(0, Math.sign(heroCX() - mx)); if (m.alive && m.whT <= 0) { frmBlow(m); m.waitT = FRM.call; } return r; }
      if (m.waitT > 0) { m.waitT -= dt; return legs(0, Math.sign(heroCX() - mx)); } // he stands while they gather
      m.whCD -= dt; if (m.whCD <= 0 && m.st === 'move' && dx < FRM.see && Math.abs(h.y + h.h - m.y - m.h) < 160 && !h.dead && World.mons.some(o => frmNear(m, o))) { m.whT = FRM.wind; floatW(mx, m.y - 66, '집합!', '#fffaf0', 24); if (!P.flags.bossTip2) { P.flags.bossTip2 = 1; toast('십장이 호루라기를 불면 광부들이 모인다. 그때 광차를 밀자', UI.accent); } }
      return mu.apply(this, arguments);
    }
    if (m.callT > 0) {
      m.callT -= dt; const f = m.callBy; if (!f || !f.alive || !f.foreman) m.callT = 0; else if (m.callT <= 0) { m.rushT = FRM.rush; m.shotT = rnd(0, 0.35); }
      if (m.callT > 0 && free) { const d = f.x + f.w / 2 + m.callX - mx, D = Math.sign(d); return Math.abs(d) < 10 ? legs(0, Math.sign(heroCX() - mx)) : legs(groundAhead(m, D) ? D * Math.min(m.d.spd * FRM.run, Math.abs(d) / dt) : 0, D); }
    }
    if (m.rushT > 0) { m.rushT -= dt; m.angry = Math.max(m.angry || 0, 0.5); const d = m.d; if (m.rushOf !== d) { m.rushOf = d; m.rushD = Object.assign({}, d, { spd: d.spd * FRM.rspd, shot: d.shot && Object.assign({}, d.shot, { cd: d.shot.cd * FRM.cd, range: d.shot.range + 120 }) }); } m.d = m.rushD; try { return mu.apply(this, arguments); } finally { if (m.d === m.rushD) m.d = d; } }
    return mu.apply(this, arguments);
  };
  const dm = drawMon; drawMon = function (m, cx, cy) {
    const r = dm.apply(this, arguments); if (!m.alive || m.spawnT > 0 || !(m.foreman || m.callT > 0)) return r; const x = R2(m.x + m.w / 2 - cx), y = R2(m.y - cy) - 34 - (m.whT > 0 ? (Math.floor(gameTime * 12) % 2) * 4 : 0);
    if (ASSET_MAN.call_mark) { if (!m.foreman) ctx.drawImage(IMG.call_mark, 20, 0, 20, 14, x - 20, y - 6, 40, 28); return r; } // he wears the helmet himself
    if (!m.foreman) { ctx.fillStyle = '#0d0a14'; ctx.fillRect(x - 4, y + 6, 8, 18); ctx.fillStyle = '#ffa630'; ctx.fillRect(x - 2, y + 8, 4, 8); ctx.fillRect(x - 2, y + 18, 4, 4); return r; } // called: !
    ctx.fillStyle = '#0d0a14'; ctx.fillRect(x - 10, y - 2, 20, 6); ctx.fillRect(x - 14, y + 2, 28, 10); ctx.fillRect(x - 18, y + 10, 36, 8); ctx.fillStyle = m.whT > 0 ? '#ffa630' : '#ffe070'; ctx.fillRect(x - 8, y, 16, 4); ctx.fillRect(x - 12, y + 4, 24, 8); ctx.fillRect(x - 16, y + 12, 32, 4); ctx.fillStyle = '#fffaf0'; ctx.fillRect(x - 2, y + 4, 4, 6); return r;
  };
}
window.tFrm = () => foremen; window.tWay = (L, d) => pushPath(L, d); // tests only
