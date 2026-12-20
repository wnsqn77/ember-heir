// IDEAS 26차-1 「쏘지 않은 한 발」, small version: after the Frostvale chapter, a human cultist dropped under 15% HP kneels once
// for 2.5 s with one line of what he is thinking. Leave him be and he drops his weapon and runs (no exp, gold or drop);
// hit him and he falls as usual. Spared count goes to Bram at the Harven gate: 5 = potions, 10 = elixir + an ending line.
// shortcut: no defector side door, Kael line or scabbard accessory; add if sparing needs a bigger payoff.
const SPARE_IDS = { cultist0: 1, raidcult: 1, priest: 1 };
const SPARE_LINES = ['서리골 대장간 집 막내다. 집이… 아직 있을까.', '배가 고파서 들어왔어. 그게 다야.', '카엘님은 우리를 버리지 않았어. 너희는 버렸지.',
  '심장 소리가… 요즘은 노래가 아니라 울음으로 들린다.', '엄마한테 겨울만 지나면 간다고 했는데.', '불은 무서워. 그런데 얼음도 이제 무서워.',
  '나도 처음엔 사람을 지키려고 들어왔어.', '…쏘지 마. 제발.'];
const spareOk = m => SPARE_IDS[m.id] && !m.elite && !m.boss && !m.spared && P.flags.frostDone && !isKael();
{
  const mtd = monTakeDmg;
  monTakeDmg = function (m, d) {
    if (m.spareT) { m.spareHit = 1; return mtd.apply(this, arguments); } // any hit while kneeling ends the mercy
    if (!spareOk(m) || m.hp - d <= 0 || m.hp - d >= m.max * 0.15) return mtd.apply(this, arguments);
    mtd.apply(this, arguments);
    m.spared = 1; m.spareT = 1; m.stun = 2.5; m.burn = null; m.vx = 0;
    floatText(m.x + m.w / 2, m.y - 40, SPARE_LINES[rndi(0, SPARE_LINES.length - 1)], '#c4e8ff', 20);
    if (!P.flags.spareTold) { P.flags.spareTold = 1; toast('이그니: …무릎 꿇었어. 손을 멈추면, 보내 줄 수 있어.', UI.accent); }
    setTimeoutW(2.5, () => {
      m.spareT = 0;
      if (!m.alive || m.spareHit) return;
      m.alive = false; m.respawn = false; P.spared = (P.spared || 0) + 1;
      for (let i = 0; i < 10; i++) emit(m.x + m.w / 2, m.y + m.h / 2, 1, { cols: ['#d4cede', '#9a90aa'], spread: Math.PI, smin: 30, smax: 90, size: 4, lmax: 0.5 });
      toast(`무기를 버리고 달아났다 (놓아준 사람 ${P.spared})`);
    });
  };
}
wrapTalk('village', 'Ⅴ', async () => {
  const n = P.spared || 0, got = P.flags.spareGift || 0;
  if (isKael() || !n || n < 5 || got >= 2 || (got >= 1 && n < 10)) return false;
  if (got < 1) { P.flags.spareGift = 1; await say('문지기 브람', '교단에서 도망친 서리골 아이가 내 문을 두드리더군. 화로지기가 보내 줬다고. …다섯이나 된다.'); await give('megapotion', 3); }
  if (n >= 10 && (P.flags.spareGift || 0) < 2) { P.flags.spareGift = 2; await say('문지기 브람', '열 명이다. 북문 천막에 서리골 말씨가 다시 들린다. 15년 전 내가 연 문으로 이번엔 사람이 돌아오는군.'); await give('elixir', 2); }
});
ENDING_LINES.push([() => (P.spared || 0) >= 10, '하르벤 북문에는 교단 망토를 버리고 온 서리골 사람들의 천막이 섰다. 문지기 브람은 그 문을 다시는 잠그지 않았다.']);
