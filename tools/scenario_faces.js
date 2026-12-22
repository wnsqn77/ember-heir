// dialog face box: one line per illustrated speaker, plus a sprite speaker and narration
module.exports = async (t) => {
  await t.wait(500); await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  for (const n of ['리안', '카엘', '엘다', '브람', '시린', '이그니', '보리', '한스', '볼드', '교단원', '피난민', '']) {
    await t.ev(n => { __dbg.say(n, '대사는 얼굴 그림 바로 옆에서 시작한다. 길어지면 이렇게 다음 줄로 넘어가고, 세 줄까지 한 번에 보인다. 얼굴과 글자가 겹치지 않아야 한다.'); }, n);
    await t.wait(2300); await t.shot('f'); await t.key('ok'); await t.wait(150); await t.key('ok'); await t.wait(200);
  }
};
