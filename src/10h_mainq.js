// 2026-12-18 user: "메인퀘 서브퀘 많이 / 플탐이 짧다" -- main quest steps from planner spec D (M1, M2).
// Each step sits in front of an existing ice gate. Old saves that already opened the gate skip it.
const mainQ = {
  sealNeeded: () => P.flags.ember1 && !P.flags.gateMine && !P.flags.mainSeal && !isKael(),
  beaconsLit: () => [1, 2, 3].filter(i => P.flags['beacon' + i]).length,
  beaconNeeded: () => P.flags.ember2 && !P.flags.gateSnow && mainQ.beaconsLit() < 3 && !isKael(),
};
function wrapGate(map, key, pre) {
  const e = MAPS[map].legend[key].e, old = e.locked;
  e.locked = async () => { if (await pre() === true) return; return old(); };
}

// M1 「갱도 인장」: the mine gate also needs the seal kept in the ash path's lower tunnel
wrapGate('plains', 'M', async () => {
  if (!mainQ.sealNeeded()) return false;
  await say('', '얼음 아래, 갱도 입구에 옛 봉인 문양이 희미하게 빛난다. 얼음을 녹여도 인장 없이는 열리지 않을 것 같다.');
  if (!P.flags.mainSealQ) { P.flags.mainSealQ = 1; await say('이그니', '이 문양… 화로지기 관리소 인장이야! 그을린 오솔길 아래 굴에 옛 관리소가 있었어. 거기 있을 거야!'); toast('주 임무: 갱도 인장'); }
  return true;
});
placeObj('ashpath', 50, 21, '%', { type: 'obj', id: 'sealBox', prop: 'chest', cond: () => !P.flags.mainSeal && (!!P.flags.mainSealQ || mainQ.sealNeeded()), // 60차-4: there for anyone who looks first
  talk: async () => {
    await say('', '무너진 관리소 잔해 속에 인장 상자가 있다. 손을 뻗는 순간, 재 속에서 무언가 일어선다!');
    const r = await battle(['ashwolf', 'ashwolf', 'charbrute'], { arena: [40 * TS, 60 * TS], music: 'boss', canLose: 1 });
    if (r !== 'win') return;
    P.flags.mainSeal = 1; Snd.sfx('item');
    await say('', '「화로지기 갱도 인장」을 얻었다. 이제 광산 입구의 봉인이 풀릴 것이다.');
    if (!P.flags.mainSealQ) await say('이그니', '이거, 화로지기 관리소 인장이야! 얼어붙은 갱도 문을 여는 열쇠래.');
    await give('hipotion', 2); gainExpW(400); toast(mainQ.tombNeeded() ? '갱도 문을 여는 인장이다' : '사다리를 올라 동쪽 끝 갱도 문으로');
  } });

// M2 「세 봉화」: the pass ice wall needs three old beacons lit first
wrapGate('plains', 'K', async () => {
  if (!mainQ.beaconNeeded()) return false;
  const n = mainQ.beaconsLit();
  if (!P.flags.beaconQ) { P.flags.beaconQ = 1; await say('이그니', '이 빙벽은 너무 두꺼워…! 평원·숲·오솔길 높은 곳에 옛 봉화가 있어. 셋에 불을 붙이면 열기가 여기로 모일 거야!'); toast('주 임무: 세 봉화'); }
  else await say('', `빙벽이 미지근하게 떨린다. 봉화의 열기가 더 필요하다. (${n}/3)`);
  return true;
});
[['plains', 76, 4], ['forest', 44, 3], ['ashpath', 34, 3]].forEach(([id, x, y], i) => placeObj(id, x, y, '$', { type: 'obj', id: 'beacon' + (i + 1), prop: 'brazier', cond: () => P.flags.ember2 && !isKael(),
  light: 0, talk: async () => {
    const k = 'beacon' + (i + 1);
    if (P.flags[k]) return say('', '봉화가 힘차게 타오르고 있다.');
    if (!P.flags.beaconQ) return say('', '오래된 봉화대다. 재만 남아 차갑게 식어 있다.');
    P.flags[k] = 1; Snd.sfx('boom'); flash('#ffa630', 0.4);
    const e = World.ents.find(o => o.id === k); if (e) { e.light = 160; for (let j = 0; j < 30; j++) emit(e.x + rnd(-10, 10), e.y - 30, 1, { cols: FIRE, ang: -Math.PI / 2, spread: 0.5, smin: 60, smax: 200, size: 6, lmax: 0.8, layer: 1 }); }
    const n = mainQ.beaconsLit();
    await say('', `봉화에 불이 붙었다! (${n}/3)`);
    if (n >= 3) { gainExpW(600); await give('heatgem', 2); toast('세 봉화가 모두 탄다 — 북쪽 고갯길로'); }
  } }));

{ // main line + quest log
  const ql = questList;
  questList = function () {
    const q = ql();
    if (q[0] && q[0][0] === '주 임무') {
      if (mainQ.sealNeeded() && P.flags.mainSealQ) q[0][1] = '그을린 오솔길 아래 굴의 옛 관리소에서 「갱도 인장」을 찾자. (광산 입구 봉인)';
      else if (P.flags.ember1 && P.flags.mainSeal && !P.flags.gateMine && !P.flags.ember2 && !mainQ.tombNeeded() && !isKael()) q[0][1] = '그을린 오솔길 동쪽 끝의 갱도 문을 녹이자. (평원 쪽 입구도 같이 열린다)';
      else if (mainQ.beaconNeeded() && P.flags.beaconQ) q[0][1] = `평원·숲·그을린 오솔길의 높은 곳에 있는 옛 봉화에 불을 붙이자. (${mainQ.beaconsLit()}/3)`;
    }
    return q;
  };
}

// ======================= M3 「교단 집행자」 =======================
// The citadel wall also needs the cult sigil, kept by an executor in a vault east of the shrine.
mainQ.sigilNeeded = () => P.flags.ember3 && !P.flags.gateCit && !P.flags.citSigil && !P.flags.sirinDone && !P.flags.ending && !isKael();
ENEMIES.executor = { name: '교단 집행자 베르크', sp: { key: 'm_wiz_f3', atk: 'm_wizcast_f3', fps: 8, mode: 'violet', fl: 1, scale: 1 }, look: 'priest', boss: 'sirin', scale: 2.5,
  hp: 3200, atk: 50, def: 20, exp: 1200, gold: 500, fire: 1, epi: '서리 교단의 칼날' };
MAPS.execvault = {
  name: '서리 설원 · 집행자의 금고', theme: 'ice', bg: 'citadel', music: 'citadel', dark: 0.12, darkCol: '4,8,24',
  rows: level(32, 14, A => {
    A.fill(0, 0, 31, 1, '#'); A.ground(0, 31, 11); A.plat(4, 9, 7); A.plat(22, 27, 7);
    A.put(1, 10, '<'); A.on(1, 'D'); A.on(8, 'Q'); A.on(16, 'B');
  }),
  props: [['icecolumn', 5, 10], ['icecolumn', 14, 10], ['icecolumn', 26, 10], ['banner', 16, 4]],
  legend: {
    'D': DOOR('snow2', 'E', { prop: 'gate' }),
    'Q': TRIG(() => execScene(), { w: 1, cond: () => mainQ.sigilNeeded() && P.flags.execQ }),
    'B': { e: { type: 'sp', id: 'arena' } },
  },
};
placeObj('snow2', 110, 13, 'E', { type: 'door', to: ['execvault', 'D'], prop: 'gate', r: 44,
  cond: () => P.flags.execQ || P.flags.citSigil,
  lock: () => !!P.flags.execQ || !!P.flags.citSigil, locked: async () => say('', '얼어붙은 철문이다.') });
wrapGate('snow2', 'G', async () => {
  if (!mainQ.sigilNeeded()) return false;
  if (!P.flags.execQ) {
    P.flags.execQ = 1;
    await say('', '세 불씨의 열기가 장벽에 닿자, 얼음 표면에 푸른 교단 문장이 떠올라 열기를 튕겨 낸다.');
    await say('이그니', '교단 결계야! 이 문장을 새긴 사람의 인장이 있어야 풀 수 있어.');
    await say('엘다', '서리 교단의 집행자 베르크… 사당 동쪽 얼음 금고를 지키는 자다. 그의 인장을 빼앗아라.');
    toast('주 임무: 교단 집행자');
  } else await say('', '교단 문장이 장벽 위에서 차갑게 빛난다. 집행자의 인장이 필요하다.');
  return true;
});
async function execScene() {
  if (P.flags.citSigil) return;
  const h = World.hero, sx = 22 * TS;
  const ex = { type: 'npc', id: 'execS', look: 'priest', name: '베르크', x: sx, y: h.y + h.h, face: -1, t: 0, vx: 0 };
  World.ents.push(ex); Snd.sfx('ice');
  await say('베르크', '화로지기가 여기까지 오다니. 시린 님의 결계는 내 인장으로만 풀린다.');
  await say(R_(), '그 인장, 받아 가겠어요.');
  await say('베르크', '서리골의 이름으로, 불을 가진 자를 집행한다!');
  ex.cond = () => false;
  const r = await battle(['executor'], { x: sx, arena: [2 * TS, 30 * TS], music: 'boss' });
  if (r !== 'win') { ex.cond = null; return; }
  P.flags.citSigil = 1; Snd.sfx('item');
  await say('', '「교단 집행자의 인장」을 얻었다. 이 인장이면 장벽의 교단 문장은 풀 수 있을 것이다.');
  await give('hiether', 2); toast('서리의 사당 장벽으로 돌아가자');
}

// ======================= M4 「감옥의 서리골 사람들」 =======================
// Free three Frostvale prisoners in the citadel's lower jail before the throne door opens.
mainQ.cellsFreed = () => [1, 2, 3].filter(i => P.flags['cell' + i]).length;
// IDEAS 28차-4: with Kael as ally, the cells no longer hold the throne door (only the roots do); they become an optional errand.
mainQ.cellsNeeded = () => P.flags.sirinDone && !P.flags.kaelDone && !P.flags.ending && mainQ.cellsFreed() < 3 && !P.flags.kaelAlly && !isKael();
mainQ.cellsOptional = () => P.flags.sirinDone && P.flags.cellQ && !P.flags.kaelDone && !P.flags.ending && mainQ.cellsFreed() < 3 && !isKael();
{
  const c1 = MAPS.citadel1;
  if (c1 && c1.rows.length > 22) {
    patchCell('citadel1', 104, 22, 'p');
    c1.fixedElite = (c1.fixedElite || []).concat([[88, 22, 'fury'], [104, 22, 'regen']]);
    const lines = ['고마워…! 서리골 대장장이 집 아이야. 우리 마을 사람들이 아직 저 안쪽에 있어.', '교단에 바치는 얼음이 모자라다고 갇혔어. 시린 님은 몰래 빵을 넣어 주셨지만…', '카엘이… 정말 우리를 구하려던 거라면, 이렇게 가두진 않았을 거야. 그 심장 탓이야.'];
    [[32, 22], [78, 22], [108, 22]].forEach(([x, y], i) => placeObj('citadel1', x, y, String(i + 1), { type: 'obj', id: 'cell' + (i + 1), prop: 'gate',
      cond: () => !P.flags['cell' + (i + 1)],
      talk: async () => {
        if (!P.flags.sirinDone) return say('', '얼음 창살 너머에서 누군가 웅크리고 있다. 창살이 너무 차가워 지금은 녹일 수 없다. 성채 안쪽의 누군가가 이 얼음을 붙들고 있는 것 같다.');
        P.flags['cell' + (i + 1)] = 1; Snd.sfx('melt'); flash('#ffa630', 0.3);
        await say('서리골 사람', lines[i]);
        const n = mainQ.cellsFreed();
        await say('', `서리골 사람을 풀어 주었다. (${n}/3)`);
        if (n >= 3) { await say('서리골 사람', '…조심해. 왕좌 쪽에서 땅이 울려. 성채 아래에 뭔가가 뿌리를 내리고 있어.'); gainExpW(1500); await give('megapotion', 2); toast(P.flags.kaelAlly ? '서리골 사람들을 모두 풀었다' : '모두 풀었다 — 내성 왕좌 문으로'); }
      } }));
  }
  const v = MAPS.citadel2 && MAPS.citadel2.legend.V && MAPS.citadel2.legend.V.e;
  if (v) {
    const oldLocked = v.locked;
    v.lock = () => !!P.flags.sirinDone && !mainQ.cellsNeeded();
    v.locked = async () => {
      if (!mainQ.cellsNeeded()) return oldLocked();
      if (!P.flags.cellQ) { P.flags.cellQ = 1; await say('시린', '…기다려라. 외성 지하 감옥에 서리골 사람들이 갇혀 있다. 왕좌로 가기 전에 그들을 풀어 다오. 내가 막지 못한 일이다.'); await say('시린', '…그리고 왕좌의 문은 그것만으로는 열리지 않을지도 모른다. 하지만 사람이 먼저다.'); toast('주 임무: 감옥의 서리골 사람들'); }
      else await say('', `얼음 문이 아직 닫혀 있다. 감옥의 서리골 사람들 (${mainQ.cellsFreed()}/3)`);
    };
  }
}
{ // quest log lines for M3/M4
  const ql = questList;
  questList = function () {
    const q = ql();
    if (q[0] && q[0][0] === '주 임무') {
      if (mainQ.sigilNeeded() && P.flags.execQ) q[0][1] = '서리의 사당 동쪽 얼음 금고에서 교단 집행자 베르크를 쓰러뜨리고 인장을 얻자.';
      else if (mainQ.cellsNeeded() && P.flags.cellQ) q[0][1] = `얼음 성채 외성 지하 감옥의 서리골 사람들을 풀어 주자. (${mainQ.cellsFreed()}/3)`;
    }
    if (!mainQ.cellsNeeded() && mainQ.cellsOptional()) q.push(['감옥의 서리골 사람들', `시린의 부탁. 얼음 성채 외성 지하 감옥의 서리골 사람들을 풀어 주자. (${mainQ.cellsFreed()}/3)`]);
    return q;
  };
}
