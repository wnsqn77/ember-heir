// ===================== PLAYER STATE =====================
let P = null;
function newPlayer() {
  return {
    name: '리안', lv: 1, exp: 0, gold: 60, cls: 'apprentice',
    base: { hp: 60, mp: 24, atk: 6, mag: 10, def: 6, res: 6, spd: 7, luk: 5 },
    hp: 60, mp: 24, sp: 0, skills: { firebolt: 1 },
    inv: { potion: 2 }, eq: { wpn: 'staff0', arm: 'robe0', acc: null }, owned: {},
    flags: {}, kills: {}, keys: [null, null, null, null], map: 'home', x: null, y: null, dir: 0, steps: 0, time: 0, lastSave: 0,
  };
}
function expNext(lv) { return Math.floor(6 * Math.pow(lv, 1.5)) + 4; }
function passives() {
  const o = {};
  for (const id in P.skills) {
    const s = SKILLS[id], r = P.skills[id];
    if (!s || !s.pass || !r) continue;
    const p = s.pass(r); for (const k in p) o[k] = (o[k] || 0) + p[k];
  }
  for (const sl of ['wpn', 'arm', 'acc']) { const e = EQUIP[P.eq[sl]]; if (!e) continue; if (e.heatGain) o.heatGain = (o.heatGain || 0) + e.heatGain / 100; if (e.freezeImm) o.freezeImm = 1; }
  return o;
}
function stats() {
  const b = P.base, s = { ...b };
  for (const k in s) s[k] = Math.floor(s[k]);
  for (const sl of ['wpn', 'arm', 'acc']) { const e = EQUIP[P.eq[sl]]; if (!e) continue; for (const k in s) if (e[k]) s[k] += e[k]; }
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
function heroLook() { return CLASSES[P.cls].look; }
function addItem(id, n = 1) { if (EQUIP[id]) { P.owned[id] = (P.owned[id] || 0) + n; } else { P.inv[id] = (P.inv[id] || 0) + n; } }
function itemName(id) { return (ITEMS[id] || EQUIP[id] || { name: id }).name; }
function gainExp(n) {
  P.exp += n; const ups = [];
  while (P.lv < 40 && P.exp >= expNext(P.lv)) {
    P.exp -= expNext(P.lv); P.lv++;
    const g = CLASSES[P.cls].growth, before = stats();
    for (const k in g) P.base[k] += g[k] * (0.85 + Math.random() * 0.3);
    P.sp += 1;
    const after = stats();
    P.hp += after.hp - before.hp; P.mp += after.mp - before.mp;
    ups.push({ lv: P.lv, d: Object.fromEntries(['hp', 'mp', 'atk', 'mag', 'def', 'res', 'spd'].map(k => [k, after[k] - before[k]])) });
  }
  return ups;
}
function skillRank(id) { return P.skills[id] || 0; }
function treeAvailable(tree) {
  if (tree === 'base') return true;
  const c = CLASSES[P.cls]; return c.branch === tree;
}
function canLearn(id) {
  const s = SKILLS[id], r = skillRank(id);
  if (r >= s.max) return { ok: false, why: '최대 레벨' };
  if (!treeAvailable(s.tree)) return { ok: false, why: '전직 필요' };
  if (s.tier === 2 && CLASSES[P.cls].tier < 2) return { ok: false, why: '2차 전직 필요' };
  for (const [rid, rr] of (s.req || [])) if (skillRank(rid) < rr) return { ok: false, why: `${SKILLS[rid].name} Lv${rr} 필요` };
  if (P.sp < 1) return { ok: false, why: '스킬 포인트 부족' };
  return { ok: true };
}
function activeSkills() { return Object.keys(SKILLS).filter(id => SKILLS[id].act && skillRank(id) > 0); }
function resetSkills() {
  let n = 0; for (const id in P.skills) n += P.skills[id];
  n -= 1; // firebolt rank 1 free
  P.skills = { firebolt: 1 }; P.sp += n; P.keys = [null, null, null, null]; clampHP();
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
const SAVE_KEY = 'ember_heir_save_v2';
function saveData() { return JSON.parse(JSON.stringify(P)); }
function saveGame() { P.lastSave = Date.now(); try { localStorage.setItem(SAVE_KEY, JSON.stringify(P)); return true; } catch (e) { return false; } }
function loadSave() { try { const s = localStorage.getItem(SAVE_KEY); return s ? JSON.parse(s) : null; } catch (e) { return null; } }
function applySave(d) { P = Object.assign(newPlayer(), d); P.keys = P.keys || [null, null, null, null]; P.flags = P.flags || {}; P.owned = P.owned || {}; clampHP(); }

// hotkeys A S D F: put a newly learned active skill in the first free slot
function autoKey(id) {
  const s = SKILLS[id]; if (!s || !s.act || s.basic) return;
  P.keys = P.keys || [null, null, null, null];
  if (P.keys.includes(id)) return;
  const i = P.keys.indexOf(null); if (i >= 0) { P.keys[i] = id; toast && World.toasts && toast(`${s.name} → [${'ASDF'[i]}] 키`, '#ffd08a'); }
}
