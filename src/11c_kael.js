// ---------- 카엘: rival mid-boss → companion ----------
// Story beats (docs/STORY.md):
//   1. 서리 봉우리 (snow2), right after 하르둔: Kael comes for the three embers — rival fight #1 (kaelR). He loses, the heart drags him away.
//   2. 얼음 성채 입구 (citadel1, first entry): the heart moves Kael's body — fight #2 (kaelG, flag kaelGate2). Beaten, he is himself again. Elda finally says the words she held back. Kael joins (P.flags.kaelAlly).
//   3. From then until the heart falls, Kael walks with Rian in the citadel: ice lances, a frost ward when Rian is in danger.
//   4. 시린 and the throne play out with Kael at Rian's side; the heart is fought together (no Kael boss any more).

// rival version of Kael's boss: fewer, slower patterns (he is holding back, and the heart is not fully in him yet)
ENEMIES.kaelR = Object.assign({}, ENEMIES.kael, { name: '카엘', boss: 'kaelR', hp: 4600, atk: 46, def: 20, exp: 900, gold: 500 });
BOSS.kaelR = Object.assign({}, BOSS.kael, {
  phases: [{ hp: 0.5, say: '카엘: …그 불꽃, 스승님의 불을 닮았군. 그래서 더 꺼야겠다!' }],
  gap: 1.1,
  pats: m => m.phase ? ['fan', 'blink', 'patch', 'prison', 'fan'] : ['fan', 'blink', 'patch'],
});

// second fight at the citadel gate (2026-12-23 user: 「11에서 카엘이랑 한판 더 싸우자」): the heart moves his body, Kael himself pushes back.
// Every few patterns he holds his own arm still: he stands open, takes 1.5x, and the ice on him cracks.
ENEMIES.kaelG = Object.assign({}, ENEMIES.kael, { name: '심장에 묶인 카엘', boss: 'kaelG', hp: 6200, atk: 50, def: 22, exp: 1300, gold: 600 });
BOSS.kaelG = Object.assign({}, BOSS.kael, {
  phases: [{ hp: 0.6, say: '심장의 목소리: 멈추지 마라, 그릇이여. 불씨가 바로 앞에 있다.' }, { hp: 0.3, say: '카엘: 리안…! 내 팔이… 멈추질 않는다. 쏴라. 이번엔, 끝까지!' }],
  gap: 1.0,
  pats: m => m.phase >= 2 ? ['fan', 'hold', 'perma', 'patch', 'hold', 'zero', 'blink'] : m.phase ? ['fan', 'perma', 'hold', 'blink', 'patch', 'prison'] : ['fan', 'blink', 'patch', 'hold', 'prison'],
  async hold(m) {
    if (!m.alive) return; m.holdT = gameTime + 2.6; m.vx = 0;
    if (!P.flags.kaelHoldTip) { P.flags.kaelHoldTip = 1; World.shout = { text: '카엘이 자기 팔을 붙잡았다! 지금이다!', t: 0 }; }
    const A = World.arena || [m.x - 400, m.x + 400]; floatW(clamp(m.x + m.w / 2, A[0] + 110, A[1] - 110), m.y - 14, KAEL_HOLD[(m.holdN = (m.holdN || 0) + 1) % KAEL_HOLD.length], '#fffaf0', 14, 1); Snd.sfx('ice');
    for (let i = 0; i < 13; i++) { emit(m.x + m.w / 2 + rnd(-14, 14), m.y + rnd(0, m.h), 3, { cols: ICE, smin: 40, smax: 150, size: 4, lmax: 0.5, layer: 1 }); if (!await bwA(m, 0.2)) return; }
  },
});
const KAEL_HOLD = ['…멈춰라, 내 손이다!', '스승님… 비켜 서십시오!', '…지금이다, 리안!'];
{
  const dm = dmgMon; // held arm: the ice cracks under any hit
  dmgMon = function (m, ...a) {
    if (!(m && m.alive && m.holdT > gameTime)) return dm.call(this, m, ...a);
    const h0 = m.hp, r = dm.call(this, m, ...a), d = h0 - m.hp;
    if (d > 0 && m.hp > 1) { m.hp = Math.max(1, m.hp - Math.round(d * 0.5)); emit(m.x + m.w / 2, m.y + m.h * 0.4, 6, { cols: ICE, smin: 80, smax: 220, size: 5, lmax: 0.4, layer: 1 }); }
    return r;
  };
}
async function kaelGateFight() {
  const h = World.hero, ar = [1 * TS, 19 * TS];
  const k = { type: 'npc', id: 'kaelG0', look: 'kael', name: '카엘', x: h.x + 230, y: h.y + h.h, face: -1, t: 0, vx: 0 }, el = { type: 'npc', id: 'eldaG0', look: 'elda', name: '엘다', x: h.x - 50, y: h.y + h.h, face: 1, t: 0, vx: 0 };
  World.ents.push(k, el); heroFace(1);
  await say('', '성채 문 안쪽. 카엘이 길 한가운데 서 있다. 오른팔이 어깨까지 하얗게 얼었고, 눈에는 아무것도 비치지 않는다.');
  await say('엘다', '카엘.');
  await say('카엘', '…불씨를 내놓아라.');
  await say(R_(), '카엘, 저예요. 스승님도 같이 왔어요. 하고 싶은 말이 있다고 했잖아요.');
  Snd.sfx('quake'); shake(5); flash('#9ad8ff', 0.4);
  await say('심장의 목소리', '그릇은 듣지 않는다. 그 입으로는 이제 내가 말한다.', { top: 1 });
  await npcWalk(el, h.x + 40, 90); el.face = 1;
  await say('엘다', '카엘, 나다. 네 스승이다.');
  Snd.sfx('ishot'); for (let i = 0; i < 26; i++) { emit(lerp(k.x, el.x, i / 26), k.y - 44, 4, { cols: ICE, smin: 20, smax: 90, layer: 1 }); await frame(); }
  Snd.sfx('fire'); flash('#ffb060', 0.4); await npcWalk(el, h.x - 50, 200); el.face = 1;
  await say('이그니', '리안이 막았어! 할머니 스승님, 뒤로 가 있어!');
  await say(R_(), '들리게 해 드릴게요. 저 얼음부터 걷어 내고요!');
  k.cond = () => false; el.cond = () => false;
  const r = await battle(['kaelG'], { x: clamp(k.x, ar[0] + 200, ar[1] - 60), arena: ar, music: 'boss' });
  if (r !== 'win') { World.ents = World.ents.filter(e => e !== k && e !== el); return false; }
  P.flags.kaelGate2 = 1; const s = stats(); P.hp = Math.max(P.hp, Math.round(s.hp * 0.7)); P.mp = Math.max(P.mp, Math.round(s.mp * 0.7)); Snd.music('sad');
  return true;
}

async function kaelRivalFight(arena, at) {
  const h = World.hero;
  const k = { type: 'npc', id: 'kaelR', look: 'kael', name: '카엘', x: at, y: h.y + h.h, face: -1, t: 0, vx: 0 };
  World.ents.push(k); Snd.sfx('ice'); flash('#bfe8ff', 0.5);
  for (let i = 0; i < 30; i++) { emit(k.x, k.y - 40, 2, { cols: ICE, smin: 30, smax: 120, layer: 1 }); await frame(); }
  heroFace(Math.sign(k.x - heroCX()) || 1);
  await say('카엘', '세 불씨를 전부 모았군, 리안. …수고했다. 이제 내놓아라.');
  await say(R_(), '카엘…! 당신이 성화를 꺼뜨린 거잖아요. 북쪽 사람들까지 얼어 죽어 가는데!');
  await say('카엘', '불이 있는 한 누군가는 또 불탄다. 나는 그걸 끝내려는 것뿐이다.');
  await say('이그니', '리안, 저 사람 손… 얼음이 손목까지 먹어 들어갔어. 저건 카엘 자신의 냉기가 아니야!');
  await say('카엘', '…시끄럽다. 꼬마 불씨까지 잔소리군. 덤벼라, 견습생.');
  k.cond = () => false;
  const r = await battle(['kaelR'], { x: k.x, arena, music: 'boss' });
  if (r !== 'win') { k.cond = null; return false; }
  P.flags.kaelRival = 1;
  const kd = { type: 'npc', id: 'kaelRd', look: 'kael', name: '카엘', x: clamp(heroCX() + 140, arena[0] + 40, arena[1] - 40), y: h.y + h.h, face: -1, t: 0, vx: 0 };
  World.ents.push(kd);
  await heroWalk(kd.x - 90, 90); heroFace(1);
  await say('', '카엘이 한쪽 무릎을 꿇었다. 손목을 뒤덮은 얼음이 쩍 하고 갈라진다.');
  await say('카엘', '…왜 마지막 한 발을 쏘지 않았지. 그럴 수 있었을 텐데.');
  await say(R_(), '스승님이… 당신한테 하고 싶은 말이 있대요. 그건 직접 하겠다고 했어요.');
  await say('카엘', '…스승님이?');
  Snd.sfx('quake'); shake(6); flash('#9ad8ff', 0.4);
  await say('???', '그릇이 흔들리는구나. 돌아와라, 카엘. 너의 슬픔은 아직 다 타지 않았다.', { top: 1 });
  await say('카엘', '크윽…! 이 목소리… 또…!');
  for (let i = 0; i < 40; i++) { emit(kd.x, kd.y - 40, 4, { cols: ICE, smin: 40, smax: 160, layer: 1, grav: -60 }); await frame(); }
  kd.cond = () => false; Snd.sfx('warp');
  await say('', '눈보라가 카엘을 휘감더니, 그대로 북쪽 성채 쪽으로 사라졌다.');
  await say('이그니', '…봤지, 리안? 카엘을 부른 그 목소리. 성채 안에 뭔가 있어.');
  return true;
}

// citadel1 first entry: rival fight (old saves that passed 하르둔 before this existed) + recruitment
async function kaelGateScene() {
  if (P.flags.kaelAlly || P.flags.kaelDone) return;
  const h = World.hero;
  if (!P.flags.kaelRival) { if (!await kaelRivalFight([1 * TS, 18 * TS], h.x + 260)) return; P.flags.kaelGate2 = 2; } // both fights in one breath would be too much
  if (!P.flags.kaelGate2 && !await kaelGateFight()) return;
  const won = P.flags.kaelGate2 === 1; if (won) { h.x = clamp(h.x, 6 * TS, 11 * TS); }
  const k = { type: 'npc', id: 'kaelGate', look: 'kael', name: '카엘', x: h.x + 200, y: h.y + h.h, face: -1, t: 0, vx: 0 };
  const el = { type: 'npc', id: 'eldaGate', look: 'elda', name: '엘다', x: h.x - 60, y: h.y + h.h, face: 1, t: 0, vx: 0 };
  World.ents.push(k, el); heroFace(1);
  if (won) {
    await say('', '카엘이 무릎을 꿇는다. 어깨를 덮었던 얼음이 쩍 갈라지며 바닥에 떨어진다. 눈에 빛이 돌아온다.');
    await say('카엘', '…리안. 이번에도 마지막 한 발을 안 쐈군.');
    await say(R_(), '쏠 데가 없었어요. 거기 카엘이 서 있었으니까.');
    await say('카엘', '…두 번이나 졌으니, 이제 듣는 수밖에 없겠지.');
  } else {
    await say('', '성채 안쪽, 얼어붙은 회랑 기둥에 카엘이 기대어 서 있다. 오른팔이 어깨까지 하얗게 얼어 있다.');
    await say('카엘', '…올 줄 알았다. 둘 다.');
  }
  await npcWalk(el, h.x + 20, 80); el.face = 1;
  await say('엘다', '카엘.');
  await say('카엘', '스승님. 하실 말씀이 있다고 들었습니다.');
  await say('엘다', '…서리골의 밤. 그 불은 내 불이었다. 명령이었다고, 전쟁이었다고 변명하지 않으마.');
  await say('엘다', '미안하다, 카엘. 너를 곁에 두고도, 떠나보내고도, 15년 동안 이 한마디를 하지 못했다.');
  if (P.flags.frostDone) await say('엘다', '서리골에 다녀왔다. 네가 사흘을 버틴 눈 창고 앞에도 섰다. …그 밤 나는 그 문을 두드려 볼 생각조차 하지 않았지.');
  await say('카엘', '…15년 늦으셨습니다.');
  await say('카엘', '하지만… 들었습니다.');
  if (P.flags.archiveDone) { // M7 payoff: the order from the archive
    await say('엘다', '그리고 이것도 보아야 한다. 북방 기록관에서 찾은 명령서다. 그날 밤 내 손에 들려 있던 것과 같은 문장이지.');
    await say('', '카엘이 두루마리를 펼친다. 화로지기회의 문장 아래 한 줄. 「세린의 일을 되풀이할 수는 없다.」');
    await say('카엘', '…세린. 서리골 아이들은 그 이름으로 자장가를 불렀습니다. 누구 이름인지도 모른 채.');
    await say('카엘', '그럼 그 밤은… 천 년 전부터 정해져 있던 겁니까.');
    await say(R_(), '아니요. 이제 다 알았으니까, 여기서 끊을 수 있어요. 우리가.');
  }
  await say('카엘', '성채의 심장은 내 슬픔을 먹고 자라 왔다. 내가 불을 끄려 했던 마음까지 전부. 이제는 내가 놈을 부리는 게 아니라, 놈이 나를 부린다.');
  await say('카엘', '시린과 교단원들도 심장에 묶여 있다. 놈을 깨부수려면 성채의 길을 아는 사람이 필요할 거다.');
  const c = await choose(['같이 가요, 카엘', '…믿어도 되는 거죠?']);
  if (c === 0) await say(R_(), '같이 가요. 스승님이 지키고 싶었던 건, 당신도 포함이니까.');
  else { await say(R_(), '…믿어도 되는 거죠?'); await say('카엘', '믿지 않아도 좋다. 등 뒤만 맡겨라. 그건 해 주지.'); }
  await say('카엘', '…가자, 리안. 이번엔 불을 끄러 가는 게 아니라, 겨울을 끝내러.');
  await say('엘다', '나는 여기서 성채 입구를 지키마. 교단이 뒤를 잡지 못하도록. …둘 다, 꼭 돌아오너라.');
  Snd.sfx('learn'); flash('#bfe8ff', 0.5);
  P.flags.kaelAlly = 1;
  toast('카엘이 동료가 되었다 — 성채에서 함께 싸운다', '#9ad8ff');
  k.cond = () => false; el.cond = () => false;
  kaelAllyCheck();
}

// ---- Kael as an ally (World.allies kind 'kael') ----
const KAEL_MAPS = ['citadel1', 'citadel2', 'throne'];
function kaelAllyCheck() {
  if (isKael()) return rianAllyCheck();
  const want = P.flags.kaelAlly && !P.flags.kaelDone && KAEL_MAPS.includes(World.id);
  const list = allies(), have = list.find(a => a.kind === 'kael');
  if (want && !have) { const h = World.hero; list.push({ kind: 'kael', x: h.x - 60, y: h.y, w: 22, h: 64, vx: 0, vy: 0, face: h.face, t: 0, anim: 0, life: 1e9, atkT: 1.2, wardT: 0, onGround: false }); }
  if (!want && have) World.allies = list.filter(a => a !== have);
}
function kaelPower() { return 30 + P.lv * 5; }
function kaelAllyUpdate(a, dt) {
  const h = World.hero; a.life = 1e9; a.t += dt; a.anim += dt; a.castT = Math.max(0, (a.castT || 0) - dt); a.atkT -= dt; a.wardT -= dt;
  if (World.busy) { a.vx = 0; a.vy = Math.min(MAXFALL, a.vy + GRAV * dt); physStep(a, dt); return; }
  // follow a step behind Rian; jump when blocked; blink back if left far behind
  const tx = heroCX() - h.face * 56, dx = tx - (a.x + a.w / 2);
  const m = nearestMon(a.x + a.w / 2, a.y + 30, 300);
  if (a.castT > 0) a.vx = 0;
  else { a.vx = Math.abs(dx) > 18 ? Math.sign(dx) * Math.min(220, 150 + Math.abs(dx)) : 0; if (a.vx) a.face = Math.sign(a.vx); else if (m) a.face = Math.sign(m.x + m.w / 2 - a.x - a.w / 2) || a.face; }
  if (a.onGround && a.hitWall && a.vx) a.vy = -620;
  a.vy = Math.min(MAXFALL, a.vy + GRAV * dt); physStep(a, dt);
  if (Math.abs(dx) > 420 || a.y > World.h * TS) { emit(a.x + 11, a.y + 32, 12, { cols: ICE, smin: 40, smax: 120, layer: 1 }); a.x = heroCX() - a.w / 2 - h.face * 40; a.y = h.y; a.vy = 0; emit(a.x + 11, a.y + 32, 12, { cols: ICE, smin: 40, smax: 120, layer: 1 }); }
  // ice lance at the nearest enemy
  if (m && a.atkT <= 0) {
    a.atkT = 2.2; a.castT = 0.3; a.castAt = a.anim; a.face = Math.sign(m.x + m.w / 2 - a.x - a.w / 2) || a.face;
    const x = a.x + a.w / 2 + a.face * 14, y = a.y + 28, ang = Math.atan2(m.y + m.h / 2 - y, m.x + m.w / 2 - x);
    Snd.sfx('ishot');
    addHit({ x, y, w: 26, h: 12, vx: Math.cos(ang) * 520, vy: Math.sin(ang) * 520, life: 0.8, pw: 0, fixed: kaelPower(), el: 'ice', pierce: 1, heat: 0.5, wall: 1, draw: 'icelance', light: 40,
      onHit: (o, mm) => { if (!mm.boss && mm.alive) mm.stun = Math.max(mm.stun, 0.5); emit(o.x, o.y, 6, { cols: ICE, smin: 30, smax: 110, size: 4, lmax: 0.3, layer: 1 }); } });
  }
  // frost ward: once every 30 s when Rian drops under 30% HP
  if (a.wardT <= 0 && P.hp > 0 && P.hp < stats().hp * 0.3) {
    a.wardT = 30; h.buffs.def = { t: 5, v: 0.6 }; Snd.sfx('ice');
    floatW(a.x + 11, a.y - 16, '버텨라, 리안!', '#9ad8ff', 20, 1);
    fxMark('ring', heroCX(), h.y + 34, 0.4, { cols: ['#fffaf0', '#c4e8ff', '#82b6e2', '#4a7eb6'], r0: 70, r1: 30, th: 6, ci: 1 });
  }
}
HITDRAW.icelance = function (o, x, y) {
  const d = Math.sign(o.vx) || 1, ang = Math.atan2(o.vy || 0, o.vx || d), cx = Math.cos(ang), cy = Math.sin(ang);
  for (let i = 1; i <= 3; i++) pxRect(x - cx * i * 8 - 1, y - cy * i * 8 - 1, 2, 2, i < 2 ? '#c4e8ff' : '#82b6e2');
  pxPoly([[x + cx * 14, y + cy * 14], [x - cy * 5, y + cx * 5], [x - cx * 10, y - cy * 10], [x + cy * 5, y - cx * 5]], '#82b6e2');
  pxPoly([[x + cx * 10, y + cy * 10], [x - cy * 2, y + cx * 2], [x - cx * 4, y - cy * 4], [x + cy * 2, y - cx * 2]], '#fffaf0');
};

// throne with Kael as an ally: the heart tries to take him back, Elda breaks its hold, the three of them face the heart together
async function kaelThroneAlly() {
  P.flags.kScene = 1;
  const hrt = ev('heartE'), h = World.hero, ka = allies().find(a => a.kind === 'kael');
  await heroWalk(hrt.x - 300, 90); heroFace(1); if (ka) { ka.x = h.x - 50; ka.face = 1; }
  Snd.music('silence');
  await say('겨울의 심장', '돌아왔구나, 그릇이여. 불씨까지 손수 가지고서.', { top: 1 });
  await say('카엘', '그릇은 깨졌다. 네게 줄 슬픔은 더 없다.');
  await say('겨울의 심장', '그렇다면 다시 채워 주마. 서리골의 밤을, 몇 번이고.', { top: 1 });
  Snd.sfx('quake'); shake(10); flash('#9ad8ff', 0.6);
  for (let i = 0; i < 40; i++) { if (ka) emit(ka.x + 11, ka.y + 30, 3, { cols: ICE, smin: 40, smax: 120, layer: 1, grav: -80 }); emit(hrt.x, hrt.y - 60, 2, { cols: ICE, smin: 60, smax: 160, layer: 1 }); await frame(); }
  await say('카엘', '크윽…! 얼음이… 다시 팔을 타고…!');
  await say(R_(), '카엘!!');
  const el = { type: 'npc', id: 'eldaK', look: 'elda', name: '엘다', x: h.x - 400, y: h.y + h.h, face: 1, t: 0, vx: 0 };
  World.ents.push(el);
  await say('엘다', '그 아이에게서 손 떼라!');
  await npcWalk(el, (ka ? ka.x : h.x) - 30, 220); el.face = 1;
  Snd.sfx('fire'); flash('#ff7a1a', 0.8);
  for (let i = 0; i < 50; i++) { emit(el.x, el.y - 40, 4, { cols: FIRE, smin: 60, smax: 200, layer: 1 }); if (ka) emit(ka.x + 11, ka.y + 20, 2, { cols: ICE, smin: 40, smax: 120, layer: 1 }); await frame(); }
  P.flags.kScene = 2; el.look = 'eldaWeak';
  await say('엘다', '…이번엔, 지켜주마. 그때 지키지 못한 만큼.');
  await say('카엘', '스승님…! 그 불은… 스승님의 마지막 불꽃이잖습니까!');
  await say('엘다', '괜찮다. 이렇게 쓰려고 남겨 둔 불이다. …리안, 카엘. 지금이다.');
  await say('이그니', '리안! 나를 써! 우리 셋을 전부 태워서— 지금 이 순간만큼은, 우리가 성화가 되는 거야!');
  Snd.sfx('learn'); flash('#ffffff', 1); shake(8);
  const hx = heroCX(), hy = h.y + 20;
  for (let i = 0; i < 60; i++) { emit(hx, hy, 6, { cols: [...HOLY, ...FIRE.slice(1, 4)], ang: -Math.PI / 2, spread: 0.5, smin: 100, smax: 300, layer: 1 }); await frame(); }
  await say('', '세 불씨가 리안의 불꽃과 하나가 되었다! 「성화의 가호」 — 모든 능력 상승, HP·MP·열기 최대!');
  await say('카엘', '…불과 얼음이 나란히라. 스승님이 보셨으면 웃으셨겠군. 간다, 리안!');
  if (P.flags.archiveDone) {
    await say(R_(), '아르텐이랑 세린이 하던 걸, 이번엔 우리가 하는 거예요. 불이 몰아넣고—');
    await say('카엘', '—얼음이 덮는다. 불은 데우고, 얼음은 지킨다. …서리골 자장가의 마지막 줄이다.');
  }
  const s = stats(); P.hp = s.hp; P.mp = s.mp;
  h.heat = 100; h.buffs.mag = { t: 90, v: 0.5 }; h.buffs.def = { t: 90, v: 0.5 };
  el.cond = () => false;
  const r2 = await battle(['heart'], { x: hrt.x - 40, arena: [13 * TS, 33 * TS], music: 'final' });
  if (r2 !== 'win') { P.flags.kScene = 0; return; }
  P.flags.kaelDone = 1;
  await say('겨울의 심장', '…불꽃이여… 그리고 배신한 그릇이여… 너희는… 언제나… 잠깐… 타오를 뿐…', { top: 1 });
  await say(R_(), '잠깐이면 충분해. 그 잠깐을 끝없이 이어 가는 게, 화로지기니까.');
  await say('카엘', '…그리고 그 불이 꺼지지 않게 지키는 것도. 이번엔 내가 하지.');
  Snd.sfx('bigboom'); flash('#ffffff', 1); shake(14);
  await wait(1);
  kaelAllyCheck();
  await endingScene();
}
