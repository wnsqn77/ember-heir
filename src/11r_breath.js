// ===================== 32차-5 「한 박자 숨」 (REQ-ART-029 그림) =====================
// 무거운 장면이 끝나면 리안이 1.5초 말없이 선다: 고개를 숙였다가(36) 주먹을 쥐고 고개를 든다(37).
// 입력을 막지 않는다. 움직이거나 공격하면 그 자리에서 끝난다. 그리기만 바뀌고 판정·세이브와는 무관.
function breathBeat() {
  const h = World.hero; if (!h || isKael()) return;
  h.breathT = 1.5;
}
{
  const up = World.update.bind(World);
  World.update = function (dt) {
    up(dt);
    const h = this.hero; if (!h || !(h.breathT > 0)) return;
    h.breathT = Math.abs(h.vx) > 20 || h.castT > 0 || !h.onGround ? 0 : Math.max(0, h.breathT - dt);
  };
  const c0 = confessScene, a0 = archiveScene; // 엘다의 고백, 기록관 명령서 (가장 무거운 두 장면부터)
  confessScene = async function () { await c0(); breathBeat(); };
  archiveScene = async function () { await a0(); breathBeat(); };
}
