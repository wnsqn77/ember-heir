// ===================== TALENTS (2026-12-19 user: 히어로 시즈식 스킬트리) =====================
// Principles taken: "specialization" points that bend an active skill (power / speed / embers), and a passive node grid
// bought with points from levels, grown outward from a start node, resettable for gold. The 4-path skill tree stays as it is.
const specTotal = () => Math.floor(P.lv / 2);
const specSpent = () => { let n = 0; for (const id in (P.spec || {})) for (const k in P.spec[id]) n += P.spec[id][k]; return n; };
const SPEC_MAX = 3;
const SPEC_MODS = [
  { k: 'pw', name: '위력', d: r => `이 스킬의 피해 +${r * 6}%` },
  { k: 'cd', name: '신속', basicName: '절약', d: (r, b) => b ? `MP 소모 -${r * 10}%` : `재사용 대기 -${r * 6}%` },
  { k: 'em', name: '잔불', d: r => `화상 확률 +${r * 6}%, 열기 획득 +${r * 25}%` },
];
const specOf = id => (P.spec && P.spec[id]) || {};
const specable = () => Object.keys(P.skills).filter(id => P.skills[id] > 0 && SKILLS[id] && SKILLS[id].act && !SKILLS[id].wsk && !SKILLS[id].pass);
// talent grid "화맥도": 7 x 5, start in the middle
const TAL_TYPES = {
  S: { name: '잿불의 씨앗', p: { hpPct: 0.02, mpPct: 0.02 } },
  m: { name: '불길', p: { magPct: 0.02 } }, a: { name: '완력', p: { atkPct: 0.02 } }, h: { name: '생명', p: { hpPct: 0.02 } },
  d: { name: '갑주', p: { defPct: 0.03 } }, r: { name: '고요', p: { resPct: 0.03 } }, p: { name: '샘', p: { mpPct: 0.03 } },
  c: { name: '예리함', p: { crit: 0.01 } }, b: { name: '불씨', p: { burnCh: 0.02 } }, g: { name: '열기', p: { heatGain: 0.05 } },
  K1: { name: '불의 심장', key: 1, p: { dmgHi: 0.06 } }, K2: { name: '흡혈의 불꽃', key: 1, p: { absorb: 0.015 } },
  K3: { name: '잿빛 갑주', key: 1, p: { dmgRed: 0.06 } }, K4: { name: '재빠른 손', key: 1, p: { cdr: 0.06 } },
};
const TAL_GRID = [
  ['K1', 'm', 'c', 'b', 'c', 'm', 'K2'],
  ['h', 'm', 'g', 'a', 'g', 'p', 'h'],
  ['d', 'r', 'h', 'S', 'h', 'r', 'd'],
  ['h', 'p', 'b', 'c', 'b', 'm', 'h'],
  ['K3', 'd', 'a', 'r', 'a', 'd', 'K4'],
];
const TAL_KO = { hpPct: ['최대HP', '%'], mpPct: ['최대MP', '%'], magPct: ['마력', '%'], atkPct: ['공격', '%'], defPct: ['방어', '%'], resPct: ['마방', '%'], crit: ['치명타', '%'], burnCh: ['화상 확률', '%'], heatGain: ['열기 획득', '%'], dmgHi: ['HP 절반 이상일 때 피해', '%'], absorb: ['준 피해 흡수', '%'], dmgRed: ['받는 피해 감소', '%'], cdr: ['재사용 대기 감소', '%'] };
const talDesc = t => Object.entries(TAL_TYPES[t].p).map(([k, v]) => `${TAL_KO[k][0]} +${Math.round(v * 1000) / 10}%`).join(', ');
const talKey = (x, y) => x + ',' + y;
const talTotal = () => Math.max(0, P.lv - 1);
const talSpent = () => Object.keys(P.tal || {}).length;
function talCanBuy(x, y) {
  P.tal = P.tal || {}; if (P.tal[talKey(x, y)]) return false;
  if (TAL_GRID[y][x] === 'S') return true;
  return [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => P.tal[talKey(x + dx, y + dy)]);
}
const resetCost = n => n * 30;
{
  const pv = passives;
  passives = function () {
    const o = pv();
    if (P && P.tal) for (const k in P.tal) { const [x, y] = k.split(',').map(Number), t = TAL_GRID[y] && TAL_GRID[y][x]; if (!t) continue; const p = TAL_TYPES[t].p; for (const q in p) o[q] = (o[q] || 0) + p[q]; }
    if (o.cdr) o.cdr = Math.min(0.4, o.cdr); if (o.absorb) o.absorb = Math.min(0.06, o.absorb); if (o.dmgRed) o.dmgRed = Math.min(0.35, o.dmgRed);
    return o;
  };
  const tc = tryCast;
  tryCast = function (id) {
    const h = World.hero, sp = id && P.spec && P.spec[id];
    if (!sp || !h) return tc(id);
    const before = SLOT.press[id], n0 = World.hits.length, mp0 = P.mp;
    SLOT.press[id] = -1; tc(id);
    if (SLOT.press[id] === -1) { SLOT.press[id] = before; return; } // not cast
    const sk = SKILLS[id];
    for (let i = n0; i < World.hits.length; i++) {
      const o = World.hits[i];
      if (sp.pw && !o.fixed) o.pw = (o.pw || 1) * (1 + 0.06 * sp.pw);
      if (sp.em) { o.burnBonus = (o.burnBonus || 0) + 0.06 * sp.em; o.heat = (o.heat ?? 1) * (1 + 0.25 * sp.em); }
    }
    if (sp.cd) { if (sk.basic) P.mp = Math.min(stats().mp, P.mp + Math.round((mp0 - P.mp) * 0.1 * sp.cd)); else h.cd[id] *= 1 - 0.06 * sp.cd; }
  };
  const ap = applySave;
  applySave = function (d) { ap(d); P.spec = P.spec || {}; P.tal = P.tal || {}; };
}

function makeTalent() {
  return {
    tab: 0, i: 0, k: 0, gx: 3, gy: 2, msg: '', msgT: 0, confirm: 0,
    update(dt = 1 / 60) {
      P.spec = P.spec || {}; P.tal = P.tal || {};
      if (this.msgT) this.msgT = Math.max(0, this.msgT - dt);
      if (pr('cancel') || pr('menu')) { consume('cancel'); consume('menu'); Snd.sfx('cancel'); if (this.confirm) { this.confirm = 0; return; } Game.pop(this); return; }
      if (pr('s1')) { consume('s1'); this.tab = 1 - this.tab; this.confirm = 0; Snd.sfx('cur'); return; }
      if (pr('s2')) { // reset this tab's points for gold (press twice)
        consume('s2'); const n = this.tab ? talSpent() : specSpent(), c = resetCost(n);
        if (!n) { Snd.sfx('bad'); this.say('되돌릴 포인트가 없다'); return; }
        if (!this.confirm) { this.confirm = 1; Snd.sfx('cur'); this.say(`S를 한 번 더 누르면 ${c}G로 초기화한다`); return; }
        this.confirm = 0; if (P.gold < c) { Snd.sfx('bad'); this.say('골드가 모자란다'); return; }
        P.gold -= c; if (this.tab) P.tal = {}; else P.spec = {}; clampHP(); Snd.sfx('coin'); this.say('포인트를 되돌렸다'); return;
      }
      if (this.tab === 0) {
        const L = specable(); if (!L.length) return; this.i = clamp(this.i, 0, L.length - 1);
        if (nav('up')) { this.i = (this.i + L.length - 1) % L.length; Snd.sfx('cur'); }
        if (nav('down')) { this.i = (this.i + 1) % L.length; Snd.sfx('cur'); }
        if (nav('left')) { this.k = (this.k + 2) % 3; Snd.sfx('cur'); }
        if (nav('right')) { this.k = (this.k + 1) % 3; Snd.sfx('cur'); }
        if (pr('ok')) {
          consume('ok'); const id = L[this.i], m = SPEC_MODS[this.k].k, cur = specOf(id)[m] || 0;
          if (specTotal() - specSpent() <= 0) { Snd.sfx('bad'); this.say('특화 포인트가 없다 (레벨 2마다 1)'); return; }
          if (cur >= SPEC_MAX) { Snd.sfx('bad'); this.say('이미 최대다'); return; }
          P.spec[id] = P.spec[id] || {}; P.spec[id][m] = cur + 1; Snd.sfx('learn'); this.popT = gameTime;
        }
      } else {
        if (nav('up')) { this.gy = (this.gy + 4) % 5; Snd.sfx('cur'); }
        if (nav('down')) { this.gy = (this.gy + 1) % 5; Snd.sfx('cur'); }
        if (nav('left')) { this.gx = (this.gx + 6) % 7; Snd.sfx('cur'); }
        if (nav('right')) { this.gx = (this.gx + 1) % 7; Snd.sfx('cur'); }
        if (pr('ok')) {
          consume('ok');
          if (P.tal[talKey(this.gx, this.gy)]) { Snd.sfx('bad'); this.say('이미 깨운 맥이다'); return; }
          if (talTotal() - talSpent() <= 0) { Snd.sfx('bad'); this.say('화맥 포인트가 없다 (레벨마다 1)'); return; }
          if (!talCanBuy(this.gx, this.gy)) { Snd.sfx('bad'); this.say('깨운 맥과 이어진 곳만 깨울 수 있다'); return; }
          P.tal[talKey(this.gx, this.gy)] = 1; clampHP(); Snd.sfx(TAL_TYPES[TAL_GRID[this.gy][this.gx]].key ? 'ult' : 'learn'); this.popT = gameTime;
          emit(this.nx(this.gx) + 28, this.ny(this.gy) + 28, 14, { cols: ['#fffaf0', '#ffe070', '#ffa630'], smax: 120, size: 4, layer: 3 });
        }
      }
    },
    say(s) { this.msg = s; this.msgT = 2; },
    nx(x) { return 64 + x * 104; }, ny(y) { return 156 + y * 100; },
    draw() {
      ctx.fillStyle = 'rgba(13,10,20,0.6)'; ctx.fillRect(0, 0, W, H);
      win(16, 16, W - 32, 44); txt('특성', 32, 26, UI.accent, 24);
      ['스킬 특화', '화맥도'].forEach((t, i) => { const x = 120 + i * 160; if (i === this.tab) nine('sel', x - 8, 20, 148, 36); txt(t, x + 66, 26, i === this.tab ? UI.accent : UI.dim, 20, 'center'); });
      txt('A 탭 · S 초기화 · Z 찍기 · X 닫기', W - 32, 28, UI.dim, 20, 'right');
      if (this.tab === 0) this.drawSpec(); else this.drawGrid();
      if (this.msgT) { win(W / 2 - 300, H - 76, 600, 52); txt(this.msg, W / 2, H - 62, UI.accent, 20, 'center'); }
    },
    drawSpec() {
      const L = specable(), left = specTotal() - specSpent();
      win(16, 68, W - 32, 56); txt(`특화 포인트 ${left} / ${specTotal()}`, 32, 84, left ? UI.accent : UI.dim, 24);
      txt('익힌 스킬 하나에 위력 · 신속 · 잔불을 최대 3단계씩 더한다', W - 32, 86, UI.dim, 20, 'right');
      win(16, 132, W - 32, H - 148);
      if (!L.length) { txt('아직 익힌 공격 스킬이 없다', W / 2, 300, UI.dim, 20, 'center'); return; }
      const rows = 11, top = clamp(this.i - 5, 0, Math.max(0, L.length - rows));
      L.slice(top, top + rows).forEach((id, j) => {
        const n = top + j, y = 144 + j * 48, sk = SKILLS[id], sp = specOf(id), on = n === this.i;
        selRow(24, y - 4, W - 48, 46, on);
        drawSkillIcon(id, 36, y); txt(sk.name, 84, y + 8, on ? UI.accent : UI.text, 20);
        SPEC_MODS.forEach((M, q) => {
          const x = 300 + q * 300, r = sp[M.k] || 0, sel = on && q === this.k;
          if (sel) nine('sel', x - 8, y - 2, 288, 42);
          txt(sk.basic && M.basicName ? M.basicName : M.name, x + 4, y + 8, sel ? UI.accent : UI.text, 20);
          for (let p = 0; p < SPEC_MAX; p++) { pxRect(x + 70 + p * 20, y + 12, 14, 14, UI.ink); pxRect(x + 72 + p * 20, y + 14, 10, 10, p < r ? UI.accent : '#342a48'); }
          if (sel) txt(M.d(Math.max(1, r + (r < SPEC_MAX ? 1 : 0)), sk.basic), x + 140, y + 8, UI.dim, 20);
        });
      });
    },
    drawGrid() {
      const left = talTotal() - talSpent();
      win(16, 68, 760, H - 84);
      txt(`화맥 포인트 ${left} / ${talTotal()}`, 32, 84, left ? UI.accent : UI.dim, 24);
      // links
      for (let y = 0; y < 5; y++) for (let x = 0; x < 7; x++) {
        const a = P.tal[talKey(x, y)];
        if (x < 6) { const b = P.tal[talKey(x + 1, y)]; pxRect(this.nx(x) + 56, this.ny(y) + 26, 48, 4, a && b ? '#bf9058' : '#342a48'); }
        if (y < 4) { const b = P.tal[talKey(x, y + 1)]; pxRect(this.nx(x) + 26, this.ny(y) + 56, 4, 44, a && b ? '#bf9058' : '#342a48'); }
      }
      for (let y = 0; y < 5; y++) for (let x = 0; x < 7; x++) {
        const t = TAL_GRID[y][x], T = TAL_TYPES[t], own = P.tal[talKey(x, y)], can = !own && talCanBuy(x, y), sel = x === this.gx && y === this.gy;
        const X = this.nx(x), Y = this.ny(y), sz = 56;
        if (sel) pxRect(X - 6, Y - 6, sz + 12, sz + 12, UI.accent);
        pxRect(X - 2, Y - 2, sz + 4, sz + 4, UI.ink);
        pxRect(X, Y, sz, sz, own ? (T.key ? '#c63a34' : '#8e2230') : can ? '#4e4264' : '#1e1830');
        pxRect(X + 4, Y + 4, sz - 8, sz - 8, own ? (T.key ? '#ffa630' : '#ef6a3a') : can ? '#6e6284' : '#342a48');
        if (T.key) { pxStar(X + 28, Y + 28, 12, own ? '#fffaf0' : '#9a90aa'); }
        else if (t === 'S') pxPoly([[X + 28, Y + 12], [X + 40, Y + 28], [X + 28, Y + 44], [X + 16, Y + 28]], own ? '#ffe070' : '#9a90aa');
        else txt(T.name[0], X + 28, Y + 14, own ? '#fffaf0' : can ? UI.text : '#6e6284', 24, 'center');
      }
      // detail
      const t = TAL_GRID[this.gy][this.gx], T = TAL_TYPES[t], own = P.tal[talKey(this.gx, this.gy)];
      win(784, 68, W - 800, H - 84);
      txt(T.name, 800, 84, T.key ? UI.accent : UI.text, 36);
      txt(T.key ? '핵심 맥' : t === 'S' ? '시작 맥' : '맥', W - 32, 96, UI.dim, 20, 'right');
      wrap(talDesc(t), W - 832, 24).forEach((l, i) => txt(l, 800, 140 + i * 30, UI.text, 24));
      txt(own ? '깨움' : talCanBuy(this.gx, this.gy) ? 'Z — 깨우기 (포인트 1)' : '이어진 맥을 먼저 깨워야 한다', 800, 220, own ? '#8cae52' : UI.dim, 20);
      // totals
      const sum = {}; for (const k in P.tal) { const [x, y] = k.split(',').map(Number); const p = TAL_TYPES[TAL_GRID[y][x]].p; for (const q in p) sum[q] = (sum[q] || 0) + p[q]; }
      txt('합계', 800, 272, UI.accent, 24);
      Object.entries(sum).slice(0, 12).forEach(([k, v], i) => { txt(TAL_KO[k][0], 800, 308 + i * 28, UI.dim, 20); txt(`+${Math.round(v * 1000) / 10}%`, W - 32, 308 + i * 28, UI.text, 20, 'right'); });
      if (!Object.keys(sum).length) txt('아직 깨운 맥이 없다', 800, 308, '#4e4264', 20);
      txt(`초기화 ${resetCost(talSpent())}G`, 800, H - 52, UI.dim, 20);
    }
  };
}
window.__loot = { GEM_FX, LOOT_SETS, RUNEWORDS, TAL_GRID, tryCast: id => tryCast(id), addItem: (i, n) => addItem(i, n), saveData: () => saveData(), applySave: d => applySave(d) }; // test hooks: page eval sees the pre-wrap globals
