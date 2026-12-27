// 65차 (2026-12-23) drawn motion strips for eight big monsters (REQ-ART-054~057): walk 4 / attack 4 / hurt 1.
// Attack frames are 0 raise, 1 swing, 2 land, 3 recover, so the raised pose holds during the warning and lands with the hit.
// `box` keeps the old hitbox (the old picture's size in art px): only the look changes, never the fight.
[['treant', 'gm_nightmare', [89, 85], 9], ['crystal', 'gm_ifrit', [107, 77], 6], ['giant', 'gm_hardun', [80, 82], 6], ['sirin', 'gm_sirin', [63, 89], 5], ['heart', 'gm_heart', [137, 126], 5],
  ['dragon', 'gm_ignar', [137, 128], 7], ['golem', 'gm_hellcat', [63, 36], 7], ['ashwolf', 'gm_ashwolf', [60, 31], 10]].forEach(([id, key, box, fps]) => {
  if (!ASSET_MAN[key]) return; // same sp object, so the monsters copied from these get the new look too
  Object.assign(ENEMIES[id].sp, { key, atk: key + '_atk', hurt: ASSET_MAN[key + '_hurt'] ? key + '_hurt' : null, low: ASSET_MAN[key + '_low'] ? key + '_low' : null, fps, gm: 1, box });
});
function gmPose(m, sp) { const r = gmPose0(m, sp); if (window.tPose) (tPose[m.id] = tPose[m.id] || {})[r[0].replace(/^gm_[a-z]+|^g[23]_(sw_)?[a-z]+/, '') + ':' + (r[1] % ASSET_MAN[r[0]].n)] = 1; return r; } // window.tPose: test only
function gmPose0(m, sp) {
  if (sp.g2) return g2Pose(m, sp);
  const n = ASSET_MAN[sp.atk].n, last = n - 1;
  if (sp.hurt && (!m.alive || m.groggy > 0 || m.stun > 0 || (!m.boss && m.hurtT > 0))) return [sp.hurt, 0];
  if (m.st === 'wind') return [sp.atk, 0];
  if (m.st === 'dash') return [sp.atk, Math.min(last, 1 + (Math.floor(m.t * 8) % 2))];
  if (m.st === 'rec') return [sp.atk, m.wT > 0.25 ? Math.min(2, last) : last];
  if (m.st === 'cast') return [sp.atk, Math.floor(m.t * 5) % n];
  if (m.atkAnim > 0) { const t = m.atkT || 0; return [sp.atk, t < 0.55 ? 0 : t < 0.67 ? Math.min(1, last) : t < 0.92 ? Math.min(2, last) : last]; }
  if (sp.low && (m.hp < m.max * 0.35 || !m.alive)) return [sp.low, 0];
  // walkers stand on one frame when they stand still; flyers and the heart keep moving
  return [sp.key, m.fly || sp.low || Math.abs(m.vx) > 8 ? Math.floor(m.t * (sp.fps || 8)) : 0];
}
