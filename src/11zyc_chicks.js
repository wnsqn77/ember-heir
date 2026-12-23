// ===================== 「병아리 찾기」 (2026-12-24, IDEAS 80차-1) =====================
// Six chicks ran from the Harven coop on the night the fire was stolen. One sits on a ledge at the bottom of a long ladder in each of six rebuilt maps. They cheep
// when Rian is near, follow in a line once touched, and go in at the coop. All six home: gold and EXP once, and an egg bun to carry (full HP and MP, one at a time) after every 30 kills.
// Touching one counts at once, so nothing is lost by dying or leaving. New flags only: chickQ, chick1~6, chickHome, chickDone, eggAt.
const CHX = [['plains', 122, 19, '잿빛 평원'], ['forest', 108, 30, '속삭이는 숲'], ['mines1', 100, 27, '광산 위층'], ['mines2', 83, 33, '광산 아래층'], ['snow1', 140, 23, '서리 설원'], ['snow2', 67, 36, '서리의 사당']];
const CHX_EGG = 30, CHX_HEAR = 460, CHX_GAP = 0.2;
ITEMS.eggbread = { name: '달걀빵', desc: 'HP와 MP를 모두 회복한다. 그레타 할머니가 하르벤 닭장의 달걀로 굽는다. 한 번에 하나만 받는다.', price: 0, kind: 'full', bt: 1, fd: 1 };
CHX.forEach(c => { if (MAPS[c[0]] && MAPS[c[0]].name) c[3] = MAPS[c[0]].name; });
const chickOpen = () => !isKael() && !P.tale && !!P.flags.stolen;
const chickCount = () => CHX.filter((c, i) => P.flags['chick' + (i + 1)]).length;
const chickOut = () => chickOpen() ? chickCount() - (P.flags.chickHome || 0) : 0; // found, not home yet
const killSum = () => Object.values(P.kills || {}).reduce((a, b) => a + (+b || 0), 0);
const cheep = v => { Snd.tone(2300, 0.05, 'triangle', v, 0, null, 3000); Snd.tone(2600, 0.05, 'triangle', v, 0.09, null, 3200); };
let chickTrail = [], chickCry = 0, chickRest = 0;
async function coopTalk() {
  const f = P.flags, out = chickOut();
  if (f.chickDone) {
    const left = CHX_EGG - (killSum() - (f.eggAt || 0));
    if ((P.inv.eggbread || 0) > 0) return say('그레타 할머니', '아까 준 달걀빵부터 먹으렴. 식기 전에 먹어야 맛있단다.');
    if (left > 0) return say('그레타 할머니', `닭들이 아직 알을 품고 있구나. 바깥이 조금 더 조용해지면 또 낳을 게다. (몬스터 ${left}마리 더)`);
    f.eggAt = killSum(); await say('그레타 할머니', '마침 잘 왔다. 갓 낳은 달걀로 구운 빵이란다. 가다가 힘들 때 먹으렴.'); return give('eggbread');
  }
  if (!f.chickQ) {
    f.chickQ = 1; await say('', '닭장 문이 열려 있고 어미 닭이 안절부절못한다.');
    await say('그레타 할머니', '성화가 꺼지던 밤에 놀라서 병아리 여섯 마리가 달아났단다. 여섯 군데로 흩어진 모양이야. 긴 사다리 아래 선반을 좋아하니 귀를 기울여 보렴.');
    toast('새 목표: 병아리 찾기 (' + chickCount() + '/6)', UI.accent);
  }
  if (out > 0) {
    f.chickHome = chickCount(); for (let i = 0; i < out; i++) emit(17.6 * TS, 11 * TS - 10, 5, { cols: ['#ffe070', '#fffaf0'], ang: -Math.PI / 2, spread: 1, smin: 30, smax: 90, grav: 200, size: 4, lmax: 0.6, layer: 1 }); cheep(0.05);
    await say('', `병아리 ${out}마리가 어미 품으로 뛰어든다. (${f.chickHome}/6)`);
  }
  if ((f.chickHome || 0) < 6) return say('', '아직 못 돌아온 병아리: ' + CHX.filter((c, i) => !f['chick' + (i + 1)]).map(c => c[3]).join(', '));
  f.chickDone = 1; f.eggAt = killSum() - CHX_EGG; P.gold += 400; gainExpW(400); Snd.sfx('lvl');
  await say('그레타 할머니', '여섯 마리 다 왔구나! 고맙다, 리안. 이제 이 닭장 달걀은 네 것이기도 하단다. 지나는 길에 들르렴.'); toast('400 G · EXP 400 · 닭장에서 달걀빵을 받을 수 있다', UI.accent);
}
placeObj('village', 17, 10, '㉠', { type: 'obj', id: 'coop', prop: null, cond: () => chickOpen(), talk: () => coopTalk() });
{
  const hu = heroUpdate;
  heroUpdate = function (h, dt) {
    const r = hu.apply(this, arguments); if (h !== World.hero || !World.m || !chickOpen()) return r;
    const last = chickTrail[chickTrail.length - 1], x = h.x + h.w / 2, y = h.y + h.h; // the path the chicks walk: only grows while Rian moves
    if (!last || Math.abs(last[0] - x) + Math.abs(last[1] - y) > 1) { chickTrail.push([x, y, h.face, gameTime]); chickRest = 0; if (chickTrail.length > 240) chickTrail.shift(); } else chickRest += dt;
    const i = CHX.findIndex(c => c[0] === World.id); if (i < 0 || P.flags['chick' + (i + 1)] || World.busy || h.dead) return r;
    const cx = CHX[i][1] * TS + 16, cy = (CHX[i][2] + 1) * TS, d = Math.hypot(cx - x, cy - y);
    chickCry -= dt; if (d < CHX_HEAR && chickCry <= 0) { chickCry = 2.2; cheep(0.02 + 0.04 * (1 - d / CHX_HEAR)); floatW(cx, cy - 40, '삐약', '#ffe070', 20); }
    if (Math.abs(cx - x) < 40 && Math.abs(cy - y) < 40) {
      P.flags['chick' + (i + 1)] = 1; cheep(0.06); Snd.sfx('item'); emit(cx, cy - 12, 10, { cols: ['#ffe070', '#fffaf0'], smin: 30, smax: 110, grav: 200, size: 4, lmax: 0.6, layer: 1 });
      toast(`병아리가 따라온다 (${chickCount()}/6)` + (chickCount() === 6 ? ' 하르벤 닭장으로 데려가자' : P.flags.chickQ ? '' : ' 하르벤 닭장에서 달아난 것 같다'), UI.accent);
    }
    return r;
  };
  const ld = World.load; World.load = function () { chickTrail = []; chickCry = 0; return ld.apply(this, arguments); };
  const da = drawAllies;
  drawAllies = function (cx, cy) {
    da.apply(this, arguments); if (!World.hero || !World.m || !chickOpen() || !ASSET_MAN.pr_chick) return;
    const one = (x, y, fr, left) => { const X = x - cx, Y = y - cy; if (X > -40 && X < W + 40) drawAnim('pr_chick', fr, X, Y, { scale: BODY_K, flip: left }); };
    const i = CHX.findIndex(c => c[0] === World.id);
    if (i >= 0 && !P.flags['chick' + (i + 1)]) { const t = gameTime * 1.3, hop = Math.sin(t * 5) > 0.8 ? 4 : 0; one(CHX[i][1] * TS + 16, (CHX[i][2] + 1) * TS - hop, hop ? 1 : 0, Math.sin(t) < 0); }
    if (World.id === 'village') for (let k = 0; k < (P.flags.chickHome || 0); k++) { const t = gameTime * (0.35 + k * 0.05) + k * 1.7, go = Math.abs(Math.cos(t)) > 0.5; one(17.6 * TS + Math.sin(t) * (40 + k * 14), 11 * TS, go ? Math.floor(gameTime * 7 + k) % 2 : 0, Math.cos(t) < 0); }
    const n = chickOut(); if (!n || !chickTrail.length || World.mons.some(m => m.boss && m.alive)) return; // they keep out of boss fights
    for (let k = 0; k < n; k++) {
      const p = chickTrail[Math.max(0, chickTrail.length - 1 - Math.round((k + 1) * CHX_GAP * 60))], moving = chickRest < 0.1;
      one(p[0], p[1], moving ? Math.floor(gameTime * 9 + k) % 2 : 0, p[2] < 0);
    }
  };
  const ql = questList; questList = function () {
    const q = ql(), f = P.flags; if (!isKael() && !P.tale && (f.chickQ || chickCount())) q.push(['병아리 찾기', f.chickDone ? '완료 (하르벤 닭장에서 달걀빵을 받을 수 있다)' : chickCount() === 6 ? '병아리들을 하르벤 닭장으로 데려가자.' : `긴 사다리 밑 선반에서 삐약 소리를 찾자 (${chickCount()}/6): ` + CHX.filter((c, i) => !f['chick' + (i + 1)]).map(c => c[3]).join(' · '), !!f.chickDone]); return q;
  };
}
ENDING_LINES.push([() => P.flags.chickDone, '하르벤의 닭장은 아침마다 시끄럽다. 병아리 여섯 마리는 이제 광장까지 줄지어 나온다.']);
window.tChick = () => ({ spots: CHX, trail: chickTrail.length, out: chickOut() }); // tests only
