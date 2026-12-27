// dialog faces (11zz9b_faces.js): who gets which picture in which part of the story, and nobody hidden is shown; then each new face once in the talk window
module.exports = async t => {
  const D = (f, a) => t.ev(f, a), ok = (n, c, x) => console.log((c ? 'ok   ' : 'BAD  ') + n, x === undefined ? '' : JSON.stringify(x));
  await t.wait(500); await D(() => localStorage.clear()); await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  const names = require('fs').readdirSync('src').flatMap(f => [...require('fs').readFileSync('src/' + f, 'utf8').matchAll(/\bsay\(\s*'([^'\n]+)'\s*,/g)].map(m => m[1]));
  const keys = (hero, map, flags, tale) => D(([names, hero, map, flags, tale]) => { const P = __dbg.P, W = __dbg.World, old = [P.hero, P.tale, W.id, P.flags]; P.hero = hero; P.tale = tale; W.id = map; P.flags = Object.assign({}, old[3], flags); const r = {}; for (const n of names) r[n] = __faces.key(n) || ''; [P.hero, P.tale, W.id, P.flags] = old; return r; }, [[...new Set(names)], hero, map, flags, tale]);
  const rian = await keys('rian', 'village', {}), kid = await keys('kaelf', 'kv1', {}), k8 = await keys('kaelf', 'k8road', {}), r6 = await keys('rian', 'r6deep', {}, 2), r9 = await keys('rian', 'r9top', { r7won: 1 }, 2);
  console.log('faces', Object.entries(rian).map(([n, k]) => n + '=' + (k || '-')).join(' '));
  const hid = ['???', '남쪽에서 온 손님', '견습생', '여자아이', '돌이 된 첫 화로지기', '아버지의 그림자', '어머니의 그림자', '손님의 그림자', '어린 카엘의 그림자', '꼬마 톰', '피난민 아버지', '피난민 어머니'];
  for (const [w, r] of Object.entries({ rian, kid, k8, r6, r9 })) ok('nobody hidden has a face: ' + w, hid.every(n => !r[n]), hid.filter(n => r[n]));
  ok('parents only in the story of Kael', !rian['어머니'] && !rian['아버지'] && kid['어머니'] === 'por_kmother' && kid['아버지'] === 'por_kfather');
  ok('Sirin at twenty and later', k8['시린'] === 'por_sirinyoung' && k8['젊은 여자'] === 'por_sirinyoung' && rian['시린'] === 'por_sirin' && r6['시린'] === 'por_sirin');
  ok('Morkan: whole mask, then half', r6['모르칸'] === 'por_whitemask' && r9['모르칸'] === 'por_morkan' && r9['흰 가면'] === 'por_whitemask');
  ok('Arten: only the man in the stone', !rian['아르텐'] && r6['아르텐'] === 'por_arten');
  ok('every face of the table has both pictures', await D(() => Object.values(__faces.OF).concat('kfather', 'morkan', 'arten').every(k => __dbg.ASSET_MAN ? __dbg.ASSET_MAN['por_' + k] && __dbg.ASSET_MAN['face_' + k] : true)));
  const long = '눈이 오면 불을 지펴라, 아가야. 밤은 길고 바람은 차단다. 문을 닫고 이리 와서 앉아라. 불은 데우고, 얼음은 지킨다. 둘 중 하나만으로는 겨울을 넘기지 못한단다. 그러니 둘 다 곁에 두어라.';
  await D(() => { __dbg.World.load('village', 'L'); }); await t.wait(500); await t.skip(60);
  for (const n of ['톰', '한스', '룬새김꾼 오린', '이그나르', '서리골의 어머니']) { await D(([n, l]) => __faces.say(n, l), [n, long]); await t.wait(150); await D(() => { __dbg.top.t = 999; }); await t.wait(150); ok('talks with a face: ' + n, await D(() => !!__dbg.top.por)); await t.shot('face_' + n.replace(/\s/g, '')); await t.skip(20); }
};
