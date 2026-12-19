// 2026-12-19 user: "보스 오른쪽으로 갈 수가 없고 보스 스킬을 못 피해. 너무 쉬워, 페이즈 좀 나눠줘"
// 1) every boss fights in at least three phases; each phase speeds up the deck, hits harder, and the last one chains patterns
// 2) rolling through a boss: the roll keeps going (invulnerable) until the hero is clear of the boss body
// 3) in boss fights the whole roll is invulnerable and every warning lasts at least 0.75 s
// 4) the boss never starts hugging an arena wall, so both sides are reachable
const BPH = { hpMul: 1.35, atkStep: 0.1, gap: [1, 0.78, 0.6, 0.5], chain: 0.45, warnMin: 0.75, wallGap: 5 };
const BPH_SAY = {
  treant: '악몽마의 갈기에서 서리가 폭풍처럼 터져 나온다!', crystal: '이프리트: 크르르… 마지막 용암까지 토해내마!', giant: '하르둔이 땅을 내려치며 미쳐 날뛴다!',
  sirin: '시린: 교단의 이름으로… 여기서 끝을 낸다!', forgekeeper: '파수꾼의 용광로가 터질 듯 붉게 달아오른다!', dragon: '이그나르: 하하하! 이것이 진짜 불이다!',
  executor: '집행자: 판결은 이미 내려졌다.', k_ifrit: '얼어붙은 이프리트가 마지막 숨을 토한다!', k_hardun: '하르둔: 노래를… 끝내야 한다…!'
};
function bossPhases(m) {
  const ph = ((m.boss && m.boss.phases) || []).map(p => Object.assign({}, p));
  if (ph.length >= 2) return ph;
  const name = m.d.name;
  if (!ph.length) return [{ hp: 0.6, say: `${name}이(가) 분노한다!` }, { hp: 0.3, say: BPH_SAY[m.id] || `${name}: 마지막 불꽃이다!` }];
  const p = ph[0].hp;
  if (p >= 0.45) ph.push({ hp: Math.min(0.25, p - 0.2), say: BPH_SAY[m.id] || `${name}: 마지막 불꽃이다!` });
  else ph.unshift({ hp: Math.min(0.75, p + 0.3), say: `${name}이(가) 분노한다!` });
  return ph;
}
// wider view (1280 px) -> boss arenas grow up to BPH.widen tiles per side where the floor runs on flat and open
BPH.widen = 8;
function bossWiden(A) {
  const fr = Math.floor((World.arenaFloor || 0) / TS); if (!fr) return;
  const open = tx => tx > 0 && tx < World.w - 1 && (solidT(tx, fr) || platT(tx, fr)) && !solidT(tx, fr - 1) && !solidT(tx, fr - 2) && !solidT(tx, fr - 3);
  for (const side of [-1, 1]) {
    let tx = side < 0 ? Math.floor(A[0] / TS) - 1 : Math.ceil(A[1] / TS), n = 0;
    while (n < BPH.widen && open(tx)) { n++; tx += side; }
    if (side < 0) A[0] -= n * TS; else A[1] += n * TS;
  }
}
const _bphFight = fight;
fight = function (mons, o = {}) {
  for (const m of mons) if (m.boss && !m.bph) {
    m.bph = 1;
    const B = m.boss, nb = Object.assign(Object.create(Object.getPrototypeOf(B)), B);
    nb.phases = bossPhases(m); m.boss = nb;
    // last phase adds 「협공」: shockwaves from both arena walls, then drops aimed at the hero
    nb.pats = mm => { const l = B.pats.call(nb, mm); return bossFinal(mm) && World.arena ? l.concat(['pincer']) : l; };
    nb.pincer = bossPincer;
    m.max = m.hp = Math.round(m.max * BPH.hpMul);
    m.d = Object.assign({}, m.d);
    const A = o.arena;
    if (A && !o.noWiden) bossWiden(A);
    if (A && !B.fly) { const g = BPH.wallGap * TS; m.x = clamp(m.x, A[0] + g, A[1] - g - m.w); }
  }
  return _bphFight(mons, o);
};
// phase effects: atk +10% per phase, banner text names the phase
const _bphUpd = bossUpdate;
bossUpdate = function (m, dt) {
  const p0 = m.phase || 0;
  _bphUpd(m, dt);
  if ((m.phase || 0) > p0 && m.d) {
    m.d.atk = Math.round(m.d.atk * (1 + BPH.atkStep));
    const n = (m.boss.phases || []).length + 1;
    floatW(m.x + m.w / 2, m.y - 30, `${m.phase + 1} / ${n} 페이즈`, UI.accent, 24, 1);
  }
};
function bossGap(m) { return BPH.gap[Math.min(BPH.gap.length - 1, m.phase || 0)]; }
function bossFinal(m) { return (m.phase || 0) >= ((m.boss && m.boss.phases) || []).length; }
// warnings: never shorter than 0.75 s while a boss is up
const _bphWarn = warn;
warn = function (x, y, w, h, dur, then, o) { if (World.fight && World.fight.boss) dur = Math.max(dur, BPH.warnMin); return _bphWarn(x, y, w, h, dur, then, o); };
// roll: fully invulnerable in boss fights; rolling into the boss carries the hero through
const _bphHurt = hurtHero;
hurtHero = function (atk, kind, src, o = {}) {
  const h = World.hero;
  if (h && h.roll && (h.roll.thru || (World.fight && World.fight.boss && !o.pct))) { if (h.roll.t < ROLL.inv && !o.pct) perfectDodge(h); return; }
  if (h && h.thruT > 0 && src && src.boss) return;
  return _bphHurt(atk, kind, src, o);
};
function bossBodyHit(h) { const F = World.fight, b = F && F.boss; return b && b.alive && !b.noTouch && ov(shrink(b, 0.18), h) ? b : null; }
const _bphHero = heroUpdate;
heroUpdate = function (h, dt, ...a) {
  if (h.thruT > 0) h.thruT -= dt;
  const R = h.roll, dir = R ? R.dir : 0;
  _bphHero(h, dt, ...a);
  if (R && !h.roll && !h.dead && !h.hitWall) { // the roll just ended: still inside the boss? keep sliding through
    const b = bossBodyHit(h);
    if (b) { h.roll = R; R.thru = 1; R.t = ROLL.dur * 0.5; h.vx = dir * ROLL.sp * 0.8; }
  }
  if (h.roll && h.roll.thru) {
    const b = bossBodyHit(h);
    h.vx = h.roll.dir * ROLL.sp * 0.8; h.roll.t = Math.min(h.roll.t, ROLL.dur * 0.5);
    if (!b || h.hitWall) { h.roll = null; h.rollCd = ROLL.cd; h.vx *= 0.35; h.thruT = 0.35; }
  }
};

async function bossPincer(m) {
  const [x0, x1] = World.arena, fy = World.arenaFloor, fire = /crystal|forgekeeper|dragon|k_ifrit|executor/.test(m.id);
  World.shout = { text: '양쪽에서 충격파! 뛰어넘거나 굴러라', t: 0 }; Snd.sfx('roar');
  warn(x0, fy - 30, 48, 30, 0.8, () => { if (m.alive) shockwave(x0 + 24, fy, 1, m, 1.2, 300, fire ? 'firewave' : 'wave'); });
  warn(x1 - 48, fy - 30, 48, 30, 1.3, () => { if (m.alive) shockwave(x1 - 24, fy, -1, m, 1.2, 300, fire ? 'firewave' : 'wave'); });
  if (!await bwA(m, 2.0)) return;
  for (let i = 0; i < 4; i++) { icicle(clamp(heroCX() + rnd(-70, 70), x0 + 20, x1 - 20), m, 0.75, 1.0, fire ? 'firedrop' : undefined); if (!await bwA(m, 0.3)) return; }
  await bwA(m, 0.8);
}
