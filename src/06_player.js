// ===================== PLAYER STATE =====================
let P = null;
function newPlayer() {
  return {
    hero: 'rian', name: '리안', lv: 1, exp: 0, gold: 60, cls: 'apprentice', path: null, locked: {},
    base: { hp: 60, mp: 24, atk: 6, mag: 10, def: 6, res: 6, spd: 7, luk: 5 },
    hp: 60, mp: 24, sp: 0, skills: { firebolt: 1 },
    inv: { potion: 2 }, eq: { wpn: 'staff0', arm: 'robe0', acc: null }, owned: {},
    flags: {}, kills: {}, keys: [null, null, null, null], map: 'home', x: null, y: null, dir: 0, steps: 0, time: 0, lastSave: 0,
  };
}
// 2026-12-18 user: 경험치가 너무 빨리 오른다 -> same early levels, steeper from Lv5 (x4 cap)
function expNext(lv) { const b = Math.floor(6 * Math.pow(lv, 1.5)) + 4; return Math.round(b * (lv <= 4 ? 1 : Math.min(4, 1 + 0.12 * (lv - 4)))); }
function passives() {
  const o = {};
  for (const id in P.skills) {
    const s = SKILLS[id], r = P.skills[id];
    if (!s || !s.pass || !r) continue;
    const p = s.pass(r); for (const k in p) o[k] = (o[k] || 0) + p[k];
  }
  for (const sl of ['wpn', 'arm', 'acc']) {
    const e = EQUIP[P.eq[sl]]; if (!e) continue;
    if (e.heatGain) o.heatGain = (o.heatGain || 0) + e.heatGain / 100; if (e.freezeImm) o.freezeImm = 1;
    if (e.crit) o.crit = (o.crit || 0) + e.crit / 100; if (e.cdr) o.cdr = (o.cdr || 0) + e.cdr / 100;
    if (e.pass) for (const k in e.pass) o[k] = (o[k] || 0) + e.pass[k];
  }
  if (o.revive) o.revive = Math.min(0.8, o.revive); if (o.cdr) o.cdr = Math.min(0.4, o.cdr); if (o.pierce) o.pierce = Math.min(1, o.pierce);
  return o;
}
function stats() {
  const b = P.base, s = { ...b };
  for (const k in s) s[k] = Math.floor(s[k]);
  for (const sl of ['wpn', 'arm', 'acc']) { const e = EQUIP[P.eq[sl]]; if (!e) continue; for (const k in s) if (e[k]) s[k] += e[k]; }
  { const a = typeof attrStats === 'function' ? attrStats() : {}; for (const k in a) if (k in s) s[k] += a[k]; } // 능력치 (06b_attrs)
  const p = passives();
  if (p.hpPct) s.hp = Math.floor(s.hp * (1 + p.hpPct));
  if (p.mpPct) s.mp = Math.floor(s.mp * (1 + p.mpPct));
  if (p.magPct) s.mag = Math.floor(s.mag * (1 + p.magPct));
  if (p.atkPct) s.atk = Math.floor(s.atk * (1 + p.atkPct));
  if (p.defPct) s.def = Math.floor(s.def * (1 + p.defPct));
  if (p.resPct) s.res = Math.floor(s.res * (1 + p.resPct));
  s.crit = 0.05 + s.luk * 0.004 + (p.crit || 0);
  s.critDmg = 1.5 + (p.critDmg || 0);
  s.p = p;
  return s;
}
function clampHP() { const s = stats(); P.hp = clamp(P.hp, 0, s.hp); P.mp = clamp(P.mp, 0, s.mp); }
function heroLook() { return P.hero === 'kaelf' ? (P.young ? 'kaelkid' : 'kaelfire') : CLASSES[P.cls].look; }
function addItem(id, n = 1) { if (EQUIP[id]) { P.owned[id] = (P.owned[id] || 0) + n; } else { P.inv[id] = (P.inv[id] || 0) + n; } }
function itemName(id) { return (ITEMS[id] || EQUIP[id] || { name: id }).name; }
function gainExp(n) {
  P.exp += n; const ups = [];
  while (P.lv < 40 && P.exp >= expNext(P.lv)) {
    P.exp -= expNext(P.lv); P.lv++;
    const g = CLASSES[P.cls].growth, before = stats();
    for (const k in g) P.base[k] += g[k] * (0.85 + Math.random() * 0.3);
    P.sp += 1; if (SP_MILE.includes(P.lv) && (P.flags.spMile || 0) < P.lv) { P.sp += 2; P.flags.spMile = P.lv; }
    const after = stats();
    P.hp += after.hp - before.hp; P.mp += after.mp - before.mp;
    ups.push({ lv: P.lv, d: Object.fromEntries(['hp', 'mp', 'atk', 'mag', 'def', 'res', 'spd'].map(k => [k, after[k] - before[k]])) });
  }
  if (ups.length && typeof freeSP === 'function') freeSP();
  if (ups.length) awakenCheck();
  return ups;
}
function skillRank(id) { const sk = SKILLS[id]; if (sk && sk.wsk) return weaponSkill() === id ? 1 : 0; return P.skills[id] || 0; }
function weaponSkill() { const e = EQUIP[P.eq.wpn]; return (e && e.ws) || null; }
// why a skill can never be learned in this run (null = still open)
function sealedWhy(id) {
  const s = SKILLS[id];
  if ((P.hero === 'kael') !== isIceTree(s.tree)) return P.hero === 'kael' ? '리안의 불꽃 기술이다' : '카엘의 얼음 기술이다';
  // every branch is open to both heroes (Rian 2026-12-22, Kael 2026-12-27)
  return null;
}
// level gates (2026-12-18 user: "레벨을 좀 더 높아야지 스킬트리를 늘릴 수 있게"): each row opens at a level, each rank costs more levels
const ROW_LV = { base: [1, 2, 4, 6, 8], path: [10, 13, 17, 21], K: [1, 5, 10], ice: [8, 11, 16, 21] };
// path opens only once every base skill is learned (absorb/surge count as one; firebolt not counted)
const BASE_NEED = 13;
function baseDone() { let n = 0; const seen = {}; for (const id in SKILLS) { const s = SKILLS[id]; if (s.tree !== 'base' || id === 'firebolt' || seen[id]) continue; const x = exclOf(id); if (x) seen[x] = 1; if (skillRank(id) > 0 || (x && skillRank(x) > 0)) n++; } return n; }
function pathReady() { return P.lv >= PATH_LV && baseDone() >= BASE_NEED; }
function rowLv(s) { return s.lv ?? (ROW_LV[s.tree === 'base' ? 'base' : s.tree === 'K' ? 'K' : isIceTree(s.tree) ? 'ice' : 'path'][s.y] || 1); }
function needLv(id, rank) { const s = SKILLS[id], st = s.max >= 5 ? 2 : s.max >= 3 ? 3 : s.max >= 2 ? 4 : 0; return rowLv(s) + st * Math.max(0, rank - 1); }
const SP_MILE = [5, 10, 15, 20, 25, 30, 35, 40];
function payMilestones() { let n = 0; const top = P.flags.spMile || 0; for (const m of SP_MILE) if (m > top && m <= P.lv) { n += 2; P.flags.spMile = m; } P.sp += n; return n; }
function canLearn(id) {
  const s = SKILLS[id], r = skillRank(id);
  if (r >= s.max) return { ok: false, why: '최대 레벨' };
  const sw = sealedWhy(id); if (sw) return { ok: false, why: sw, sealed: true };
  const nl = needLv(id, r + 1); if (P.lv < nl) return { ok: false, why: `Lv ${nl} 필요` };
  if (!r) for (const [rid, rr] of (s.req || [])) if (skillRank(rid) < rr) return { ok: false, why: `${SKILLS[rid].name} Lv${rr} 필요` };
  if (P.sp < 1) return { ok: false, why: '스킬 포인트 부족' };
  return { ok: true };
}
// what learning this would close forever (for the confirm prompt); null if nothing
function sealsOnLearn(id) {
  const s = SKILLS[id], out = [];
  const x = exclOf(id); if (x && !skillRank(id) && !skillRank(x) && !(P.locked && P.locked[x])) out.push(SKILLS[x].name);
  return out.length ? out : null;
}
function learnSkill(id) {
  const s = SKILLS[id]; P.locked = P.locked || {};
  const x = exclOf(id); if (x && !skillRank(x)) P.locked[x] = 1;
  if (s.tree !== 'base' && !P.path && P.hero === 'kael') { P.path = s.tree; changeClass(PATH_CLASS[s.tree]); if (P.lv >= DEEP_LV) changeClass(CLASSES[P.cls].next); } // Rian: no class change (2026-12-22)
  P.sp--; P.skills[id] = (P.skills[id] || 0) + 1; clampHP(); autoKey(id);
}
// Lv 15 on a chosen path: the second form awakens by itself (what the old 2nd class change gave)
function awakenCheck() {
  const c = CLASSES[P.cls];
  if (P.hero !== 'kael') return false; // Rian has no class change any more (2026-12-22); Kael's story keeps it
  if (P.path && c.tier === 1 && P.lv >= DEEP_LV && c.next) { changeClass(c.next); if (typeof toast === 'function' && World.toasts) toast(`${P.hero === 'kael' ? '서리가' : '불꽃이'} 각성했다 — ${CLASSES[P.cls].name}`, P.hero === 'kael' ? '#9ad8ff' : '#ffa630'); return true; }
  return false;
}
function activeSkills() { return Object.keys(SKILLS).filter(id => SKILLS[id].act && !SKILLS[id].wsk && skillRank(id) > 0); }
function resetSkills() {
  let n = 0; for (const id in P.skills) n += P.skills[id];
  n -= 1; // basic attack rank 1 free
  P.skills = { [basicSkill()]: 1 }; P.sp += n; P.keys = [null, null, null, null]; clampHP();
}
function changeClass(id) {
  const c = CLASSES[id]; const before = stats();
  P.cls = id;
  for (const k in (c.bonus || {})) P.base[k] += c.bonus[k];
  P.sp += 2;
  const after = stats(); P.hp = after.hp; P.mp = after.mp;
  for (const k in charCache) if (k.startsWith('hero')) delete charCache[k];
}
// ---- save ----
const SAVE_KEY = 'ember_heir_save_v2', KAEL_SAVE_KEY = 'ember_heir_kael_v1', CLEAR_KEY = 'ember_heir_clear';
// two save slots: Rian's story and Kael's story (opens after the first ending)
// 2026-12-23: Kael's part 1 (P.tale = 1, 11zz0_kael1.js) has a slot of its own
const KAEL1_SAVE_KEY = 'ember_heir_kael1_v1', RIAN2_SAVE_KEY = 'ember_heir_rian2_v1'; // Rian's part 2 (P.tale = 2, 11zz0_rian2a.js)
const saveKey = who => { const w = who || (P && (P.tale === 1 ? 'kael1' : P.tale === 2 ? 'rian2' : P.hero)) || 'rian'; return w === 'rian2' ? RIAN2_SAVE_KEY : w === 'kael1' ? KAEL1_SAVE_KEY : w === 'kael' ? KAEL_SAVE_KEY : SAVE_KEY; };
function saveData() { return JSON.parse(JSON.stringify(P)); }
// 2026-12-27: the record before this one is kept beside it (key + '_bak'); a record that can't be read falls back to it, and a failed write says so
function saveGame() { P.lastSave = Date.now(); try { const k = saveKey(), old = localStorage.getItem(k); if (saveOk(old)) localStorage.setItem(k + '_bak', old); localStorage.setItem(k, JSON.stringify(P)); if (P.hero !== 'kael' && !P.tale && P.flags.ending) localStorage.setItem(CLEAR_KEY, '1'); return true; } catch (e) { if (World.hero) toast('기록하지 못했다. 저장 공간을 확인해 주세요.', '#ff9a7a'); return false; } }
function saveOk(s) { try { const d = s && JSON.parse(s); return d && typeof d === 'object' && d.lv > 0 ? d : null; } catch (e) { return null; } }
function loadSave(who) { try { const k = saveKey(who), s = localStorage.getItem(k); return s ? saveOk(s) || saveOk(localStorage.getItem(k + '_bak')) : null; } catch (e) { return null; } }
function rianCleared() { try { if (localStorage.getItem(CLEAR_KEY)) return true; const d = loadSave('rian'); return !!(d && d.flags && d.flags.ending); } catch (e) { return false; } }
// a record with holes (null, or a number that is none) gets a new player's value there, one level deep too (T-20261227-9)
function mendSave(d, base = newPlayer(), deep = 1) {
  const o = Object.assign({}, base, d);
  for (const k in base) {
    const b = base[k], v = o[k]; if (b === null) continue;
    if (v === null || v === undefined || typeof v !== typeof b || Array.isArray(v) !== Array.isArray(b) || (typeof b === 'number' && !Number.isFinite(v))) o[k] = b;
    else if (deep && (k === 'eq' || k === 'base')) o[k] = mendSave(v, b, 0);
  }
  if (deep) for (const g of ['inv', 'skills', 'owned']) for (const k in o[g]) if (o[g][k] === null) delete o[g][k];
  return o;
}
function applySave(d) { P = mendSave(d); P.keys = P.keys || [null, null, null, null]; P.flags = P.flags || {}; P.owned = P.owned || {}; P.locked = P.locked || {}; if (!P.path && CLASSES[P.cls] && CLASSES[P.cls].branch) P.path = CLASSES[P.cls].branch; if (P.map && !MAPS[P.map]) { P.map = P.tale === 1 ? 'kv1' : P.tale === 2 ? 'r1vale' : 'village'; P.x = null; } migrateSkills(); awakenCheck(); clampHP(); }
// skills that no longer exist (the old 불사조 사제 path became 소환사): refund their points, clear their hotkeys
function migrateSkills() {
  let back = 0; for (const id in P.skills) if (!SKILLS[id]) { back += P.skills[id]; delete P.skills[id]; }
  for (const id in P.locked) if (!SKILLS[id]) delete P.locked[id];
  P.keys = P.keys.map(k => k && SKILLS[k] ? k : null);
  if (back) { P.sp += back; P.flags.spRefund = back; }
  const ms = payMilestones(); if (ms) P.flags.spMilePaid = ms; // old saves: level-milestone SP paid once
}

// hotkeys A S D F: put a newly learned active skill in the first free slot
function autoKey(id) {
  const s = SKILLS[id]; if (!s || !s.act || s.basic) return;
  P.keys = P.keys || [null, null, null, null];
  if (P.keys.includes(id)) return;
  const i = P.keys.indexOf(null); if (i >= 0) { P.keys[i] = id; toast && World.toasts && toast(`${s.name} → [${keyName('s' + (i + 1))}] 키`, '#ffd08a'); }
}
