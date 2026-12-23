// ======================= 재의 감찰관 베일런 (IDEAS 17차-3, user: "계속 본편 스토리 늘려줘") =======================
// A face for the side that scraped the mural: Vaylen, inspector of the royal hearthkeepers' council, is burning a Frostvale refugee
// tent beside the ash-path beacon during the three-beacon step (M2): "the ones who could put out the fire". The first villain who
// uses fire the way Rian doesn't. The broken council seal he drops is the same seal Rian later finds on the burning order (M7).
// Old saves skip it (the beacon already lit). Rian's run only.
ENEMIES.vaylen = { name: '재의 감찰관 베일런', sp: { key: 'm_wiz_f3', atk: 'm_wizcast_f3', fps: 8, fl: 1, scale: 1 }, look: 'priest', boss: 'vaylen', scale: 2.2,
  hp: 4200, atk: 34, def: 14, exp: 1200, gold: 420, fire: 0.7, epi: '왕궁 화로지기회 감찰관' };
BOSS.vaylen = Object.assign({}, BOSS.crystal, { phases: [{ hp: 0.4, say: '베일런: 불은 우리만 쥐어야 한다! 얼음 따위에게 넘겨줄 수는 없어!' }] });
EQUIP.councilseal = { slot: 'acc', name: '깨진 감찰 인장', res: 14, def: 6, hp: 40, price: 0 };

async function vaylenScene(e) {
  const h = World.hero, f = P.flags;
  { const fy = floorY(h.x + h.w / 2, h.y + h.h + 40); if (fy && fy - h.h > h.y + 40) { await fadeTo(1, 4); h.y = fy - h.h; h.vy = 0; await fadeTo(0, 4); } } // down off the beacon ledge, where there's room
  await say('', '봉화대 아래에서 검은 연기가 오른다. 작은 천막 하나가 불타고 있고, 그 앞에 붉은 망토를 두른 사람이 서 있다.');
  const v = { type: 'npc', id: 'vaylenN', look: 'vaylen', name: '베일런', x: h.x + 200, y: h.y + h.h, face: -1, t: 0, vx: 0 };
  const r1 = { type: 'npc', id: 'refA', look: 'refugee', name: '피난민', x: h.x + 300, y: h.y + h.h, face: -1, t: 0, vx: 0 };
  World.ents.push(v, r1); heroFace(1);
  await say('피난민', '제발…! 우리는 그냥 남쪽으로 내려가던 길이에요. 아이가 아파서…');
  await say('베일런', '서리골 사람이 남쪽으로 내려오는 건 허락되지 않는다. 왕궁 화로지기회의 결의다.');
  await say(R_(), '그만둬요! 그 사람들이 뭘 했다고!');
  await say('베일런', '…하르벤의 견습인가. 엘다의 제자로군.');
  await say('베일런', '아직 아무것도 하지 않았지. 하지만 얼음술사의 피는 언젠가 불을 꺼뜨린다. 천 년 전에도, 15년 전에도 그랬다.');
  await say('베일런', '엘다도 15년 전에는 이 일을 잘 알았다. 늙어서 무른 소리를 하는 모양이지만.');
  await say(R_(), '스승님은 그 일을 15년 동안 후회했어요. 당신은… 한 번도 안 했겠죠.');
  await say('베일런', '후회는 불을 흐리게 한다. 비켜라. 아니면 너도 재로 정리하마.');
  World.ents = World.ents.filter(o => o !== v);
  const r = await battle(['vaylen'], { x: v.x, arena: [h.x - 12 * TS, h.x + 12 * TS], music: 'boss', canLose: 1 });
  if (r !== 'win') { World.ents = World.ents.filter(o => o !== r1); return false; }
  f.vaylenDone = 1;
  await say('', '베일런이 무릎을 꿇는다. 망토 안에서 금이 간 인장 하나가 떨어져 구른다.');
  await say('베일런', '…너희 하르벤은… 언젠가 후회할 거다. 불을 나눠 쥐는 날을…');
  Snd.sfx('ice');
  await say('', '베일런은 잿가루를 일으키며 사라졌다. 바닥에 인장만 남았다.');
  await say('이그니', '이 문장… 화로지기회 거야. 불꽃 셋을 둘러싼 고리.');
  await say(R_(), '같은 불을 쓰는데… 저렇게도 쓸 수 있구나.');
  await say('피난민', '고맙습니다, 화로지기님. 정말… 화로지기가 우리를 구해 줄 줄은 몰랐어요.');
  await say(R_(), '하르벤으로 가세요. 엘다 스승님이 서리골 사람들을 받아 주고 계세요. 문지기 브람 할아버지한테 제 이름을 대세요.');
  World.ents = World.ents.filter(o => o !== r1);
  await give('councilseal'); gainExpW(400);
  return true;
}

{ // the ash-path beacon: Vaylen first
  const b = MAPS.ashpath && MAPS.ashpath.legend['$'] && MAPS.ashpath.legend['$'].e;
  if (b) {
    const old = b.talk;
    b.talk = async function () {
      if (P.flags.beaconQ && !P.flags.beacon3 && !P.flags.vaylenDone && !isKael()) { if (!await vaylenScene(b)) return; }
      return old.apply(this, arguments);
    };
  }
}
