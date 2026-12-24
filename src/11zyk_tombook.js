// ===================== 「톰의 사냥 수첩」 (2026-12-24, IDEAS 90차-1) =====================
// How many monsters fell to each thing of the world instead of to a spell: one page on the Harven notice board, with where to try each. What was never used stands out.
// 10, 30 and 60 with one thing pay a little; ten with every one of them pays once. New save field: P.tbook { kind: count }. New flags: tbookTip, tbookAll.
// The things say who they are: dmgMon's option `prop`, a burning's `prop`, or bookAs() around a plain monTakeDmg.
const TBK = { // kind: [name, map it is first met on, how]
  hay: ['건초 더미', 'plains', '언덕 위의 건초를 비탈 쪽으로 친다. 불을 붙이면 터진다.'],
  grass: ['타는 풀밭', 'plains', '마른 풀에 불을 놓고 적을 끌어들인다.'],
  log: ['통나무', 'forest', '높은 턱의 통나무를 쳐서 굴린다.'],
  cart: ['광차', 'mines1', '레일 위의 빈 광차를 민다.'],
  floor: ['무너진 바닥', 'mines1', '금 간 바닥을 세게 쳐서 아래의 적에게 떨어뜨린다.'],
  flag: ['깃발의 불똥', 'mines1', '적이 든 깃발에 불을 붙이면 둘레로 불똥이 떨어진다.'],
  snow: ['눈덩이', 'snow1', '비탈 꼭대기의 눈덩이를 친다. 구를수록 커진다.'],
  icl: ['큰 고드름', 'snow2', '천장의 고드름을 맞혀 떨어뜨린다.'],
  spear: ['얼음 창', 'citadel1', '성벽 위의 큰 활을 쏜다.'],
  chan: ['샹들리에', 'citadel2', '연회장 천장의 샹들리에를 맞혀 떨어뜨린다.'],
  trap: ['가시와 용암', null, '적을 가시나 용암으로 밀어 넣는다.'],
};
const TBK_PAY = [[10, 100], [30, 300], [60, 600]], TBK_ALL = 2000; // kills with one thing, gold
let bookNow = null;
function bookAs(kind, fn) { const was = bookNow; bookNow = kind; try { return fn(); } finally { bookNow = was; } }
function bookNote(kind) {
  const T = TBK[kind]; if (!T) return; const B = P.tbook = P.tbook || {}, n = B[kind] = (B[kind] || 0) + 1, pay = TBK_PAY.find(p => p[0] === n);
  if (!P.flags.tbookTip) { P.flags.tbookTip = 1; toast('톰의 사냥 수첩에 적혔다. 게시판에서 볼 수 있다', UI.accent); }
  if (pay) { P.gold += pay[1]; Snd.sfx('coin'); toast(`사냥 수첩: ${T[0]} ${n}마리 (+${pay[1]}G)`, UI.accent); }
}
for (const k of Object.keys(LOG_KIND)) LOG_KIND[k].prop = k;
{
  const dm = dmgMon; dmgMon = function (m, o) { return bookAs((o && o.prop) || null, () => dm.apply(this, arguments)); }; // a spell inside a thing's blow is a spell again
  const km = killMon; killMon = function (m) { const k = m && m.alive && !m.boss ? bookNow : null, r = km.apply(this, arguments); if (k && !m.alive) bookNote(k); return r; };
}
const bookKnown = k => (P.tbook || {})[k] > 0 || !TBK[k][1] || nodeSeen(TBK[k][1]);
function tomBook() { // one page, two columns
  return new Promise(done => {
    const ids = Object.keys(TBK), rows = Math.ceil(ids.length / 2), w = 880, h = rows * 44 + 164, x = (W - w) / 2, y = (H - h) / 2;
    Game.push({
      i: 0, update() {
        const n = ids.length; let i = this.i;
        if (nav('up') && i % rows) i--; if (nav('down') && i % rows < rows - 1 && i + 1 < n) i++;
        if (nav('left') && i >= rows) i -= rows; if (nav('right') && i < rows) i = Math.min(n - 1, i + rows);
        if (i !== this.i) { this.i = i; Snd.sfx('cur'); }
        for (const a of ['ok', 'cancel']) if (pr(a)) { consume(a); Snd.sfx('cancel'); Game.pop(this); done(); return; }
      },
      draw() {
        const B = P.tbook || {}, sum = ids.reduce((s, k) => s + (B[k] || 0), 0); win(x, y, w, h);
        txt('톰의 사냥 수첩', x + 28, y + 18, UI.accent, 24); txt(`모두 ${sum}마리`, x + w - 28, y + 20, UI.text, 20, 'right');
        ids.forEach((k, i) => {
          const cx = x + 20 + Math.floor(i / rows) * 424, cy = y + 60 + (i % rows) * 44, n = B[k] || 0, on = i === this.i, kn = bookKnown(k);
          selRow(cx, cy, 416, 38, on); txt(kn ? TBK[k][0] : '???', cx + 16, cy + 8, on ? UI.accent : n ? UI.text : UI.dim, 20);
          TBK_PAY.forEach((p, j) => { const X = cx + 240 + j * 28; ctx.fillStyle = UI.ink; ctx.fillRect(X, cy + 12, 24, 14); ctx.fillStyle = n >= p[0] ? UI.accent : '#342a48'; ctx.fillRect(X + 2, cy + 14, 20, 10); });
          txt(n ? String(n) : '-', cx + 400, cy + 8, n ? UI.text : UI.dim, 20, 'right');
        });
        const k = ids[this.i], n = B[k] || 0, nx = TBK_PAY.find(p => n < p[0]), kn = bookKnown(k), fy = y + 60 + rows * 44 + 10; ctx.fillStyle = UI.frame; ctx.fillRect(x + 24, fy, w - 48, 2);
        txt(kn ? TBK[k][2] : '아직 가 보지 못한 곳에 있다.', x + 28, fy + 14, UI.text, 20); txt(!kn ? '' : nx ? `다음 목표 ${nx[0]}마리 (${nx[1]} G)` : '더 적을 자리가 없다.', x + 28, fy + 44, UI.dim, 20);
      },
    });
  });
}
async function tomBookOpen() {
  if (!P.flags.tbookAll && Object.keys(TBK).every(k => ((P.tbook || {})[k] || 0) >= 10)) {
    P.flags.tbookAll = 1; await say('톰', '열한 가지를 다 써먹었다고? 마법사가 아니라 사냥꾼을 했어도 됐겠는데. 이건 내가 주는 거야.'); P.gold += TBK_ALL; await give('elixir', 2);
  }
  await tomBook();
}
window.tBook = k => k ? bookNote(k) : P.tbook; window.tomBookOpenT = () => tomBookOpen(); // tests only
