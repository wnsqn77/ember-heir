// ---------- 몬스터 공격 이펙트를 그림으로 (REQ-DEV-006, assets/specs/monsters_fx.md 2절) ----------
// 낙하탄·화염탄(이그나르·이프리트)은 fx_fireball을 보라 램프로, 내려찍기는 fx_bomb 0–3으로 그린다.
// 판정·피해·타이밍은 그대로, 그림만 바꾼다. 그림이 없으면 원래 사각형 그림으로 돌아간다.
{
  const SPR = { fireball: 1, firedrop: 1, smash: 1 };
  const _haz = drawHaz;
  drawHaz = function (cx, cy) {
    if (!ASSET_MAN.fx_fireball || !ASSET_MAN.fx_bomb) return _haz(cx, cy);
    const mine = [];
    for (const o of World.haz) if (SPR[o.draw] && !(o.delay && o.t < o.delay)) { mine.push([o, o.draw]); o.draw = '_spr'; }
    _haz(cx, cy);
    for (const [o, d] of mine) {
      o.draw = d;
      const x = Math.round(o.x - cx), y = Math.round(o.y - cy), k = o.t / o.life;
      if (d === 'smash') {
        // shortcut: 64px 그림을 2배로 키움(판정 폭 180px에 맞춤). 전용 고운 도트 충격파가 생기면 배율 1로.
        drawAnim('fx_bomb', Math.min(3, k * 4), x + o.w / 2, y + o.h, { scale: 2 });
      } else {
        drawAnim('fx_fireball', o.t * 12, x + o.w / 2, y + o.h / 2 + 13, { mode: 'violet', scale: 1 });
        if (Math.random() < 0.5) emit(o.x + o.w / 2, o.y + o.h / 2, 1, { cols: CURSE, smin: 5, smax: 30, size: 4, lmax: 0.3, layer: 1 });
      }
    }
  };
}
