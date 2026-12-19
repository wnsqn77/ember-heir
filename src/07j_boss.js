// 2026-12-18 user: "보스 시스템이 좀 허무하다" -- boss overhaul pass 1 (planner spec C).
// Intro card, segmented HP bar with lag, pattern deck with openings, stagger -> groggy, phase break, enrage, defeat record.
const BOSS_EPI = { treant: '썩은 뿌리의 악몽', crystal: '광맥에 갇힌 불꽃', forgekeeper: '식은 용광로의 문지기', giant: '설원의 거인', sirin: '서리 교단의 사제',
  kael: '얼음의 계승자', heart: '모든 겨울의 끝', dragon: '잿불의 근원', executor: '서리 문장을 지키는 자' };
const BOSS_T = { intro: 1.6, groggy: 2.5, open: 1.3, enrage: 150, enrageLate: 210 };

// intro: when a fight starts with a boss, the boss holds still and a name card plays
const _fight0 = fight;
fight = function (mons, o = {}) {
  const b = mons.find(m => m.boss);
  if (b && !o.noIntro) {
    b.inv = Math.max(b.inv || 0, BOSS_T.intro + 0.2); b.next = Math.max(b.next || 0, BOSS_T.intro + 0.4);
    World.bossIntro = { t: 0, m: b }; Snd.sfx('roar'); shake(4);
  }
  if (b) Object.assign(b, { stg: 0, stgMax: 100, stgIdle: 0, groggy: 0, open: 0, nPat: 0, deck: [], lag: 1, lagT: 0, bornT: gameTime, hitsTaken: 0, enraged: 0, ph0: 0 });
  return _fight0(mons, o);
};

// damage taken: opening x1.25, groggy x1.5; feeds the stagger gauge
const _mtd0 = monTakeDmg;
monTakeDmg = function (m, d, crit, col) {
  if (m.boss && m.alive && m.stgMax) {
    d = Math.round(d * (m.groggy > 0 ? 1.5 : m.open > 0 ? 1.25 : 1));
    if (m.lagT <= 0) m.lag = m.hp / m.max; m.lagT = 0.4;
    if (!m.groggy && m.inv <= 0) {
      m.stg += 400 * d / m.max; m.stgIdle = 0;
      if (m.stg >= m.stgMax) {
        m.stg = 0; m.stgMax *= 1.3; m.groggy = BOSS_T.groggy; m.open = 0;
        World.haz = World.haz.filter(o => o.hero); World.warns = [];
        floatW(m.x + m.w / 2, m.y - 20, '그로기!', '#ffe070', 24, 1); Snd.sfx('bigboom'); shake(8); hitStop(0.12, 1);
      }
    }
  }
  return _mtd0(m, d, crit, col);
};

// patterns stop at their next wait while the boss is groggy
bwA = async function (m, t) { await bw(t); return alive(m) && !(m.groggy > 0); };

function bossDeck(m, list) {
  const key = list.join();
  if (m.deckKey !== key || !m.deck.length) {
    m.deckKey = key; m.deck = list.slice();
    for (let i = m.deck.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [m.deck[i], m.deck[j]] = [m.deck[j], m.deck[i]]; }
    if (m.deck.length > 1 && m.deck[m.deck.length - 1] === m.last) m.deck.unshift(m.deck.pop());
  }
  return m.deck.pop();
}

bossUpdate = function (m, dt) {
  const B = m.boss, h = World.hero, F = World.fight;
  if (!m.stgMax) Object.assign(m, { stg: 0, stgMax: 100, stgIdle: 0, groggy: 0, open: 0, nPat: 0, deck: [], lag: 1, lagT: 0, bornT: gameTime, hitsTaken: 0, enraged: 0, ph0: 0 });
  if (m.lagT > 0) m.lagT -= dt; else m.lag = Math.max(m.hp / m.max, m.lag - dt * 0.6);
  if ((m.stgIdle += dt) > 2 && !m.groggy) m.stg = Math.max(0, m.stg - 8 * dt);
  if (m.open > 0) m.open -= dt;
  // groggy: knocked down, no patterns, no contact damage
  if (m.groggy > 0) {
    m.groggy -= dt; m.vy = Math.min(MAXFALL, m.vy + GRAV * dt); m.vx = approach(m.vx, 0, 900 * dt); physStep(m, dt);
    if (Math.random() < dt * 6) emit(m.x + rnd(0, m.w), m.y + 6, 1, { cols: ['#ffe070', '#fffaf0'], ang: -Math.PI / 2, spread: 0.8, smin: 30, smax: 80, size: 4, lmax: 0.5, layer: 1 });
    if (m.groggy <= 0) { m.next = 0.5; m.busy = false; }
    return;
  }
  if (B.move) B.move(m, dt); else { m.vy = Math.min(MAXFALL, m.vy + GRAV * dt); m.vx = approach(m.vx, 0, 600 * dt); physStep(m, dt); }
  // phase break: invulnerable, field cleared, banner
  const ph = (B.phases || [])[m.phase];
  if (ph && m.hp / m.max <= ph.hp) {
    m.phase++; m.inv = 2.0; m.next = Math.max(m.next, 2.2); m.deck = []; m.stg = 0;
    World.haz = World.haz.filter(o => o.hero); World.warns = [];
    World.shout = { text: ph.say, t: 0 }; flash('#ffffff', 0.6); Snd.sfx('roar'); shake(10); slowMo(0.5, 0.35, 1);
    if (ph.pal) m.spr = monSprite(m.d.art, ph.pal);
    if (h && !h.dead) { const dir = Math.sign(h.x + h.w / 2 - (m.x + m.w / 2)) || 1; h.vx = dir * 520; h.vy = -260; }
  }
  // enrage
  const lim = /^(heart|dragon)$/.test(m.id) ? BOSS_T.enrageLate : BOSS_T.enrage;
  if (!m.enraged && gameTime - m.bornT > lim) { m.enraged = 1; m.d = Object.assign({}, m.d, { atk: Math.round(m.d.atk * 1.15) }); World.shout = { text: `${m.d.name}이(가) 격노한다!`, t: 0 }; Snd.sfx('roar'); flash('#c63a34', 0.4); }
  if (!m.busy && !h.dead) {
    m.next -= dt;
    if (m.next <= 0) {
      const pk = bossDeck(m, B.pats(m)); m.last = pk; m.busy = true; m.nPat++;
      Promise.resolve(B[pk](m)).catch(e => console.error(e)).finally(() => {
        m.busy = false;
        let g = (B.gap || 1.1) * (typeof bossGap === 'function' ? bossGap(m) : m.phase ? 0.8 : 1) * (m.enraged ? 0.7 : 1) * rnd(0.8, 1.2);
        // last phase: patterns chain (short breath, then the next one)
        if (typeof bossFinal === 'function' && bossFinal(m) && Math.random() < BPH.chain && m.nPat % 3 !== 0) { m.next = 0.35; return; }
        // every third pattern ends in an opening: the boss pants for a moment and takes more damage
        if (m.nPat % 3 === 0 && m.alive && !(m.groggy > 0)) { m.open = BOSS_T.open; g += BOSS_T.open * 0.8; floatW(m.x + m.w / 2, m.y - 10, '틈!', '#ffe070', 24, 1); }
        m.next = g;
      });
    }
  }
  if (!h.dead && !m.noTouch && ov(shrink(m, 0.18), h)) hurtHero(m.d.atk, 'phys', m, {});
};

// hits taken during a boss fight (for the record)
const _hurt0 = hurtHero;
hurtHero = function (...a) {
  const F = World.fight, hp0 = P.hp, r = _hurt0(...a);
  if (F && F.boss && P.hp < hp0) F.boss.hitsTaken = (F.boss.hitsTaken || 0) + 1;
  return r;
};

// defeat: hit-stop + record + result toast
const _bdie0 = bossDie;
bossDie = function (m) {
  hitStop(0.25, 1);
  _bdie0(m);
  const t = Math.round(gameTime - (m.bornT || gameTime)), hits = m.hitsTaken || 0;
  P.bossRec = P.bossRec || {}; const r = P.bossRec[m.id] || { n: 0 };
  r.n++; if (!r.t || t < r.t) r.t = t; if (r.hits == null || hits < r.hits) r.hits = hits; P.bossRec[m.id] = r;
  const mm = `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
  setTimeoutW(2.0, () => { if (typeof toast === 'function') toast(`격파 — ${m.d.name} · ${mm} · 피격 ${hits}${hits ? '' : ' · 무피격!'}`, hits ? UI.text : UI.accent); });
};

// HUD: segmented bar with lag, stagger gauge, intro card
drawBossBar = function () {
  const F = World.fight; if (!F || !F.boss) return; const m = F.boss;
  const I = World.bossIntro;
  if (I && I.m === m && I.t < BOSS_T.intro) {
    I.t += 1 / 60;
    const k = Math.min(1, I.t / 0.2, (BOSS_T.intro - I.t) / 0.2), bh = R2(48 * k);
    ctx.fillStyle = UI.ink; ctx.fillRect(0, 0, W, bh); ctx.fillRect(0, H - bh, W, bh);
    if (I.t > 0.25) {
      ctx.globalAlpha = Math.min(1, (I.t - 0.25) / 0.2, (BOSS_T.intro - I.t) / 0.2);
      const epi = m.d.epi || BOSS_EPI[m.id] || '';
      if (epi) txt(epi, W / 2, H - 150, UI.dim || '#9a90aa', 20, 'center');
      txt(m.d.name, W / 2, H - 124, UI.accent, 36, 'center');
      ctx.fillStyle = UI.accent; ctx.fillRect(W / 2 - 120, H - 80, 240, 2);
      ctx.globalAlpha = 1;
    }
    return;
  }
  if (!m.alive && m.deadT > 1) return;
  const w = 320, x = W - 16 - w, y = 40;
  txt(m.d.name, W - 16, 10, m.enraged ? '#ef6a3a' : UI.text, 20, 'right');
  gauge(x, y, w, 10, m.hp / m.max, m.enraged ? '#ef6a3a' : m.phase ? '#ef6a3a' : '#c63a34', { bg: '#2a1a18', bottom: '#8e2230', ghost: m.lag });
  ctx.fillStyle = UI.ink; for (const p of (m.boss.phases || [])) ctx.fillRect(R2(x + w * p.hp) - 1, y - 2, 2, 14);
  gauge(x, y + 16, w, 4, (m.stg || 0) / (m.stgMax || 100), m.groggy > 0 ? '#fffaf0' : '#ffe070', { bg: '#1e1830' });
  if (m.groggy > 0) txt('그로기', x, y + 24, '#ffe070', 20);
  else if (m.open > 0) txt('틈', x, y + 24, '#ffe070', 20);
};

// feedback #2: current main goal always on screen (top-left, under the HP cluster). Short form of the quest log's first line.
function goalLine() {
  try { const q = questList(); if (!q || !q[0]) return ''; let s = q[0][1] || ''; s = s.split(' (')[0]; const i = s.indexOf('. '); if (i > 0) s = s.slice(0, i + 1); return s === '…' ? '' : s; } catch (e) { return ''; }
}
{
  const hud0 = drawHUD;
  drawHUD = function () {
    hud0();
    if (World.busy || (World.fight && World.fight.boss) || !World.hero || Game.top() !== WorldMode) return;
    let s = goalLine(); if (!s) return;
    while (s.length > 4 && txtW(s, 20) > 440) s = s.slice(0, -2) + '…';
    const tw = txtW(s, 20); ctx.fillStyle = UI.ink; ctx.fillRect(12, 60, tw + 32, 28);
    ctx.fillStyle = UI.accent; ctx.fillRect(18, 70, 6, 8); txt(s, 30, 64, UI.text, 20);
  };
}
