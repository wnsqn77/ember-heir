// ===================== 「한 번에 몇이나」 (2026-12-26, IDEAS 123차-1) =====================
// The second leaf of Tom's hunting book: not how many in all, but how many at one go. Five lines: struck by one down strike (11zyzj), carried down together (11zyzo), bowled over by one stone rat (11zyzk),
// caught by one rolling or falling thing (the count the sweeps use, 11zya), and the fire chain that was there before (P.fireBest, 11zyl, which pays by itself). Three marks each, paid once.
// All fifteen marks: Tom pays once more. New save field: P.tbest { kind: best }. New flags: tbestTip, tbestAll.
const BST = { all: 3000, kinds: {
  slam: ['한 번 내려찍어 맞힌 수', '적이 몰린 데로 높이 뛰어 공중에서 ↓ + 공격. 높을수록 넓다.', [[3, 200], [5, 500], [7, 1000]]],
  carry: ['함께 내리꽂은 수', '내려찍어 띄운 적들 곁에서 다시 뛰어 내려찍는다.', [[2, 200], [3, 500], [4, 1000]]],
  vault: ['땅을 밟지 않고 뛰어넘은 수', '공중에서 적을 맞히고 바로 구르면 그 적을 뛰어넘는다. 넘고 나서 다음 적을 맞힌다.', [[2, 200], [3, 500], [5, 1000]]],
  rat: ['돌등쥐 한 번에 받힌 수', '돌등쥐가 몸을 말면 다른 적들 뒤로 물러선다.', [[2, 200], [3, 500], [4, 1000]]],
  thing: ['굴리고 떨어뜨려 맞힌 수', '통나무, 바위, 눈덩이, 샹들리에. 하나로 여럿을 노린다.', [[3, 200], [5, 500], [8, 1000]]],
  fire: ['이어 번진 불길', '마른 풀과 건초, 적이 가까이 모인 자리에 불을 붙인다.', [[5, 0], [10, 0], [15, 0]]] } };
const bestIds = Object.keys(BST.kinds), bestOf = k => k === 'fire' ? P.fireBest || 0 : (P.tbest || {})[k] || 0, bestMarks = k => BST.kinds[k][2].filter(p => bestOf(k) >= p[0]).length;
function bestNote(k, n) {
  const T = BST.kinds[k]; if (!T || n < 2 || P.tale || yardHere() || n <= bestOf(k)) return; const was = bestOf(k); (P.tbest = P.tbest || {})[k] = n;
  let g = 0; for (const [a, b] of T[2]) if (was < a && n >= a) g += b; if (g) { P.gold += g; Snd.sfx('coin'); } else Snd.tone(880, 0.12, 'triangle', 0.05); toast(`톰의 수첩: ${T[0]} ${n} (신기록${g ? `, +${g}G` : ''})`, UI.accent);
}
async function bestTalk() {
  if (!P.tbest || isKael()) return; if (!P.flags.tbestTip) { P.flags.tbestTip = 1; await say('톰', '뒷장도 만들었어. 한 번에 몇이나 넘어뜨렸는지 적는 거야. 많이 잡는 거랑은 또 다르잖아.'); }
  if (!P.flags.tbestAll && bestIds.every(k => bestMarks(k) === 3)) { P.flags.tbestAll = 1; await say('톰', '잠깐, 이걸 다 채웠어? 나 이 칸 아무도 못 채울 줄 알고 만든 건데.'); await say('리안', '그런 건 미리 말해 줘야지.'); P.gold += BST.all; Snd.sfx('coin'); toast(`톰이 모아 둔 돈 +${BST.all}G`, UI.accent); }
}
function bestKeys(S, done) {
  const n = bestIds.length, j = S.j; if (nav('up')) S.j = Math.max(0, j - 1); if (nav('down')) S.j = Math.min(n - 1, j + 1); if (S.j !== j) Snd.sfx('cur');
  if (pr('left')) { consume('left'); S.page = 0; Snd.sfx('cur'); return; } if (pr('cancel')) { consume('cancel'); Snd.sfx('cancel'); Game.pop(S); done(); }
}
function bestDraw(S, x, y, w, h) {
  txt('한 번에 몇이나', x + 28, y + 18, UI.accent, 24); txt('← 사냥 수첩', x + w / 2, y + 20, UI.dim, 20, 'center'); txt(`표시 ${bestIds.reduce((s, k) => s + bestMarks(k), 0)}/${bestIds.length * 3}`, x + w - 28, y + 20, UI.text, 20, 'right');
  bestIds.forEach((k, i) => {
    const T = BST.kinds[k], cy = y + 60 + i * 49, v = bestOf(k), on = i === S.j; selRow(x + 20, cy, w - 40, 46, on); txt(T[0], x + 40, cy + 13, on ? UI.accent : v ? UI.text : UI.dim, 20);
    T[2].forEach((p, q) => { const X = x + 430 + q * 96, got = v >= p[0]; ctx.fillStyle = UI.ink; ctx.fillRect(X, cy + 10, 84, 28); ctx.fillStyle = got ? UI.accent : '#342a48'; ctx.fillRect(X + 2, cy + 12, 80, 24); txt(String(p[0]), X + 42, cy + 13, got ? UI.ink : UI.dim, 20, 'center', !got); });
    txt(v ? String(v) : '-', x + w - 40, cy + 11, v ? UI.text : UI.dim, 24, 'right');
  });
  const T = BST.kinds[bestIds[S.j]], v = bestOf(bestIds[S.j]), nx = T[2].find(p => v < p[0]), fy = y + h - 94; ctx.fillStyle = UI.frame; ctx.fillRect(x + 24, fy, w - 48, 2); txt(T[1].replace('↓', keyName('down')), x + 28, fy + 14, UI.text, 20); txt(nx ? `다음 표시 ${nx[0]}${nx[1] ? ` (${nx[1]} G)` : ''}` : '세 표시를 다 채웠다.', x + 28, fy + 44, UI.dim, 20);
}
{
  const sn = sweepNote; sweepNote = function (n) { bestNote('thing', n); return sn.apply(this, arguments); };
  let pend = null; const st = slamToss; slamToss = function (m) { if (!pend || pend.id !== SLM.n) pend = { id: SLM.n, n: 0, t: gameTime }; pend.n++; return st.apply(this, arguments); };
  const hu = heroUpdate; heroUpdate = function (h) { const r = hu.apply(this, arguments); if (pend && h === World.hero && gameTime - pend.t > 0.25) { bestNote('slam', pend.n); pend = null; } return r; };
}
window.tBest = { S: BST, note: (k, n) => bestNote(k, n), of: bestOf, marks: bestMarks }; // tests only
