// ===================== 「시린의 빵 바구니」 (IDEAS 50차-1, main-road chapter, dialogue version) =====================
// Sirin carried bread to the Frostvale prisoners every night (10h M4). Before fighting her, Rian finishes the round:
// ① the defector in the outer citadel hands over a basket of frozen loaves → ② warm one at each of the three cells; under
// every loaf is Sirin's note with the home that prisoner should go back to (the houses of 25차-1's plates) → ③ after her fall,
// the last loaf goes to Sirin → ④ the defector drops the cloak and takes the basket.
// Never a gate. A cell already opened counts as served, so saves past Sirin can still finish it until the throne (kaelDone).
// New flags only: brQ, br1..br3, brSirin, brDone (breadQ is the inn's old errand). Rian's run, with Kael as ally.
EQUIP.breadcloth = { slot: 'acc', name: '빵 보자기', hp: 40, mp: 15, res: 6, price: 0, uniq: ['아직 따뜻하다'] };
NPC_LOOK.defector2 = { k: 'pl_n_bearded', mode: 'hue200' }; // cloak off (until REQ-ART-058)
const brOpen = () => !isKael() && !!P.flags.kaelAlly && !P.flags.kaelDone && !P.flags.ending;
const brServed = i => !!(P.flags['br' + i] || P.flags['cell' + i]);
const brCount = () => [1, 2, 3].filter(brServed).length;
const BR_CELLS = [
  { ask: '…누구야? 시린 님 발소리가 아닌데.', note: '「대장간 집 아이. 지붕부터 고칠 것. 망치는 내가 맡아 두었다.」', who: '우리 집 지붕을… 기억하고 계셨어? 나도 잊고 있었는데.' },
  { ask: '사흘째 아무도 안 왔어. 벽을 긁으면서 날을 셌지.', note: '「빵집 막내. 화덕 재를 긁어낼 것. 이 빵은 네 집 맛을 흉내 냈다. 많이 모자라다.」', who: '…모자라긴. 소금이 조금 많을 뿐이야. 우리 엄마도 늘 그랬어.' },
  { ask: '빵 냄새다. …꿈이면 깨우지 마.', note: '「털실 가게 손녀. 실은 창고 둘째 칸에. 봄이 오면 내 목도리도 고쳐 다오.」', who: '봄이 오면, 이라니. 시린 님은 자기가 못 나갈 것처럼 써 놨네. …꼭 고쳐 드릴 거야.' },
];

{ // ① and ④ the defector; the first talk keeps his old lines and gift
  const e = MAPS.citadel1.legend.V.e, old = e.talk;
  Object.defineProperty(e, 'look', { get: () => P && P.flags.brDone && !isKael() ? 'defector2' : 'cultist', enumerable: true, configurable: true });
  Object.defineProperty(e, 'name', { get: () => P && P.flags.brDone && !isKael() ? '빵 나르는 사람' : '교단원', enumerable: true, configurable: true });
  e.talk = async function (ev) {
    const f = P.flags;
    if (f.brDone && !isKael()) return say('빵 나르는 사람', f.ending ? '이제 감옥이 아니라 집집마다 나르지. 대장간, 빵집, 털실 가게. 그 순서로.' : '망토가 없으니 춥긴 한데… 바구니가 따뜻해서 괜찮아.');
    if (f.brQ && f.brSirin) return brEnd(ev);
    if (!brOpen()) return old.apply(this, arguments);
    if (!f.brQ) {
      if (!f.defGift) await old.apply(this, arguments);
      await say('교단원', '…부탁이 하나 있어. 시린 님은 밤마다 지하 감옥에 빵을 넣으셨어. 아무한테도 말하지 말라고 하시면서.');
      await say('교단원', '그런데 사흘째 안 내려오셔. 나는 무서워서 못 갔고. 빵은 바구니째 돌처럼 얼었어.');
      await say('카엘', '…시린이. 나는 몰랐다. 감옥에 사람이 있다는 보고조차.');
      await say(R_(), '데우는 건 제가 할 수 있어요. 바구니, 저한테 주세요.');
      f.brQ = 1; Snd.sfx('item'); toast('외성 지하 감옥 세 칸에 빵을 데워 넣자', UI.accent); return;
    }
    const n = brCount();
    return say('교단원', n < 3 ? `감옥은 이 아래, 사다리로 내려가면 돼. 세 칸이야. (${n}/3)` : f.sirinDone ? '하나가 남았네. …그건 시린 님 몫이야. 늘 남는 걸 드셨거든.' : '다 넣어 줬구나. 하나가 남았지? 그건 시린 님 몫이야. 안쪽에 계셔. …부디, 그분을 멈춰 줘.');
  };
}

// ② the cells, while the bars still hold (after Sirin falls the old scene frees them instead)
BR_CELLS.forEach((C, k) => wrapTalk('citadel1', String(k + 1), async () => {
  const f = P.flags, i = k + 1;
  if (!brOpen() || !f.brQ || f.sirinDone) return false;
  if (f['br' + i]) return say('서리골 사람', '따뜻해. 손이 다시 움직여. …창살은 괜찮아. 기다리는 건 잘하거든.');
  await say('서리골 사람', C.ask);
  await say('', '언 빵을 두 손으로 감싸고 불씨를 아주 작게 피운다. 딱딱하던 빵에서 김이 오른다.');
  const h = World.hero; Snd.sfx('fire');
  emit(heroCX(), h.y + 26, 12, { cols: ['#fffaf0', '#e6c48e', '#ffa630'], ang: -Math.PI / 2, spread: 0.5, smin: 20, smax: 60, grav: -30, size: 4, lmax: 0.9, layer: 1 });
  await say('', `창살 사이로 빵을 건네는데, 밑에서 접힌 쪽지가 떨어진다. ${C.note}`);
  await say('서리골 사람', C.who);
  f['br' + i] = 1; const n = brCount();
  if (n === 1) await say('이그니', '쪽지마다 돌아갈 집이 적혀 있어. …시린은 이 사람들을 내보낼 생각이었던 거야.');
  toast(n < 3 ? `데운 빵 ${n}/3` : '빵이 하나 남았다 — 내성의 시린에게', UI.accent);
}));

// ③ Sirin, after her fall
wrapTalk('citadel2', 'S', async () => {
  const f = P.flags;
  if (!brOpen() || !f.brQ || f.brSirin) return false;
  if (brCount() < 3) { await say('시린', `…그 바구니. 네가 들고 있었나. 아직 못 받은 칸이 있을 거다. (${brCount()}/3)`); return; }
  await say(R_(), '하나 남았어요. 당신 몫이래요.');
  await say('', '마지막 빵을 데워 시린의 손에 쥐여 준다. 얼음 낀 손가락이 천천히 빵을 감싼다.');
  await say('시린', '…네가 데웠나. 따뜻하군. 불로 데운 걸 먹는 건, 그날 밤 뒤로 처음이다.');
  await say('시린', '불은 빼앗기만 하는 줄 알았다. …이런 것도 할 줄 아는 거였나.');
  await say('카엘', '시린. 왜 내게 말하지 않았지.');
  await say('시린', '말하면, 심장이 들을 테니까요. …카엘님 귀로.');
  await say('시린', '바구니는 그 아이에게 돌려줘라. 망토를 벗고 싶어 하던 아이다. 벗어도 된다고, 전해 다오.');
  f.brSirin = 1; toast('외성의 교단원에게 바구니를 돌려주자', UI.accent);
});

async function brEnd(ev) {
  const f = P.flags;
  await say(R_(), '시린이 전해 달래요. 벗어도 된다고.');
  await say('교단원', '……. 알고 계셨구나.');
  if (ev) ev.look = 'defector2'; Snd.sfx('dash');
  await say('', '그가 서리 문양 망토를 벗어 접는다. 그 위에 바구니를 올리고, 두 팔로 안는다.');
  await say('빵 나르는 사람', '이번엔 내가 나르지. 무서워도 계단은 내려갈 수 있어. 시린 님도 그랬을 테니까.');
  await say('빵 나르는 사람', '이건 네가 가져. 바구니를 덮던 보자기야. 이상하게 계속 따뜻해.');
  f.brDone = 1; await give('breadcloth'); P.gold += 250; floatW(heroCX(), World.hero.y - 10, '+250 G', '#ffe070', 20, 1); gainExpW(900);
  if (ev) ev.name = '빵 나르는 사람';
  toast('시린의 빵 바구니 — 완료', UI.accent);
}

ENDING_LINES.push([() => P.flags.brDone, '얼음 성채의 지하 감옥은 비었지만, 빵 바구니는 쉬지 않았다. 망토를 벗은 사람 하나가 쪽지에 적힌 집들을 차례로 돌았다.']);
CH_MAIN.add('시린의 빵 바구니');
{ // quest log line
  const ql = questList;
  questList = function () {
    const q = ql(), f = P.flags;
    if (f.brQ && !isKael() && (f.brDone || f.brSirin || brOpen())) q.push(['시린의 빵 바구니', f.brDone ? '완료' : f.brSirin ? '얼음 성채 외성의 교단원에게 바구니를 돌려주자.' : brCount() < 3 ? `얼음 성채 외성 지하 감옥 세 칸에 빵을 데워 넣자. (${brCount()}/3)` : f.sirinDone ? '내성에 쓰러져 있는 시린에게 마지막 빵을 건네자.' : '빵이 하나 남았다. 얼음 성채 내성의 시린을 만나자.', !!f.brDone]);
    return q;
  };
}
