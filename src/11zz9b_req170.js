// ===================== THE LAST GATHERED REQUEST: REQ-ART-170 (2026-12-27, assets/pipeline/last_170.py) =====================
// Drawing only. Four old fighters get finer strips (their hit boxes are the ones they had: B1_LOOK measures the old picture first), four people and the hooded man of the citadel their own bodies.
// What is not used, and why, stands in the pipeline file.
{
  const L4 = { k8captain: { k: 'g3_captain', fps: 6 }, wardenchief: { k: 'g3_wardenchief', fps: 5 }, vaylen: { k: 'g3_vaylen', fps: 7 }, golem: { k: 'g3_hellcat', fps: 8 } };
  for (const id in L4) if (ENEMIES[id] && ASSET_MAN[L4[id].k] && ASSET_MAN[L4[id].k + '_act']) B1_LOOK[id] = Object.assign({ a: L4[id].k + '_act', fr: [0, 1, 2, 3] }, L4[id]);
  for (const [look, k] of [['vaylen', 'g3_vaylen'], ['k8chief', 'g3_wardenchief']]) if (NPC_LOOK[look] && ASSET_MAN[k]) NPC_LOOK[look] = { mon: k, still: k, ds: 1 }; // the same man before and after the fight
  if (B1_LOOK.r6arten && ASSET_MAN.g2_stonehearth) B1_LOOK.r6arten.fps = 5;
  const own = k => ({ k: 'fk_' + k, fit: 1, ds: BODY_K });
  for (const [look, k] of [['hild', 'hild'], ['reffather', 'reffather'], ['refkid', 'refkid'], ['fvhunter', 'fvhunter']]) if (NPC_LOOK[look] && ASSET_MAN['fk_' + k + '_idle']) NPC_LOOK[look] = own(k);
  const V = MAPS.citadel1 && MAPS.citadel1.legend.V;
  if (V && V.e && ASSET_MAN.fk_defector_idle) { NPC_LOOK.fk_defector = own('defector'); Object.defineProperty(V.e, 'look', { get: () => P && P.flags.brDone && !isKael() ? 'defector2' : 'fk_defector', enumerable: true, configurable: true }); }
}
