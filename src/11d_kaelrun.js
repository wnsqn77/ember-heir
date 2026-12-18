// ===================== KAEL'S STORY — 서리골의 봄 (opens after the first ending) =====================
// a second campaign in the post-ending world: Kael, Lv 8 ice mage, hunts the three shards of the broken heart.
// Rian stays home to guard the flame and comes to the throne as an ally for the last fight.
const KAEL_PRESET = ['stolen', 'intro', 'ember1', 'ember2', 'ember3', 'confess', 'sirinDone', 'kaelDone', 'kaelRival', 'kaelAlly', 'kaelGone',
  'ending', 'eldaLeft', 'igniHide', 'dragonDone', 'gateMine', 'gateSnow', 'gateCit', 'lit_rest1', 'lit_rest2', 'defGift'];
function newKael() {
  const p = newPlayer();
  Object.assign(p, {
    hero: 'kael', name: '카엘', lv: 8, exp: 0, gold: 300, cls: 'icemage', path: 'K',
    base: { hp: 118, mp: 56, atk: 12, mag: 30, def: 15, res: 18, spd: 13, luk: 8 }, hp: 118, mp: 56,
    sp: 3, skills: { icebolt: 1 }, inv: { potion: 4, ether: 2 }, eq: { wpn: 'kaelstaff', arm: 'robe1', acc: 'frostring' }, owned: {}, map: 'temple',
  });
  for (const f of KAEL_PRESET) p.flags[f] = 1;
  p.flags.spMile = 5;
  return p;
}
// boss variants: the heart's shards raise the old guardians again
ENEMIES.k_ifrit = Object.assign({}, ENEMIES.crystal, { name: '서리에 잠식된 이프리트', boss: 'k_ifrit', hp: 2600, atk: 30, def: 10, exp: 650, gold: 400 });
BOSS.k_ifrit = Object.assign({}, BOSS.crystal, { phases: [{ hp: 0.5, say: '얼어붙은 갈기 사이로 남은 용암이 비명처럼 터져 나온다!' }] });
ENEMIES.k_hardun = Object.assign({}, ENEMIES.giant, { name: '파편에 먹힌 하르둔', boss: 'k_hardun', hp: 5200, atk: 46, def: 20, exp: 1500, gold: 800 });
BOSS.k_hardun = Object.assign({}, BOSS.giant, { phases: [{ hp: 0.4, say: '하르둔: 노래가… 멈추지 않는다…! 카엘, 어서…!' }] });
ENEMIES.k_echo = Object.assign({}, ENEMIES.heart, { name: '겨울의 메아리', boss: 'k_echo', hp: 10000, atk: 64, def: 26, exp: 3000, gold: 0, fire: 1.4, ice: 0.7 });
BOSS.k_echo = Object.assign({}, BOSS.heart, { phases: [{ hp: 0.66, say: '겨울의 메아리: 얼음은 얼음에게로 돌아온다. 너도 마찬가지다, 카엘.', pal: 'heart2' }, { hp: 0.33, say: '겨울의 메아리: 어째서… 불과 얼음이 나란히…!', pal: 'heart2' }] });

// map hooks for Kael's story (warpTo runs kOnEnter instead of onEnter; first-story triggers are swapped)
function kaelTrig(map, key, flag, fn) {
  const e = MAPS[map].legend[key].e, oc = e.cond, of = e.fn;
  e.cond = () => isKael() ? !P.flags[flag] : (!oc || oc());
  e.fn = ev => isKael() ? fn(ev) : of(ev);
}
kaelTrig('mines2', 'Q', 'k_shard1', () => kaelShard1());
kaelTrig('snow2', 'Q', 'k_shard2', () => kaelShard2());
MAPS.throne.kOnEnter = async () => { if (!P.flags.k_clear) await kaelThroneEcho(); };
{ // Rian waits in the temple; Elda's lines change for Kael
  const rows = MAPS.temple.rows, r = rows.length - 2; rows[r] = rows[r].slice(0, 17) + 'R' + rows[r].slice(18);
  MAPS.temple.legend.R = NPC('rianT', 'rian', '리안', async () => rianTalk(), { cond: () => isKael(), face: -1 });
  const ep = MAPS.temple.legend.P.e, et = ep.talk;
  ep.talk = async e => isKael() ? eldaKaelTalk() : et(e);
}
const _snowW = MAPS.snow1.weather; // spring comes to the frost field once Kael's story ends
for (const id of ['snow1', 'snow2']) MAPS[id].weather = () => isKael() && P.flags.k_clear ? null : _snowW();

async function rianTalk() {
  const f = P.flags;
  if (f.k_clear) return say('리안', '봄이 왔네요, 카엘. 서리골에 성화 한 줌, 꼭 나눠 드릴게요.');
  if (!f.k_shard1) await say('리안', '첫 번째 파편은 잿불 광산 깊은 곳이라고 했죠? 평원 한가운데 갱도로 들어가면 돼요.');
  else if (!f.k_shard2) await say('리안', '다음은 서리의 사당… 하르둔이 있던 곳이에요. 조심해요, 카엘.');
  else await say('리안', '왕좌로 가는 거죠? …그때가 되면, 꼭 부를게요. 아니, 부르지 않아도 갈 거예요.');
  await say('리안', '잠깐 불 쬐고 가요. 성화가 데워 줄 거예요.');
  const s = stats(); P.hp = s.hp; P.mp = s.mp; Snd.sfx('heal'); toast('HP·MP 회복');
}
async function eldaKaelTalk() {
  const f = P.flags;
  if (f.k_clear) return say('엘다', '얼음을 쥔 화로지기라… 천 년 역사에 처음이겠구나. 자랑스럽다, 카엘.');
  if (CLASSES[P.cls].tier === 2) return say('엘다', '네 얼음이 한층 깊어졌구나. 차갑지만, 날이 서 있지 않아. 좋은 얼음이다.');
  await say('엘다', '얼음은 가두는 힘이다. 하지만 지키는 힘이기도 하지. 그 차이는 쥔 손이 정한다.');
}

// ---- prologue ----
async function kaelIntroScene() {
  Snd.music('title');
  await narrate([
    '겨울의 심장이 부서지고 한 달.',
    '서리골로 돌아간 카엘은 무너진 집터에 첫 화로를 세웠다.',
    '그런데 봄이 오지 않았다. 눈은 그치지 않았고, 밤마다 얼음 속에서 누군가 우는 소리가 들렸다.',
    '카엘은 다시 하르벤으로 내려왔다. 이번에는, 도움을 청하러.',
  ], { col: '#c4e8ff' });
  World.hero = null; World.load('temple', 'start'); P.map = 'temple';
  Game.stack = [WorldMode];
  FX.fade = 1; await fadeTo(0, 1.5);
  await runScript(kaelPrologue);
}
async function kaelPrologue() {
  const rn = ev('rianT'); heroFace(1);
  if (rn) await heroWalk(rn.x - 70);
  await say('카엘', '…리안. 스승님.');
  await say('리안', '카엘! 서리골에서 여기까지 걸어온 거예요? 얼굴이 새파래요!');
  await say('카엘', '서리골에 봄이 오지 않는다. 심장은 부서졌는데, 그 조각들이 아직 숨을 쉬고 있어.');
  await say('엘다', '심장의 파편… 그것이 남았다면 겨울도 남는다. 어디서 느껴지느냐?');
  await say('카엘', '세 곳. 잿불 광산 깊은 곳, 서리의 사당, 그리고… 왕좌.');
  await say('카엘', '심장이 내 안에 남긴 냉기가 파편을 가리킨다. 이번엔 내가 간다. 내가 불러들인 겨울이니까.');
  await say('리안', '저도 같이 갈게요!');
  await say('카엘', '아니. 너는 성화를 지켜라. 이 마을의 불이 꺼지면, 누구도 돌아올 곳이 없다.');
  await say('엘다', '…카엘. 얼음은 가두는 힘이다. 하지만 지키는 힘이기도 하지. 이번엔 네 얼음으로 지켜 보거라.');
  await say('리안', '그럼 이것만이라도 가져가요. 그리고 왕좌까지 가게 되면… 꼭 불러요. 불은 금방 달려가니까.');
  await give('hipotion', 3);
  P.flags.k_intro = 1;
  Snd.sfx('learn'); flash('#c4e8ff', 0.5);
  toast('카엘의 이야기 — 서리골의 봄', '#9ad8ff');
  await say('', '[C] 스킬 트리에서 얼음술을 배울 수 있다. 얼음은 불의 마물에게 특히 아프고, 적을 얼려 붙인다.');
  await say('', '냉기는 싸울수록 차오른다. 가득 차면 궁극기 「절대영도」의 연료가 된다.');
  await say('', '얼어붙은 적을 얼음으로 치면 파편이 번지고, 불로 치면 증기가 터진다. 「동결 공명」.');
  saveGame();
}

// ---- shard 1: the mines ----
async function kaelShard1() {
  if (P.flags.k_shard1) return;
  const al = ev('altar2');
  await heroWalk(al.x - 380); heroFace(1);
  await say('', '대지의 사당. 제단 위에 검푸른 얼음 결정이 박혀, 맥박치듯 빛나고 있다.');
  await say('카엘', '첫 번째 파편. …이프리트가 쓰러진 자리에 숨어 있었군.');
  Snd.sfx('quake'); shake(8);
  await say('', '쓰러졌던 이프리트의 잔해가 얼음에 뒤덮인 채 다시 일어선다!');
  await say('카엘', '죽은 불까지 얼려 꼭두각시로 삼나. …심장다운 짓이다. 편히 쉬게 해 주마.');
  const r = await battle(['k_ifrit'], { x: al.x - 120, arena: [101 * TS, 121 * TS], music: 'boss' });
  if (r !== 'win') return;
  P.flags.k_shard1 = 1;
  await shardAbsorb(al);
  await say('카엘', '파편이… 내 안으로 들어온다. 차갑지만, 이상하게 아프지 않다.');
  toast('서리 파편 1 / 3', '#9ad8ff');
  { const s = stats(); P.hp = s.hp; P.mp = s.mp; }
  await say('카엘', '다음은 서리의 사당이다. 하르둔… 네가 무사하면 좋겠군.');
}
async function shardAbsorb(al) {
  for (let i = 0; i < 40; i++) { const t = i / 40; emit(lerp(al.x, heroCX(), t), lerp(al.y - 40, World.hero.y + 20, t), 3, { cols: ICE, smin: 10, smax: 50, layer: 1 }); await frame(); }
  Snd.sfx('learn'); flash('#c4e8ff', 0.6);
}

// ---- shard 2: Hardun at the frost shrine ----
async function kaelShard2() {
  if (P.flags.k_shard2) return;
  const al = ev('altar3');
  if (!P.flags.k_shard1) { await say('카엘', '…파편이 여기 있다. 하지만 광산의 것이 먼저 나를 부른다. 순서를 거스르면 휩쓸린다.'); return; }
  await heroWalk(al.x - 380); heroFace(1);
  await say('', '서리의 사당. 제단 앞에 하르둔이 웅크리고 있다. 그 등에 검푸른 파편이 깊숙이 박혀 있다.');
  await say('하르둔', '…카엘인가. 오지 마라. 파편이… 머릿속에서… 영원한 겨울을 노래한다…');
  await say('카엘', '하르둔. 너와 맺은 약속은 거짓이었다. 영원한 겨울 따위는 없어. 그걸 깨뜨리러 왔다.');
  await say('하르둔', '그렇다면… 날 쓰러뜨려라, 서리골의 아이야…! 크아아아!');
  const r = await battle(['k_hardun'], { x: al.x - 90, arena: [89 * TS, 109 * TS], music: 'boss' });
  if (r !== 'win') return;
  P.flags.k_shard2 = 1;
  await say('', '하르둔의 등에서 파편이 떨어져 나와 카엘에게로 날아든다.');
  await shardAbsorb(al);
  toast('서리 파편 2 / 3', '#9ad8ff');
  await say('하르둔', '…머리가 맑다. 수백 년 만에 처음으로.');
  await say('하르둔', '서리 거인들은 서리골 너머 봉우리에 산다. 봄이 오면… 우리가 눈사태를 막아 주마. 약속이다. 이번엔 진짜로.');
  await say('카엘', '…고맙다, 하르둔.');
  await say('하르둔', '이것을 가져가라. 내 심장의 얼음으로 깎은 지팡이다. 너라면 차갑게만 쓰지는 않겠지.');
  await give('frostheart');
  { const s = stats(); P.hp = s.hp; P.mp = s.mp; }
  await say('카엘', '마지막은 왕좌다. …성채의 문은 이미 열려 있다.');
}

// ---- finale: the echo of winter, with Rian ----
async function kaelThroneEcho() {
  if (!P.flags.k_shard1 || !P.flags.k_shard2) { await say('카엘', '…아직이다. 다른 파편들이 왕좌의 것을 지키고 있다. 광산과 사당부터.'); return; }
  const hrt = ev('heartE'), h = World.hero;
  if (!P.flags.k_rian) {
    await heroWalk(hrt.x - 300); heroFace(1);
    await say('', '왕좌 위로 부서졌던 심장의 잔해가 떠올라, 천천히 다시 맞물린다.');
    Snd.sfx('quake'); shake(6);
    await say('겨울의 메아리', '돌아왔구나, 나의 아이. 파편 둘을 품고 와 주다니… 착하기도 하지.');
    await say('카엘', '착해서 온 게 아니다. 끝내러 왔다.');
    await say('겨울의 메아리', '네 안의 파편이 나를 부르는 소리가 들리느냐? 너는 결국 나의 일부다. 얼음은 얼음에게로 돌아오는 법.');
    flash('#c4e8ff', 0.8); shake(10);
    await say('카엘', '크윽…! 몸이… 얼어붙는다…!');
    Snd.sfx('door');
    const rn = { type: 'npc', id: 'rianCome', look: 'rian', name: '리안', x: h.x - 360, y: h.y + h.h, face: 1, t: 0, vx: 0 };
    World.ents.push(rn);
    await say('리안', '카엘!!');
    await npcWalk(rn, h.x - 60, 140);
    for (let i = 0; i < 30; i++) { emit(heroCX(), h.y + 30, 3, { cols: fxCols('firebolt'), smin: 30, smax: 120, layer: 1 }); await frame(); }
    Snd.sfx('fire'); flash('#ffa630', 0.5);
    await say('리안', '말했잖아요. 불은 금방 달려간다고!');
    await say('카엘', '…리안. 성화는 어쩌고—');
    await say('리안', '스승님이 지키고 계세요. 길은 하르둔이 알려 줬고요!');
    await say('리안', '카엘의 얼음이 저 녀석 것이 아니라는 거, 내가 알아요. 같이 싸웠잖아요.');
    await say('카엘', '…그래. 얼음은 가두는 힘이자, 지키는 힘이다. 이번엔 지키는 쪽이다.');
    await say('리안', '카엘이 얼리면, 제가 녹여 터뜨릴게요. 증기 폭발이요!');
    await say('겨울의 메아리', '불과 얼음이 나란히…? 있을 수 없는 일이다!');
    rn.cond = () => false; World.ents = World.ents.filter(e => e !== rn);
    P.flags.k_rian = 1; rianAllyCheck();
    const ra = allies().find(a => a.kind === 'rian'); if (ra) { ra.x = rn.x - 11; ra.y = h.y; ra.face = 1; }
  } else { await heroWalk(hrt.x - 300); heroFace(1); await say('리안', '다시 가요, 카엘. 이번엔 끝까지!'); }
  const r = await battle(['k_echo'], { x: hrt.x - 40, arena: [13 * TS, 33 * TS], music: 'final' });
  if (r !== 'win') return;
  P.flags.k_clear = 1; rianAllyCheck();
  await kaelEnding();
}
// Rian as an ally (World.allies kind 'rian'): fire bolts, and a warm flame when Kael is low
function rianAllyCheck() {
  const want = isKael() && P.flags.k_rian && !P.flags.k_clear && World.id === 'throne';
  const list = allies(), have = list.find(a => a.kind === 'rian');
  if (want && !have) { const h = World.hero; list.push({ kind: 'rian', look: 'hero0', x: h.x - 60, y: h.y, w: 22, h: 64, vx: 0, vy: 0, face: h.face, t: 0, anim: 0, life: 1e9, atkT: 1, wardT: 0, onGround: false }); }
  if (!want && have) World.allies = list.filter(a => a !== have);
}
function rianPower() { return 26 + P.lv * 5; }
function rianAllyUpdate(a, dt) {
  const h = World.hero; a.life = 1e9; a.t += dt; a.anim += dt; a.castT = Math.max(0, (a.castT || 0) - dt); a.atkT -= dt; a.wardT -= dt;
  if (World.busy) { a.vx = 0; a.vy = Math.min(MAXFALL, a.vy + GRAV * dt); physStep(a, dt); return; }
  const tx = heroCX() - h.face * 56, dx = tx - (a.x + a.w / 2), m = nearestMon(a.x + a.w / 2, a.y + 30, 320);
  if (a.castT > 0) a.vx = 0;
  else { a.vx = Math.abs(dx) > 18 ? Math.sign(dx) * Math.min(220, 150 + Math.abs(dx)) : 0; if (a.vx) a.face = Math.sign(a.vx); else if (m) a.face = Math.sign(m.x + m.w / 2 - a.x - a.w / 2) || a.face; }
  if (a.onGround && a.hitWall && a.vx) a.vy = -620;
  a.vy = Math.min(MAXFALL, a.vy + GRAV * dt); physStep(a, dt);
  if (Math.abs(dx) > 420 || a.y > World.h * TS) { a.x = heroCX() - a.w / 2 - h.face * 40; a.y = h.y; a.vy = 0; emit(a.x + 11, a.y + 32, 12, { cols: fxCols('firebolt'), smin: 40, smax: 120, layer: 1 }); }
  if (m && a.atkT <= 0) {
    a.atkT = 1.4; a.castT = 0.25; a.castAt = a.anim; a.face = Math.sign(m.x + m.w / 2 - a.x - a.w / 2) || a.face;
    const x = a.x + a.w / 2 + a.face * 14, y = a.y + 28, ang = Math.atan2(m.y + m.h / 2 - y, m.x + m.w / 2 - x);
    Snd.sfx('bolt');
    addHit({ x, y, w: 18, h: 14, vx: Math.cos(ang) * 540, vy: Math.sin(ang) * 540, life: 0.8, pw: 0, fixed: rianPower(), el: 'fire', pierce: 1, heat: 0.5, wall: 1, draw: 'bolt', ember: 1, light: 50 });
  }
  if (a.wardT <= 0 && P.hp > 0 && P.hp < stats().hp * 0.3) {
    a.wardT = 30; healHero(stats().hp * 0.3); Snd.sfx('heal');
    floatW(a.x + 11, a.y - 16, '버텨요, 카엘!', '#ffa630', 20, 1);
    fxMark('ring', heroCX(), h.y + 34, 0.4, { id: 'flamewall', r0: 30, r1: 70, th: 6, ci: 1 });
  }
}

// ---- ending: spring in the frost field ----
async function kaelEnding() {
  await fadeTo(1, 1);
  Snd.music('ending');
  await narrate([
    '메아리가 흩어지자, 카엘이 품고 있던 두 파편도 함께 녹아내렸다.',
    '남은 것은 차갑지 않은 물 몇 방울뿐이었다.',
    '그리고 북쪽 하늘에서, 15년 동안 그치지 않던 눈이 멎었다.',
  ], { col: '#c4e8ff' });
  World.hero = null; World.load('snow1', 'start'); P.map = 'snow1';
  const h = World.hero;
  const rn = { type: 'npc', id: 'rianEnd', look: 'rian', name: '리안', x: h.x + 90, y: h.y + h.h, face: -1, t: 0, vx: 0, talk: async () => rianTalk() };
  const el = { type: 'npc', id: 'eldaEndK', look: 'eldaWeak', name: '엘다', x: h.x - 70, y: h.y + h.h, face: 1, t: 0, vx: 0, talk: async () => eldaKaelTalk() };
  World.ents.push(rn, el); heroFace(1);
  Game.stack = [WorldMode];
  await fadeTo(0, 1);
  await runScript(async () => {
    await say('엘다', '…눈이 그쳤구나.');
    await say('리안', '봐요, 카엘! 눈 밑에서 풀이 올라와요!');
    await say('카엘', '서리골의 봄이다. 15년 만의.');
    await say('카엘', '리안. 서리골의 화로는 이제 내가 지킨다. 불과 얼음, 둘 다로.');
    await say('리안', '그럼 우리 둘 다 화로지기네요!');
    await say('엘다', '얼음을 쥔 화로지기라… 천 년 역사에 처음이겠구나. 마음에 든다.');
    await narrate([
      '그해 봄, 서리골에는 15년 만에 눈이 녹았다.',
      '사람들이 하나둘 돌아왔고, 마을 한가운데 화로 옆에는 얼음으로 깎은 작은 탑이 세워졌다.',
      '불은 데우고, 얼음은 지킨다.',
      '— 카엘의 이야기 · 서리골의 봄 · 끝 —',
    ], { col: '#c4e8ff' });
    await narrate([`플레이 시간 ${fmtTime(P.time)} · Lv ${P.lv} ${CLASSES[P.cls].name}\n\n끝까지 함께해 주셔서 고맙습니다!`]);
    saveGame();
    toast('자동 저장되었습니다');
  });
}
function kaelQuestList() {
  const f = P.flags, q = [];
  let main;
  if (!f.k_shard1) main = '「잿불 광산 · 심층」 대지의 사당에서 첫 번째 서리 파편을 찾자. (마을 동쪽 → 엠버 평원 → 광산)';
  else if (!f.k_shard2) main = '「서리 설원 · 서리의 사당」에서 두 번째 파편을 찾자. 하르둔이 그곳에 있다.';
  else if (!f.k_clear) main = '얼음 성채를 지나 「서리의 왕좌」로. 마지막 파편이 기다린다.';
  else main = '서리골에 봄이 왔다. 남은 여정은 자유롭게.';
  q.push(['카엘의 이야기', main, !!f.k_clear]);
  if (CLASSES[P.cls].tier === 1) q.push(['각성', `Lv ${DEEP_LV}이 되면 얼음이 각성하고 깊은 기술이 열린다.`]);
  return q;
}
