// ===================== 43차-1 「문지기가 문을 비운 날」 (본편 짧은 장, 대사 판) =====================
// 38차-1 brought two people down from the pass, but not Bram's own family. Bram (the gatekeeper who opened the temple door
// 15 years ago for them) asks Rian to look for his son Torven and granddaughter Yuna.
// ① Bram (doorDone + bfolkDone + frostDone/ending) asks → ② snow camp elder: the camp kid's mother is Yuna; Torven died on
// the road and lies at the east end of old Frostvale → ③ Yuna will not go south before saying goodbye at his grave →
// ④ the wooden grave marker carries the same notches as Bram's gate key → ⑤ back at the camp Bram has come himself
// ("Tom has the gate, one day only") and meets Yuna and the kid at the fire. No fight, no choice.
// New flags only: bkinQ (1 asked, 2 elder told), bkinGrave, bkinDone. Old flags are read only.
// The hill map (43차-4) and the funeral procession (43차-3) come later; the grave sits at the east end of Frostvale for now.
EQUIP.bramglove = { slot: 'acc', name: '브람의 털장갑', hp: 40, def: 4, luk: 3, price: 0, uniq: ['손녀가 뜬 장갑'] };
NPC_LOOK.yuna = { k: 'pl_n_woman', mode: 'pale' };

// the spared-cultists gift (11k_spare) still gets its turn when it is due
const bkinSparePending = () => { const n = P.spared || 0, g = P.flags.spareGift || 0; return (n >= 5 && g < 1) || (n >= 10 && g < 2); };
const bkinOpen = () => !isKael() && !!P.flags.doorDone && !!P.flags.bfolkDone && !!(P.flags.frostDone || P.flags.ending);

// ① Bram asks
wrapTalk('village', 'Ⅴ', async () => {
  const f = P.flags; if (!bkinOpen() || f.bkinDone || bkinSparePending()) return false;
  if (!f.bkinQ) {
    await say('문지기 브람', '고개에서 사람들이 내려오고 있지. …그런데 말일세, 내려온 사람 중에 우리 애들은 없더군.');
    await say('문지기 브람', '아들 토르븐, 그리고 손녀 유나. 엘다 님이 사람을 보내셨지만, 봉화가 꺼져 있던 동안엔 야영지 사람들이 하르벤 사람을 믿지 않았다네.');
    await say('문지기 브람', '자네라면… 불을 다시 켠 자네라면 그 사람들도 말을 해 줄 걸세. 설원 야영지의 노인에게 내 이름을 대 주게.');
    await say('이그니', '리안, 이번엔 우리가 문을 열어 줄 차례야.');
    f.bkinQ = 1; toast('새 목표: 문지기가 문을 비운 날', UI.accent); return;
  }
  if (!f.bkinGrave) return say('문지기 브람', f.bkinQ >= 2 ? '…토르븐 일은 들었네. 유나가 작별을 하고 싶다면 기다려야지. 15년도 기다렸는데.' : '설원 야영지 노인에게 내 이름을 대 주게. 브람, 서리골 문지기의 아들 브람이라고.');
  return say('문지기 브람', '유나가 작별을 했다고? …그럼 나도 가야지. 톰 녀석한테 문을 맡겨 둬야겠군.');
});

// ② the camp elder knows the name
wrapTalk('snow1', 'E', async () => {
  const f = P.flags; if (isKael() || f.bkinQ !== 1) return false;
  await say('피난민 노인', '브람…? 문지기 집 브람 말인가. 허, 살아 있었구먼.');
  await say('피난민 노인', '토르븐은 그 밤 피난길에서 기침을 하다가 끝내 못 일어났네. 서리골 동쪽 끝, 마을이 보이는 언덕 아래 묻었지.');
  await say('피난민 노인', '유나는 여기 있어. 저 아이 엄마가 유나야. 아버지 무덤에 작별도 못 하고 남쪽으로는 못 간다고, 15년을 버텼지.');
  await say('피난민 아이', '…할아버지, 우리 할아버지 얘기야? 하르벤에 진짜 할아버지가 있어?');
  f.bkinQ = 2; toast('유나와 이야기하자 (설원 야영지)');
});

// ③ Yuna
placeObj('snow1', 22, 11, 'ⓨ', { type: 'npc', id: 'yuna', look: 'yuna', name: '유나', face: -1, wander: 0,
  cond: () => !isKael() && (P.flags.bkinQ >= 2 || !!P.flags.bkinDone),
  talk: async () => {
    const f = P.flags;
    if (f.bkinDone) return say('유나', '봄이 오면 하르벤으로 내려가요. 할아버지 문 옆에 빵 굽는 화덕을 하나 놓을 거예요.');
    if (!f.bkinGrave) {
      await say('유나', '아버지는 마지막까지 하르벤 쪽을 보셨어요. 문지기 집 열쇠 홈을 묘표에 새겨 달라고 하셨죠. 아버지 손으로 깎은 열쇠 홈이요.');
      return say('유나', '저는 아직 거기 못 가 봤어요. 그 언덕엔 서리가 너무 두껍게 껴서… 누가 먼저 다녀와 준다면, 저도 작별하러 갈 수 있을 것 같아요.');
    }
    return bkinReunion();
  } });

// ④ the grave marker at the east end of old Frostvale
placeObj('frostvale', 85, 12, 'ⓩ', { type: 'obj', id: 'bkinGraveObj', prop: 'grave2', cond: () => !isKael() && (P.flags.bkinQ >= 2 || !!P.flags.bkinDone),
  fn: async () => {
    const f = P.flags;
    if (f.bkinGrave) return say('', '「토르븐. 문지기의 아들. 하르벤을 보며 잠들다.」 묘표 위 서리가 녹아 있다.');
    await say('', '서리에 덮인 나무 묘표. 이름 아래에 무언가 홈이 깊게 파여 있다.');
    await say('', '(서리를 녹이자 홈이 드러난다. 브람에게 받은 「문지기의 열쇠」의 이와 꼭 같은 모양이다.)');
    await say('이그니', '열쇠 모양이야. …집에 가는 문을 잊지 않으려고 새긴 거네.');
    await say(R_(), '토르븐 아저씨. 유나 누나를 모시고 하르벤에 갈게요. 브람 할아버지가 문을 열어 두고 계세요.');
    f.bkinGrave = 1; emit(World.hero.x + 11, World.hero.y + 20, 10, { cols: ['#ffa630', '#fffaf0'], smin: 20, smax: 70, layer: 1 });
    toast('설원 야영지의 유나에게 알리자');
  } });

// ⑤ the reunion at the camp fire
async function bkinReunion() {
  const f = P.flags, h = World.hero;
  await say('유나', '…다녀오셨군요. 홈이, 그대로 있었어요?');
  await say(R_(), '네. 열쇠 모양 그대로요. 서리도 녹여 두었어요.');
  await say('유나', '그럼 이제 갈 수 있겠어요. 하르벤까지는 멀지만—');
  const b = { type: 'npc', id: 'bramCamp', look: 'bram', name: '문지기 브람', x: h.x - 300, y: h.y + h.h, face: 1, t: 0, vx: 0 };
  World.ents.push(b); heroFace(-1);
  await say('이그니', '리안, 저기! 마차에서 누가 내려.');
  await npcWalk(b, h.x - 70, 70);
  await say('문지기 브람', '톰 녀석한테 문을 맡기고 왔네. 하루만이라고 했지. …유나냐?');
  await say('유나', '…할아버지?');
  await say('문지기 브람', '15년 전에 내가 문을 열었다. 너희를 지킨다는 말에 속아서. 그런데 정작 너희는 이렇게 추운 데서…');
  await say('유나', '아버지가 묘표에 할아버지 집 열쇠 홈을 새기셨어요. 매일 그걸 보고 남쪽을 봤대요. 할아버지가 문을 열어 둘 거라고.');
  await say('피난민 아이', '할아버지가 둘이네! 하르벤 할아버지랑, 야영지 할아버지!');
  await say('피난민 노인', '허허, 나는 이제 그냥 노인일세. 데려가게, 브람.');
  await say('문지기 브람', '리안. …이번엔 자네가 문을 열어 줬구먼. 이건 유나가 15년 동안 보낼 데도 없이 떴다는 장갑이라네. 내 손엔 작아서 말이지.');
  await give('bramglove'); P.gold += 250; floatW(h.x + 11, h.y - 10, '+250 G', '#ffe070', 20, 1); gainExpW(800);
  f.bkinDone = 1;
  await npcWalk(b, h.x - 300, 70);
  World.ents = World.ents.filter(e => e !== b);
  toast('문지기가 문을 비운 날 — 완료', UI.accent);
}

// Bram afterwards
wrapTalk('village', 'Ⅴ', async () => {
  if (isKael() || !P.flags.bkinDone || bkinSparePending()) return false;
  return say('문지기 브람', P.flags.ending ? '유나가 문 옆에 화덕을 놓았다네. 손녀가 벌써 내 키만 해. …리안 자네가 찾아 준 식구일세.' : '봄이 오면 유나가 내려온다네. 그때까진 이 문, 밤에도 안 닫을 걸세.');
});

ENDING_LINES.push([() => P.flags.bkinDone, '하르벤 문지기 집 옆에는 빵 화덕이 생겼다. 문은 밤에도 열려 있었고, 그 집 아이는 할아버지가 둘이라고 자랑했다.']);
{ // quest log line
  const ql = questList;
  questList = function () {
    const q = ql(), f = P.flags;
    if (f.bkinQ) q.push(['문지기가 문을 비운 날', f.bkinDone ? '완료' : f.bkinGrave ? '설원 야영지의 유나에게 묘표 이야기를 전하자.' : f.bkinQ >= 2 ? '서리골 옛 마을 동쪽 끝에서 토르븐의 묘표를 찾자.' : '설원 야영지의 피난민 노인에게 브람의 이름을 대자.', !!f.bkinDone]);
    return q;
  };
}
