// ===================== 「우두머리 늑대」 (2026-12-24, IDEAS 95차-3) =====================
// One dog or wolf with a pack around it leads it. It stops and howls: for five seconds the pack runs in at once and no longer minds a fire (and so burns in it).
// A blow while it howls breaks the howl. When it falls, the pack near it bolts away from Rian for a while. A leader has twice the life and pays three times.
// It is an ordinary one of its kind again when it comes back. A fang mark over its head and three howling poses (REQ-ART-102). New flag: leadTip.
const LEAD = { maps: { plains: 'dog', forest: 'wolf', snow1: 'frostwolf', snow2: 'frostwolf' }, r: 400, dy: 130, need: 3, gap: 34, max: 2, hp: 2, pay: 3, wind: 0.8, every: 9, brave: 5, spd: 1.2, bolt: 2.5, broke: 0.9 };
let leads = [];
const leadNear = (a, m) => m !== a && m.alive && !m.boss && FEAR.ids.includes(m.id) && Math.abs(m.x + m.w / 2 - a.x - a.w / 2) < LEAD.r && Math.abs(m.y + m.h - a.y - a.h) < LEAD.dy;
function leadMake(m) { m.leadD = m.d; m.d = Object.assign({}, m.d, { hp: Math.round(m.d.hp * LEAD.hp), exp: Math.round(m.d.exp * LEAD.pay), gold: Math.round((m.d.gold || 0) * LEAD.pay) }); m.hp = m.max = m.d.hp; m.lead = 1; m.howlCD = 2; m.howlT = 0; leads.push(m); return m; }
function packRoom(max = 95) { // before one more is put beside a leader: on a crowded map (the day's hunting ground) an ordinary one far from every leader gives way
  const M = World.mons; if (M.length < max) return true; const L = M.filter(m => m.lead || m.foreman || m.bearer);
  for (let i = M.length - 1; i >= 0; i--) { const m = M[i]; if (m.horde && !m.elite && !m.keeper && !m.lead && !m.foreman && !m.bearer && !m.packed && L.every(l => Math.abs(l.x - m.x) > 500 || Math.abs(l.y - m.y) > 200)) { M.splice(i, 1); return true; } } return false;
}
function leadCall(m) { // a thin pack is made up to three with weaker ones of its kind, on the same floor
  let n = World.mons.filter(o => leadNear(m, o)).length; const y = m.y + m.h, row = Math.round(y / TS);
  const keep = World.ents.filter(e => ['npc', 'save', 'door', 'portal', 'trig', 'obj'].includes(e.type)).map(e => [e.x, e.y]).concat(Object.values(World.sps || {})); // as in hordeFill: people, saves and doors stay clear
  for (const d of [56, -56, 104, -104, 152, -152]) {
    if (n >= LEAD.need) break; const x = m.x + m.w / 2 + d, c = Math.floor(x / TS); if ([-1, 0, 1].some(k => !(solidT(c + k, row) || (World.grid[row] || [])[c + k] === '=') || solidT(c + k, row - 1) || solidT(c + k, row - 2)) || keep.some(k => Math.abs(k[0] - x) < 6 * TS && Math.abs(k[1] - y) < 4 * TS)) continue;
    if (!packRoom()) break; const o = hordeWeak(spawnMon(m.id, x, y)); o.elite = null; o.packed = 1; n++;
  }
}
function leadFill() {
  const id = LEAD.maps[World.id]; if (!id || window.__noHorde) return;
  const L = World.mons.filter(m => m.alive && m.id === id && !m.elite && !m.keeper && Math.abs(m.x - heroCX()) > 500).map(m => ({ m, n: World.mons.filter(o => leadNear(m, o)).length })).sort((a, b) => b.n - a.n);
  for (const a of L) { if (leads.length >= LEAD.max) break; if (!leads.some(l => Math.abs(l.x - a.m.x) < LEAD.gap * TS)) { leadCall(a.m); if (World.mons.filter(o => leadNear(a.m, o)).length >= LEAD.need) leadMake(a.m); } }
}
function leadHowl(m) {
  m.howlCD = LEAD.every; m.howlAt = gameTime; Snd.sfx('roar'); Snd.tone(520, 0.7, 'triangle', 0.09, 0, null, 340); fxMark('ring', m.x + m.w / 2, m.y + 10, 0.5, { id: 'fireball', r0: 30, r1: 150, th: 6, ci: 1 });
  for (const o of World.mons) if (leadNear(m, o)) { o.braveT = LEAD.brave; o.fearT = 0; o.fearW = 0; o.boltT = 0; o.dashCD = Math.min(o.dashCD || 0, rnd(0.1, 0.6)); o.angry = Math.max(o.angry || 0, LEAD.brave); }
}
function leadDown(m) {
  leads = leads.filter(l => l !== m); m.lead = 0; m.howlT = 0; m.d = m.leadD; m.max = m.d.hp; let n = 0;
  for (const o of World.mons) if (leadNear(m, o) && !o.lead) { o.braveT = 0; o.boltT = LEAD.bolt + rnd(0, 0.5); n++; }
  if (n) floatW(m.x + m.w / 2, m.y - 50, '떼가 흩어진다', '#c4e8ff', 24, 1);
}
{
  const ld = World.load; World.load = function () { leads = []; const r = ld.apply(this, arguments); if (this.m && this.hero) leadFill(); return r; };
  const km = killMon; killMon = function (m) { const was = m && m.alive && m.lead, r = km.apply(this, arguments); if (was && !m.alive) leadDown(m); return r; };
  const dg = dmgMon; dmgMon = function (m) {
    const r = dg.apply(this, arguments); if (r > 0 && m && m.lead && m.alive && m.howlT > 0) { m.howlT = 0; m.howlCD = LEAD.every * 0.7; m.stun = Math.max(m.stun || 0, LEAD.broke); floatW(m.x + m.w / 2, m.y - 40, '울음이 끊겼다', '#ffa630', 20); } return r;
  };
  const mu = monUpdate; monUpdate = function (m, dt) {
    if (m.braveT > 0) m.braveT -= dt;
    if (!m.alive || !FEAR.ids.includes(m.id) || m.boss) { m.boltT = 0; return mu.apply(this, arguments); }
    const legs = (vx, face) => { if (face) m.face = face; m.vx = vx; m.stun = dt * 2; const r = mu.apply(this, arguments); m.stun = 0; return r; };
    if (m.lead) {
      m.braveT = 1; if (m.stun > 0 || !m.onGround || m.spawnT > 0) return mu.apply(this, arguments);
      if (m.howlT > 0) { m.howlT -= dt; const r = legs(0, Math.sign(heroCX() - m.x - m.w / 2)); if (m.alive && m.howlT <= 0) leadHowl(m); return r; }
      m.howlCD -= dt; const dx = Math.abs(heroCX() - m.x - m.w / 2);
      if (m.howlCD <= 0 && m.st === 'move' && dx < 460 && Math.abs(World.hero.y + World.hero.h - m.y - m.h) < 160 && !World.hero.dead && World.mons.some(o => leadNear(m, o))) { m.howlT = LEAD.wind; floatW(m.x + m.w / 2, m.y - 66, '아우우', '#fffaf0', 24); if (!P.flags.leadTip) { P.flags.leadTip = 1; toast('우두머리가 울면 떼가 한꺼번에 덤빈다. 울 때 치면 끊긴다', UI.accent); } }
      return mu.apply(this, arguments);
    }
    if (m.boltT > 0 && !m.burn && !(m.stun > 0) && m.onGround && m.st !== 'dash') { m.boltT -= dt; m.st = 'move'; m.dashCD = Math.max(m.dashCD || 0, 0.8); const D = Math.sign(m.x + m.w / 2 - heroCX()) || 1; return legs(groundAhead(m, D) ? D * m.d.spd * 1.5 : 0, D); }
    if (m.braveT > 0) { const d = m.d; if (m.braveOf !== d) { m.braveOf = d; m.braveD = Object.assign({}, d, { spd: d.spd * LEAD.spd }); } m.d = m.braveD; try { return mu.apply(this, arguments); } finally { if (m.d === m.braveD) m.d = d; } }
    return mu.apply(this, arguments);
  };
  const up = World.update; World.update = function (dt) { if (leads.length) leads = leads.filter(l => this.mons.includes(l)); return up.call(this, dt); };
  const dm = drawMon; drawMon = function (m, cx, cy) {
    const r = dm.apply(this, arguments); if (!m.alive || m.spawnT > 0) return r; const x = R2(m.x + m.w / 2 - cx), y = R2(m.y - cy) - 30;
    if (ASSET_MAN.lead_mark && (m.lead || (m.braveT > 0 && FEAR.ids.includes(m.id)))) {
      const i = !m.lead ? 2 : m.howlT > 0 || gameTime - (m.howlAt ?? -9) < 0.35 ? 1 : 0; ctx.drawImage(IMG.lead_mark, i * 16, 0, 16, 14, x - 16, y - 8 - (i === 1 ? (Math.floor(gameTime * 12) % 2) * 4 : 0), 32, 28); return r;
    }
    if (m.lead) { // two fangs; they rise while it howls
      const Y = y - (m.howlT > 0 ? (Math.floor(gameTime * 12) % 2) * 4 : 0); ctx.fillStyle = '#0d0a14'; ctx.fillRect(x - 12, Y - 2, 24, 8); ctx.fillRect(x - 12, Y + 6, 10, 8); ctx.fillRect(x + 2, Y + 6, 10, 8);
      ctx.fillStyle = m.howlT > 0 ? '#ffa630' : '#fffaf0'; ctx.fillRect(x - 10, Y, 20, 4); ctx.fillRect(x - 10, Y + 4, 6, 4); ctx.fillRect(x - 8, Y + 8, 3, 4); ctx.fillRect(x + 4, Y + 4, 6, 4); ctx.fillRect(x + 5, Y + 8, 3, 4);
    } else if (m.braveT > 0 && FEAR.ids.includes(m.id)) { ctx.fillStyle = '#0d0a14'; ctx.fillRect(x - 5, y + 8, 10, 8); ctx.fillStyle = '#ffa630'; ctx.fillRect(x - 3, y + 10, 6, 4); }
    return r;
  };
}
window.tLeads = () => leads; window.leadMakeT = m => leadMake(m); // tests only
