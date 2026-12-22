// ======================= 「장이 열리고 닫히는 순간」 (IDEAS 43차-5) =======================
// A short band card when a chapter opens (1.4 s) and when it closes (1.6 s, "— 끝 —").
// Chapters are read from the quest list itself: a new entry = opened, its done mark = closed. So every chapter that
// already registers a quest gets cards without touching its file. Seen states are kept in P.flags.chSeen
// (title → 1 opened, 2 closed); on an old save the first look fills it silently, so nothing pops up at load.
// The quest window also splits into 본편 / 옆이야기 with "본편 이야기 n/N".
const CH_SKIP = new Set(['주 임무', '불꽃의 길', '각성', '불씨의 시련', '???', '의뢰 게시판', '사냥 의뢰', '열기 수련', '지옥묘 사냥', '카엘의 이야기', '본편 이야기']);
// main-road chapters (the rest are side stories)
const CH_MAIN = new Set(['서리골', '세 고리 장벽', '봉인지기의 순례길', '감옥의 서리골 사람들', '재의 룬', '다섯 등불', '남쪽으로 가는 천막', '다시 서는 하르벤', '식어 버린 돌무릎', '봉화를 본 사람들', '문지기가 문을 비운 날']);
const chName = t => String(t).split(' · ')[0];
const CH_T = { open: 1.4, close: 1.6, fade: 0.2 };
const chQ = []; let chCard = null, chPoll = 0;
function chScan(silent) {
  if (isKael()) return;
  const f = P.flags, seen = f.chSeen || (silent = true, f.chSeen = {});
  for (const [title, text, done] of questList()) {
    const k = chName(title); if (CH_SKIP.has(k)) continue;
    const st = done ? 2 : 1, was = seen[k] || 0;
    if (st <= was) continue;
    seen[k] = st;
    if (silent) continue;
    if (!was) chQ.push({ k: 'open', title: k, line: done ? '' : String(text).split(' (')[0], main: CH_MAIN.has(k) });
    if (st === 2) chQ.push({ k: 'close', title: k, main: CH_MAIN.has(k) });
  }
}
{
  const up0 = World.update;
  World.update = function (dt) {
    const r = up0.call(this, dt);
    if (!this.hero || !P.flags) return r;
    if (!P.flags.chSeen) chScan(true);
    if ((chPoll -= dt) <= 0) { chPoll = 0.5; chScan(false); }
    if (!chCard && chQ.length && !this.busy && !this.bossIntro && !this.fight) { chCard = chQ.shift(); chCard.t = 0; if (chCard.k === 'close') Snd.tone(523, 0.18, 'triangle', 0.08), Snd.tone(784, 0.3, 'triangle', 0.08, 0.16); else Snd.tone(392, 0.25, 'triangle', 0.07); }
    if (chCard && (chCard.t += dt) >= CH_T[chCard.k]) chCard = null;
    return r;
  };
  const ld0 = World.load;
  World.load = function () { chQ.length = 0; chCard = null; chPoll = 0.6; return ld0.apply(this, arguments); };
}
{
  const hud0 = drawHUD;
  drawHUD = function () {
    const r = hud0.apply(this, arguments);
    const c = chCard; if (!c) return r;
    const dur = CH_T[c.k], a = Math.min(1, c.t / CH_T.fade, (dur - c.t) / CH_T.fade);
    const bw = 560, bh = c.line ? 140 : 108, x = (W - bw) / 2, y = 96 + Math.round((1 - a) * -16);
    ctx.globalAlpha = Math.max(0, a);
    win(x, y, bw, bh, { border: c.k === 'close' ? 'sel' : undefined });
    const tag = c.main ? '본편' : '옆이야기';
    txt(tag, W / 2, y + 16, c.main ? '#ffa630' : '#9a90aa', 20, 'center');
    txt(c.k === 'close' ? `${c.title} — 끝 —` : c.title, W / 2, y + 46, '#fffaf0', 36, 'center');
    if (c.line) { let s = c.line; while (txtW(s, 20) > bw - 48 && s.length > 4) s = s.slice(0, -2); if (s !== c.line) s += '…'; txt(s, W / 2, y + 100, '#9a90aa', 20, 'center'); }
    ctx.globalAlpha = 1;
    return r;
  };
}
// quest window: 본편 first, then 옆이야기, with a count of the main-road chapters
{
  const ql0 = questList;
  questList = function () {
    const q = ql0.apply(this, arguments);
    if (isKael() || !Array.isArray(q)) return q;
    const head = [], main = [], side = [], tail = [];
    for (const e of q) { const k = chName(e[0]); if (CH_SKIP.has(k)) (k === '주 임무' || k === '불꽃의 길' || k === '각성' ? head : tail).push(e); else (CH_MAIN.has(k) ? main : side).push(e); }
    const n = main.filter(e => e[2]).length;
    if (main.length) head.push(['본편 이야기', `${n} / ${main.length} 장을 마쳤다.`, n === main.length]);
    return head.concat(main, side, tail);
  };
}
