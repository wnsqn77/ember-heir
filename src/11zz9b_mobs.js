// ===================== MONSTERS OF REQ-ART-148, 149, 164, 167 (2026-12-27, assets/pipeline/last_mobs.py) =====================
// Pictures only: every monster keeps the hit box, speed and timing it had. g3_<name> = four steps, g3_<name>_act = ready / gather / strike / back, one dot of the picture = one dot of the heroes.
// The ready and gather pictures show before the blow, whatever kind of blow it is: a dash, a heavy strike, a leap, a shot, or a flyer's swoop.
const G3 = { // enemy ids: [picture, steps a second, { ds: size of a dot, stand: frame of the attack strip it stands on, hurt: the frame when struck }]
  moth: ['wraith', 5], 'wisp k4wisp k8wisp': ['icewisp', 7], 'ghost k11ghost r3red r3blue r9red r9blue': ['frostghost', 6], 'ashbat minebat': ['ashbat', 10],
  raidhound: ['culthound', 9], r2dog: ['whitehound', 9], fvwarden: ['icepatrol', 5], k8guard: ['patrolman', 6], r8shield: ['shieldman', 5], k3ash: ['ashguard', 6], k3wisp: ['wickwisp', 6], k2ember: ['firemote', 9], r1wisp: ['lastwinter', 5], k6shade: ['ashshadow', 7], k6night: ['ashshadow', 5, { ds: 2 }],
  coinratking: ['ratboss', 9], coinrabbitking: ['rabbitboss', 8], tombwisp: ['tombwisp', 6], shroom: ['swamp', 5], 'bat k10spark': ['fireskull', 7], 'yeti k4yeti k8yeti r9yeti': ['frostfiend', 5, { ds: 1.5 }], k4beast: ['frostbeast', 5, { ds: 2 }], frostgolem: ['frostgolem', 4],
  'knight k11knight': ['iceskel', 6, { stand: 0, hurt: 0 }], 'lavaslime ashhand': ['ghoul', 6], gravekeeper: ['ghoul', 6, { ds: 1.5 }], 'swarmrabbit k1rabbit coinrabbit': ['rabbit', 9], 'mirrorman k11mirror r9mirror': ['mirrorman', 5],
};
const G3_ATK = { wolf: ['pl_m_wolf', 'pl_m_wolf_atk', 10], slime: ['pl_m_spider', 'pl_m_spider_atk', 8, { idle: 6 }], cinderwisp: ['pl_m_cinderwisp', 'pl_m_cinderwisp_atk', 6, { near: [1, 1, 2, 1], hurt: -1 }], emberslime: ['pl_m_ember_slime_atk', 'pl_m_ember_slime_atk', 0, { hop: [0, 1, 2, 3] }] }; // these walk on in their old picture (the slime only ever sits and leaps)
const g3Left = m => (m.st === 'wind' ? m.wT : m.lg === 'wind' ? m.lgT : null);
function g3Pose(m, sp) {
  const o = sp.o, A = sp.atk, K = sp.key, h = World.hero, g = m.g3 || (m.g3 = { air: -9, shot: -9, sT: m.shotT }), step = f => [K, Math.floor(m.t * (f || sp.fps)) % 4], N = o.near || [0, 1, 2, 3];
  if (!m.alive || m.stun > 0 || m.groggy > 0 || (!m.boss && m.hurtT > 0)) return o.hurt === -1 ? [K, 0] : [A, o.hurt ?? 3];
  const w = g3Left(m); if (w != null) return [A, N[w > 0.3 ? 0 : 1]];
  if (m.st === 'dash' || m.lg === 'go') return [A, N[2]];
  if (m.st === 'rec') return [A, N[m.wT > 0.25 ? 2 : 3]];
  if (m.st === 'cast') return [A, N[1]];
  if (m.atkAnim > 0) { const t = m.atkT || 0; return [A, N[t < 0.3 ? 0 : t < 0.6 ? 1 : t < 0.92 ? 2 : 3]]; }
  if (m.thf) { const T = m.thf, s = T.st; if (s === 'bite' || s === 'puff' || s === 'dig') return [A, 0]; if (T.king && T.all < 0.8) return [A, 1]; } // the king rears up when he comes, and squats to catch his breath
  if (!h || m.boss || m.thf || m.spawnT > 0) return m.fly || Math.abs(m.vx) > 8 ? step() : [K, 0];
  const dx = Math.abs(heroCX() - m.x - m.w / 2), dy = Math.abs(h.y + h.h / 2 - m.y - m.h / 2), sees = !h.dead && ((dx < (m.d.aggro || 180) && dy < (m.fly ? 220 : 90)) || (m.angry > 0 && dx < 500));
  if (m.d.shot) { // it draws breath before it throws or spits
    if (m.shotT > g.sT + 0.3) g.shot = gameTime; g.sT = m.shotT; const t = gameTime - g.shot; if (t < 0.4) return [A, N[t < 0.22 ? 2 : 3]];
    if (sees && dx < m.d.shot.range && m.shotT < 0.5) return [A, N[m.shotT > 0.25 ? 0 : 1]];
  }
  if (m.fly) { // it bites by flying into him: the arms go up on the way
    if (m.diveT > 0) return [A, N[2]]; if (m.retreat > 0.5) return [A, N[2]]; if (m.retreat > 0.25) return [A, N[3]];
    if (sees && !(m.retreat > 0) && m.d.ai === 'fly') { const gap = Math.max(dx - (m.w + h.w) / 2, dy - (m.h + h.h) / 2); if (gap < 60) return [A, N[gap < 34 ? 1 : 0]]; } return step();
  }
  if (m.d.ai === 'hop') { // gathers itself, leaps, lands
    const hop = o.hop; if (!m.onGround) { g.air = gameTime; return hop ? [A, hop[2]] : sees ? [A, 2] : step(); } if (hop && gameTime - g.air < 0.14) return [A, hop[3]]; if (sees && gameTime - g.air < 0.12) return [A, 3];
    if (m.aiT < 0.3 && (sees || hop)) return [A, hop ? hop[1] : m.aiT > 0.18 ? 0 : 1]; return hop ? [A, hop[0]] : o.idle ? step(o.idle) : [K, 0];
  }
  return Math.abs(m.vx) > 8 ? step() : o.stand != null ? [A, o.stand] : [K, 0];
}
function g3Mirror(m, sp) { // he carries the glass, turns with it, and staggers empty-handed when it is broken
  const off = m.mirOff > gameTime, b = off ? '_bare' : '', at = i => ['g3_mirrorman' + b + '_act', i];
  if (off && m.stun > 0 && m.alive) return ['g3_mirrorman_bare_daze', Math.floor(m.t * 5) % 3]; if (!m.alive || m.stun > 0 || m.hurtT > 0) return at(3);
  if (!off && m.turnT > 0) { const k = m.turnT / MIRM.turn; return ['g3_mirrorman_turn', k < 0.4 ? 1 : k < 0.8 ? 2 : 3]; }
  if (m.st === 'wind') return at(off || m.wT <= 0.3 ? 1 : 0); if (m.st === 'rec') return at(m.wT > 0.25 ? 2 : 3);
  return ['g3_mirrorman' + b, Math.abs(m.vx) > 8 ? Math.floor(m.t * sp.fps) % 4 : 0];
}
let g3Done = 0;
function g3Apply() { // once the pictures are in: the old ones are still needed to measure the hit boxes
  if (g3Done) return; g3Done = 1; newLookApply(); const L = [];
  for (const ids in G3) { const [pic, fps, o = {}] = G3[ids], key = 'g3_' + pic; if (ASSET_MAN[key] && ASSET_MAN[key + '_act']) for (const id of ids.split(' ')) L.push([id, key, key + '_act', fps, o]); }
  for (const id in G3_ATK) { const [key, atk, fps, o = {}] = G3_ATK[id]; if (ASSET_MAN[key] && ASSET_MAN[atk]) L.push([id, key, atk, fps, o]); }
  const B = {}; for (const [id] of L) if (ENEMIES[id] && ENEMIES[id].sp) B[id] = newLookBox(id);
  for (const [id, key, atk, fps, o] of L) { if (!B[id]) continue; const sp = { key, atk, fps, ds: o.ds || 1, scale: ENEMIES[id].sp.scale || 2, box: B[id], gm: 1, g2: 1, g3: 1, o }, pose = ENEMIES[id].mirror ? g3Mirror : g3Pose; sp.still = m => pose(m, sp); ENEMIES[id].sp = sp; }
}
{ const ld = World.load; World.load = function () { g3Apply(); return ld.apply(this, arguments); }; }
window.tMobs = { G3, G3_ATK, MAPS, scr: (x, y) => camScr(x, y), z: () => CAMZ.z, floor: (x, y) => floorY(x, y), all: () => { g3Apply(); return ENEMIES; } }; // tests only
