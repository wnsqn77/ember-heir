// ===================== LOOT (2026-12-19 user: "히어로 시즈 게임알지? 거기 아이템이랑 스킬트리 방식 적용해줘") =====================
// Principles taken (no names or art copied): tiers above legendary, random affixes, 0-3 sockets with gems and runes,
// rune sequences that form a "rune word", small set bonuses, and the top tiers only after the ending (a "nightmare"-like gate).
// Generated items live in P.gen and are registered into EQUIP under ids that start with "g_", so every old screen keeps working.
function rndi(a, b) { return Math.floor(a + Math.random() * (b - a + 1)); }
RARITY.push({ name: '신화', col: '#8a6aa0' }, { name: '마염', col: '#c63a34' }, { name: '성화', col: '#ffe070' });
const RAR_MUL = [1, 1.08, 1.16, 1.25, 1.35, 1.45, 1.6];
// item bases: look, main stats as a function of item level
const LOOT_BASE = {
  staff: { slot: 'wpn', name: '지팡이', look: lv => lv >= 28 ? 'staff3' : lv >= 14 ? 'staff2' : 'staff', ramp: lv => lv >= 28 ? 'staff5' : lv >= 14 ? 'staff3' : 'staff1', st: lv => ({ mag: 3 + lv * 1.15, mp: lv * 0.6 }) },
  sword: { slot: 'wpn', name: '검', look: () => 'sword', ramp: lv => lv >= 20 ? 'sword3' : 'sword1', st: lv => ({ atk: 5 + lv * 1.0, mag: 1 + lv * 0.3 }) },
  great: { slot: 'wpn', name: '대검', look: () => 'great', ramp: () => 'sword2', st: lv => ({ atk: 6 + lv * 1.15, hp: lv }) },
  dagger: { slot: 'wpn', name: '단검', look: () => 'dagger', ramp: () => 'dagger', st: lv => ({ atk: 4 + lv * 0.8, crit: 4 }) },
  robe: { slot: 'arm', name: '로브', st: lv => ({ def: 2 + lv * 0.45, res: 3 + lv * 0.8 }) },
  armor: { slot: 'arm', name: '갑옷', st: lv => ({ def: 3 + lv * 0.85, res: 1 + lv * 0.4 }) },
  ring: { slot: 'acc', name: '반지', st: lv => ({ luk: 3 + lv * 0.2, mag: 1 + lv * 0.15 }) },
  neck: { slot: 'acc', name: '목걸이', st: lv => ({ mp: 10 + lv }) },
  charm: { slot: 'acc', name: '부적', st: lv => ({ def: 2 + lv * 0.2, res: 2 + lv * 0.2 }) },
};
const LOOT_BASE_W = [['staff', 5], ['sword', 2], ['great', 1], ['dagger', 1], ['robe', 3], ['armor', 2], ['ring', 2], ['neck', 1], ['charm', 1]];
// affixes: [key, value(lv), prefix]; pass.* keys go to passives()
const LOOT_AFX = [
  ['mag', lv => 1 + lv * 0.25, '타오르는'], ['atk', lv => 1 + lv * 0.25, '사나운'], ['hp', lv => 5 + lv * 1.5, '튼튼한'], ['mp', lv => 3 + lv, '맑은'],
  ['def', lv => 1 + lv * 0.3, '단단한'], ['res', lv => 1 + lv * 0.3, '고요한'], ['spd', lv => 1 + lv * 0.15, '날랜'], ['luk', lv => 1 + lv * 0.2, '행운의'],
  ['crit', () => rndi(1, 4), '날카로운'], ['cdr', () => rndi(1, 3), '재빠른'], ['heatGain', () => rndi(5, 12), '뜨거운'],
  ['pass.burnCh', () => rndi(3, 6) / 100, '불씨 깃든'], ['pass.dmgHi', () => rndi(3, 5) / 100, '용맹한'], ['pass.hpPct', () => rndi(2, 4) / 100, '굳건한'],
  ['pass.absorb', () => rndi(1, 2) / 100, '흡혈의', 3], ['pass.critDmg', () => rndi(8, 15) / 100, '잔혹한', 3],
];
const PASS_KO = { burnCh: ['화상 확률', v => `+${Math.round(v * 100)}%`], dmgHi: ['HP 절반 이상 피해', v => `+${Math.round(v * 100)}%`], hpPct: ['최대HP', v => `+${Math.round(v * 100)}%`],
  absorb: ['피해 흡수', v => `${Math.round(v * 100)}%`], critDmg: ['치명 피해', v => `+${Math.round(v * 100)}%`], magPct: ['마력', v => `+${Math.round(v * 100)}%`],
  defPct: ['방어', v => `+${Math.round(v * 100)}%`], dmgRed: ['받는 피해', v => `-${Math.round(v * 100)}%`], burnDmg: ['화상 피해', v => `+${Math.round(v * 100)}%`] };
const AFX_N = [0, 1, 2, 3, 4, 4, 5];
// gems give a different bonus by slot; runes are small alone but spell a rune word in order
ITEMS.gem_fire = { name: '홍염석', desc: '세공(메뉴 → 세공)으로 소켓에 박는다. 무기 마력+5 · 방어구 HP+20 · 장신구 열기 +5%', price: 120, kind: 'gem' };
ITEMS.gem_ice = { name: '청빙석', desc: '세공으로 소켓에 박는다. 무기 치명타 +2% · 방어구 마방+6 · 장신구 MP+15', price: 120, kind: 'gem' };
ITEMS.gem_leaf = { name: '녹엽석', desc: '세공으로 소켓에 박는다. 무기 공격+5 · 방어구 방어+6 · 장신구 행운+4', price: 120, kind: 'gem' };
ITEMS.rune_hwa = { name: '화(火)의 룬', desc: '소켓에 박으면 마력+2. 룬을 순서대로 박으면 룬 문장이 깨어난다.', price: 150, kind: 'gem' };
ITEMS.rune_hoe = { name: '회(灰)의 룬', desc: '소켓에 박으면 방어+2. 룬을 순서대로 박으면 룬 문장이 깨어난다.', price: 150, kind: 'gem' };
ITEMS.rune_myeong = { name: '명(明)의 룬', desc: '소켓에 박으면 마방+2. 룬을 순서대로 박으면 룬 문장이 깨어난다.', price: 150, kind: 'gem' };
ITEM_GLYPH.gem = ['star', '#82b6e2'];
const GEM_FX = {
  gem_fire: { wpn: { mag: 5 }, arm: { hp: 20 }, acc: { heatGain: 5 } },
  gem_ice: { wpn: { crit: 2 }, arm: { res: 6 }, acc: { mp: 15 } },
  gem_leaf: { wpn: { atk: 5 }, arm: { def: 6 }, acc: { luk: 4 } },
  rune_hwa: { any: { mag: 2 } }, rune_hoe: { any: { def: 2 } }, rune_myeong: { any: { res: 2 } },
};
const GEM_COL = { gem_fire: '#ef6a3a', gem_ice: '#82b6e2', gem_leaf: '#8cae52', rune_hwa: '#ffa630', rune_hoe: '#9a90aa', rune_myeong: '#fffaf0' };
const RUNEWORDS = [
  { name: '잿불의 맹세', seq: ['rune_hwa', 'rune_hoe'], st: {}, pass: { dmgHi: 0.06, burnCh: 0.05 }, desc: 'HP 절반 이상일 때 피해 +6%, 화상 확률 +5%' },
  { name: '새벽불', seq: ['rune_myeong', 'rune_hwa', 'rune_myeong'], st: { cdr: 5, heatGain: 15 }, pass: { hpPct: 0.05 }, desc: '재사용 -5%, 열기 획득 +15%, 최대HP +5%' },
  { name: '재의 장막', seq: ['rune_hoe', 'rune_hoe', 'rune_myeong'], st: { def: 10 }, pass: { dmgRed: 0.06 }, desc: '방어 +10, 받는 피해 -6%' },
];
// two small sets, dropped by bosses
const LOOT_SETS = {
  ashguard: { name: '재의 수호자', parts: ['ash_w', 'ash_a', 'ash_c'], b2: { pass: { defPct: 0.1 }, d: '방어 +10%' }, b3: { pass: { dmgRed: 0.08 }, d: '받는 피해 -8%' } },
  emberseer: { name: '잿불 예언자', parts: ['see_w', 'see_a', 'see_c'], b2: { pass: { magPct: 0.06 }, d: '마력 +6%' }, b3: { pass: { burnCh: 0.1, burnDmg: 0.3 }, d: '화상 확률 +10%, 화상 피해 +30%' } },
};
Object.assign(EQUIP, {
  ash_w: { slot: 'wpn', name: '재수호자의 대검', rar: 4, atk: 30, def: 8, hp: 40, price: 900, look: 'great', set: 'ashguard' },
  ash_a: { slot: 'arm', name: '재수호자의 갑주', rar: 4, def: 30, res: 14, hp: 60, price: 900, set: 'ashguard' },
  ash_c: { slot: 'acc', name: '재수호자의 인장', rar: 4, def: 10, res: 10, hp: 30, price: 700, set: 'ashguard' },
  see_w: { slot: 'wpn', name: '예언자의 지팡이', rar: 4, mag: 34, mp: 20, crit: 4, price: 900, look: 'staff2', set: 'emberseer' },
  see_a: { slot: 'arm', name: '예언자의 법의', rar: 4, def: 14, res: 26, mp: 30, price: 900, set: 'emberseer' },
  see_c: { slot: 'acc', name: '예언자의 눈', rar: 4, mag: 10, heatGain: 15, price: 700, set: 'emberseer' },
});
if (typeof WPN_RAMP !== 'undefined') { WPN_RAMP.ash_w = WPN_RAMP.sword2; WPN_RAMP.see_w = WPN_RAMP.staff3; }
function setCount(set) { return ['wpn', 'arm', 'acc'].filter(sl => P.eq[sl] && EQUIP[P.eq[sl]] && EQUIP[P.eq[sl]].set === set).length; }

// ---------- generation ----------
const LOOT_PENDING = {};
const isGen = id => typeof id === 'string' && id.startsWith('g_');
function lootGate() { return !!(P.flags.ending || P.flags.kaelDone); } // "after the story": the two top tiers can drop
function rollRarity(src) { // src: 0 monster, 1 elite, 2 boss
  const r = Math.random(), late = lootGate();
  if (src === 2) { if (late && r < 0.06) return 6; if (late && r < 0.3) return 5; if (r < 0.55) return 4; return 3; }
  if (src === 1) { if (late && r < 0.01) return 6; if (late && r < 0.06) return 5; if (r < 0.12) return 4; if (r < 0.35) return 3; if (r < 0.75) return 2; return 1; }
  if (late && r < 0.004) return 5; if (r < 0.01) return 4; if (r < 0.04) return 3; if (r < 0.14) return 2; if (r < 0.42) return 1; return 0;
}
function wpick(L) { let t = 0; for (const [, w] of L) t += w; let r = Math.random() * t; for (const [k, w] of L) { if ((r -= w) <= 0) return k; } return L[0][0]; }
function genItem(rar, ilvl) {
  const bk = wpick(LOOT_BASE_W), B = LOOT_BASE[bk], m = RAR_MUL[rar], st = {}, pass = {};
  const add = (k, v) => { if (k.startsWith('pass.')) { const p = k.slice(5); pass[p] = Math.round(((pass[p] || 0) + v) * 100) / 100; } else st[k] = (st[k] || 0) + Math.max(1, Math.round(v)); };
  const main = B.st(ilvl); for (const k in main) if (main[k]) st[k] = Math.max(1, Math.round(k === 'crit' ? main[k] : main[k] * m * rnd(0.92, 1.08)));
  const pool = LOOT_AFX.filter(a => !a[3] || rar >= a[3]).slice(); let pre = null;
  for (let i = 0; i < AFX_N[rar] && pool.length; i++) { const a = pool.splice(rndi(0, pool.length - 1), 1)[0]; add(a[0], a[1](ilvl)); if (!pre) pre = a[2]; }
  const sMax = rar <= 1 ? 1 : rar <= 3 ? 2 : 3, sMin = rar >= 4 ? 1 : 0, ns = rndi(sMin, sMax);
  const name = (pre ? pre + ' ' : '') + B.name;
  return { b: bk, rar, ilvl, st, pass, sock: Array(ns).fill(null), name };
}
function genMaterialize(id) {
  const g = (P.gen && P.gen[id]) || LOOT_PENDING[id]; if (!g) return;
  const B = LOOT_BASE[g.b], e = { slot: B.slot, name: g.name, rar: g.rar, gen: 1, price: Math.round((20 + g.ilvl * 15) * (1 + g.rar * 0.6)) };
  if (B.look) e.look = B.look(g.ilvl);
  for (const k in g.st) e[k] = g.st[k];
  const pass = Object.assign({}, g.pass);
  for (const gm of g.sock) { if (!gm) continue; const fx = GEM_FX[gm]; const o = fx.any || fx[B.slot] || {}; for (const k in o) e[k] = (e[k] || 0) + o[k]; }
  const rw = runewordOf(g);
  if (rw) { for (const k in rw.st) e[k] = (e[k] || 0) + rw.st[k]; for (const k in rw.pass) pass[k] = (pass[k] || 0) + rw.pass[k]; e.uniq = [`룬 문장 「${rw.name}」`, rw.desc]; }
  if (Object.keys(pass).length) e.pass = pass;
  EQUIP[id] = e;
  if (typeof WPN_RAMP !== 'undefined' && B.ramp) { WPN_RAMP[id] = WPN_RAMP[B.ramp(g.ilvl)] || WPN_RAMP.staff0; if (typeof wpIconCache !== 'undefined') delete wpIconCache[id]; }
}
function runewordOf(g) { return g.sock.length && g.sock.every(Boolean) ? RUNEWORDS.find(w => w.seq.length === g.sock.length && w.seq.every((r, i) => g.sock[i] === r)) : null; }
function newGenId() { return 'g_' + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36); }
function dropGen(x, y, src) {
  const id = newGenId(), rar = rollRarity(src), ilvl = clamp(P.lv + (src === 2 ? 2 : src === 1 ? 1 : 0) + rndi(-1, 1), 1, 42);
  LOOT_PENDING[id] = genItem(rar, ilvl); genMaterialize(id); dropItem(x, y, id); return id;
}
function dropGemRune(x, y) { dropItem(x, y, Math.random() < 0.6 ? ['gem_fire', 'gem_ice', 'gem_leaf'][rndi(0, 2)] : ['rune_hwa', 'rune_hoe', 'rune_myeong'][rndi(0, 2)]); }
{
  const np = newPlayer;
  newPlayer = function () { const p = np(); p.gen = {}; p.spec = {}; p.tal = {}; return p; };
  const ai = addItem;
  addItem = function (id, n = 1) { if (isGen(id) && LOOT_PENDING[id]) { P.gen = P.gen || {}; P.gen[id] = LOOT_PENDING[id]; delete LOOT_PENDING[id]; } return ai(id, n); };
  const ap = applySave;
  applySave = function (d) { ap(d); P.gen = P.gen || {}; for (const id in P.gen) genMaterialize(id); };
  const sd = saveData;
  saveData = function () { // forget generated items that were sold or thrown away
    if (P.gen) for (const id in P.gen) if (!(P.owned[id] > 0) && !Object.values(P.eq).includes(id)) delete P.gen[id];
    return sd();
  };
  const km = killMon;
  killMon = function (m) {
    const was = m.alive && !m.noReward && !isKael(), boss = !!m.boss, elite = !!m.elite;
    const x = m.x + m.w / 2, y = m.y + m.h / 2;
    km(m);
    if (!was || P.map === 'trial') return;
    if (boss) setTimeoutW(1.8, () => { dropGen(x, y - 20, 2); dropGen(x, y - 20, 1); dropGemRune(x, y - 20); if (Math.random() < 0.4) { const SL = Object.values(LOOT_SETS).filter(s => !s.story || P.flags.chiefDone), s = SL[rndi(0, SL.length - 1)]; dropItem(x, y - 20, s.parts[rndi(0, 2)]); } });
    else if (elite) { dropGen(x, y, 1); if (Math.random() < 0.25) dropGemRune(x, y); }
    else { if (Math.random() < 0.05) dropGen(x, y, 0); if (Math.random() < 0.03) dropGemRune(x, y); }
  };
  // passives: set bonuses
  const pv = passives;
  passives = function () {
    const o = pv();
    for (const k in LOOT_SETS) {
      const n = setCount(k), S = LOOT_SETS[k];
      if (n >= 2) for (const q in S.b2.pass) o[q] = (o[q] || 0) + S.b2.pass[q];
      if (n >= 3) for (const q in S.b3.pass) o[q] = (o[q] || 0) + S.b3.pass[q];
    }
    if (o.absorb) o.absorb = Math.min(0.06, o.absorb); if (o.dmgRed) o.dmgRed = Math.min(0.35, o.dmgRed);
    return o;
  };
  // item card: pass lines, sockets, set bonus
  const es = equipSpec;
  equipSpec = function (id) {
    const o = es(id), d = EQUIP[id]; if (!d) return o;
    if (d.gen && d.pass) for (const k in d.pass) if (PASS_KO[k]) o.push([PASS_KO[k][0], PASS_KO[k][1](d.pass[k])]);
    return o;
  };
  const ed = drawEqDetail;
  drawEqDetail = function (id, x, y, w, hh, cur) {
    const e = id && EQUIP[id]; let restore;
    if (e && e.set) { const S = LOOT_SETS[e.set], n = setCount(e.set); restore = e.uniq; e.uniq = [`세트 · ${S.name} (${n}/3)`, `2개: ${S.b2.d} · 3개: ${S.b3.d}`]; }
    ed(id, x, y, w, hh, cur);
    if (e && e.set) e.uniq = restore;
    const g = id && P.gen && P.gen[id];
    if (g && g.sock.length) { // socket row along the bottom of the card
      const sy = y + hh - 34; txt('소켓', x + 14, sy + 4, UI.dim, 20);
      g.sock.forEach((s, i) => { const sx = x + 76 + i * 32; pxRect(sx, sy + 2, 24, 24, UI.ink); pxRect(sx + 2, sy + 4, 20, 20, s ? GEM_COL[s] : '#342a48'); if (s) pxRect(sx + 6, sy + 8, 4, 4, '#fffaf0'); });
    }
  };
  // gems and runes on the ground: a small coloured diamond
  const dd = drawDrops;
  drawDrops = function (cx, cy) {
    const keep = World.drops; World.drops = keep.filter(d => !(d.kind === 'item' && GEM_COL[d.id])); dd(cx, cy); World.drops = keep;
    for (const d of keep) if (d.kind === 'item' && GEM_COL[d.id]) {
      const x = Math.round(d.x - cx), y = Math.round(d.y - cy + Math.sin(d.t * 4) * (d.onGround ? 2 : 0)), c = GEM_COL[d.id];
      pxPoly([[x + 8, y - 2], [x + 16, y + 6], [x + 8, y + 16], [x, y + 6]], UI.ink); pxPoly([[x + 8, y + 1], [x + 13, y + 6], [x + 8, y + 13], [x + 3, y + 6]], c); pxRect(x + 6, y + 4, 2, 2, '#fffaf0');
      if (Math.floor(d.t * 3) % 2) pxStar(x + 8, y - 6, 3, c);
    }
  };
}

// ---------- 세공 (socketing) screen: pick an item with an empty socket, then a gem ----------
function makeSocket() {
  const owned = () => { const L = []; for (const sl of ['wpn', 'arm', 'acc']) if (isGen(P.eq[sl])) L.push(P.eq[sl]); for (const id in P.owned) if (P.owned[id] > 0 && isGen(id) && !L.includes(id)) L.push(id); const eq = L.filter(id => Object.values(P.eq).includes(id)), rest = L.filter(id => !eq.includes(id)).sort((a, b) => P.gen[b].rar - P.gen[a].rar); return [...eq, ...rest].filter(id => P.gen[id]); };
  const gems = () => Object.keys(GEM_FX).filter(k => P.inv[k] > 0);
  return {
    i: 0, j: 0, mode: 0, top: 0, msg: '', msgT: 0,
    update(dt = 1 / 60) {
      const L = owned(); if (this.msgT) this.msgT = Math.max(0, this.msgT - dt);
      if (this.mode === 0) {
        if (pr('cancel') || pr('menu')) { consume('cancel'); consume('menu'); Snd.sfx('cancel'); Game.pop(this); return; }
        if (!L.length) return; this.i = clamp(this.i, 0, L.length - 1);
        if (nav('up')) { this.i = (this.i + L.length - 1) % L.length; Snd.sfx('cur'); }
        if (nav('down')) { this.i = (this.i + 1) % L.length; Snd.sfx('cur'); }
        if (nav('up') || nav('down') || !this.msgT) this.brk = null;
        this.top = clamp(this.top, this.i - 9, this.i);
        if (pr('s1')) { consume('s1'); const id = L[this.i]; if (Object.values(P.eq).includes(id)) { Snd.sfx('bad'); this.msg = '장착 중인 장비는 분해할 수 없다'; this.msgT = 1.5; return; }
          const v = Math.round(EQUIP[id].price * 0.6); if (this.brk !== id) { this.brk = id; Snd.sfx('cur'); this.msg = `한 번 더 ${keyName('s1')}: 분해 (+${v}G)`; this.msgT = 2.5; return; } this.brk = null; // A is a skill key: ask once (2026-12-27)
          P.owned[id]--; if (P.owned[id] <= 0) delete P.owned[id]; P.gold += v; Snd.sfx('coin'); this.msg = `분해했다 (+${v}G)`; this.msgT = 1.5; return; }
        if (pr('ok')) { consume('ok'); const g = P.gen[L[this.i]]; if (!g.sock.includes(null)) { Snd.sfx('bad'); this.msg = g.sock.length ? '빈 소켓이 없다' : '소켓이 없는 장비다'; this.msgT = 1.5; return; }
          if (!gems().length) { Snd.sfx('bad'); this.msg = '박을 보석이나 룬이 없다'; this.msgT = 1.5; return; } this.mode = 1; this.j = 0; Snd.sfx('ok'); }
      } else {
        const G = gems();
        if (pr('cancel') || !G.length) { consume('cancel'); Snd.sfx('cancel'); this.mode = 0; return; }
        if (nav('up')) { this.j = (this.j + G.length - 1) % G.length; Snd.sfx('cur'); }
        if (nav('down')) { this.j = (this.j + 1) % G.length; Snd.sfx('cur'); }
        if (pr('ok')) { consume('ok'); this.socket(L[this.i], G[this.j]); this.mode = 0; }
      }
    },
    socket(id, gm) {
      const g = P.gen[id], k = g.sock.indexOf(null); if (k < 0) return;
      g.sock[k] = gm; P.inv[gm]--; genMaterialize(id); clampHP();
      const rw = runewordOf(g); Snd.sfx(rw ? 'ult' : 'learn');
      if (rw) P.flags['rw' + RUNEWORDS.indexOf(rw)] = 1;
      if (rw) { flash('#ffa630', 0.3); this.msg = `룬 문장 ${jo(`「${rw.name}」`, '이', '가')} 깨어났다!`; } else this.msg = `${ITEMS[gm].name}을 박았다`;
      this.msgT = 2;
    },
    draw() {
      const L = owned(); this.i = clamp(this.i, 0, Math.max(0, L.length - 1));
      ctx.fillStyle = 'rgba(13,10,20,0.6)'; ctx.fillRect(0, 0, W, H);
      win(16, 16, W - 32, 44); txt('세공', 32, 26, UI.accent, 24);
      txt(this.mode ? `${keyName('ok')} 박기 · ${keyName('cancel')} 뒤로` : `${keyName('ok')} 보석 박기 · ${keyName('s1')} 분해 · ${keyName('cancel')} 닫기`, W - 32, 28, UI.dim, 20, 'right');
      win(16, 68, 420, 300);
      if (!L.length) txt('무작위 옵션 장비가 아직 없다', 226, 200, UI.dim, 20, 'center');
      L.slice(this.top, this.top + 11).forEach((id, k) => {
        const j = this.top + k, y = 80 + k * 26; selRow(24, y - 2, 404, 26, j === this.i);
        drawEqIcon(id, 34, y - 2); txt(eqName(id), 66, y, rarOf(id).col, 20);
        const g = P.gen[id]; g.sock.forEach((s, q) => pxRect(404 - (g.sock.length - 1 - q) * 14, y + 6, 10, 10, s ? GEM_COL[s] : '#4e4264'));
        if (Object.values(P.eq).includes(id)) mini('E', 340, y + 6, UI.accent);
      });
      if (L.length) drawEqDetail(L[this.i], 444, 68, W - 460, 300);
      // gem bag
      win(16, 376, W - 32, H - 392, { border: this.mode ? 'sel' : 'dim' });
      txt('보석 · 룬', 32, 388, UI.accent, 20);
      const G = gems();
      if (!G.length) txt('없음 — 몬스터·정예·보스가 떨어뜨린다', 32, 420, UI.dim, 20);
      G.forEach((gm, k) => {
        const cx = 32 + (k % 3) * 400, cy = 420 + Math.floor(k / 3) * 60;
        if (this.mode && k === this.j) { ctx.fillStyle = '#342a48'; ctx.fillRect(cx - 8, cy - 6, 392, 56); ctx.fillStyle = UI.accent; ctx.fillRect(cx - 8, cy - 6, 4, 56); }
        pxRect(cx, cy, 20, 20, GEM_COL[gm]); txt(`${ITEMS[gm].name} x${P.inv[gm]}`, cx + 30, cy, UI.text, 20);
        const fx = GEM_FX[gm], s = Object.entries(fx.any || fx.wpn).map(([k2, v]) => `${STAT_KO[k2] || { crit: '치명', heatGain: '열기' }[k2]}+${v}`).join(' ');
        txt(fx.any ? s : '슬롯마다 다름', cx + 30, cy + 24, UI.dim, 20);
      });
      const rwY = H - 56; txt('룬 문장: ' + RUNEWORDS.map((w, i) => rwKnown(i) ? `${w.name}(${w.seq.map(r => ITEMS[r].name[0]).join('-')})` : `???(룬 ${w.seq.length}개)`).join(' · '), 32, rwY, '#8a6aa0', 20);
      if (this.msgT) txt(this.msg, W - 40, 388, UI.accent, 20, 'right');
    }
  };
}

// IDEAS 19차-3: rune words stay hidden until a story beat teaches them or the player finds one by luck
function rwKnown(i) { const f = P.flags; return !!(f['rw' + i] || (i === 0 && f.runeQ) || (i === 2 && f.runeMid) || (i === 1 && f.runeDone)); }
// IDEAS 19차-5: pickups of common/fine gear fold into one line, and at most 6 notices stay on screen
{
  const tt = toast;
  toast = function (text, col) {
    const T = World.toasts, gem = Object.keys(GEM_FX).some(k => text === `${ITEMS[k].name} 획득`), low = gem ? 'gem' : /^\[(일반|고급)\] .* 획득$/.test(text) ? 'gear' : null;
    if (low) {
      const o = T.find(x => x.low === low && x.t < 1.8);
      if (o) { o.n++; o.text = low === 'gem' ? `보석·룬 ${o.n}개 획득` : `장비 ${o.n}개 획득 (일반·고급)`; o.t = Math.min(o.t, 0.2); return; }
      tt(text, col); T[T.length - 1].low = low; T[T.length - 1].n = 1;
    } else tt(text, col);
    while (T.length > 6) { const k = T.findIndex(x => x.low); T.splice(k >= 0 ? k : 0, 1); }
  };
}
