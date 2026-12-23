// ===================== 카엘 1편의 사람들과 배경 그림 (2026-12-24, REQ-ART-091, 092, Gemini) =====================
// Pictures only (assets/pipeline/people_092.py): hit boxes, numbers and stories stay as they are.
if (ASSET_MAN.g2_whitecloak) for (const id of ['k2scout', 'k2hunter', 'k5mask', 'k5duel', 'k5fake']) if (ENEMIES[id]) { const s = Object.assign({}, ENEMIES[id].sp, { key: 'g2_whitecloak', atk: 'g2_whitecloak_act', fr: F4 }); delete s.mode; ENEMIES[id].sp = s; }
if (ASSET_MAN.g2_captain) NEW_LOOK.k8captain = ['captain', F4, 2, 4];
if (ASSET_MAN.g2_eraser) { const s = Object.assign({}, ENEMIES.k9eraser.sp, { key: 'g2_eraser', atk: 'g2_eraser_act' }); delete s.mode; ENEMIES.k9eraser.sp = s; }
if (ASSET_MAN.fk_whitemask_idle) NPC_LOOK.whitemask = { k: 'fk_whitemask', fit: 1, ds: BODY_K };
if (ASSET_MAN.fk_sirinyoung_idle) NPC_LOOK.k8sirin = { k: 'fk_sirinyoung', fit: 1, ds: BODY_K };
for (const [n, sky, mist] of [['before', '#121c38', ['#9a90aa', 0.4, 40]], ['white', '#d4cede', ['#d4cede', 0.3, 30]]]) if (ASSET_MAN['g' + n + '_back']) BG_SPEC[n] = { mist, sky, layers: [['g' + n + '_back', 0.05, n === 'white' ? 0 : 110], ['g' + n + '_middle', 0.18, n === 'white' ? 0 : 50], ['g' + n + '_front', 0.32, n === 'white' ? 0 : 10]] };
if (BG_SPEC.before) { MAPS.kv1.bg = 'before'; MAPS.kv2.bg = 'before'; }
if (BG_SPEC.white) { MAPS.kwhite.bg = 'white'; MAPS.kinner.bg = 'white'; }
if (ASSET_MAN.gbridge_back) { BG_SPEC.bridge = { sky: '#121c38', layers: [['gbridge_back', 0.05, 40]] }; MAPS.kbridge.bg = 'bridge'; }
if (ASSET_MAN.wolf_den) { defImgProp('wolf_den', 'wolf_den'); MAPS.k1hill.props.push(['wolf_den', 154, 17]); }
if (ASSET_MAN.fk_puppy_idle) { // Noa's dog: at play in the square until it runs off, and again once it is home
  NPC_LOOK.k1dog = { k: 'fk_puppy', fit: 1, ds: BODY_K };
  MAPS.kv1.legend['w'] = NPC('k1pup0', 'k1dog', '흰둥이', async () => { await say('', P.flags.k1done ? '흰둥이가 카엘의 손바닥을 핥고 배를 보인다.' : '흰둥이가 꼬리를 흔든다. 눈밭에 작은 발자국이 가득하다.'); }, { cond: () => !P.flags.k1old || !!P.flags.k1done });
  const y = MAPS.kv1.rows.findIndex(r => r.includes('K')), x = MAPS.kv1.rows[y].indexOf('K') + 2, r = MAPS.kv1.rows[y]; if (r[x] === '.') MAPS.kv1.rows[y] = r.slice(0, x) + 'w' + r.slice(x + 1);
}
