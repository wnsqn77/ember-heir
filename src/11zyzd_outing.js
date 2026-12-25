// ===================== 「톰의 소풍 지도」 (2026-12-25, IDEAS 111차-4) =====================
// A page on the Harven board for the rooms off the road: what was found, what is left, and where to begin looking. The confirm key marks one with the same gold nail as the hunting book (11zyk): the world map
// shows where it lies and the nail hangs over the way in. Four, eight and all twelve pay once each. Whether a place is done is read from what the game already keeps, so an old save has its due.
// New flags only: outTip, outPay (0..3).
const flagN = (pre, n) => { let k = 0; for (let i = 1; i <= n; i++) if (P.flags[pre + i]) k++; return k; };
const OUTING = { // name, maps, how to begin, done, record, the way in: a door to a map or a tile
  gale: { name: '바람골 흔들다리', on: ['plains'], hint: '평원 동쪽 언덕 위에 나무 문이 있다. 깃발을 잘 봐라.', done: () => P.flags.chest_gb2, door: 'galebridge' },
  hollow: { name: '속 빈 고목', on: ['forest'], hint: '숲 가운데의 죽은 고목은 속이 비었다. 불을 들고 올라라.', done: () => P.flags.holTop, rec: () => P.flags.holBest ? `${(P.flags.holBest / 10).toFixed(1)}초` : '', door: 'hollowtree' },
  eggs: { name: '알주머니 천장', on: ['forest'], hint: '숲 동쪽의 긴 사다리를 내려가다 보면 옆으로 난 굴이 있다. 머리 위를 봐라.', done: () => P.flags.chest_eg1, rec: () => P.flags.eggQuiet ? '조용히' : '', at: [113, 23] },
  nest: { name: '버섯 둥지', on: ['forest'], hint: '숲 동쪽 긴 사다리의 맨 아래에서 동쪽으로. 버섯이 길을 막는다.', done: () => P.flags.chest_ms1, at: [114, 35] },
  quarry: { name: '투석 갱도', on: ['mines2'], hint: '심층 가운데 층의 동쪽 끝. 날아오는 돌을 되받아쳐 벽을 부순다.', done: () => P.flags.chest_qr1, at: [92, 23] },
  slope: { name: '바위 비탈 아래', on: ['mines2'], hint: '심층 동쪽 아래의 비탈. 바위를 굴리면 바닥이 뚫린다.', done: () => P.flags.chest_bd1, at: [92, 29] },
  cart: { name: '막장 광차 달리기', on: ['mines2'], hint: '심층 위층의 옛 갱도 문. 광석을 많이 주워 메달을 받아라.', done: () => P.flags.cartMed > 0, rec: () => P.flags.cartBest ? `광석 ${P.flags.cartBest}` : '', door: 'cartrun' },
  ember: { name: '불씨 이어 나르기', on: ['snow1'], hint: '설원 아래 얼음 굴의 서쪽 호숫가. 화로에서 불씨를 들고 달려라.', done: () => P.flags.chest_em1, rec: () => P.embBest ? `${P.embBest.toFixed(1)}초` : '', at: [6, 36] },
  store: { name: '얼음 저장고', on: ['citadel1'], hint: '외성 하수도의 동쪽에 더 내려가는 사다리가 있다. 얼음으로 구덩이를 채워라.', done: () => P.flags.chest_ic1, at: [94, 36] },
  mirror: { name: '거울 얼음 방', on: ['citadel2'], hint: '내성 감옥 아래의 문. 불을 거울에 꺾어 등을 켠다.', done: () => P.flags.mir3, door: 'mirrorhall' },
  touch: { name: '네 가지 손길', on: TOUCH.map(T => T.map), hint: '갱도와 숲, 설원, 성채의 샛길에 힘이나 지혜로 여는 작은 문이 있다.', n: () => flagN('tch', TOUCH.length), of: TOUCH.length, left: () => TOUCH.filter((T, i) => !P.flags['tch' + (i + 1)]).map(T => T.map) },
  wind: { name: '바람이 새는 벽', on: WINDW.map(w => w[0]), hint: '막다른 벽에서 바람 소리가 나거든 마법으로 쳐 봐라. 지역마다 하나씩 있다.', n: () => wwCount(), of: WINDW.length, left: () => WINDW.filter((w, i) => !P.flags['wb' + (i + 1)]).map(w => w[0]) },
};
const OUT_PAY = [[4, 400], [8, 800], [12, 2000]], outIds = Object.keys(OUTING);
const outDone = k => { const T = OUTING[k]; return T.of ? T.n() >= T.of : !!T.done(); }, outN = () => outIds.filter(outDone).length, outKnown = k => outDone(k) || OUTING[k].on.some(n => nodeSeen(n)), outOpen = () => !isKael() && (P.flags.ember1 || outN() > 0);
const outMaps = k => { const T = OUTING[k]; return outDone(k) ? [] : T.left ? T.left() : T.on; };
let outWas = null, outT = 0;
function outCheck() { // a place was finished: say so, and pay what is due
  const now = outIds.filter(outDone), fresh = outWas && outWas.p === P ? now.filter(k => !outWas.l.includes(k)) : []; outWas = { p: P, l: now };
  for (const k of fresh) { toast(`톰의 소풍 지도: ${OUTING[k].name} (${now.length}/${outIds.length})`, UI.accent); if (P.bookPin === 'o_' + k) P.bookPin = null; if (!P.flags.outTip) { P.flags.outTip = 1; toast('하르벤 게시판에서 볼 수 있다', UI.accent); } }
  if (picOpen() && !P.flags.picTip) { P.flags.picTip = 1; toast('소풍 지도를 다 채웠다! 톰이 게시판에서 기다린다', UI.accent); }
  while ((P.flags.outPay || 0) < 3 && now.length >= OUT_PAY[P.flags.outPay || 0][0]) { const [n, g] = OUT_PAY[P.flags.outPay || 0]; P.flags.outPay = (P.flags.outPay || 0) + 1; P.gold += g; Snd.sfx('coin'); toast(`소풍 지도 ${n}곳 +${g}G`, UI.accent); if (n === 12) give('elixir', 2, true); }
}
function outingPage() {
  return new Promise(done => {
    const ids = outIds, rows = Math.ceil(ids.length / 2), w = 920, h = rows * 44 + 164, x = (W - w) / 2, y = (H - h) / 2;
    Game.push({
      i: 0, update() {
        const n = ids.length; let i = this.i;
        if (nav('up') && i % rows) i--; if (nav('down') && i % rows < rows - 1 && i + 1 < n) i++; if (nav('left') && i >= rows) i -= rows; if (nav('right') && i < rows) i = Math.min(n - 1, i + rows);
        if (i !== this.i) { this.i = i; Snd.sfx('cur'); }
        if (pr('ok')) { consume('ok'); const k = ids[this.i]; if (!outKnown(k) || outDone(k)) Snd.sfx('cancel'); else { P.bookPin = P.bookPin === 'o_' + k ? null : 'o_' + k; Snd.sfx('ok'); } }
        if (pr('cancel')) { consume('cancel'); Snd.sfx('cancel'); Game.pop(this); done(); }
      },
      draw() {
        const N = outN(), nx = OUT_PAY.find(p => N < p[0]); win(x, y, w, h); txt('톰의 소풍 지도', x + 28, y + 18, UI.accent, 24); txt(`${N}/${ids.length}${nx ? ` · ${nx[0]}곳이면 ${nx[1]}G` : picOpen() ? ' · 게시판에서 소풍에 간다' : ''}`, x + w - 28, y + 20, UI.text, 20, 'right');
        ids.forEach((k, i) => {
          const T = OUTING[k], cx = x + 20 + Math.floor(i / rows) * 444, cy = y + 60 + (i % rows) * 44, on = i === this.i, kn = outKnown(k), dn = outDone(k); selRow(cx, cy, 436, 38, on);
          ctx.fillStyle = UI.ink; ctx.fillRect(cx + 14, cy + 11, 16, 16); ctx.fillStyle = dn ? UI.accent : '#342a48'; ctx.fillRect(cx + 16, cy + 13, 12, 12); // found or not
          txt(kn ? T.name : '???', cx + 42, cy + 8, on ? UI.accent : dn ? UI.text : UI.dim, 20); if (P.bookPin === 'o_' + k && !dn) bookNail(cx + 280, cy + 12);
          txt(!kn ? '' : T.of ? `${T.n()}/${T.of}` : dn ? (T.rec && T.rec()) || '찾음' : '', cx + 420, cy + 8, dn ? UI.text : UI.dim, 20, 'right');
        });
        const k = ids[this.i], T = OUTING[k], kn = outKnown(k), dn = outDone(k), fy = y + 60 + rows * 44 + 10; ctx.fillStyle = UI.frame; ctx.fillRect(x + 24, fy, w - 48, 2);
        txt(kn ? T.hint : '아직 가 보지 못한 곳에 있다.', x + 28, fy + 14, UI.text, 20); if (kn) txt(T.on.length > 1 ? '여러 곳' : MAPS[T.on[0]].name.split(' · ').pop(), x + 28, fy + 44, UI.dim, 20); if (kn && !dn) txt(P.bookPin === 'o_' + k ? '결정: 못을 뺀다' : '결정: 지도에 못을 박는다', x + w - 28, fy + 44, UI.dim, 20, 'right');
      },
    });
  });
}
function outSpots() { // the nail over the way in
  const k = (P.bookPin || '').slice(2), T = OUTING[k]; if (!T || outDone(k) || T.on.length > 1 || World.id !== T.on[0]) return []; if (T.at) return [[T.at[0] * TS + 16, T.at[1] * TS]];
  const e = World.ents.find(e => e.type === 'door' && e.to && e.to[0] === T.door); if (!e) return []; let y = e.y - 164; while (y < e.y - 40 && solidT(Math.floor(e.x / TS), Math.floor(y / TS))) y += 16; return [[e.x, y]]; // over its name, or lower where the rock is low
}
{
  const up = World.update; World.update = function (dt) { const r = up.apply(this, arguments); if (this.hero && !this.busy && !isKael() && (outT -= dt) <= 0) { outT = 0.5; outCheck(); } return r; };
  const dh = drawHits; drawHits = function (cx, cy, back) { const r = dh.apply(this, arguments); if (!back && P.bookPin && !World.busy && P.bookPin.startsWith('o_')) for (const [x, y] of outSpots()) bookNail(R2(x - cx) - 7, R2(nailY(x, y) - cy) + (Math.floor(gameTime * 3) % 2) * 4); return r; };
}
window.tOut = { ids: outIds, S: OUTING, n: outN, done: outDone, maps: outMaps, spots: () => outSpots(), page: () => outingPage(), pin: n => bookPinAt(n) }; // tests only
