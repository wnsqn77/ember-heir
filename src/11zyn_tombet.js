// ===================== 「톰의 내기」 (2026-12-24, IDEAS 94차-1) =====================
// One short dare at a time on the Harven board. Winning pays at once, there is nothing to lose, and it can be swapped. Thirty kills after a win Tom pins up the next.
// The dares use counts the game already keeps: one go with a thing (11zya), a fire's run (11zyl), kills with things (11zyk), kills without a scratch, kills in ten seconds.
// The goal grows a little with the number won. New save field: P.bet { k, id, n, got, on, won, wait, i }. New flags: betTip, bet10. Rian's run only.
const BET = { wait: 30, show: 3, sec: 10 };
const BET_ONE = { plains: '건초 더미 하나로', forest: '통나무 하나로', mines1: '광차 한 번으로', mines2: '광차 한 번으로', snow1: '눈덩이 하나로', snow2: '고드름 하나로', citadel1: '얼음 창 하나로', citadel2: '샹들리에 하나로' };
const BETS = { // n by how far along; ok: can it be asked now
  one: { n: [3, 4, 5], ids: () => Object.keys(BET_ONE).filter(id => nodeSeen(id)), txt: b => `${MAPS[b.id].name}에서 ${BET_ONE[b.id]} ${b.n}마리 맞히기` },
  fire: { n: [4, 6, 8], txt: b => `불 하나로 불길 ×${b.n} 잇기` },
  clean: { n: [12, 18, 25], txt: b => `다치지 않고 ${b.n}마리 잡기` },
  thing: { n: [6, 10, 15], txt: b => `맵에 있는 물건으로 ${b.n}마리 잡기` },
  back: { n: [4, 6, 8], ok: () => nodeSeen('mines1') || nodeSeen('forest'), txt: b => `날아오는 돌이나 포자를 ${b.n}번 되받아치기` }, // 11zyr
  quick: { n: [4, 6, 8], txt: b => `${BET.sec}초 안에 ${b.n}마리 잡기` },
};
const BET_ORDER = ['one', 'clean', 'fire', 'one', 'quick', 'thing', 'back'];
CH_SKIP.add('톰의 내기'); // too small for a chapter card (11y)
let betShow = 0, betHp = null, betTimes = [];
const betOpen = () => huntOpen(); // the same start as the hunting ground: first ember lit, two maps seen
function betDraw(old) { // the next dare in turn
  const B = old || { won: 0, i: 0 }, i = B.i || 0; let k = BET_ORDER[i % BET_ORDER.length], id = null;
  if (k === 'one') { const L = BETS.one.ids(); if (L.length) id = L[(i * 3 + 1) % L.length]; else k = 'clean'; } if (BETS[k].ok && !BETS[k].ok()) k = 'clean';
  betTimes = []; return P.bet = { k, id, n: BETS[k].n[Math.min(2, Math.floor((B.won || 0) / 5))], got: 0, on: 0, won: B.won || 0, wait: 0, i: i + 1 };
}
function betNow() { if (!betOpen()) return null; const B = P.bet; if (B && B.wait > 0) return null; return B && BETS[B.k] && (B.k !== 'one' || BET_ONE[B.id]) ? B : betDraw(B); }
const betPay = () => 200 + P.lv * 15;
function betGot(v, best) { // v: how many now; best: only the highest single go counts
  const B = P.bet; if (!B || !B.on || !betOpen()) return; const was = B.got; B.got = best ? Math.max(B.got, v) : v; if (B.got !== was) betShow = BET.show; if (B.got < B.n) return;
  const g = betPay(); P.gold += g; B.on = 0; B.won++; B.wait = BET.wait; betShow = 0; Snd.sfx('lvl'); toast(`톰의 내기에서 이겼다! ${g} G`, UI.accent);
}
async function betBoard() {
  const B0 = P.bet; if (B0 && B0.won >= 10 && !P.flags.bet10) { P.flags.bet10 = 1; await say('톰', '열 번을 졌다. 열 번을! 이제 너한테 내기 걸면 다들 나를 말리더라. 자, 이건 단골 선물이야.'); await give('elixir', 2); }
  const B = betNow(); if (!B) return say('톰의 내기', `다음 내기를 생각하는 중이다.\n밖에서 ${P.bet ? P.bet.wait : BET.wait}마리 더 잡고 오면 새로 붙어 있을 것이다.`);
  await say('톰의 내기', `${BETS[B.k].txt(B)}.\n이기면 ${betPay()} G. 져도 잃는 것은 없다.` + (B.on ? ` (지금 ${B.got} / ${B.n})` : ''));
  const c = await choose(B.on ? ['계속한다', '다른 내기로 바꾼다'] : ['받는다', '다른 내기로 바꾼다', '그만둔다'], { cancel: B.on ? 0 : 2 });
  if (c === 1) { betDraw(B); return betBoard(); }
  if (c === 0 && !B.on) { B.on = 1; B.got = 0; betHp = null; betTimes = []; betShow = BET.show; Snd.sfx('ok'); if (!P.flags.betTip) { P.flags.betTip = 1; toast('받은 내기는 메뉴의 퀘스트에서 다시 볼 수 있다', UI.accent); } }
}
{
  const sn = sweepNote; sweepNote = function (n) { const B = P.bet; if (B && B.on && B.k === 'one' && World.id === B.id) betGot(n, true); return sn.apply(this, arguments); };
  const fl = fireLink; fireLink = function () { const r = fl.apply(this, arguments); if (P.bet && P.bet.k === 'fire') betGot(FCH.n + 1, true); return r; };
  const bn = bookNote; bookNote = function () { const r = bn.apply(this, arguments); if (P.bet && P.bet.k === 'thing') betGot(P.bet.got + 1); return r; };
  const km = killMon; killMon = function (m) {
    const was = m && m.alive && !m.boss, r = km.apply(this, arguments), B = P.bet; if (!was || m.alive || !B || !betOpen()) return r;
    if (B.wait > 0) { B.wait--; if (!B.wait) { betDraw(B); toast('게시판에 톰의 새 내기가 붙었다', UI.accent); } return r; }
    if (!B.on) return r;
    if (B.k === 'clean') betGot(B.got + 1);
    if (B.k === 'quick') { betTimes = betTimes.filter(t => gameTime - t < BET.sec && gameTime >= t); betTimes.push(gameTime); betGot(betTimes.length); }
    return r;
  };
  const up = World.update; World.update = function (dt) {
    const r = up.call(this, dt), B = P.bet; if (betShow > 0) betShow -= dt; if (!B || !B.on || !this.hero) return r;
    if (B.k === 'clean') { if (betHp != null && P.hp < betHp && B.got > 0) { B.got = 0; betShow = BET.show; toast('다쳤다. 내기는 처음부터', UI.text); } betHp = P.hp; }
    if (B.k === 'quick' && B.got && !betTimes.some(t => gameTime - t < BET.sec)) B.got = 0; return r;
  };
  const hud = drawHUD; drawHUD = function () {
    hud.apply(this, arguments); const B = P.bet; if (!(betShow > 0) || !B || !B.on || World.busy) return;
    const s = `내기 ${BETS[B.k].txt(B)}  ${B.got}/${B.n}`, w = R4(txtW(s, 20) + 16); ctx.fillStyle = UI.ink; ctx.fillRect(12, 142, w, 26); ctx.fillStyle = UI.accent; ctx.fillRect(12, 142, 4, 26); txt(s, 22, 145, UI.text, 20);
  };
  const ql = questList; questList = function () { const q = ql.apply(this, arguments), B = P.bet; if (B && B.on && betOpen()) q.push(['톰의 내기', `${BETS[B.k].txt(B)} (${B.got}/${B.n})`, false]); return q; };
}
window.tBet = () => P.bet; window.betBoardT = () => betBoard(); window.betDrawT = () => betDraw(P.bet); // tests only
window.questListT = () => questList(); window.fireLinkT = (x, y) => fireLink(x, y); // tests only
