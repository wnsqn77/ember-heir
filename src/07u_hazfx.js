// ---------- 몬스터 공격 이펙트를 그림으로 (REQ-DEV-006, assets/specs/monsters_fx.md 2절) ----------
// 화염탄·낙하탄은 fx_fireball(보라 램프), 내려찍기는 fx_bomb 0–3.
// 고드름·얼음 조각 탄·가시·포자·바위·눈덩이·충격파·불길/얼음 바닥은 제미나이 그림(REQ-ART-011, fx_m_*). 얼음 조각 탄은 날아가는 방향으로 돌린다.
// 판정·피해·타이밍은 그대로, 그림만 바꾼다. 그림이 없으면 원래 사각형 그림으로 돌아간다.
{
  // draw → [그림 키, 고를 조건]
  const KEY = {
    fireball: 'fx_fireball', firedrop: 'fx_fireball', smash: 'fx_bomb',
    icicle: 'fx_m_ice_shard', ice: 'fx_m_ice_shard', shard: 'fx_m_ice_shard', spike: 'fx_m_spike_ice', spore: 'fx_m_spore', rock: 'fx_m_rock', snowball: 'fx_m_snowball',
    wave: 'fx_m_wave', crystalwave: 'fx_m_wave', firewave: 'fx_m_wave', firefloor: 'fx_m_firefloor', frostfloor: 'fx_m_frostfloor',
  };
  // one image at native size (1 art px = 1 screen px); (x, y) = top-left in screen px
  const blit = (key, x, y, o = {}) => {
    const src = recolor(key, o.mode), m = ASSET_MAN[key]; if (!src || !m) return;
    const w = o.cw || m.fw, h = o.ch || m.fh;
    if (o.rot != null) { ctx.save(); ctx.translate(Math.round(x + w / 2), Math.round(y + h / 2)); ctx.rotate(o.rot); ctx.drawImage(src, 0, 0, w, h, -w / 2, -h / 2, w, h); ctx.restore(); }
    else if (o.fx || o.fy) { ctx.save(); ctx.translate(Math.round(x + (o.fx ? w : 0)), Math.round(y + (o.fy ? h : 0))); ctx.scale(o.fx ? -1 : 1, o.fy ? -1 : 1); ctx.drawImage(src, 0, 0, w, h, 0, 0, w, h); ctx.restore(); }
    else ctx.drawImage(src, o.sx || 0, o.sy || 0, w, h, Math.round(x), Math.round(y), w, h);
  };
  const _haz = drawHaz;
  drawHaz = function (cx, cy) {
    const mine = [];
    for (const o of World.haz) {
      if (o.delay && o.t < o.delay) continue;
      let key = KEY[o.draw]; if (o.draw === 'spike' && o.look === 'root') key = 'fx_m_spike_root';
      if (key && ASSET_MAN[key]) { mine.push([o, o.draw, key]); o.draw = '_spr'; }
    }
    _haz(cx, cy);
    for (const [o, d, key] of mine) {
      o.draw = d;
      const x = o.x - cx, y = o.y - cy, k = o.t / o.life, M = ASSET_MAN[key], mx = x + o.w / 2, my = y + o.h / 2;
      switch (d) {
        case 'smash': // shortcut: 64px 그림을 2배로(판정 폭 180px). 전용 고운 도트 충격파가 생기면 배율 1로.
          drawAnim('fx_bomb', Math.min(3, k * 4), mx, y + o.h, { scale: 2 }); break;
        case 'fireball': case 'firedrop':
          drawAnim('fx_fireball', o.t * 12, mx, my + 13, { mode: 'violet', scale: 1 });
          if (Math.random() < 0.5) emit(o.x + o.w / 2, o.y + o.h / 2, 1, { cols: CURSE, smin: 5, smax: 30, size: 4, lmax: 0.3, layer: 1 });
          break;
        case 'ice': case 'shard': // 날아가는 방향으로 돌림(그림은 끝이 위)
          blit(key, mx - M.fw / 2, my - M.fh / 2, { rot: Math.atan2(o.vy || 0, o.vx || (o.dir || 1)) + Math.PI / 2 }); break;
        case 'icicle': blit(key, mx - M.fw / 2, y + o.h - M.fh, { fy: 1 }); break; // 그림은 끝이 위, 고드름은 아래로
        case 'spike': { // 바닥에서 솟아오름: 아래 칸부터 보이는 높이를 늘림
          const hh = Math.min(M.fh, Math.round(M.fh * Math.min(1, o.t / 0.1)));
          blit(key, mx - M.fw / 2, y + o.h - hh, { ch: hh }); break;
        }
        case 'spore': case 'rock': case 'snowball': blit(key, mx - M.fw / 2, my - M.fh / 2); break;
        case 'wave': case 'crystalwave': case 'firewave':
          blit(key, mx - M.fw / 2, y + o.h - M.fh, { fx: (o.dir || o.vx || 1) < 0, mode: d === 'wave' ? null : 'violet' }); break;
        case 'firefloor': case 'frostfloor':
          for (let i = 0; i < o.w; i += M.fw) blit(key, x + i, y + o.h - M.fh, { cw: Math.min(M.fw, Math.ceil(o.w - i)) });
          break;
      }
    }
  };
}
