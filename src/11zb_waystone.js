// ===================== 자유 그림 3장 (제미나이 2026-12-21): 서리 골렘 · 등불지기 · 이정석 =====================
// A small snow-road side quest that gives the three free drawings a place.
// ① snow1: Hild the lantern keeper. The frost cult put out the rune lights on the old waystones, so refugees lose the
//    road in the snow → ② touch the three waystones (snow1 east, snow2 middle, citadel1 gate) with fire; each one lights
//    its rune and warms Rian (HP/MP) → ③ back to Hild: an accessory and EXP.
// The frost golem is a new heavy enemy on snow2 (east field) and in the outer citadel.
// New flags only: wsQ, ws1, ws2, ws3, wsDone. Old flags read only. Rian run only.
EQUIP.waylight = { slot: 'acc', name: '등불지기의 심지', mp: 15, res: 6, luk: 3, price: 0, uniq: ['눈길에도 길은 있다'] };
ENEMIES.frostgolem = { name: '서리 골렘', sp: { key: 'pl_m_frostgolem', atk: 'pl_m_frostgolem_atk', fps: 5, scale: 2 }, art: 'golem', pal: 'golem_r',
  ai: 'heavy', hp: 1100, atk: 62, def: 40, spd: 32, exp: 150, gold: 70, fire: 1.5, drop: [['hipotion', 0.15], ['frostshard', 0.3]], scale: 2.6, aggro: 240 };
NPC_LOOK.hild = { k: 'pl_n_lantern' };
defImgProp('prop_waystone', 'prop_waystone');

const wsOpen = () => !isKael() && !!P.flags.gateSnow;
const WS = [['snow1', 128, 11], ['snow2', 74, 12], ['citadel1', 17, 13]];
const wsCount = () => WS.filter((w, i) => P.flags['ws' + (i + 1)]).length;

// frost golems: one in the snow2 east field, one in the outer citadel
[['snow2', 112, 13], ['citadel1', 82, 13]].forEach(([id, x, y]) => { patchCell(id, x, y, 'ⓖ'); MAPS[id].mons['ⓖ'] = 'frostgolem'; });

// ① Hild by the refugee camp road
placeObj('snow1', 58, 11, 'ⓛ', { type: 'npc', id: 'hild', look: 'hild', name: '등불지기 힐드', face: -1, wander: 0,
  cond: () => wsOpen(), talk: () => hildTalk() });
async function hildTalk() {
  const f = P.flags, n = wsCount();
  if (f.wsDone) return say('등불지기 힐드', '어젯밤엔 한 사람도 길을 잃지 않았어. 이정석 불빛이 눈보라 너머까지 보였거든.');
  if (!f.wsQ) {
    await say('등불지기 힐드', '불을 다루는 사람이구나. …이 길에는 옛날부터 이정석이 셋 서 있어. 돌에 새긴 문양에 불을 넣어 두면 눈보라 속에서도 빛이 났지.');
    await say('등불지기 힐드', '교단이 지나가면서 그 불을 다 꺼 버렸어. 그 뒤로 피난민들이 밤마다 길을 잃어. 내 등불 하나로는 모자라.');
    await say('등불지기 힐드', '야영지 동쪽에 하나, 서리의 사당 가는 길에 하나, 얼음 성채 문 앞에 하나. 네 불로 다시 밝혀 줄래?');
    f.wsQ = 1; toast('새 목표: 서리길 이정석 밝히기 (0/3)', UI.accent); return;
  }
  if (n < 3) return say('등불지기 힐드', `${n}개 밝혔구나. 남은 건 ${['야영지 동쪽', '서리의 사당 가는 길', '얼음 성채 문 앞'].filter((s, i) => !f['ws' + (i + 1)]).join(', ')}.`);
  await say('등불지기 힐드', '보여. 셋 다 보여! 저 불빛이면 아이 걸음으로도 성채 앞까지 갈 수 있어.');
  await say('등불지기 힐드', '이걸 가져가. 내 등불 심지야. 꺼지지 않게 사십 년을 갈아 끼운 거지. …이제 길이 밝으니 나보다 네게 더 쓸모 있을 거야.');
  f.wsDone = 1; give('waylight'); gainExpW(300); P.gold += 80; Snd.sfx('lvl'); toast('등불지기의 심지 · 80 G · EXP 300');
}

// ② the three waystones
WS.forEach(([id, x, y], i) => {
  const k = 'ws' + (i + 1);
  MAPS[id].props.push(['prop_waystone', x, y, 0, () => !isKael()]);
  placeObj(id, x, y, ['①', '②', '③'][i], { type: 'obj', id: 'waystone' + (i + 1), prop: null, cond: () => !isKael(), talk: async () => {
      const f = P.flags;
      if (f[k]) return say('', '이정석의 문양이 푸르게 빛난다. 눈발이 그 빛을 피해 내린다.');
      if (!f.wsQ) return say('', '눈에 반쯤 묻힌 이정석. 가운데 문양이 차갑게 식어 있다.');
      await say(R_(), '(손바닥을 문양에 대고 불을 넣는다.)');
      f[k] = 1; Snd.tone(660, 0.3, 'triangle', 0.05); Snd.tone(990, 0.5, 'triangle', 0.04, 0.25);
      const s = stats(); P.hp = Math.min(s.hp, P.hp + Math.round(s.hp * 0.3)); P.mp = Math.min(s.mp, P.mp + Math.round(s.mp * 0.3));
      emit(x * TS + TS / 2, (y - 1) * TS, 24, { cols: ['#7fdcff', '#fffaf0'], ang: -Math.PI / 2, spread: 0.6, smin: 40, smax: 120, size: 3, lmax: 0.8, grav: 0, layer: 1 });
      await say('', `문양에 푸른 불이 들어온다. 돌이 따뜻해지며 몸도 조금 회복되었다. (${wsCount()}/3)`);
      if (wsCount() === 3) toast('등불지기 힐드에게 돌아가자', UI.accent);
    } });
});

ENDING_LINES.push([() => P.flags.wsDone, '서리길의 이정석 세 개는 지금도 밤마다 푸르게 빛난다. 힐드는 이제 등불 없이 그 길을 걷는다.']);
{ // quest log line (side quest)
  const ql = questList;
  questList = function () {
    const q = ql(), f = P.flags;
    if (f.wsQ && !isKael()) q.push(['서리길 이정석', f.wsDone ? '완료' : wsCount() < 3 ? `이정석 문양에 불을 넣자 (${wsCount()}/3): 야영지 동쪽 · 서리의 사당 가는 길 · 얼음 성채 문 앞` : '피난민 야영지의 등불지기 힐드에게 돌아가자.', !!f.wsDone]);
    return q;
  };
}
