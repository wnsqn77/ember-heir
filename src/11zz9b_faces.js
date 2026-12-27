// ===================== 대화 얼굴 22장 (2026-12-27, REQ-ART-133, 134, 153~155, Gemini) =====================
// Pictures only (assets/pipeline/last_faces.py). A face goes to a name only where the drawing is that person: '???', shadows, the child Sirin,
// the Elda of 15 years ago and "손님" keep none, so nobody hidden is shown early.
const FACE_OF = {
  '톰': 'tom', '미나': 'mina', '한스': 'hans', '베른': 'bern', '룬새김꾼 오린': 'orin', '오린': 'orin', '젊은 보리': 'boriyoung',
  '벨라': 'bella', '교단 척후 벨라': 'bella', '베르크': 'berk', '교단 집행자 베르크': 'berk', '베일런': 'vaylen', '재의 감찰관 베일런': 'vaylen',
  '조장 헤일라': 'heila', '헤일라': 'heila', '등불지기 힐드': 'hild', '힐드': 'hild', '바르카': 'barka', '유나': 'yuna', '피난민 노인': 'refugee',
  '노아': 'noah', '서리골의 어머니': 'kmother', '이그나르': 'ignar', '염천사 이그나르': 'ignar', '산파': 'midwife',
  '젊은 여자': 'sirinyoung', // chapter 8 of Kael: Sirin at twenty, before the mask; the name is still unsaid and this face gives nothing away
};
// people whose face depends on where the story stands
const FACE_WHEN = {
  '시린': () => World.id === 'k8road' && 'sirinyoung',
  '아버지': () => /^kael/.test(P.hero) && 'kfather', '어머니': () => /^kael/.test(P.hero) && 'kmother', // Kael's parents, not the refugee family of Harven
  '모르칸': () => !!P.flags.r7won && 'morkan', // half of the mask falls at the end of chapter 7; before that the white mask of 08d
  '아르텐': () => isTale2() && 'arten', // the old man in the breaking stone; the vision in the tomb tells of a woman
};
// no picture of their own that fits yet: head and shoulders of the figure that stands there
const FACE_BODY = ['이스카', '광부 볼드', '소년 펠릭', '하나 할머니', '노래하는 노인'];
{
  const pk = portraitKey;
  portraitKey = function (name, look) {
    if (P && name !== P.name) { const w = FACE_WHEN[name], k = 'por_' + ((w && w()) || FACE_OF[name]); if (ASSET_MAN[k] && IMG[k]) return k; }
    return pk.apply(this, arguments);
  };
  const md = makeDialog;
  makeDialog = function (name, text, o = {}) {
    if (!o.look && FACE_BODY.includes(name)) { const e = World.ents && World.ents.find(e => e.type === 'npc' && e.name === name && NPC_LOOK[e.look]); if (e) o = Object.assign({}, o, { look: e.look }); }
    return md.call(this, name, text, o);
  };
}
Object.assign(window, { __faces: { key: (n, l) => portraitKey(n, l), OF: FACE_OF, WHEN: FACE_WHEN, BODY: FACE_BODY, say: (n, t, o) => { say(n, t, o); } } });
