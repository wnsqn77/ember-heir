// ===================== 「무덤지기 구울」 (2026-12-27, IDEAS 141차-3) =====================
// Three ghouls dragged out of their heaps, and in the low way under the burnt path a great heap begins to breathe. He may leave it alone.
// Struck, it sinks: only hands come up, under his feet, after the ground has stirred. The hands are hard; four good blows make them let go, and then the keeper himself is hauled out to the waist, dazed.
// Awake it slams (two waves along the ground to leap) and throws ash, then goes under again. Below half its life two bunches come up at once; only one of them is alive, the one the ash falls from.
// Won once, for good. New flags only: gkTip, gkSeen, gkWon.
const GKP = { map: 'ashpath', at: [56, 21], arena: [43, 66], need: 3, tell: 0.8, up: 2.0, grip: 4, hard: 0.35, daze: 2.4, decoy: null };
ENEMIES.gravekeeper = { name: '무덤지기 구울', sp: { key: 'pl_m_ghoul', atk: 'pl_m_ghoul_atk', fps: 5, scale: 3 }, art: 'slime', pal: 'slime_l', boss: 'gravekeeper', scale: 3, hp: 1250, atk: 26, def: 10, exp: 520, gold: 420, fire: 1 }; HORDE_NO.gravekeeper = 1;
BOSS_EPI.gravekeeper = '재 속에서 기다리는 자';
EQUIP.gravebone = { slot: 'acc', name: '무덤지기의 손마디', atk: 3, def: 4, hp: 20, price: 0, uniq: ['재 속의 손에 발목을 잡히지 않는다'] };
const gkOpen = () => (P.flags.ahN || 0) >= GKP.need && !P.flags.gkWon && !P.tale && !P.young && !P.raid && !escortOn();
const gkFloor = m => m.gkF, gkAsh = (x, y, n, v = 260) => emit(x, y - 6, n, { cols: ['#9a90aa', '#6e6284', '#4e4264', '#d4cede'], ang: -Math.PI / 2, spread: 0.9, smin: 40, smax: v, grav: 460, size: 6, lmin: 0.4, lmax: 0.9, layer: 1 });
function gkSet(m, st, x) { // under · hand · body: the same creature, whatever of it is above the ash
  const c = x ?? m.x + m.w / 2, s = { under: [40, 20], hand: [52, 62], body: [84, 104] }[st]; m.gk = st; m.gkT = 0; m.w = s[0]; m.h = s[1]; m.x = c - s[0] / 2; m.y = gkFloor(m) - s[1]; m.vx = m.vy = 0; if (st === 'hand') m.grip = GKP.grip;
}
function gkHaul(m) { // the hands have let go: out it comes, to the waist
  GKP.decoy = null; gkSet(m, 'body'); m.inv = 0; gkAsh(m.x + 42, gkFloor(m), 50, 380); shake(7); Snd.sfx('quake'); m.face = Math.sign(heroCX() - m.x - m.w / 2) || 1; if (!(m.groggy > 0)) floatW(m.x + m.w / 2, m.y - 14, '끌어냈다!', '#ffe070', 24, 1);
}
BOSS.gravekeeper = {
  gap: 0.5, phases: [{ hp: 0.5, say: '재 더미가 둘로 갈라진다. 재가 흘러내리는 쪽이 진짜 손이다' }],
  init(m) { m.gkF = m.y + m.h; m.noTouch = true; gkSet(m, 'under'); World.shout = { text: '땅이 들썩이는 곳에서 비켜서자. 솟은 손을 치면 몸이 끌려 나온다', t: 0 }; },
  move(m, dt) { m.gkT += dt; m.vx = m.vy = 0; m.noTouch = true; if (m.gk === 'under') { m.inv = Math.max(m.inv, 0.1); if (Math.random() < dt * 14) gkAsh(m.x + rnd(0, m.w), gkFloor(m), 1, 110); } else if (m.gk === 'hand' && Math.random() < dt * 16) emit(m.x + rnd(0, m.w), m.y + rnd(0, 20), 1, { cols: ['#d4cede', '#9a90aa'], ang: Math.PI / 2, spread: 0.2, smin: 20, smax: 60, grav: 200, size: 4, lmax: 0.6, layer: 1 }); },
  pats: m => (m.gk === 'body' ? ['wake'] : ['hands']),
  async hands(m) {
    const [a, b] = World.arena, fy = gkFloor(m); if (m.gk !== 'under') gkSet(m, 'under');
    for (let i = 0; i < (m.phase ? 4 : 3); i++) {
      const x = clamp(heroCX() + World.hero.vx * 0.15, a + 50, b - 50), tell = GKP.tell - (m.phase ? 0.15 : 0); gkSet(m, 'under', x); Snd.noise(0.4, 0.07, 300);
      const o = m.phase ? clamp(x + (x - a > b - x ? -1 : 1) * rnd(120, 190), a + 50, b - 50) : null, rise = (x, real) => { warn(x - 38, fy - 72, 76, 72, tell, () => { if (!m.alive || m.gk === 'body') return; Snd.sfx('hit'); gkAsh(x, fy, 26, 320); haz({ x: x - 34, y: fy - 70, w: 68, h: 70, life: 0.16, atk: m.d.atk, pw: 1.1, kind: 'phys', draw: 'none' }); if (real) gkSet(m, 'hand', x); else GKP.decoy = { x, t: 0 }; }); };
      rise(x, 1); if (o !== null) rise(o, 0); if (!await bwA(m, tell + 0.05)) return;
      for (let t = 0; t < GKP.up; t += 0.1) { if (m.gk === 'body') return this.dazed(m); if (!await bwA(m, 0.1)) return; }
      if (m.gk === 'body') return this.dazed(m); GKP.decoy = null; gkSet(m, 'under'); Snd.noise(0.2, 0.05, 500); if (!await bwA(m, 0.35)) return;
    }
  },
  async dazed(m) { m.stars = GKP.daze; await bwA(m, GKP.daze); },
  async wake(m) { // awake: slam, ash, and back under
    const fy = gkFloor(m), c = () => m.x + m.w / 2; m.face = Math.sign(heroCX() - c()) || 1; m.atkAnim = 0.6; Snd.sfx('roar'); m.shake = 0.5; if (!await bwA(m, 0.55)) return;
    for (let k = 0; k < (m.phase ? 2 : 1); k++) { shake(8); Snd.sfx('quake'); gkAsh(c(), fy, 30, 340); shockwave(c(), fy, -1, m, 1, 300); shockwave(c(), fy, 1, m, 1, 300); if (!await bwA(m, 0.8)) return; }
    m.atkAnim = 0.6; Snd.sfx('throw'); const n = m.phase ? 5 : 3; for (let i = 0; i < n; i++) { const t = 0.9, x0 = c(), y0 = m.y + 20, tx = clamp(heroCX() + (i - (n - 1) / 2) * 74, World.arena[0] + 10, World.arena[1] - 10); haz({ x: x0 - 9, y: y0 - 9, w: 18, h: 18, vx: (tx - x0) / t, vy: (fy - 10 - y0 - 0.5 * 700 * t * t) / t, grav: 700, life: 2, atk: m.d.atk, pw: 0.8, kind: 'phys', draw: GKP.art ? 'graveash' : 'spore', solid: 1, one: 1, onEnd: o => GKP.art && GKP.art.land(o) }); } if (!await bwA(m, 1.1)) return;
    gkAsh(c(), fy, 40, 260); Snd.sfx('quake'); gkSet(m, 'under'); await bwA(m, 0.6);
  }
};
async function gkHeap() {
  if (!P.flags.gkSeen) { P.flags.gkSeen = 1; await say('', '사람 키만 한 재 더미가 천천히 부풀었다 가라앉는다. 재 위로 손가락 여럿이 나와 바닥을 더듬는다.'); if (P.flags.igni) await say('이그니', '작은 재 더미들이 전부 이쪽을 보고 있었어. …이게 주인인가 봐.'); }
  if (await choose(['재 더미를 친다', '그냥 둔다'], { cancel: 1 }) !== 0) return; const [a, b] = GKP.arena;
  const r = await battle(['gravekeeper'], { x: GKP.at[0] * TS + 16, arena: [a * TS, b * TS], music: 'boss', canLose: 1 }); GKP.decoy = null; Snd.music(typeof World.m.music === 'function' ? World.m.music() : World.m.music);
  if (r !== 'win') return say('', '정신을 차려 보니 재 더미는 다시 가만히 숨만 쉬고 있다.');
  P.flags.gkWon = 1; await say('', '커다란 재 더미가 폭삭 가라앉는다. 그 속에 낡은 삽 한 자루와 뼈마디 하나가 남아 있다.'); await say('', '삽자루에 글자가 새겨져 있다. 「불에 간 이들을 내가 다 묻으마.」'); await give('gravebone'); saveGame();
}
placeObj(GKP.map, ...GKP.at, 'Ꮹ', { type: 'obj', id: 'gkHeap', prop: 'bash', cond: gkOpen, r: 44, talk: gkHeap });
{
  const up = World.update; World.update = function () { if (this.id === GKP.map && !this.busy && !this.fight && !P.flags.gkTip && gkOpen()) { P.flags.gkTip = 1; toast('아래쪽 길에서 큰 재 더미가 숨을 쉬기 시작했다', UI.accent); } return up.apply(this, arguments); };
  const dg = dmgMon; dmgMon = function (m, o) {
    if (!m || !m.gk || !m.alive || !o || (o.fixed || 0) > 9999) return dg.apply(this, arguments); if (m.gk === 'under') return 0; const hand = m.gk === 'hand', q = hand ? Object.assign({}, o, { pw: (o.pw || 0) * GKP.hard, fixed: o.fixed ? o.fixed * GKP.hard : o.fixed }) : o, h0 = m.hp, r = dg.call(this, m, q, ...[...arguments].slice(2));
    if (m.alive && hand && m.hp < h0 && !o.dot && gameTime - (m.gripT || -9) > 0.12) { m.gripT = gameTime; if (--m.grip <= 0) gkHaul(m); else { gkAsh(m.x + 26, m.y + 20, 8, 160); Snd.tone(140 + m.grip * 30, 0.08, 'square', 0.04); } } if (m.alive && m.groggy > 0 && m.gk !== 'body') gkHaul(m); return r;
  };
  const as = ahStep; ahStep = function () { if (P.eq.acc === 'gravebone') for (const q of AHD.L) if (q.st === 'rise' && q.t > AHD.tell - 0.05) { q.st = 'miss'; q.t = 0; } return as.apply(this, arguments); };
  // GKP.art (11zz9b_boss1.js, REQ-ART-138) draws it with its own pictures; without them, with the hands and the ghoul there are
  const HANDS = [[-22, 14, 0], [18, 12, 1], [-8, 26, 1], [8, 34, 0], [0, 18, 0]], art = (X, Y, rows, flip) => { const n = Math.min(AHO.length, rows); for (let r = 0; r < n; r++) for (let i = 0; i < AHO[r].length; i++) { const c = AHC[AHO[r][i]]; if (c) pxRect(X + (flip ? 24 - i * 2 : i * 2), Y - rows * 2 + r * 2, 2, 2, c); } };
  const bunch = (X, Y, t, hurt) => { if (GKP.art) return GKP.art.hands(X, Y, t, hurt); const k = Math.min(1, t / 0.12); for (const [dx, dy, f] of HANDS) art(X - 13 + dx + R2(Math.sin(gameTime * 9 + dx)) * (hurt ? 2 : 1), Y - 4 - R2(dy * k), 18, f); mound(X, Y, 1); }, mound = (X, Y, big) => { const b = [2, 4, 6, 4][Math.floor(gameTime * 4) % 4] + (big ? 10 : 6); for (let i = 0; i < b; i += 2) pxRect(X - 44 + i * 2, Y - i - 2, 88 - i * 4, 2, i > b - 4 ? '#6e6284' : i % 4 ? '#4e4264' : '#342a48'); };
  const dr = drawMon; drawMon = function (m, cx, cy) {
    if (!m.gk) return dr.apply(this, arguments); if (GKP.art) return GKP.art.mon(m, cx, cy); if (!m.alive && m.deadT > 2.2) return; const X = R2(m.x + m.w / 2 - cx), Y = R2(gkFloor(m) - cy); if (m.alive && m.gk === 'under') return mound(X, Y, 0);
    if (m.alive && m.gk === 'hand') return bunch(X, Y, m.gkT, m.hurtT > 0);
    const rise = R2(Math.max(0, 1 - m.gkT / 0.25) * 90), y = m.y; ctx.save(); ctx.beginPath(); ctx.rect(X - 200, Y - 400, 400, 398); ctx.clip(); m.y = y + 62 + rise; try { dr.apply(this, arguments); } finally { m.y = y; ctx.restore(); } mound(X, Y, 1);
    if (m.alive && m.gkT < GKP.daze && !(m.groggy > 0)) for (let i = 0; i < 3; i++) { const a = gameTime * 4 + i * 2.1; pxRect(R2(X + Math.cos(a) * 30) - 2, R2(y - cy - 6 + Math.sin(a) * 8), 4, 4, '#ffe070'); }
  };
  const dh = drawHits; drawHits = function (cx, cy, back) { const d = GKP.decoy; if (back && d && World.fight) { d.t += 1 / 60; bunch(R2(d.x - cx), R2(World.arenaFloor - cy), d.t, 0); } if (back && World.id === GKP.map && !World.fight && gkOpen()) { const e = World.ents.find(e => e.id === 'gkHeap'); if (e) { const X = R2(e.x - cx), Y = R2(e.y - cy); if (X > -80 && X < W + 80) { if (GKP.art) GKP.art.heap(X, Y); else { for (const [dx, dy, f] of HANDS.slice(0, 2)) art(X - 13 + dx * 1.4, Y - 8 - dy + R2(Math.sin(gameTime * 2 + dx) * 3), 12, f); mound(X, Y, 1); } } } } return dh.apply(this, arguments); };
}
window.tGrave = { S: GKP, boss: () => World.fight && World.fight.boss }; // tests only
