// ===================== 「불씨 이어 나르기」 (2026-12-25, IDEAS 108차-1) =====================
// The long ice hall under the pass, run uphill for once: a brazier burns by the lake at its western end. Rian takes an ember from it and carries it to three cold braziers, one after another, up to the
// hall by the ladder. The ember burns down as he goes, a blow takes a bite out of it, water puts it out; every brazier he lights is a new place to take one from. With all three burning the ice over a
// ladder melts for good. Afterwards the run can be done again against the clock. Kael carries a flame of frost instead, and the wind of the hall thaws it in the same way. The fires go out when the map is left.
// New flags: emberRun (open), embTip, embPay (1..3, the times paid) and the chest's own chest_em1. New save field: P.embBest (seconds).
const EMR = { map: 'snow1', at: [[6, 38], [34, 39], [57, 34], [97, 28]], life: 10, bite: 2.5, near: 46, hole: 103, room: [97, 109, 31, 34], pay: [[45, 200], [30, 400], [21, 800]], lit: [1, 0, 0, 0], on: 0, left: 0, t: 0, run: 0, from: 0 };
EQUIP.emberwraps = { slot: 'acc', name: '불씨지기의 발싸개', spd: 6, res: 4, price: 0, uniq: ['가시와 물, 용암에 반만 다친다'] };
const embHere = () => World.id === EMR.map && World.m && !World.arena, embCols = () => isKael() ? ICE : FIRE, embName = () => isKael() ? '서리불' : '불씨';
{
  const M = MAPS[EMR.map], G = ['㉰', '㉱', '㉲', '㉳'];
  EMR.at.forEach(([x, y], i) => { M.legend[G[i]] = { e: { type: 'obj', id: 'emb' + i, prop: 'brazier', light: 130, fire: () => !!EMR.lit[i], fireY: 40, fireS: 0.9, fireCols: embCols, talk: () => embTalk(i) } }; patchCell(EMR.map, x, y - 1, G[i]); });
  const [x0, x1, y0, y1] = EMR.room; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) patchCell(EMR.map, x, y, x === EMR.hole ? 'H' : '.');
  M.legend['㉴'] = CHEST('em1', 'emberwraps', 1); M.legend['㉵'] = SIGN('「불씨를 들고 비탈을 올라라. 화로 셋이 다 타면 얼음에 덮인 사다리가 열린다. 물과 매를 조심할 것. — 등불지기」'); patchCell(EMR.map, 107, 34, '㉴'); patchCell(EMR.map, 27, 39, '㉵');
  M.props = (M.props || []).concat([['frozen_lantern', 99, 34]]);
}
function embOut(why) { if (!EMR.on) return; EMR.on = 0; Snd.sfx('melt'); emit(heroCX(), World.hero.y - 16, 16, { cols: ['#fffaf0', '#d4cede', '#9a90aa'], ang: -Math.PI / 2, spread: 0.8, smin: 30, smax: 130, size: 6, lmax: 0.8, layer: 1 }); floatW(heroCX(), World.hero.y - 44, why, '#c4e8ff', 20); }
function embTake(i) {
  if (i === 0) { EMR.lit = [1, 0, 0, 0]; EMR.run = 1; EMR.t = 0; } EMR.on = 1; EMR.left = EMR.life; EMR.from = i; Snd.sfx(isKael() ? 'ice' : 'fire'); emit(heroCX(), World.hero.y - 10, 12, { cols: embCols(), ang: -Math.PI / 2, spread: 0.8, smin: 30, smax: 120, grav: -60, size: 5, lmax: 0.5, layer: 1 });
  if (!P.flags.embTip) { P.flags.embTip = 1; toast(`${jo(embName(), '이', '가')} 꺼지기 전에 다음 화로로 가자`, UI.accent); }
}
function embLight(i) {
  EMR.lit[i] = 1; EMR.left = EMR.life; EMR.from = i; const [x, y] = EMR.at[i], X = x * TS + 16, Y = y * TS; Snd.sfx(isKael() ? 'ice' : 'fire'); Snd.tone([0, 523, 659, 784][i], 0.25, 'square', 0.05); emit(X, Y - 40, 26, { cols: embCols(), ang: -Math.PI / 2, spread: 1.1, smin: 50, smax: 220, grav: -40, size: 6, lmax: 0.8, layer: 1 });
  const n = EMR.lit[1] + EMR.lit[2] + EMR.lit[3]; if (n < 3) { floatW(X, Y - 96, `화로 ${n}/3`, '#ffe070', 24); return; }
  EMR.on = 0; const s = Math.round(EMR.t * 10) / 10; floatW(X, Y - 96, EMR.run ? `화로 3/3 · ${s.toFixed(1)}초` : '화로 3/3', '#ffe070', 24);
  if (!P.flags.emberRun) { P.flags.emberRun = 1; embOpen(1); toast('얼음이 녹았다! 아래로 내려가는 사다리다', UI.accent); }
  if (!EMR.run) return; EMR.run = 0; timeNote('ember', Math.round(s * 10)); /* 11zyzy */ const was = P.embBest || 0; if (!was || s < was) { P.embBest = s; if (was) toast(`불씨 나르기 새 기록: ${s.toFixed(1)}초`, UI.accent); }
  let got = 0; while ((P.flags.embPay || 0) < 3 && s <= EMR.pay[P.flags.embPay || 0][0]) { got += EMR.pay[P.flags.embPay || 0][1]; P.flags.embPay = (P.flags.embPay || 0) + 1; } if (got) { P.gold += got; Snd.sfx('coin'); toast(`빠른 발 상금 +${got}G`, UI.accent); }
}
async function embTalk(i) {
  if (EMR.lit[i]) {
    if (i === 0 && P.flags.emberRun) { const nx = EMR.pay[P.flags.embPay || 0]; await say('', `${P.embBest ? `가장 빨랐던 때는 ${P.embBest.toFixed(1)}초.` : '아직 기록이 없다.'}${nx ? ` ${nx[0]}초 안에 셋을 다 붙이면 ${nx[1]} G.` : ' 상금은 모두 받았다.'}`); const c = await choose([`${jo(embName(), '을', '를')} 든다`, '그만둔다'], { cancel: 1 }); if (c !== 0) return; }
    embTake(i); return;
  }
  if (EMR.on) { embLight(i); return; } await say('', '차갑게 식은 화로다. 서쪽 호숫가의 화로에서 불씨를 가져오면 붙일 수 있겠다.');
}
function embOpen(now) { // the ladder's mouth
  for (let y = EMR.at[3][1]; y < EMR.room[2]; y++) { if (now) World.grid[y][EMR.hole] = 'H'; else patchCell(EMR.map, EMR.hole, y, P.flags.emberRun ? 'H' : '#'); }
  if (now) { EMR.brk = gameTime; const X = EMR.hole * TS + 16, Y = EMR.at[3][1] * TS; Snd.sfx('shatter'); shake(5); emit(X, Y, 34, { cols: ICE, ang: -Math.PI / 2, spread: 1.4, smin: 60, smax: 300, grav: 600, size: 6, lmax: 0.9, layer: 1 }); }
}
function embStep(dt) {
  const h = World.hero; if (EMR.run) EMR.t += dt; if (!EMR.on) return; if (h.dead) { EMR.on = 0; return; }
  if (hazardUnder(h) === '~') return embOut('물에 꺼졌다'); EMR.left -= dt; if (EMR.left <= 0) return embOut('다 타 버렸다'); if (Math.random() < dt * 14) emit(heroCX() + rnd(-4, 4), h.y - 26, 1, { cols: embCols(), ang: -Math.PI / 2, spread: 0.7, smin: 20, smax: 80, grav: -40, size: 4, lmax: 0.5, layer: 1 });
  for (let i = 1; i < 4; i++) if (!EMR.lit[i] && Math.abs(EMR.at[i][0] * TS + 16 - heroCX()) < EMR.near && Math.abs(EMR.at[i][1] * TS - h.y - h.h) < 70) return embLight(i);
}
{
  const ld = World.load; World.load = function (id) { EMR.lit = [1, 0, 0, 0]; EMR.on = 0; EMR.run = 0; if (id === EMR.map) embOpen(0); return ld.apply(this, arguments); };
  const up = World.update; World.update = function (dt) { const r = up.apply(this, arguments); if (embHere() && this.hero && !this.busy) embStep(dt); return r; };
  const hh = hurtHero; hurtHero = function (atk, kind, src, o) {
    const was = P.hp; if (o && o.pct && !src && P.eq.acc === 'emberwraps') arguments[3] = Object.assign({}, o, { pct: o.pct / 2 }); const r = hh.apply(this, arguments);
    if (EMR.on && P.hp < was && !(o && o.pct && o.freeze)) { EMR.left -= EMR.bite; emit(heroCX(), World.hero.y - 16, 8, { cols: embCols(), smin: 60, smax: 180, size: 5, lmax: 0.4, layer: 1 }); } return r;
  };
  const dh = drawHits; drawHits = function (cx, cy, back) {
    const r = dh.apply(this, arguments); if (!embHere()) return r;
    if (back && IMG.ice_hatch) { const b = gameTime - (EMR.brk ?? -9); if (!P.flags.emberRun || b < 0.4) cellF('ice_hatch', b < 0.4 ? 2 : EMR.lit[1] && EMR.lit[2] ? 1 : 0, EMR.hole * TS + 16 - cx, EMR.at[3][1] * TS - cy + 24, 2); } // 112
    else if (back && !P.flags.emberRun) { // clear ice over the ladder's mouth
      const X = R2(EMR.hole * TS - cx) - 14, Y = R2(EMR.at[3][1] * TS - cy); if (X > -80 && X < W + 20) { const R = (a, b, c, d, k) => { ctx.fillStyle = k; ctx.fillRect(X + a, Y + b, c, d); }; R(0, -4, 60, 26, '#1e3458'); R(2, -2, 56, 22, '#4a7eb6'); R(2, -2, 56, 2, '#fffaf0'); R(4, 0, 52, 4, '#c4e8ff'); R(22, 6, 4, 14, '#6e4630'); R(36, 6, 4, 14, '#6e4630'); R(26, 12, 10, 2, '#94663e'); R(8, 8, 8, 2, '#82b6e2'); R(44, 12, 8, 2, '#82b6e2'); R(12, 14, 4, 2, '#c4e8ff'); }
    }
    if (!back && EMR.on) {
      const h = World.hero, k = clamp(EMR.left / EMR.life, 0, 1), x = R2(heroCX() - cx), y = R2(h.y - cy) - 14; if (IMG.carry_ember) cellS(isKael() ? 'carry_frostflower' : 'carry_ember', k > 0.66 ? 0 : k > 0.4 ? 1 : k > 0.2 ? 2 : 3, x - 24, y - 60 + (Math.floor(gameTime * 6) % 2) * 2, 2); else if (!(EMR.left < 3 && Math.floor(gameTime * 10) % 2)) drawFlame(x, y, 0.8 + k * 1.1, embCols());
      ctx.fillStyle = UI.ink; ctx.fillRect(x - 26, y + 2, 52, 8); ctx.fillStyle = '#342a48'; ctx.fillRect(x - 24, y + 4, 48, 4); ctx.fillStyle = EMR.left < 4 ? '#c63a34' : isKael() ? '#82b6e2' : UI.accent; ctx.fillRect(x - 24, y + 4, R2(48 * k), 4);
    }
    return r;
  };
}
window.tEmb = { S: EMR, take: embTake, light: embLight }; // tests only
