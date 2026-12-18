// ===================== DIFFICULTY (2026-12-18 user: "난이도가 너무 쉬운 것 같다") =====================
// planner spec C (handoff/dev_outbox.md REQ-DEV-008). Skill numbers are untouched: enemies, regen, i-frames and potions change.
// Region multipliers on ordinary monsters (Rian's story; Kael's run keeps its own tuning). Lower/upper zones add a bit more.
const MAP_DIFF = {
  plains:   { hp: 1.0,  atk: 1.0,  def: 1.0,  exp: 1.0 }, // feedback #8: first field eased
  forest:   { hp: 1.2,  atk: 1.25, def: 1.0,  exp: 1.15 },
  ashpath:  { hp: 1.3,  atk: 1.35, def: 1.1,  exp: 1.15 },
  mines1:   { hp: 1.3,  atk: 1.35, def: 1.1,  exp: 1.15 },
  mines2:   { hp: 1.4,  atk: 1.4,  def: 1.15, exp: 1.2 },
  snow1:    { hp: 1.4,  atk: 1.45, def: 1.15, exp: 1.2 },
  snow2:    { hp: 1.5,  atk: 1.5,  def: 1.2,  exp: 1.2 },
  citadel1: { hp: 1.55, atk: 1.6,  def: 1.2,  exp: 1.25 },
  citadel2: { hp: 1.6,  atk: 1.6,  def: 1.25, exp: 1.25 },
};
const BOSS_DIFF = { hp: 1.3, atk: 1.2 };
const LATE_MAPS = ['snow1', 'snow2', 'citadel1', 'citadel2'];
const isLate = () => P && LATE_MAPS.includes(P.map);
{
  const sm = spawnMon;
  spawnMon = function (id, x, y, o = {}) {
    const m = sm(id, x, y, o);
    if (!P || isKael() || P.map === 'trial' || o.noDiff) return m;
    const d = m.d;
    if (m.boss) { m.d = Object.assign({}, d, { hp: Math.round(d.hp * BOSS_DIFF.hp), atk: Math.round(d.atk * BOSS_DIFF.atk) }); m.hp = m.max = m.d.hp; return m; }
    const k = MAP_DIFF[P.map]; if (!k) return m;
    const zone = World.m && World.m.under != null && y >= World.m.under * TS ? 1 : 0; // underground layer: tougher
    const hp = k.hp * (zone ? 1.15 : 1), atk = k.atk * (zone ? 1.1 : 1);
    m.d = Object.assign({}, d, { hp: Math.round(d.hp * hp), atk: Math.round(d.atk * atk), def: Math.round((d.def || 0) * k.def), exp: Math.round(d.exp * EXP_SCALE), aggro: (d.aggro || 180) * (isLate() ? 1.15 : 1) });
    m.hp = m.max = m.d.hp;
    return m;
  };
}
// pack alert: a hit wakes nearby monsters too
function packAlert(m) {
  m.packT = 1;
  for (const o of World.mons) if (o !== m && o.alive && !o.boss && Math.abs(o.x - m.x) < 220 && Math.abs(o.y - m.y) < 90) o.angry = Math.max(o.angry, 4);
  setTimeoutW(2, () => { m.packT = 0; });
}
// melee walkers: wind up (red marker), lunge, cool down. Returns true while it owns the move.
function walkLunge(m, dt, sees, dx, dy) {
  m.lgCD = (m.lgCD ?? rnd(0.6, 1.4)) - dt;
  if (m.lg === 'wind') { m.vx = 0; m.lgT -= dt; if (m.lgT <= 0) { m.lg = 'go'; m.lgT = 0.25; Snd.sfx('dash'); } return true; }
  if (m.lg === 'go') {
    m.vx = m.face * m.d.spd * 5; m.lgT -= dt;
    if (!m.lgHit && ov(m, World.hero)) { m.lgHit = 1; hurtHero(Math.round(m.d.atk * 1.3), 'phys', m, m); }
    if (m.lgT <= 0 || m.hitWall || (m.onGround && !groundAhead(m, m.face))) { m.lg = null; m.vx = 0; m.lgCD = rnd(2.2, 3.0); }
    return true;
  }
  if (sees && m.lgCD <= 0 && Math.abs(dx) < 110 && Math.abs(dy) < 40 && m.onGround) {
    m.face = Math.sign(dx) || m.face; m.lg = 'wind'; m.lgT = 0.4; m.lgHit = 0; m.vx = 0;
    const w = 70, x = m.face > 0 ? m.x + m.w : m.x - w; warn(x, m.y + m.h - 10, w, 10, 0.4, null, { kind: 'floor' });
    return true;
  }
  return false;
}
// potions: short shared cooldown per kind
{
  const qp = quickPotion, potCd = { hp: 0, mp: 0 };
  quickPotion = function (kind) {
    if (gameTime < potCd[kind]) { floatW(heroCX(), World.hero.y - 14, '잠시 후', '#ccc', 16); SLOT.busy['pot_' + kind] = gameTime; return; }
    const before = JSON.stringify(P.inv); qp(kind);
    if (JSON.stringify(P.inv) !== before) potCd[kind] = gameTime + 2;
  };
}
