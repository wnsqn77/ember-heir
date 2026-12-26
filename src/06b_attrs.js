// ===================== 능력치 (2026-12-22 user: "전직 없애고 스킬트리 아무거나 찍게, 능력치를 넣고 무기·스킬트리마다 구분") =====================
// No more class change: every tree is open to everyone (row level gates and either/or pairs stay). What sets a build
// apart now is four attributes, one per tree:
//   힘 str → 마검사(C)   지능 int → 대마법사(A)   정신 spi → 소환사(B)   인내 end → 용암법사(D)
// Sources: 5 each to start, +1 per skill rank learned in that tree, plus what the weapon carries (EQUIP[id].str/int/spi/end).
// Effects per point above 5: the tree's skills hit 1% harder, and a plain stat grows
//   힘 atk +1 · 지능 mag +1 · 정신 mp +1, res +0.5 · 인내 hp +4, def +0.5
// Kael keeps his class and awakening; his four branches feed the same four attributes (KATTR in 07hb_kaeltrees).
const ATTR_ORDER = ['str', 'int', 'spi', 'end'];
const ATTR = {
  str: { name: '힘', tree: 'C', title: '마검사', col: '#c63a34', what: '공격 +1' },
  int: { name: '지능', tree: 'A', title: '대마법사', col: '#ffa630', what: '마력 +1' },
  spi: { name: '정신', tree: 'B', title: '소환사', col: '#9ad8ff', what: 'MP +1 · 마법방어 +0.5' },
  end: { name: '인내', tree: 'D', title: '용암법사', col: '#bf9058', what: 'HP +4 · 방어 +0.5' },
};
const TREE_ATTR = { A: 'int', B: 'spi', C: 'str', D: 'end' };
const ATTR_BASE = 5, ATTR_DMG = 0.01;
let CUR_TREE = null; // the tree of the skill being cast right now (hits made while it is set are tagged with it)
function attrsOn() { return !!P; } // 2026-12-27: Kael has four branches of his own (07hb_kaeltrees)
function attrs() {
  const o = { str: ATTR_BASE, int: ATTR_BASE, spi: ATTR_BASE, end: ATTR_BASE };
  if (!attrsOn()) return o;
  for (const id in P.skills) { const s = SKILLS[id], a = s && TREE_ATTR[s.tree]; if (a) o[a] += P.skills[id] || 0; }
  for (const sl of ['wpn', 'arm', 'acc']) { const e = EQUIP[P.eq[sl]]; if (e) for (const k of ATTR_ORDER) if (e[k]) o[k] += e[k]; }
  return o;
}
// flat stats the attributes give (added in stats())
function attrStats() {
  if (!attrsOn()) return {};
  const a = attrs(), d = k => Math.max(0, a[k] - ATTR_BASE);
  return { atk: d('str'), mag: d('int'), mp: d('spi'), res: Math.floor(d('spi') * 0.5), hp: d('end') * 4, def: Math.floor(d('end') * 0.5) };
}
function treeMul(tree) { const k = attrsOn() && TREE_ATTR[tree]; return k ? 1 + Math.max(0, attrs()[k] - ATTR_BASE) * ATTR_DMG : 1; }
// what the status screen and the ending call the hero now: the leaning of the attributes
function heroTitle() {
  if (isKael()) return CLASSES[P.cls].name;
  const a = attrs(), k = ATTR_ORDER.reduce((b, x) => a[x] > a[b] ? x : b, 'int'), rest = Math.max(...ATTR_ORDER.filter(x => x !== k).map(x => a[x]));
  return a[k] >= 15 && a[k] - rest >= 4 ? `${ATTR[k].title} 성향의 화염술사` : '화염술사';
}
// weapons carry attributes (rarity 0/1/2/3 → about 2/4/6/9 points), named after what the weapon is
// Called from the last file (11zz_): many weapons are defined in later files and would be missed here.
function weaponAttrs() {
  Object.entries({
    staff0: { int: 2 }, dagger: { str: 1, spi: 1 }, staff1: { int: 2, spi: 1 }, nightstaff: { spi: 4 }, sword1: { str: 2, end: 1 },
    fang: { str: 3, spi: 1 }, staff2: { int: 4 }, sword2: { str: 3, end: 2 }, ifritclaw: { str: 4, end: 2 }, pickblade: { end: 4 },
    catstaff: { spi: 5, int: 1 }, staff3: { end: 3, int: 3 }, sword3: { str: 6 }, frostheart: { int: 5, spi: 1 }, oathsword: { str: 4, end: 2 },
    staff4: { spi: 6, int: 3 }, sword4: { str: 7, end: 2 }, staff5: { int: 9 }, trial20: { int: 6, str: 3 }, forgehammer: { end: 5, str: 2 },
  }).forEach(([id, a]) => { if (EQUIP[id]) Object.assign(EQUIP[id], a); });
  // any other weapon (side quests, drops) gets attributes from its look and rarity so none is left without
  for (const id in EQUIP) {
    const e = EQUIP[id]; if (e.slot !== 'wpn' || ATTR_ORDER.some(k => e[k])) continue;
    const n = [2, 4, 6, 9][e.rar || 0] || 2, lk = e.look || '';
    if (/sword|great/.test(lk)) { e.str = Math.ceil(n * 0.7); e.end = n - e.str; }
    else if (/dagger/.test(lk)) { e.str = Math.ceil(n / 2); e.spi = n - e.str; }
    else { e.int = Math.ceil(n * 0.7); e.spi = n - e.int; }
  }
}
STAT_KO.str = '힘'; STAT_KO.int = '지능'; STAT_KO.spi = '정신'; STAT_KO.end = '인내';
// the four skill points the old class change gave (2 on choosing a path at Lv 10, 2 on awakening at Lv 17) now come at those levels
function freeSP() {
  if (isKael()) return 0; const f = P.flags; let n = 0;
  if (P.lv >= PATH_LV && !f.spFree10) { f.spFree10 = 1; if (!P.path) n += 2; }
  if (P.lv >= DEEP_LV && !f.spFree17) { f.spFree17 = 1; if (!(P.path && CLASSES[P.cls].tier >= 2)) n += 2; }
  P.sp += n; return n;
}
{ const as0 = applySave; applySave = function (d) { const r = as0.apply(this, arguments); freeSP(); return r; }; }
