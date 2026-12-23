// ===================== NEW DRAWN CAST (2026-12-23, REQ-ART-072, 073, 075, 078, 079, 081, Gemini) =====================
// Pictures only: `box` keeps each hitbox where it was. g2_<name> = walk 4, g2_<name>_act = the poses named in `fr` [stand, raise, strike, hurt].
const F4 = [0, 1, 2, 3], F3 = [0, 0, 1, 2];
const NEW_LOOK = { // enemy id: [sheet, frames, draw scale, walk fps]
  bella1: ['bella', F4, BODY_K, 9], bella2: ['bella', F4, BODY_K, 9], bella3: ['bella', F4, BODY_K, 9], iska: ['iska', F4, 2, 7], executor: ['berk', F4, 2, 6], vaylen: ['vaylen', F4, 2, 7],
  archwarden: ['archwarden', F4, 2, 5], tombwarden: ['tombwarden', F4, 2, 6], wardenchief: ['wardenchief', F4, 2, 5], forgekeeper: ['forgekeeper', F4, 2, 5],
  runeguard1: ['runeguard', F4, BODY_K, 5], runeguard2: ['runeguard', F4, BODY_K, 5], runeguard3: ['runeguard', F4, BODY_K, 5], towerguard: ['runeguard', F4, BODY_K, 5],
  archguard: ['archarmor', F3, BODY_K, 6], tombskel: ['ashskel', F3, BODY_K, 7], raidcult: ['cultist', F3, BODY_K, 7], bat: ['fireskull', F3, BODY_K, 8], frostminer: ['frostminer', F3, BODY_K, 7],
  iceslime: ['frostspider', F3, 1, 9], frostwolf: ['frostwolf', F3, 1, 10], fvhound: ['frostwolf', F3, 1, 10], raidhound: ['frostwolf', F3, 1, 10], tombwisp: ['tombwisp', F3, BODY_K, 7], dog: ['wilddog', F3, 1, 9],
};
const newLookSp = ([name, fr, ds, fps], box, scale) => ({ key: 'g2_' + name, atk: 'g2_' + name + '_act', fr, ds, fps, scale, box, gm: 1, g2: 1 });
function newLookBox(id) { // hitbox of the old picture, measured in the browser once the images are in
  const sp = ENEMIES[id].sp; if (sp.box) return sp.box; const b = animBBox(sp.key); return [b.w, b.h];
}
let newLookDone = 0;
function newLookApply() {
  if (newLookDone) return; newLookDone = 1; const boxes = {};
  for (const id in NEW_LOOK) if (ENEMIES[id] && ASSET_MAN['g2_' + NEW_LOOK[id][0]]) boxes[id] = newLookBox(id);
  for (const id in boxes) ENEMIES[id].sp = newLookSp(NEW_LOOK[id], boxes[id], ENEMIES[id].sp.scale || 2);
}
function g2Pose(m, sp) {
  const f = sp.fr; if (!f) return [sp.key, !m.alive || m.stun > 0 || m.hurtT > 0 ? 4 : m.st === 'dash' || m.fly || Math.abs(m.vx) > 8 ? Math.floor(m.t * (sp.fps || 9)) % 4 : 0]; // small pack animals: hurt is the fifth frame
  if (!m.alive || m.groggy > 0 || m.stun > 0 || (!m.boss && m.hurtT > 0)) return [sp.atk, f[3]];
  if (m.st === 'wind') return [sp.atk, f[1]];
  if (m.st === 'dash') return [sp.atk, f[2]];
  if (m.st === 'rec') return [sp.atk, m.wT > 0.25 ? f[2] : f[0]];
  if (m.st === 'cast') return [sp.atk, Math.floor(m.t * 4) % 2 ? f[2] : f[1]];
  if (m.atkAnim > 0) { const t = m.atkT || 0; return [sp.atk, t < 0.55 ? f[1] : t < 0.95 ? f[2] : f[0]]; }
  return m.fly || Math.abs(m.vx) > 8 ? [sp.key, Math.floor(m.t * (sp.fps || 8)) % 4] : m.d.ai === 'fly' ? [sp.key, 0] : [sp.atk, f[0]];
}
{ const ld = World.load; World.load = function () { newLookApply(); return ld.apply(this, arguments); }; }
// the same people when they talk
for (const [id, ds] of [['bella', BODY_K], ['iska', 2], ['berk', 2], ['vaylen', 2]]) if (ASSET_MAN['g2_' + id]) NPC_LOOK[id] = { mon: 'g2_' + id, still: 'g2_' + id + '_act', ds };
// ---- small pack animals: one kind per land, so a pack is not the same face over and over ----
const SWARM = { plains: ['swarmrat', 'rat', '들쥐 도둑', 'dog', 26], forest: ['swarmsprout', 'sprout', '가시 새싹', 'slime', 36], cave: ['swarmcoal', 'coal', '석탄 꼬마', 'kobold', 30], snow: ['swarmrabbit', 'rabbit', '눈토끼 악령', 'iceslime', 30], ice: ['swarmtoy', 'icesoldier', '얼음 인형 병사', 'knight', 40] };
for (const th in SWARM) {
  const [id, pic, name, from, h] = SWARM[th], b = ENEMIES[from]; if (!b || !ASSET_MAN['g2_sw_' + pic]) continue;
  ENEMIES[id] = Object.assign({}, b, { name, ai: th === 'snow' || th === 'forest' ? 'hop' : 'walk', hp: Math.round(b.hp * (from === 'knight' ? 0.5 : 0.8)), spd: 70, shot: null, freeze: 0, scale: 2, look: null, drop: (b.drop || []).slice(0, 1), sp: { key: 'g2_sw_' + pic, atk: 'g2_sw_' + pic, fps: 9, ds: BODY_K, scale: 1, gm: 1, g2: 1, box: [Math.round(h * 1.25), Math.round(h * 1.3)] } });
}
function swarmPick(m) { if (m.noSwarm) return null; const s = SWARM[m.theme]; return s && ENEMIES[s[0]] && Math.random() < 0.34 ? s[0] : null; }
// ---- big structures behind the play layer, on flat open ground, always at the same spots ----
const BIGP = { // [picture, tiles of flat ground it needs, clear tiles above, fewest tiles to the next one, 1 = only under the open sky]
  plains: [['big_tree', 6, 7, 26, 1], ['windmill', 5, 7, 40, 1], ['hay_cart', 4, 3, 34, 1], ['stone_arch', 6, 5, 26]],
  forest: [['tree_trunk', 5, 7, 26, 1], ['mushroom_trio', 3, 3, 26], ['stone_shrine', 3, 4, 34]],
  cave: [['mine_gate', 6, 5, 26], ['amber_crystal', 3, 4, 40], ['mining_machine', 5, 5, 34]],
  snow: [['snow_pine', 4, 7, 20, 1], ['broken_wagon', 5, 4, 40], ['ice_pillars', 3, 5, 26]],
  ice: [['broken_pillar', 3, 5, 26], ['frozen_knight', 3, 5, 34], ['tattered_banner', 3, 5, 26]],
};
for (const th in BIGP) for (const [n] of BIGP[th]) defImgProp('bp_' + n, 'bp_' + n);
const BIGP_OFF = ['trial', 'cartrun', 'mirrorhall', 'hollowtree', 'chaintower', 'roots'];
function bigpFill() {
  const W0 = World, m = W0.m, L = BIGP[m.theme]; if (!L || m.bigp || BIGP_OFF.includes(W0.id) || m.noDecor) return; m.bigp = [];
  const keep = W0.ents.filter(e => ['npc', 'save', 'door', 'portal', 'obj', 'chest', 'sign'].includes(e.type)).map(e => [e.x / TS, e.y / TS - 1]).concat((m.props || []).filter(p => /house|statue|column|tree|^bp_/.test(p[0])).map(p => [p[1], p[2], 1]), Object.values(W0.sps || {}).map(p => [p[0] / TS, p[1] / TS - 1]));
  const g = (x, y) => W0.tileAt(x, y), put = []; let k = 0;
  for (let x = 3; x < W0.w - 3; x++) for (let y = 4; y < W0.h - 1; y++) {
    if (g(x, y) !== '.' || g(x, y + 1) !== '#') continue;
    for (let j = 0; j < L.length; j++) {
      const [n, w, h, far, sky] = L[(k + j) % L.length], a = x - (w >> 1);
      if (sky && m.under != null && y > m.under - 2) continue;
      let ok = 1; for (let i = 0; i < w && ok; i++) { if (g(a + i, y + 1) !== '#') ok = 0; for (let u = 0; u < h && ok; u++) if (!'.='.includes(g(a + i, y - u) || '#')) ok = 0; }
      if (!ok || keep.some(q => Math.abs(q[0] - x) < w / 2 + (q[2] ? 5 : 1.5) && Math.abs(q[1] - y) < h) || put.some(q => Math.abs(q[0] - x) < (q[2] === n ? far : 13) && Math.abs(q[1] - y) < (q[2] === n ? 16 : 7))) continue;
      put.push([x, y, n]); m.bigp.push(['bp_' + n, x, y, (x * 7 + y) % 2 === 0 && n !== 'windmill']); k++; break;
    }
  }
}
{ const ld = World.load; World.load = function () { const r = ld.apply(this, arguments); if (this.m) bigpFill(); return r; }; }
// old single trees give way to the new ones where one was drawn for that land
{ const swap = { plains: { deadtree1: 'bp_big_tree', deadtree2: 'bp_big_tree' }, snow: { ftree1: 'bp_snow_pine', ftree2: 'bp_snow_pine', ftree3: 'bp_snow_pine', fwagon: 'bp_broken_wagon' } };
  for (const id in MAPS) { const s = swap[MAPS[id].theme]; if (s && MAPS[id].props) MAPS[id].props = MAPS[id].props.map(p => s[p[0]] && ASSET_MAN[s[p[0]]] ? [s[p[0]], ...p.slice(1)] : p); } }
