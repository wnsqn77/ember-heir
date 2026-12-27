// ===================== Everyone gets a body of their own (2026-12-27, REQ-ART-134, 135, 150, 151, 152, 165, Gemini) =====================
// Pictures only (assets/pipeline/last_folk.py): Kael's home, the lost people of Frostvale, Stoneknee and Harben, the capital and the plains, the midwife,
// the inspectors and their chief, and the name-eater with its shadows. Hit boxes, numbers, stories and saves stay as they are.
const FOLK_BODY = { // person's id: picture
  k1dad: 'father', k2dad: 'father', k1mom: 'mother', k2mom: 'mother', k2momC: 'mother', k1noa: 'noah', k2res2: 'noah', k1old: 'singer', k2res3: 'singer', k2girl: 'snowgirl', k2kid: 'vkid', kid: 'vkid',
  k2wife: 'midwife', r2wife: 'midwife', r2wife2: 'midwife', r10wife: 'midwife', k4insp: 'palace', r5nA: 'inspector', r5nB: 'palace', r5nC: 'inspector', r5c: 'chief',
  valeHana: 'hana', valeBran: 'bran', valeToby: 'toby', k3tom: 'kidtom', skbath: 'bathkeeper', skold: 'stoneelder', k10pri: 'prisoner', r1smith: 'smithback', r1kid: 'kid2', r10ap: 'kid2',
  r5a1: 'citywoman', r5a2: 'lampseller', r5a3: 'citykid', r5a4: 'lampgranny', r7n1: 'springkid', r2nMil: 'millelder', r2nShe: 'shepherd', r2nFer: 'peddler',
};
{
  const has = k => !!ASSET_MAN['fk_' + k + '_idle'], own = (k, mode) => Object.assign({ k: 'fk_' + k, fit: 1, ds: BODY_K }, mode ? { mode } : {});
  for (const id in FOLK_BODY) { const k = FOLK_BODY[id]; if (has(k)) NPC_LOOK['fk_' + k] = own(k); else delete FOLK_BODY[id]; }
  if (has('refelder')) NPC_LOOK.refugee = own('refelder'); // the same old man in his purple hood, drawn finer
  // the shadows of the burned village are the people themselves, in frost
  if (has('mother')) NPC_LOOK.g_mother = own('mother', 'frost'); if (has('father')) NPC_LOOK.g_man = own('father', 'frost'); if (has('snowgirl')) NPC_LOOK.g_kid = own('snowgirl', 'frost'); if (has('elda')) NPC_LOOK.g_elda = own('elda', 'frost');
  // told apart by who they are, not by the look they were given in the story: set the first time they are drawn or measured
  const dress = e => { const k = e && e.id && FOLK_BODY[e.id]; if (k && e.look !== 'fk_' + k) e.look = 'fk_' + k; };
  const dn = drawNPC; drawNPC = function (e, cx, cy) { dress(e); return dn(e, cx, cy); };
  const nh = npcHeight; npcHeight = function (e) { dress(e); return nh(e); };
  // the small face beside the words
  for (const [name, k] of Object.entries({ '노아': 'noah', '노래하는 노인': 'singer', '여자아이': 'snowgirl', '마을 아이': 'vkid', '하나 할머니': 'hana', '브란': 'bran', '토비': 'toby', '꼬마 톰': 'kidtom', '목욕간 주인': 'bathkeeper', '갇힌 여자': 'prisoner', '돌아온 대장장이': 'smithback', '돌아온 아이': 'kid2', '새 견습생': 'kid2',
    '왕도의 아주머니': 'citywoman', '등불 장수': 'lampseller', '왕도의 아이': 'citykid', '등불 거리 할머니': 'lampgranny', '봄의 아이': 'springkid', '방앗간 노인': 'millelder', '양치기': 'shepherd', '떠돌이 상인': 'peddler', '왕궁 감찰관': 'palace', '1과 감찰관': 'inspector', '2과 감찰관': 'palace', '3과 감찰관': 'inspector', '총감': 'chief', '화로지기회 총감': 'chief', '아버지': 'father', '어머니': 'mother' })) if (NPC_LOOK['fk_' + k] && !SPEAKER_LOOK[name]) SPEAKER_LOOK[name] = 'fk_' + k;
  const pk = portraitKey; portraitKey = function (name, look) { return name === '산파' && IMG.por_midwife && IMG.por_midwife.width ? 'por_midwife' : pk(name, look); };
  // ---- those who fight ----
  const put = (id, key, o) => { if (ASSET_MAN['g2_' + key] && ENEMIES[id]) { const s = Object.assign({}, ENEMIES[id].sp, { key: 'g2_' + key, atk: 'g2_' + key + '_act', ds: 1 }, o); delete s.mode; ENEMIES[id].sp = s; } };
  put('r5chief', 'chief', { fr: [3, 0, 2, 2] }); put('r3eater', 'nameeater', { fr: [0, 1, 2, 3], fps: 7 }); put('r1winter', 'housewinter', { fr: [0, 1, 2, 3], fps: 5 });
  if (ASSET_MAN.g2_nameless) for (const id of ['r3red', 'r3blue']) NEW_LOOK[id] = ['nameless', F4, 1, 6];
}
