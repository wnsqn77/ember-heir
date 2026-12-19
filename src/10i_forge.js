// 2026-12-18 IDEAS 5차 TOP 1 「화로 단련」: the village smith Bern upgrades a weapon or armour +1..+5.
// Each step: the item's own stats +8%. +3 and up: crit +3%. Costs gold + flame ore (+ frost wolf pelts from +3).
const FORGE_MAX = 5;
const FORGE_COST = [null, { g: 0.3, ore: 1, pelt: 0 }, { g: 0.5, ore: 2, pelt: 0 }, { g: 0.8, ore: 3, pelt: 1 }, { g: 1.2, ore: 4, pelt: 2 }, { g: 1.8, ore: 5, pelt: 3 }];
const FORGE_KEYS = ['hp', 'mp', 'atk', 'mag', 'def', 'res', 'spd'];
const forgeLv = id => (P.forge && P.forge[id]) || 0;
function eqName(id) { const n = forgeLv(id); return (n >= 5 ? '불의 ' : '') + EQUIP[id].name + (n ? ` +${n}` : ''); }
function forgeCost(id, n) { const c = FORGE_COST[n], base = EQUIP[id].price || 800; return { gold: Math.max(60 * n, Math.round(base * c.g / 10) * 10), ore: c.ore, pelt: c.pelt }; }
{
  const st = stats;
  stats = function () {
    const s = st();
    for (const sl of ['wpn', 'arm']) {
      const id = P.eq[sl], n = id && forgeLv(id); if (!n) continue;
      const e = EQUIP[id];
      for (const k of FORGE_KEYS) if (e[k]) s[k] += Math.max(n, Math.floor(e[k] * 0.08 * n));
      if (n >= 3) s.crit += 0.03;
    }
    return s;
  };
}
async function forgeTalk() {
  P.forge = P.forge || {};
  if (!P.flags.bernMet) { P.flags.bernMet = 1; await say('베른', '하르벤 대장장이 베른이다. 성화가 꺼진 뒤로 화덕도 식었지만… 불꽃 광석만 있으면 아직 쇠는 두드릴 수 있지.'); await say('베른', '무기나 방어구를 가져와. 돈과 광석, 늑대 가죽이면 한 단계씩 단련해 주마. 다섯 단계까지다.'); }
  for (;;) {
    const sl = ['wpn', 'arm'].filter(k => P.eq[k]);
    if (!sl.length) return say('베른', '단련할 무기나 방어구를 차고 오너라.');
    const opts = sl.map(k => { const id = P.eq[k], n = forgeLv(id); return n >= FORGE_MAX ? `${eqName(id)} (최고 단계)` : `${eqName(id)} → +${n + 1}`; });
    opts.push('그만둔다');
    const c = await choose(opts, { cancel: 1 });
    if (c == null || c < 0 || c >= sl.length) return say('베른', '언제든 오너라. 불은 기다려 준다.');
    const id = P.eq[sl[c]], n = forgeLv(id) + 1;
    if (n > FORGE_MAX) { await say('베른', '이건 더 두드릴 데가 없다. 이미 불의 이름을 얻었어.'); continue; }
    const k = forgeCost(id, n), ore = P.inv.ore || 0, pelt = P.inv.pelt || 0;
    await say('베른', `+${n} 단련: ${k.gold} 골드, 불꽃 광석 ${k.ore}개${k.pelt ? `, 서리 늑대 가죽 ${k.pelt}장` : ''}. (가진 것: ${P.gold} 골드, 광석 ${ore}, 가죽 ${pelt})`);
    if (P.gold < k.gold || ore < k.ore || pelt < k.pelt) { Snd.sfx('bad'); await say('베른', '재료가 모자라. 광석은 광산, 가죽은 설원 늑대가 갖고 있지.'); continue; }
    if (await choose(['단련한다', '그만둔다'], { cancel: 1 }) !== 0) continue;
    P.gold -= k.gold; P.inv.ore -= k.ore; if (k.pelt) P.inv.pelt -= k.pelt;
    P.forge[id] = n; Snd.sfx('boom'); shake(4); flash('#ffa630', 0.3);
    await say('', `쾅, 쾅! 「${eqName(id)}」이(가) 되었다.${n === 3 ? ' (치명 +3%)' : ''}${n === 5 ? ' 쇠 속에서 불꽃이 깨어났다!' : ''}`);
    clampHP(); if (typeof autoSave === 'function') autoSave();
  }
}
placeObj('village', 70, 10, 'f', NPC('bern', 'smith', '베른', () => forgeTalk(), { face: -1 }).e);
MAPS.village.props.push(['brazier', 72, 10]);
NPC_LOOK.smith = { k: 'pl_n_hatman', mode: 'hue330' }; // not Tom's colours: Bern stands two tiles from him
if (typeof LOOKS !== 'undefined' && !LOOKS.smith && LOOKS.miner) LOOKS.smith = LOOKS.miner;
