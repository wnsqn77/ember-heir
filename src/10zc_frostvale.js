// ======================= M7.5 「얼어붙은 서리골」 (IDEAS 23차-4; user: "계속 본편 스토리 늘려줘", "진득하게 플레이하려면?") =======================
// After the archive (M7) Elda knows the whole order she carried out. Before she can face Kael she wants to see the place she burned.
// Frostvale, northwest of the shrine: the night of the fire stopped under ice. Three maps:
//   frost1 무너진 어귀 (the broken gate, where Elda first stops) -> ice wall
//   frost2 수호자 거리 (the five wardens' houses from the tower, Serin's house, the snow cellar Kael hid in) -> ice wall (both side visits)
//   frost3 얼어붙은 광장 (the fire of that night, still burning under the ice: boss 「그날 밤의 불」)
// Elda is not a follower (no ally AI): she is already standing at each story spot, a step ahead, as if she knows the way.
// It slots in front of the cult sigil (M3). Old saves skip it: the sigil quest started, the barrier open, Sirin down, the ending seen.
// After the ending the maps stay open (chests and plates), without the boss or Elda.
mainQ.frostNeeded = () => P.flags.archiveDone && !P.flags.frostDone && !P.flags.execQ && !P.flags.gateCit && !P.flags.citSigil && !P.flags.sirinDone && !P.flags.ending && !isKael();
const fvOpen = () => !isKael() && !!(P.flags.frostQ || P.flags.frostDone || P.flags.ending);

ENEMIES.fvshade = Object.assign({}, ENEMIES.ghost, { name: '그 밤의 그림자', hp: 480, atk: 46, exp: 80, gold: 30, fire: 1.3 });
ENEMIES.fvhound = Object.assign({}, ENEMIES.frostwolf, { name: '폐허의 서리 늑대', hp: 420, atk: 42, def: 16, exp: 70, gold: 26 });
ENEMIES.fvwarden = Object.assign({}, ENEMIES.knight, { name: '얼어붙은 순찰병', hp: 1300, atk: 54, def: 24, exp: 260, gold: 90 });
ENEMIES.nightfire = Object.assign({}, ENEMIES.crystal, { name: '그날 밤의 불', boss: 'nightfire', hp: 4400, atk: 44, def: 16, exp: 1300, gold: 300, fire: 0.5, ice: 1.4,
  epi: '열다섯 해 동안 꺼지지 않은 불' });
BOSS.nightfire = Object.assign({}, BOSS.crystal, { phases: [{ hp: 0.5, say: '그날 밤의 불: …태워라… 지켜라… 명령이다… 명령이다…! (불을 먹기 시작했다)' },
  { hp: 0.25, say: '불 속에 젊은 화로지기의 그림자가 비친다. 지팡이를 쥔 손이 떨리고 있다.' }] });
// IDEAS 23차-3 「먹는 불」: from phase 2 the fire eats Rian's fire. Fire hits do half damage and fill its heat (0-100).
// Full heat: it bursts by itself (0.8 s), hurts itself 6% and lies down groggy for 4 s (groggy = x1.5 taken).
// Heat held at 60+ for 10 s without bursting: it vents a half-arena blast (2 s warning) and cools to 0.
// So the player picks: feed it fire to knock it down fast, or switch to non-fire hits (weapon, ice) and dodge the vents.
const NF_HEAT = { perHit: 4, perDmg: 300, decay: 2, hold: 10, burstDelay: 0.8, groggy: 4 };
{
  const dm = dmgMon;
  dmgMon = function (m, o) {
    if (m.id !== 'nightfire' || !m.alive || !(m.phase >= 1) || o.el !== 'fire' || m.groggy > 0) return dm(m, o);
    const d = dm(m, Object.assign({}, o, { pw: (o.pw || 0) * 0.5, fixed: o.fixed ? o.fixed * 0.5 : o.fixed }));
    if (d > 0 && !m.heatBurst) {
      m.heat = Math.min(100, (m.heat || 0) + NF_HEAT.perHit + NF_HEAT.perDmg * d / m.max);
      if (m.heat >= 100) { m.heatBurst = gameTime + NF_HEAT.burstDelay; floatW(m.x + m.w / 2, m.y - 30, '열이 넘친다!', '#ffa630', 24, 1); Snd.sfx('ult'); }
    }
    return d;
  };
  const bu = bossUpdate;
  bossUpdate = function (m, dt) {
    bu(m, dt);
    if (m.id !== 'nightfire' || !m.alive || !(m.phase >= 1)) return;
    if (m.heatBurst) {
      if (Math.random() < dt * 30) emit(m.x + rnd(0, m.w), m.y + rnd(0, m.h), 1, { cols: FIRE, smin: 40, smax: 160, size: 6, lmax: 0.4, layer: 1 });
      if (gameTime >= m.heatBurst) { // self-burst
        m.heatBurst = 0; m.heat = 0; m.heatHold = 0;
        Snd.sfx('bigboom'); shake(10); flash('#ffa630', 0.4);
        for (let i = 0; i < 40; i++) emit(m.x + m.w / 2, m.y + m.h / 2, 1, { cols: FIRE, smin: 80, smax: 320, size: 8, lmax: 0.6, layer: 1 });
        monTakeDmg(m, Math.round(m.max * 0.06), true, '#ffa630');
        World.haz = World.haz.filter(o => o.hero); World.warns = [];
        m.groggy = NF_HEAT.groggy; m.open = 0; m.stg = 0;
        floatW(m.x + m.w / 2, m.y - 20, '스스로 터졌다!', '#ffe070', 24, 1);
      }
      return;
    }
    if (m.groggy > 0) return;
    m.heat = Math.max(0, (m.heat || 0) - NF_HEAT.decay * dt);
    m.heatHold = m.heat >= 60 ? (m.heatHold || 0) + dt : 0;
    if (m.heatHold >= NF_HEAT.hold) { // vent: half the arena on Rian's side
      m.heatHold = 0; m.heat = 0;
      const [x0, x1] = World.arena, mid = (x0 + x1) / 2, left = heroCX() < mid, fy = World.arenaFloor;
      const wx = left ? x0 : mid, ww = (x1 - x0) / 2;
      floatW(m.x + m.w / 2, m.y - 30, '열을 토해 낸다!', '#ffa630', 24, 1);
      warn(wx, fy - 260, ww, 260, 2, () => { if (!m.alive) return; Snd.sfx('bigboom'); shake(10);
        haz({ x: wx, y: fy - 260, w: ww, h: 260, life: 0.4, atk: m.d.atk, pw: 2.2, kind: 'mag', fx: o => { for (let i = 0; i < 4; i++) emit(wx + rnd(0, ww), fy - rnd(0, 250), 1, { cols: FIRE, smin: 30, smax: 120, size: 8, lmax: 0.4, grav: -200, layer: 1 }); } }); });
    }
  };
  const dbb = drawBossBar;
  drawBossBar = function () { // heat bar under the boss HP bar (frame / ink / accent / text only)
    dbb();
    const F = World.fight, m = F && F.boss; if (!m || m.id !== 'nightfire' || !m.alive || !(m.phase >= 1) || World.bossIntro && World.bossIntro.t < BOSS_T.intro) return;
    const w = 320, x = W - 16 - w, y = 92;
    txt('열', x, y - 4, UI.accent, 20, 'left', false);
    pxRect(x + 26, y, w - 26, 14, UI.frame); pxRect(x + 28, y + 2, w - 30, 10, UI.ink);
    const k = m.heatBurst ? 1 : (m.heat || 0) / 100, blink = (m.heatHold || 0) > NF_HEAT.hold - 3 && Math.sin(gameTime * 20) > 0;
    if (k > 0) pxRect(x + 28, y + 2, Math.round((w - 30) * k), 10, m.heatBurst || blink ? UI.text : UI.accent);
  };
}
EQUIP.eldaglove = { slot: 'acc', name: '엘다의 옛 장갑', mag: 14, hp: 40, res: 8, price: 0 };

// Elda's remarks along the way: she walks with Rian now (23차-1), so each spot is a one-time line when Rian passes it
const eldaHere = (id, line) => TRIG(async () => { if (P.flags['bk_' + id]) return; P.flags['bk_' + id] = 1; if (allies().some(a => a.kind === 'elda')) await say('엘다', line); },
  { w: 1, cond: () => !!P.flags.frostQ && !P.flags.frostDone && !P.flags.ending && !isKael() && !P.flags['bk_' + id] });
// the five wardens' houses (names from the tower records) + what is left inside
const FV_HOUSES = [
  ['하겐의 집', '문패 아래 장작이 가지런히 쌓여 있다. 얼음 속에서도 한 개비도 무너지지 않았다.'],
  ['이르마의 집', '창가에 아이 털모자 하나. 「세린에게」라고 수놓여 있다. 막내에게 주려던 것 같다.'],
  ['브렌의 집', '탁자 위에 부치지 못한 편지. 「남쪽 화로지기회에 다시 청한다. 사슬은 미신이 아니다…」'],
  ['솔베의 집', '문간에 작은 신발 한 켤레. 꼬마 오린의 것이다. 남쪽으로 보낸 날 신고 가지 못했다.'],
  ['수호자장의 집', '집이 비어 있다. 벽에 사슬 다섯 개를 그린 그림. 다섯 번째 사슬 옆에만 이름이 없다.'],
];
const fvHouse = i => OBJ(null, async () => {
  const [n, l] = FV_HOUSES[i];
  await say('', `「${n}」 — ${l}`);
  if (!P.flags['fvH' + i]) { P.flags['fvH' + i] = 1; toast(`수호자의 집 ${[0, 1, 2, 3, 4].filter(k => P.flags['fvH' + k]).length}/5`, UI.accent); }
});

MAPS.frost1 = {
  name: '서리골 · 무너진 어귀', theme: 'snow', bg: 'frostvale', music: 'snow', weather: snowWeather, dark: 0.2, darkCol: '8,10,24', lv: [22, 25],
  rows: level(104, 16, A => {
    A.ground(0, 22, 12); A.ground(23, 28, 11); A.ground(29, 40, 13); A.fill(31, 12, 38, 12, '^'); A.plat(31, 38, 9);
    A.ground(41, 58, 12); A.plat(46, 50, 9); A.plat(53, 57, 6); A.ground(59, 64, 10);
    A.ground(65, 80, 12); A.ladder(70, 8, 11); A.plat(69, 75, 7); A.ground(81, 86, 14); A.fill(81, 13, 86, 13, '^'); A.plat(81, 86, 10);
    A.ground(87, 103, 12);
    A.on(2, 'D'); A.on(6, 'c'); A.on(9, '!'); A.on(14, 'E'); A.on(16, 'Q');
    A.on(26, 'w'); A.put(35, 8, 'p'); A.on(44, 'w'); A.on(52, 'g'); A.put(55, 5, 'C'); A.on(62, 'w');
    A.on(73, 'g'); A.put(72, 6, 'p'); A.on(78, 'w'); A.on(90, 'c'); A.on(94, 'g'); A.on(101, 'X');
  }),
  mons: { w: 'fvhound', g: 'fvshade', p: 'wisp' },
  props: [['fstatue', 12, 11], ['fhouse', 22, 11], ['ftree2', 43, 11], ['fhouse', 66, 11], ['fwagon', 79, 11], ['fbush', 92, 11], ['ftree1', 98, 11]],
  legend: {
    'D': DOOR('snow2', 'fvJ', { prop: 'gate' }),
    'c': SAVE({ prop: 'campfire' }),
    '!': SIGN('서리골 — 이 너머 집 마흔두 채. (누군가 그 밑에 덧붙였다: 「이제 0」)'),
    'C': CHEST('fv1', 'hiether', 2),
    'E': eldaHere('eldaFv1', '…저 문이다. 그 밤 나는 저 문을 부수고 들어왔다.'),
    'Q': TRIG(() => fvGateScene(), { w: 2, cond: () => mainQ.frostNeeded() && P.flags.frostQ && !P.flags.fvIn }),
    'X': { e: { type: 'door', gate: 'fvMelt1', to: ['frost2', 'L'], r: 44, prop: 'gate', lock: () => !!P.flags.fvMelt1,
      locked: async () => fvMelt('fvMelt1', '얼음 안에 불길이 갇혀 있어… 15년 전 그대로야. 리안, 같이 녹이자!') } },
  },
};
MAPS.frost2 = {
  name: '서리골 · 수호자 거리', theme: 'snow', bg: 'frostvale', music: 'snow', weather: snowWeather, dark: 0.22, darkCol: '8,10,24', lv: [23, 26],
  rows: level(132, 16, A => {
    A.ground(0, 131, 12);
    A.plat(18, 22, 9); A.plat(36, 40, 9); A.plat(44, 48, 6); A.fill(50, 11, 53, 11, '^'); A.plat(54, 58, 9);
    A.plat(74, 78, 9); A.plat(82, 86, 6); A.fill(88, 11, 91, 11, '^'); A.plat(100, 104, 9); A.plat(108, 112, 6);
    A.on(2, 'L'); A.on(6, 'c'); A.on(9, '!');
    A.on(14, '1'); A.on(28, '2'); A.on(42, '3'); A.on(62, '4'); A.on(70, '5');
    A.on(33, 'E'); A.on(80, 'S'); A.on(96, 'K'); A.put(110, 5, 'C'); A.on(116, 'c'); A.on(118, 'e');
    A.on(24, 'w'); A.on(46, 'g'); A.put(56, 8, 'p'); A.on(66, 'k'); A.on(86, 'g'); A.on(104, 'w'); A.on(122, 'g'); A.on(129, 'X');
  }),
  mons: { w: 'fvhound', g: 'fvshade', p: 'wisp', k: 'fvwarden' },
  props: [['fhouse', 14, 11], ['fhouse', 28, 11], ['fhouse', 42, 11], ['fhouse', 62, 11], ['fhouse', 70, 11], ['fhouse', 80, 11],
    ['fbush', 96, 11], ['ftree3', 106, 11], ['fstatue', 124, 11]],
  legend: Object.assign({
    'L': DOOR('frost1', 'X', { sp: 'L', prop: 'gate' }),
    'c': SAVE({ prop: 'campfire' }),
    '!': SIGN('수호자 거리 — 문패 다섯. 오른쪽 끝, 이름 없는 집 하나와 눈 창고.'),
    'C': CHEST('fv2', 'elixir'),
    'E': eldaHere('eldaFv2', '…다섯 집 모두 불을 껐다. 그 사람들은 불을 끄는 법을 알았는데, 나는 몰랐지.'),
    'e': eldaHere('eldaFv3', '광장은 저 얼음 너머다. …세린의 집과 그 창고를 먼저 보고 싶구나.'),
    'S': OBJ(null, async () => fvSerinHouse()),
    'K': OBJ(null, async () => fvCellar()),
    'X': { e: { type: 'door', gate: 'fvMelt2', to: ['frost3', 'L'], r: 44, prop: 'gate', lock: () => !!P.flags.fvMelt2,
      locked: async () => {
        if (!P.flags.ending && !(P.flags.fvSerin && P.flags.fvCellar)) { await say('', '광장으로 가는 길이 두꺼운 얼음에 막혀 있다. 얼음 속에서 붉은 빛이 꿈틀거린다.'); await say('엘다', '…아직이다. 세린의 집과, 그 창고. 둘 다 보고 가야 한다.'); return; }
        await fvMelt('fvMelt2', '광장 쪽 얼음… 안에서 뭔가가 타고 있어. 엄청 뜨거워!');
      } } },
  }, Object.fromEntries([0, 1, 2, 3, 4].map(i => [String(i + 1), fvHouse(i)]))),
};
MAPS.frost3 = {
  name: '서리골 · 얼어붙은 광장', theme: 'snow', bg: 'frostvale', music: 'snow', weather: snowWeather, dark: 0.3, darkCol: '20,8,8',
  rows: level(52, 16, A => {
    A.ground(0, 51, 12); A.plat(10, 14, 8); A.plat(37, 41, 8);
    A.on(2, 'L'); A.on(5, 'c'); A.on(14, 'E'); A.on(18, 'Q'); A.on(26, 'W');
  }),
  props: [['fhouse', 8, 11], ['ftree2', 21, 11], ['fbush', 31, 11], ['fhouse', 44, 11]],
  legend: {
    'L': DOOR('frost2', 'X', { sp: 'L', prop: 'gate' }),
    'c': SAVE({ prop: 'campfire' }),
    'E': eldaHere('eldaFv4', '…저 얼음 밑이다. 내 불이.'),
    'Q': TRIG(() => fvFireScene(), { w: 1, cond: () => mainQ.frostNeeded() && P.flags.frostQ }),
    'W': { e: { type: 'obj', id: 'fvWell', prop: 'brazier', fire: () => !!P.flags.frostDone, fireY: 40, fireS: 1.2, light: 160,
      talk: async () => say('', P.flags.frostDone ? '무너진 우물 위에 엘다가 놓고 간 작은 불이 타고 있다. 얼음이 그 둘레만 조금 녹았다.' : '무너진 우물. 얼음 밑에서 붉은 빛이 맥박처럼 뛴다.') } },
  },
};
// the way in: northwest of the shrine (snow2), opened by Elda after the archive
placeObj('snow2', 70, 13, 'Ⅸ', { type: 'door', to: ['frost1', 'D'], sp: 'fvJ', prop: 'gate', r: 44, cond: fvOpen });

async function fvGateScene() {
  if (P.flags.fvIn) return;
  P.flags.fvIn = 1;
  const el = World.ents.find(e => e.id === 'eldaFv1');
  await say('', '마을 어귀. 부서진 나무 문이 반쯤 얼음에 잠겨 있다. 얼음 속에서, 불길이 타오르던 모양 그대로 멈춰 있다.');
  if (el) { await npcWalk(el, el.x + 30, 50); el.face = 1; }
  await say('엘다', '…열다섯 해 동안 꿈에서만 왔다. 꿈에서는 늘 이 문 앞에서 깼지.');
  await say(R_(), '스승님, 괜찮으세요?');
  await say('엘다', '괜찮지 않다. 그래서 왔다. 괜찮은 척하는 사람의 사과는 아무것도 데우지 못하니까.');
  await say('이그니', '…불이 얼음 속에 갇혀 있어. 꺼지지도, 타지도 못하고. 그 밤에서 한 걸음도 못 나간 거야.');
  await say('엘다', '앞장서마. 길은 안다. …잊으려 해도 잊히지 않았으니.');
}
async function fvSerinHouse() {
  const f = P.flags;
  await say('', '이름 없는 작은 집. 문틀에 얼음 결정 모양이 새겨져 있다. 벽에는 다섯 사슬 그림, 그 아래 아이 키를 잰 눈금이 몇 줄.');
  await say('', '탁자 위에 낡은 그림 한 장 — 바닥에 그린 고리, 고리 반쪽은 불꽃, 반쪽은 서리.');
  if (!f.fvSerin) {
    f.fvSerin = 1;
    if (!f.ending && !isKael()) {
      await say('엘다', '세린의 집이다. 천 년 전 봉인지기의 이름을 물려받은 아이들이 대대로 여기 살았다지.');
      await say('엘다', '이 고리… 불과 서리가 함께 그린 봉인이다. 화로지기회는 이걸 「불을 더럽히는 그림」이라 불렀다.');
      await say(R_(), '같이 그리면… 더 단단해지는 건데.');
      await say('엘다', '그래. 그걸 아는 데 천 년하고 열다섯 해가 걸렸구나.');
    }
    toast('세린의 집을 보았다', UI.accent);
  }
}
async function fvCellar() {
  const f = P.flags;
  await say('', '반쯤 무너진 눈 창고. 안쪽 나무 벽에 손톱으로 긁은 줄이 있다. 하나, 둘, 셋. 그리고 서툰 글씨: 「엄마 금방 온댔다」.');
  if (!f.fvCellar) {
    f.fvCellar = 1;
    if (!f.ending && !isKael()) {
      const h = World.hero, ea = eldaAway(true);
      const el = { type: 'npc', id: 'eldaCellar', look: 'elda', name: '엘다', x: h.x - 70, y: h.y + h.h, face: 1, t: 0, vx: 0 };
      World.ents.push(el);
      await say('엘다', '…여기였구나. 카엘이 사흘을 버틴 곳.');
      await say('', '엘다가 창고 문 앞에 무릎을 꿇는다. 지팡이가 눈 위에 눕는다.');
      await say('엘다', '그 밤 나는 이 문 앞을 지나갔다. 안에서 숨소리가 들렸을지도 모르지. …나는 이 문을 두드려 볼 생각도 안 했다.');
      await say(R_(), '스승님….');
      await say('엘다', '일어나지 않아도 된다, 리안. 조금만, 이대로 있게 해 다오.');
      await wait(0.8);
      await say('엘다', '…가자. 이제 그 아이 앞에서 무슨 말을 해야 할지 알 것 같다.');
      World.ents = World.ents.filter(o => o !== el); eldaAway(false);
      if (ea) { ea.x = el.x - ea.w / 2; ea.y = h.y + h.h - ea.h; }
    }
    toast('눈 창고를 보았다', UI.accent);
  }
}
async function fvFireScene() {
  if (P.flags.frostDone) return;
  const h = World.hero, sx = 34 * TS;
  await say('', '광장 한가운데, 무너진 우물 둘레의 얼음이 붉게 달아올라 있다. 얼음 밑에서 불이 숨을 쉰다.');
  Snd.sfx('roar'); shake(6); flash('#ff7a1a', 0.4);
  await say('그날 밤의 불', '…화로지기… 명령을… 끝내라… 아직… 다 타지 않았다…', { top: 1 });
  await say('엘다', '내 불이다. 그 밤 내가 놓고 간 불이, 심장이 먹이는 슬픔을 먹고 이렇게 자랐구나.');
  await say('엘다', '리안. 이건 내가 끝내야 하지만… 내 불은 이제 저걸 이길 만큼 뜨겁지 않다. 도와 다오.');
  await say(R_(), '같이 끝내요, 스승님.');
  const r = await battle(['nightfire'], { x: sx, arena: [4 * TS, 48 * TS], music: 'boss' });
  if (r !== 'win') return;
  P.flags.frostDone = 1;
  Snd.sfx('bigboom'); flash('#ffffff', 0.6); shake(8);
  await say('', '불의 덩어리가 흩어지며 불티가 되어 엘다 쪽으로 흘러간다. 엘다가 두 손을 모아 그것을 받는다.');
  const ea = eldaAway(true);
  const el = { type: 'npc', id: 'eldaFire', look: 'elda', name: '엘다', x: ea ? ea.x + ea.w / 2 : h.x - 60, y: h.y + h.h, face: 1, t: 0, vx: 0 };
  World.ents.push(el);
  await say('엘다', '…돌아왔구나. 열다섯 해 동안 여기 두고 간 내 불.');
  await say('엘다', '이 불을 다 쓰는 날이 오면, 그건 그 아이를 위해서여야 한다.');
  await npcWalk(el, 26 * TS - 20, 60); el.face = 1;
  await say('', '엘다가 무너진 우물 위에 아주 작은 불 하나를 놓는다. 얼음이 그 둘레만 천천히 녹는다.');
  await say('엘다', '서리골에 처음으로 다시 켜는 불이다. 태우려는 불이 아니라… 기다리는 불.');
  await say('이그니', '…따뜻해. 리안, 이 불은 꺼지지 않을 거야. 누가 돌아올 때까지.');
  await say('엘다', '이제 그 아이 앞에 설 수 있겠다. 가자, 리안. 성채의 결계로.');
  const n = P.flags.eldaEmbers || 0;
  await say('엘다', n >= 4 ? '…불씨가 아직 이렇게 남았구나. 네가 아껴 주었어. 왕좌에서 쓸 불이 넉넉하다.' : n >= 2 ? '불씨가 조금 남았다. 그거면 된다.' : '불씨는 거의 다 썼구나. 괜찮다. 쓸 데에 썼으니.');
  await give('eldaglove'); gainExpW(1300); await give('hiether', 2);
  eldaAllyCheck();
  toast('주 임무: 서리의 사당 장벽으로 돌아가자');
}

// the citadel barrier: after the archive (M7), Frostvale; then the cult sigil (M3)
wrapGate('snow2', 'G', async () => {
  if (!mainQ.frostNeeded()) return false;
  if (!P.flags.frostQ) {
    P.flags.frostQ = 1; P.flags.eldaEmbers = 5;
    await say('', '장벽 앞에서 엘다가 걸음을 멈춘다. 북서쪽, 눈보라 너머를 오래 바라본다.');
    await say('엘다', '리안. 결계를 풀기 전에 한 군데 들러야겠다.');
    await say('엘다', '서리골. 기록관에서 그 명령서를 읽고 나니… 그 아이에게 사과하기 전에, 내가 태운 곳을 먼저 봐야겠다.');
    await say('이그니', '사당 서쪽에 눈에 묻힌 문이 있었어. 북서쪽으로 가는 길일 거야.');
    toast('주 임무: 얼어붙은 서리골');
  } else await say('엘다', '서리골에 먼저 다녀오자. 사당 서쪽, 눈에 묻힌 문이다.');
  return true;
});
{ // quest log line
  const ql = questList;
  questList = function () {
    const q = ql();
    if (q[0] && q[0][0] === '주 임무' && mainQ.frostNeeded() && P.flags.frostQ) {
      const f = P.flags;
      q[0][1] = !f.fvMelt1 ? '서리의 사당 서쪽 문으로 「서리골」에 가자. 엘다가 앞장선다.'
        : !(f.fvSerin && f.fvCellar) ? `수호자 거리에서 세린의 집과 눈 창고를 둘러보자. (${(f.fvSerin ? 1 : 0) + (f.fvCellar ? 1 : 0)}/2)`
        : '얼음을 녹이고 서리골 광장으로. 얼음 밑에서 불이 타고 있다.';
    }
    return q;
  };
}
// ---- Elda walks with Rian in Frostvale (IDEAS 23차-1, 「꺼져 가는 스승의 불」) ----
// Five embers (P.flags.eldaEmbers). She spends one when Rian asks her to melt an ice wall at once (else Rian melts it and
// the shades wake: a short fight), and one on her own when Rian falls under 30% HP (fire veil: -40% damage taken, 5 s, every 30 s).
// Basic: a small flame at the nearest enemy every 3 s (fixed 30 + Lv x4), blinks back with embers when left behind.
// Embers left at the end change her line at the well and add an ending line (4+). No free key was left, so the HP veil is
// automatic (decision in dev_outbox).
const FV_MAPS = ['frost1', 'frost2', 'frost3'];
function eldaAllyCheck() {
  const want = !isKael() && P.flags.frostQ && !P.flags.frostDone && !P.flags.ending && FV_MAPS.includes(World.id);
  const list = allies(), have = list.find(a => a.kind === 'elda');
  if (want && !have) { const h = World.hero; list.push({ kind: 'elda', x: h.x - 60, y: h.y + h.h - 64, w: 22, h: 64, vx: 0, vy: 0, face: h.face, t: 0, anim: 0, life: 1e9, atkT: 1.5, wardT: 0, onGround: false }); }
  if (!want && have) World.allies = list.filter(a => a !== have);
}
function eldaAway(on) { const a = allies().find(o => o.kind === 'elda'); if (a) a.away = on; return a; }
function eldaAllyUpdate(a, dt) {
  const h = World.hero; a.life = 1e9; a.anim += dt; a.atkT -= dt; a.wardT -= dt;
  if (World.busy || a.away) { a.vx = 0; a.vy = Math.min(MAXFALL, a.vy + GRAV * dt); physStep(a, dt); return; }
  const tx = heroCX() - h.face * 70, dx = tx - (a.x + a.w / 2);
  a.vx = Math.abs(dx) > 20 ? Math.sign(dx) * Math.min(200, 130 + Math.abs(dx)) : 0; if (a.vx) a.face = Math.sign(a.vx);
  if (a.onGround && a.hitWall && a.vx) a.vy = -620;
  a.vy = Math.min(MAXFALL, a.vy + GRAV * dt); physStep(a, dt);
  if (Math.abs(dx) > 420 || a.y > World.h * TS) {
    emit(a.x + 11, a.y + 32, 12, { cols: FIRE, smin: 40, smax: 120, layer: 1 });
    a.x = heroCX() - a.w / 2 - h.face * 40; a.y = h.y + h.h - a.h; a.vy = 0;
    emit(a.x + 11, a.y + 32, 12, { cols: FIRE, smin: 40, smax: 120, layer: 1 });
  }
  const m = nearestMon(a.x + a.w / 2, a.y + 30, 300);
  if (m && a.atkT <= 0) {
    a.atkT = 3; a.face = Math.sign(m.x + m.w / 2 - a.x - a.w / 2) || a.face;
    const x = a.x + a.w / 2 + a.face * 14, y = a.y + 26, ang = Math.atan2(m.y + m.h / 2 - y, m.x + m.w / 2 - x);
    Snd.sfx('fire');
    addHit({ x, y, w: 16, h: 16, vx: Math.cos(ang) * 420, vy: Math.sin(ang) * 420, life: 0.9, pw: 0, fixed: 30 + P.lv * 4, el: 'fire', heat: 0.5, wall: 1, draw: 'bolt', light: 40 });
  }
  if (a.wardT <= 0 && (P.flags.eldaEmbers || 0) > 0 && P.hp > 0 && P.hp < stats().hp * 0.3) {
    a.wardT = 30; P.flags.eldaEmbers--; h.buffs.def = { t: 5, v: 0.4 }; Snd.sfx('fire');
    floatW(a.x + 11, a.y - 16, '엘다: 내 뒤로!', '#ffa630', 20, 1);
    fxMark('ring', heroCX(), h.y + 34, 0.4, { cols: ['#fffaf0', '#ffe070', '#ffa630', '#c63a34'], r0: 70, r1: 30, th: 6, ci: 1 });
    toast(`엘다의 불씨 ${P.flags.eldaEmbers}/5`, UI.accent);
  }
}
async function fvMelt(flag, line) {
  const a = allies().find(o => o.kind === 'elda'), n = P.flags.eldaEmbers || 0;
  if (a && n > 0) {
    const c = await choose([`엘다의 불씨로 단번에 녹인다 (남은 불씨 ${n})`, '내 불로 직접 녹인다'], { cancel: 1 });
    if (c === 0) { P.flags.eldaEmbers = n - 1; await say('엘다', '…하나 쓰마. 아깝지 않다.'); toast(`엘다의 불씨 ${n - 1}/5`, UI.accent); return meltGate(flag, line); }
    if (c !== 1) return;
  }
  if (a) {
    await say('', '얼음에 불을 쬐는 동안, 얼음 속 그림자들이 깨어난다!');
    const h = World.hero, r = await battle(['fvshade', 'fvhound', 'fvshade'], { x: h.x - 220, arena: [h.x - 14 * TS, h.x + 2 * TS], canLose: 1 });
    if (r !== 'win') return;
  }
  return meltGate(flag, line);
}
{ // ember count on the HUD while she walks with Rian
  const hud = drawHUD;
  drawHUD = function () {
    hud.apply(this, arguments);
    if (!allies().some(a => a.kind === 'elda')) return;
    const n = P.flags.eldaEmbers || 0, x = 16, y = 144;
    txt('엘다의 불씨', x, y, UI.text, 20, 'left', true);
    for (let i = 0; i < 5; i++) { pxRect(x + 120 + i * 20, y + 4, 14, 14, UI.ink); pxRect(x + 122 + i * 20, y + 6, 10, 10, i < n ? UI.accent : UI.panel); }
  };
}
// (the ending line for embers kept lives in 11f_eve, after ENDING_LINES exists)
window.__fv = { hit: (m, o) => dmgMon(m, o), NF_HEAT }; // test hook (block-wrapped functions are stale in page eval)

// world map: the three Frostvale maps are one node north of the frost shrine (left of the citadel)
// shortcut: saves that finished Frostvale before this node existed show it only after walking in again (P.seen)
Object.assign(MAP_NODE, { frost1: [248, 32] });
Object.assign(MAP_LV, { frost1: [22, 26] });
NODE_OF.frost2 = NODE_OF.frost3 = 'frost1';
{ const ba = BOSS_AT; BOSS_AT = () => isKael() ? ba() : Object.assign(ba(), { frost1: ['nightfire'] }); }
// polish: the fire of that night borrows Ifrit's sheet; a white-hot gold ramp keeps the two apart (own sp, not shared)
ENEMIES.nightfire.sp = Object.assign({}, ENEMIES.crystal.sp, { mode: 'gold' });
