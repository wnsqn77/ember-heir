// ===================== 만든 사람들 (2026-12-28, TODO 4) =====================
// Opened from the title. A short form of CREDITS.md: a new source goes into both.
const CREDITS = [
  ['만든 사람', 'yijongbo'],
  ['그림', 'Luis Zuno (ansimuz) · Gothicvania 시리즈 외 · CC0'],
  ['스킬 아이콘', 'Henrique Lazarini (7Soul1) · 496 pixel art icons · CC0'],
  ['글꼴', 'Galmuri · 이민서 (quiple) · SIL Open Font License 1.1'],
  ['효과음', 'OpenGameArt의 CC0 소리를 다듬어 썼다. rubberduck, fvcalderan, qubodup, Independent.nu, Kenney, legoluft, PWL, themightyglider, StarNinjas, trazzz123, TinyWorlds, artisticdude, AntumDeluge, IgnasD, bart, JaggedStone, pauliuw, remaxim, bonebrah, Ogrebane'],
  ['AI로 만든 것', '그림: Google Gemini, PixelLab · 음악과 일부 효과음: Google Gemini · 코드와 글: Claude의 도움을 받았다.'],
];
function makeCredits() {
  return {
    update() { if (pr('ok') || pr('cancel') || pr('menu')) { consume('ok'); consume('cancel'); consume('menu'); Snd.sfx('cancel'); Game.pop(this); } },
    draw() {
      menuBack(this); headBar('만든 사람들', [['cancel', '닫기']]); win(16, 68, W - 32, H - 84); let y = 92;
      for (const [k, s] of CREDITS) { txt(k, 40, y, UI.accent, 20); for (const l of wrap(s, W - 280, 20)) { txt(l, 220, y, UI.text, 20); y += 28; } y += 24; }
      txt('자료마다의 주소와 라이선스는 CREDITS.md에 있다.', 40, y, UI.dim, 20);
    },
  };
}
