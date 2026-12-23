// ===================== 제미나이가 그린 마을 사람과 물건 (2026-12-24, REQ-ART-033~043) =====================
// Looks only: the people who wore recoloured stand-ins get their own drawings (assets/pipeline/folk_gemini.py), and four places get their own things.
['sk_bath_cold', 'sk_bath_warm', 'sk_hearth_off', 'sk_hearth_on', 'sk_stones', 'grave_frost', 'grave_melt', 'bell_ice', 'bell_open'].forEach(n => defImgProp(n, n));
for (const id of ['barka', 'moa', 'greta', 'irma', 'yuna', 'heila', 'rune', 'runekid']) if (ASSET_MAN['fk_' + id + '_idle']) NPC_LOOK[id] = { k: 'fk_' + id, fit: 1, ds: BODY_K };
NPC_LOOK.yunasit = { mon: 'fk_yuna_crouch', fit: 1, ds: BODY_K };
if (NPC_LOOK.greta) SPEAKER_LOOK['그레타 할머니'] = 'greta'; else NPC_LOOK.greta = NPC_LOOK.granny;
// Yuna sits by the camp until someone has been to her father's grave
{ const dn = drawNPC; drawNPC = function (e, cx, cy) { return dn(e.id === 'yuna' && !P.flags.bkinGrave && !World.busy ? Object.assign({}, e, { look: 'yunasit' }) : e, cx, cy); }; }
MAPS.frostvale.props.push(['grave_frost', 85, 12, 0, () => !P.flags.bkinGrave], ['grave_melt', 85, 12, 0, () => !!P.flags.bkinGrave]);
// the ash bat really beats its wings now
if (ASSET_MAN.g2_ashbat) ENEMIES.ashbat.sp = Object.assign({}, ENEMIES.ashbat.sp, { key: 'g2_ashbat', fps: 10, ds: BODY_K, box: [57, 30] }); // hit size of the old drawing

// ---- 2026-12-24, REQ-ART-082, 083, 058: seventeen townsfolk and the man out of his cloak (assets/pipeline/folk_082.py) ----
if (ASSET_MAN.fk_tom_idle) {
  const own = k => ({ k: 'fk_' + k, fit: 1, ds: BODY_K });
  NPC_LOOK.oldman = NPC_LOOK.farmer; // people without a drawing of their own keep the plain old man
  for (const [look, k] of [['tom', 'tom'], ['hunter', 'tom'], ['inn', 'bori'], ['shop', 'hans'], ['mina', 'mina'], ['boy', 'felix'], ['woman', 'aunt'], ['farmer', 'farmer'], ['miner', 'bold'], ['merchant', 'benny'], ['carver', 'orin'], ['dorin', 'dorin'], ['mag', 'marg'], ['pio', 'pio'], ['otto', 'otto'], ['woodcutter', 'woodcutter'], ['hermit', 'hermit'], ['bern', 'bern'], ['defector2', 'uncloaked']]) NPC_LOOK[look] = own(k);
  SPEAKER_LOOK['오토'] = 'otto'; SPEAKER_LOOK['베른'] = 'bern'; SPEAKER_LOOK['은둔자'] = 'hermit';
  const BY_NAME = { '상인 오토': 'otto', '나무꾼': 'woodcutter', '은둔자': 'hermit', '베른': 'bern', '노인': 'oldman', '대장장이 제자 브란': 'oldman' };
  const ld = World.load; World.load = function () { const r = ld.apply(this, arguments); for (const e of this.ents) if (e.type === 'npc' && BY_NAME[e.name]) e.look = BY_NAME[e.name]; return r; };
}
