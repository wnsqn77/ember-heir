// ===================== KAEL, PART 1, CHAPTER 7 「스승과의 싸움」 and CHAPTER 8 「북쪽 눈길」 =====================
HORDE_OFF.push('kh7', 'khome7', 'kbridge', 'k8road'); BIGP_OFF.push('kh7', 'khome7', 'kbridge', 'k8road');
// ---- 7 ----
const k7Saw = () => ['Pot', 'Pic', 'Let'].filter(k => P.flags['k7' + k]).length;
MAPS.kh7 = Object.assign({}, MAPS.kh3, { name: '하르벤 · 눈 오는 밤', music: 'silence', dark: () => 0.4, darkCol: '8,10,26', rows: kRows('village', A => { A.put(84, 10, 'L'); A.put(5, 10, 'h'); A.put(36, 10, 'b'); A.put(71, 10, 'B'); A.put(29, 10, 'c'); A.put(80, 10, 'c'); }),
  legend: { 'L': kSp('L'), 'c': SAVE({ prop: 'campfire' }), 'h': DOOR('khome7', 'L', { r: 40, sp: 'h' }),
    'B': NPC('k7bram', 'bram', '문지기 브람', async () => { await say('문지기 브람', '카엘! 어디 갔었느냐. 엘다님이 사흘째 밤마다 다리에 나가 서 있다. 눈을 다 맞고.'); await say('카엘', '…왜요.'); await say('문지기 브람', '왜긴. 네가 올 길이 거기니까.'); }, { face: 1 }),
    'b': NPC('k7tom', 'hunter', '톰', async () => say('톰', '화로지기님, 얼굴이 왜 그래? …손은 왜 숨겨?'), { face: 1 }) } });
MAPS.khome7 = Object.assign({}, MAPS.home, { name: '엘다의 집 · 불 켜진 빈집', music: 'silence', rows: kRows('home', A => { A.put(4, 7, 'L'); A.put(2, 7, 'D'); A.put(9, 7, 'p'); A.put(13, 7, 't'); A.put(17, 7, 'b'); }),
  legend: { 'L': kSp('L'), 'D': DOOR('kh7', 'h', { r: 40, lock: () => k7Saw() < 3, locked: async () => (k7Saw() < 3 ? say('카엘', '…아직 다 못 봤어. 이 집을.') : k7Out()) }),
    'p': OBJ(null, async () => { await say('', '난로 위에 수프 냄비가 있다. 아직 따뜻하다. 옆에 작은 그릇이 놓여 있고, 그 안에 깨끗한 눈이 한 숟갈.'); await say('카엘', '…매일 끓여 놓고 기다렸구나.'); k7See('Pot'); }, { id: 'k7pot', r: 32 }),
    't': OBJ(null, async () => { await say('', '벽에 그림이 걸려 있다. 젊은 엘다와 흰 머리 소년이 함께 웃고 있다. 유리가 닳아 있다. 매일 닦은 자리다.'); await say('카엘', '웃고 있어. 이날도, 알고 있었으면서.'); k7See('Pic'); }, { id: 'k7pic', r: 32 }),
    'b': OBJ(null, async () => { await say('', '침대 밑에 상자가 있다. 봉투가 가득하다. 전부 「카엘에게」라고 적혀 있다.'); await say('', '카엘이 하나를 연다. 「카엘에게. 오늘은 꼭 말하려고 한다. 그 밤에」. 거기서 끝난다.'); await say('', '다음 봉투도, 그다음 봉투도. 열 해 치가 모두 같은 줄에서 끝나 있다.'); k7See('Let'); }, { id: 'k7let', r: 32 }) } });
function k7See(k) { if (!P.flags['k7' + k]) { P.flags['k7' + k] = 1; Snd.sfx('item'); if (k7Saw() === 3) toast('다리로 가자', UI.accent); } }
async function k7Out() { await say('카엘', '…다리에 있댔지.'); await kGo('kbridge', 1); await k7Bridge(); }
MAPS.kbridge = {
  name: '하르벤 다리', theme: 'temple', bg: 'snow', music: 'silence', weather: () => 'snow', noDecor: 1, noSwarm: 1, dark: () => 0.3, darkCol: '8,10,26',
  rows: level(56, 22, A => { A.ground(0, 9, 13); A.ground(46, 55, 13); A.fill(10, 13, 45, 14, '#'); for (const x of [16, 27, 38]) A.fill(x, 15, x + 1, 21, '#'); A.fill(0, 0, 0, 13, '#'); A.fill(55, 0, 55, 13, '#'); A.on(5, 'L'); A.on(7, 'c'); A.on(20, 'T'); }),
  props: [['glamp', 12, 12], ['brazier', 22, 12], ['brazier', 34, 12], ['glamp', 44, 12]],
  legend: { 'L': kSp('L'), 'c': SAVE({ prop: 'campfire' }), 'T': TRIG(() => k7Bridge(), { w: 2, cond: () => !P.flags.k7done }) },
};
kChapter({ n: 7, title: '스승과의 싸움', sub: '하실 말씀, 없으십니까.', lv: 19, map: 'kh7', face: -1,
  intro: () => narrate(['돌아오는 길은 닷새가 걸렸다. 하루는 걷지 못했다.', '카엘은 산을 내려오며 물어볼 말을 연습했다. 백 번쯤 했을 때, 말이 한 줄만 남았다.'], { col: '#d4cede' }),
  line: () => (P.flags.k7ask ? '엘다와 맞서자.' : k7Saw() === 3 ? '다리로 가자.' : `엘다의 집에 가 보자. 집 안을 살펴보자. (${k7Saw()}/3)`) });
async function k7Bridge() {
  const f = P.flags; if (f.k7done) return; const e = kE('k7elda', 'elda', '엘다', 30 * TS, 13 * TS, -1); await heroWalk(24 * TS, 100); heroFace(1);
  if (!f.k7ask) {
    await say('엘다', '카엘…! 어디를 다녀온 거야. 손이 얼었잖아. 이리 와, 집에 수프가—'); await say('카엘', '서리골에 다녀왔습니다.'); await say('', '엘다의 손이 멈춘다. 눈이 두 사람 사이로 내린다.'); await say('카엘', '스승님. 저한테 하실 말씀, 없으십니까.');
    Snd.music('sad'); await wait(1.2); await say('', '엘다의 입술이 움직인다. 소리가 나오지 않는다.'); await say('엘다', '…수프가, 식는다.'); await say('카엘', '열 해였습니다.'); await say('카엘', '매일 아침 그 불을 봤습니다. 그 불에 손을 녹였습니다. 그 불로, 밥을 먹었습니다.');
    const c = await choose(['한 번만 더 묻는다', '지팡이를 든다']); if (c === 0) { await say('카엘', '한마디면 됩니다. 맞다고, 해 주세요. 아니면 아니라고.'); await say('', '엘다가 운다. 고개를 끄덕이지도, 젓지도 못한다.'); }
    await say('카엘', '…말로 못 하시겠다면, 불로 하십시오. 그건 잘하시잖습니까.'); await say('엘다', '카엘. 나는 너에게 불을 겨눌 수 없다.'); await say('카엘', '저는 겨눌 수 있습니다.'); f.k7ask = 1; saveGame();
  } else await say('카엘', '…다시 하겠습니다. 대답하실 때까지.');
  kDrop(e); const r = await battle(['k7elda'], { x: 34 * TS, arena: [18 * TS, 42 * TS], music: 'boss' }); if (r !== 'win') return; await k7End();
}
async function k7End() {
  const f = P.flags, e = kE('k7elda2', 'elda', '엘다', clamp(heroCX() + 120, 14 * TS, 43 * TS), 13 * TS, -1); heroFace(1); Snd.music('silence'); await say('', '카엘의 지팡이가 미끄러진다. 무릎이 꺾인다. 그 순간, 엘다의 불이 처음으로 제 크기를 드러낸다.');
  Snd.sfx('bigboom'); shake(12); flash('#ffa630', 0.9); for (let i = 0; i < 70; i++) { emit(e.x + rnd(-60, 60), e.y - rnd(0, 40), 9, { cols: FIRE, ang: -Math.PI / 2, spread: 0.5, smin: 160, smax: 460, size: 7, lmax: 1, layer: 1 }); if (i % 10 === 0) shake(6); await frame(); }
  await say('', '다리가 낮처럼 밝다. 이 불이면, 마을 하나쯤은.'); await say('카엘', '…그거였군요. 그 밤의 불이.'); await say('카엘', '하십시오.'); await wait(0.8);
  Snd.sfx('ice'); for (let i = 0; i < 24; i++) { emit(e.x + rnd(-40, 40), e.y - rnd(0, 120), 3, { cols: ['#9a90aa', '#6e6284', '#d4cede'], ang: -Math.PI / 2, spread: 0.4, smin: 10, smax: 40, size: 5, lmax: 1.2, layer: 1 }); await frame(); }
  await say('', '불이 꺼진다. 이길 수 있던 순간에, 엘다가 스스로 거두었다.'); await say('엘다', '…두 번은, 못 한다.'); await say('카엘', '그 말은 하시는군요.'); await say('', '「두 번은」. 그것이 엘다가 한 유일한 대답이었다. 엘다는 자기가 대답했다는 것을, 카엘이 돌아선 뒤에야 알았다.');
  P.eq.acc = null; Snd.sfx('item'); await say('', '카엘은 화로지기 휘장을 떼어 다리 난간 위에 올려놓았다. 던지지 않았다. 내려놓았다.'); await say('카엘', '수프는, 눈을 한 숟갈 넣으면 바로 드실 수 있습니다. …건강하십시오.'); await heroWalk(50 * TS, 90);
  await say('엘다', '카엘…! 카엘! 내가, 내가 그 밤에—!'); await say('', '눈보라가 그 뒤를 지운다. 카엘은 듣지 못했다.'); await kFinish(7);
}
ENEMIES.k7elda = { name: '화로지기 엘다', sp: { key: 'pl_n_woman_walk', atk: 'pl_n_woman_walk', fps: 5, scale: BODY_K, box: [44, 82] }, look: 'elda', boss: 'k7elda', noLoot: 1, scale: 2, hp: 4300, atk: 40, def: 12, exp: 760, gold: 0, fire: 0.85, ice: 1.2 }; BOSS_EPI.k7elda = '겨눌 수 없는 사람';
BOSS.k7elda = { // she guards more than she strikes: the ground next to her is always warm, never burning
  phases: [{ hp: 0.6, say: '엘다: 숨을 고르거라, 카엘. 불이 앞서 나간다!' }, { hp: 0.3, say: '엘다: …많이 컸구나. 언제, 이렇게….' }], gap: 1.0, init(m) { m.face = -1; }, move(m, dt) { K5WALK(m, dt); if (P.hp < stats().hp * 0.28 && !m['mercy' + m.phase]) m.wait1 = 1; if (m.walkT > 0) { m.walkT -= dt; m.x = clamp(m.x + m.face * 60 * dt, World.arena[0] + 10, World.arena[1] - m.w - 10); } },
  pats: m => (m.wait1 ? ['mercy'] : m.phase >= 2 ? ['hearth', 'orbs', 'wall', 'step', 'hearth'] : m.phase ? ['orbs', 'hearth', 'wall', 'step'] : ['orbs', 'wall', 'hearth']),
  async hearth(m) { // the whole bridge burns, except beside her
    const [a, b] = World.arena, fy = World.arenaFloor, c = m.x + m.w / 2, s = 130; if (!m.saidH) { m.saidH = 1; World.shout = { text: '다리가 달아오른다. 엘다의 곁만 따뜻하다', t: 0 }; } m.shake = 1.7;
    for (const [x0, x1] of [[a, c - s], [c + s, b]]) if (x1 - x0 > 20) warn(x0, fy - 40, x1 - x0, 40, 1.7, () => { if (!m.alive) return; Snd.sfx('bigboom'); shake(8); haz({ x: x0, y: fy - 40, w: x1 - x0, h: 40, life: 0.8, atk: m.d.atk, pw: 1.5, kind: 'mag', draw: 'firefloor' }); for (let i = 0; i < 40; i++) emit(rnd(x0, x1), fy - rnd(0, 30), 2, { cols: FIRE, ang: -Math.PI / 2, spread: 0.5, smin: 60, smax: 220, size: 5, lmax: 0.7, layer: 1 }); });
    for (let i = 0; i < 17; i++) { emit(c + rnd(-s, s), fy - 4, 2, { cols: ['#ffe070', '#ffa630'], ang: -Math.PI / 2, spread: 0.3, smin: 20, smax: 70, size: 4, lmax: 0.6, layer: 1 }); if (!await bwA(m, 0.1)) return; } await bwA(m, 1.5);
  },
  async orbs(m) { const n = 3 + m.phase; for (let i = 0; i < n; i++) { const x = m.x + m.w / 2, y = m.y + 10; Snd.sfx('fire'); eshot(x, y, aimAt(x, y) + (i % 2 ? 0.16 : -0.08), 230 + i * 30, m, 0.95, 'fireball'); if (!await bwA(m, 0.38)) return; } await bwA(m, 0.8); },
  async wall(m) { m.shake = 0.7; if (!await bwA(m, 0.7)) return; const c = m.x + m.w / 2, fy = m.y + m.h; Snd.sfx('fire'); shockwave(c, fy, -1, m, 1.1, 300, 'firewave'); shockwave(c, fy, 1, m, 1.1, 300, 'firewave'); if (m.phase) { if (!await bwA(m, 0.75)) return; shockwave(c, fy, -1, m, 1.1, 360, 'firewave'); shockwave(c, fy, 1, m, 1.1, 360, 'firewave'); } await bwA(m, 1); },
  async step(m) { m.walkT = 1.6; await bwA(m, 1.7); },
  async mercy(m) { m['mercy' + m.phase] = 1; m.wait1 = 0; World.shout = { text: '엘다: …일어나거라. 기다리마.', t: 0 }; m.open = 3; const s = stats(); for (let i = 0; i < 24; i++) { emit(heroCX(), World.hero.y + 40, 2, { cols: ['#ffe070', '#ffa630', '#fffaf0'], ang: -Math.PI / 2, spread: 0.6, smin: 20, smax: 90, size: 5, lmax: 0.7, layer: 1 }); P.hp = Math.min(s.hp, P.hp + s.hp * 0.01); if (!await bwA(m, 0.12)) return; } await bwA(m, 0.6); },
};

// ---- 8 ----
const K8WALL = [[84, 87, 12], [103, 106, 11], [118, 121, 12]], K8 = { x: 0, on: 0, hp: [3, 3, 3], shots: [] }; // ice across the road; the men behind
MAPS.k8road = {
  name: '북쪽 눈길', theme: 'snow', bg: 'snow', music: 'snow', weather: () => 'blizzard', noDecor: 1, noSwarm: 1, lv: [22, 24],
  rows: level(168, 26, A => {
    A.ground(0, 26, 18); A.ground(27, 40, 16); A.ground(41, 66, 18); A.ground(67, 72, 18); A.ground(73, 77, 23); A.ground(78, 92, 18); A.ground(93, 98, 23); A.ground(99, 112, 17); A.ground(113, 116, 23); A.ground(117, 167, 18); A.fill(165, 0, 167, 17, '#');
    A.ladder(73, 18, 22); A.ladder(93, 18, 22); A.ladder(113, 17, 22); A.ladder(77, 18, 22); A.ladder(98, 18, 22); A.ladder(116, 18, 22); A.plat(12, 16, 14); A.plat(20, 24, 14); A.plat(44, 48, 14);
    A.on(3, 'L'); A.on(6, 'c'); A.on(18, 'w'); A.on(24, 'y'); A.on(33, 'g'); A.on(37, 'g'); A.on(45, 'w'); A.on(50, 'y'); A.put(22, 13, 'C'); A.on(56, 'S'); A.on(60, 'c'); A.on(67, 'R'); A.on(128, 'c'); A.on(134, 'B'); A.on(160, 'G');
  }),
  mons: { w: 'k8wolf', y: 'k8yeti', g: 'k8wisp' }, props: [['fhouse', 53, 17], ['ftree2', 30, 15], ['ftree3', 12, 17], ['ftree1', 90, 17], ['ftree2', 124, 17]],
  legend: { 'L': kSp('L'), 'c': SAVE({ prop: 'campfire' }), 'C': CHEST('k8c1', 'hiether', 3), 'S': NPC('k8sir', 'k8sirin', '젊은 여자', async () => k8Sirin(), { face: -1, cond: () => !P.flags.k8sirin }), 'R': TRIG(() => k8Run(), { w: 2, cond: () => !!P.flags.k8sirin && !P.flags.k8ran }),
    'B': TRIG(() => k8Boss(), { w: 3, cond: () => !P.flags.k8won }), 'G': OBJ(null, async () => (P.flags.k8won ? k8Gate() : say('', '얼음 성문이다. 아직은 열리지 않는다.')), { r: 60, id: 'k8gate' }) },
};
NPC_LOOK.k8sirin = { k: 'pl_n_refmother', mode: 'pale' };
kFoe('k8wolf', 'frostwolf', { name: '눈길의 서리 늑대', hp: 420, atk: 42, def: 14, exp: 70 }); kFoe('k8yeti', 'yeti', { name: '서리 마귀', hp: 820, atk: 48, def: 18, exp: 110 }); kFoe('k8wisp', 'wisp', { name: '얼음 정령', hp: 330, atk: 38, def: 10, exp: 70 });
ENEMIES.k8guard = Object.assign({}, ENEMIES.archguard, { name: '순찰대원', hp: 520, atk: 42, def: 16, exp: 60, gold: 0, drop: [['potion', 0.1]] }); NEW_LOOK.k8guard = NEW_LOOK.archguard;
{ // the man behind: a row of lanterns that does not stop
  const ld = World.load; World.load = function () { const r = ld.apply(this, arguments); K8.on = 0; if (this.id === 'k8road') { K8.hp = [3, 3, 3]; if (!P.flags.k8ran) K8WALL.forEach(L => k1Ice([0, 18, ...L], true)); if (P.flags.k8sirin && !P.flags.k8done) k8Follow(); } return r; };
  const up = World.update;
  World.update = function (dt) {
    const r = up.call(this, dt), h = this.hero; if (this.id !== 'k8road' || !h) return r; const s = ev('k8f'); K8.shots = K8.shots.filter(o => !o.k8 && (!o.dead || !o.seen) && ((o.seen = 1), true));
    if (s && !this.busy) k8SirinStep(s, dt);
    if (!K8.on || this.busy) return r; K8.x += Math.min(175, 125 + Math.max(0, heroCX() - K8.x - 420) * 0.25) * dt;
    K8WALL.forEach((L, i) => { if (K8.hp[i] <= 0) return; const x0 = L[0] * TS - 14, x1 = (L[1] + 1) * TS; for (const o of K8.shots) if (!o.k8 && o.x + (o.w || 0) / 2 > x0 && o.x - (o.w || 0) / 2 < x1) { o.k8 = 1; K8.hp[i]--; Snd.sfx('melt'); emit(o.x, o.y, 16, { cols: ICE, smin: 40, smax: 180, size: 5, lmax: 0.6, grav: 300, layer: 1 }); if (K8.hp[i] <= 0) { k1Ice([0, 18, ...L], false); shake(5); break; } } });
    if (heroCX() - K8.x < 20 && !(h.inv > 0)) { const mx = stats().hp; P.hp = Math.max(1, P.hp - Math.round(mx * 0.14)); h.inv = 1.6; h.vy = -300; K8.x -= 260; Snd.sfx('hurt'); shake(8); floatW(heroCX(), h.y - 10, '따라잡혔다!', '#ef6a3a', 22, 1); }
    if (heroCX() > 126 * TS) { K8.on = 0; P.flags.k8ran = 1; Snd.music('snow'); toast('따돌렸다', '#c4e8ff'); saveGame(); }
    return r;
  };
  const ah = addHit; addHit = function (o) { const q = ah.apply(this, arguments); if (K8.on && World.id === 'k8road' && o.el === 'fire') K8.shots.push(q || o); return q; }; // a bolt born against the wall dies at once: remember it for a frame
  const fx = fxDraw; fxDraw = function (cx, cy, back) { fx(cx, cy, back); if (!back || World.id !== 'k8road' || !K8.on) return; for (let i = 0; i < 6; i++) { const x = K8.x - 20 - i * 46, y = floorY(x, 10 * TS); drawNPC({ look: 'k8man', x, y, face: 1, t: gameTime + i * 0.3, vx: 90 }, cx, cy); pxDisc(R2(x - cx + 18), R2(y - cy - 46), 6, '#ffa630'); pxDisc(R2(x - cx + 18), R2(y - cy - 46), 3, '#fffaf0'); } };
}
NPC_LOOK.k8man = { mon: 'g2_archarmor', ds: BODY_K };
function k8Follow() { const h = World.hero, e = kE('k8f', 'k8sirin', '시린', h.x - 40, h.y + h.h, 1); e.atkT = 1; e.cond = () => !P.flags.k8done; e.talk = async () => say('시린', K8.on ? '뒤돌아보지 마!' : '나, 이제 혼자 자도 안 울어. …가끔만.'); return e; }
const K8GAP = [[73, 77, 18], [93, 98, 18], [113, 116, 17]]; // she freezes a road over them as he comes near
function k8SirinStep(e, dt) {
  const h = World.hero, tx = heroCX() - h.face * 50, dx = tx - e.x; e.vx = Math.abs(dx) > 16 ? Math.sign(dx) * Math.min(280, 120 + Math.abs(dx)) : 0; e.x += e.vx * dt; if (e.vx) e.face = Math.sign(e.vx); if (Math.abs(dx) > 500) e.x = tx; e.y = floorY(e.x, h.y + 10); if (Math.abs(e.y - h.y - 64) > 150) e.y = h.y + 64;
  for (const g of K8GAP) if (heroCX() > (g[0] - 5) * TS && heroCX() < g[1] * TS && World.grid[g[2]][g[0] + 1] === '.') { for (let x = g[0]; x <= g[1]; x++) if (World.grid[g[2]][x] === '.') { World.grid[g[2]][x] = '='; emit(x * TS + 16, g[2] * TS, 5, { cols: ICE, smin: 20, smax: 90, size: 5, lmax: 0.6, layer: 1 }); } Snd.sfx('ice'); floatW(e.x, e.y - 90, '밟아!', '#c4e8ff', 20, 1); }
  e.atkT -= dt; const m = nearestMon(e.x, e.y - 34, 320); if (m && e.atkT <= 0) { e.atkT = 2.1; e.face = Math.sign(m.x + m.w / 2 - e.x) || 1; const y = e.y - 40, a = Math.atan2(m.y + m.h / 2 - y, m.x + m.w / 2 - e.x); Snd.sfx('ishot'); addHit({ x: e.x, y, w: 26, h: 12, vx: Math.cos(a) * 500, vy: Math.sin(a) * 500, life: 0.8, pw: 0, fixed: 24 + P.lv * 3, el: 'ice', pierce: 1, heat: 0, wall: 1, draw: 'icelance', light: 40 }); }
}
kChapter({ n: 8, title: '북쪽 눈길', sub: '돌아갈 곳을 두고 걷는 길.', lv: 22, map: 'k8road', intro: () => { kWear('staff3'); return narrate(['북쪽으로, 북쪽으로 걸었다.', '하르벤에서는 화로지기회의 명령서가 문마다 붙었다. 「휘장을 버린 화로지기를 데려올 것. 산 채가 아니어도 좋다.」', '카엘은 이제 큰 불을 피우지 않았다. 무서워서였다. 자기 불이.'], { col: '#c4e8ff' }); },
  line: () => { const f = P.flags; return f.k8won ? '얼음 성문으로 가자.' : f.k8ran ? '성문 앞으로 가자.' : f.k8sirin ? '순찰대를 따돌리며 동쪽으로 달리자. 얼음벽은 불로 세 번 때리면 녹는다.' : '눈보라 속을 걸어 북쪽으로 가자.'; } });
async function k8Sirin() {
  const f = P.flags; heroFace(1); await say('젊은 여자', '…목도리.'); await say('카엘', '네?'); await say('젊은 여자', '이거. 네가 준 거잖아. 재 속에서. 이제 짧아서 두 번밖에 안 감겨.'); await say('카엘', '…시린?'); await say('시린', '금방 온다며. 열 해 걸렸어, 너.');
  await say('시린', '나는 북쪽 사람들이랑 살았어. 흰 옷 입은 사람들. 밥도 주고, 얼음 다루는 것도 가르쳐 줘. 가끔 무섭지만.'); await say('시린', '그 사람들이 그랬어. 언젠가 네가 올 거라고. 그래서 매일 여기 나와 있었어.'); await say('카엘', '나는… 이제 불을 쓰고 싶지 않아.'); await say('시린', '그럼 내가 앞에 설게. 얼음은 안 타니까.');
  Snd.sfx('step'); shake(3); await say('', '눈보라 뒤에서 등불이 하나, 둘, 여섯 켜진다.'); await say('순찰대원', '저기 있다! 화로지기회의 명령이다! 멈춰라!'); await say('시린', '뛰어! 구덩이는 내가 얼릴게. 벽은 네가 녹여!'); f.k8sirin = 1; saveGame(); k8Follow();
}
async function k8Run() { K8.x = heroCX() - 470; K8.on = 1; Snd.music('battle'); World.shout = { text: '달려라! 등불에 따라잡히면 안 된다', t: 0 }; }
async function k8Boss() {
  const f = P.flags; if (f.k8won) return; K8.on = 0; f.k8ran = 1; heroFace(-1); const c = kE('k8cap', 'k8chief', '순찰대장', heroCX() - 330, World.hero.y + 64, 1); await npcWalk(c, heroCX() - 150, 120); await say('순찰대장', '여기까지다, 서리골의 카엘. 감찰관님의 명령이다. 휘장을 버린 불은, 꺼야 할 불이다.'); await say('카엘', '…그 말, 어디서 들어 봤습니다. 그 밤에도 그렇게 말했습니까? 「정리」라고.'); await say('순찰대장', '명령에는 이유를 묻지 않는다.'); await say('카엘', '그래서 스승님도 안 물었겠지.'); kDrop(c);
  const r = await battle(['k8captain'], { x: heroCX() - 150, arena: [130 * TS, 154 * TS], music: 'boss' }); if (r !== 'win') return; f.k8won = 1; Snd.music('silence'); await say('순찰대장', '…왜 끝내지 않지.'); await say('카엘', '돌아가서 전하십시오. 카엘은 죽었다고.'); await say('시린', '카엘, 저기. 성문이.'); saveGame();
}
async function k8Gate() {
  const f = P.flags; if (f.k8done) return; Snd.sfx('quake'); shake(8); Snd.sfx('door'); await say('', '얼음 성문이 안쪽에서 열린다. 바람이 한 점도 없다. 안은 눈부시게 하얗다.'); const m = kE('k8m', 'whitemask', '흰 가면', 163 * TS, 18 * TS, -1); heroFace(1);
  await say('흰 가면', '재는 거짓말을 하던가?'); await say('카엘', '…아니요.'); await say('흰 가면', '아프겠지. 불을 볼 때마다. 여기에는 불이 없다. 네가 원하면, 그 밤도 없게 해 주마.'); await say('카엘', '…그 밤이, 없어질 수 있어요?'); await say('흰 가면', '세상을 구할 아이가 언제까지 울고 있을 수는 없지 않나.');
  await say('시린', '카엘. 정말 들어가?'); const c = await choose(['…조금만 쉬고 싶어', '너는 여기 있어']); await say('카엘', c ? '너는 여기 있어. …금방 올게.' : '…조금만 쉬고 싶어, 시린.'); await say('시린', c ? '그 말 하지 마! …그 말 한 사람은, 아무도 안 왔어.' : '…그럼 내가 문 앞에 있을게. 네가 나올 때까지.'); await fadeTo(1, 1.2); await narrate(['문이 닫혔다. 안쪽에는 문고리가 없었다.'], { col: '#d4cede' }); await kFinish(8);
}
NPC_LOOK.k8chief = { mon: 'g2_wardenchief', ds: 2 };
ENEMIES.k8captain = Object.assign({}, ENEMIES.wardenchief, { name: '순찰대장', boss: 'k8captain', hp: 5000, atk: 50, def: 16, exp: 980, gold: 0, fire: 1 }); NEW_LOOK.k8captain = NEW_LOOK.wardenchief; BOSS_EPI.k8captain = '이유를 묻지 않는 방패';
BOSS.k8captain = {
  phases: [{ hp: 0.5, say: '순찰대장: 대열을 유지하라! 불은 앞에서만 온다!' }], gap: 0.9, init(m) { m.face = Math.sign(heroCX() - m.x) || 1; m.turnT = 0; World.shout = { text: '방패가 앞을 막는다. 뒤로 돌아가자', t: 0 }; },
  move(m, dt) { m.vy = Math.min(MAXFALL, m.vy + GRAV * dt); m.vx = 0; physStep(m, dt); const d = Math.sign(heroCX() - m.x - m.w / 2) || m.face; if (m.frz > 0) { m.frz -= dt; return; } if (d !== m.face && !m.lockF) { m.turnT += dt; if (m.turnT > (m.phase ? 0.8 : 1.15)) { m.face = d; m.turnT = 0; } } else m.turnT = 0; },
  pats: m => (m.phase ? ['bash', 'volley', 'freeze', 'flare', 'bash'] : ['volley', 'bash', 'freeze', 'flare']),
  async bash(m) { const [a, b] = World.arena, d = m.face; m.lockF = 1; warn(d > 0 ? m.x + m.w : a, World.arenaFloor - 60, d > 0 ? b - m.x - m.w : m.x - a, 60, 0.8, null); const hz = await bwA(m, 0.8); if (!hz) { m.lockF = 0; return; } Snd.sfx('dash'); for (let i = 0; i < 24; i++) { m.x = clamp(m.x + d * 17, a + 4, b - m.w - 4); if (i % 3 === 0) haz({ x: d > 0 ? m.x + m.w - 10 : m.x - 30, y: World.arenaFloor - 70, w: 40, h: 70, life: 0.08, atk: m.d.atk, pw: 1.2, kind: 'phys', draw: 'smash' }); if (!await bwA(m, 0.02)) break; } shake(6); await bwA(m, 0.9); m.lockF = 0; },
  async volley(m) { for (let k = 0; k < (m.phase ? 3 : 2); k++) { const fy = World.arenaFloor, y = k % 2 ? fy - 90 : fy - 26, [a, b] = World.arena, x = m.x + m.w / 2, d = m.face; warn(d > 0 ? x : a, y - 6, d > 0 ? b - x : x - a, 12, 0.65, null, { kind: 'beam' }); if (!await bwA(m, 0.65)) return; Snd.sfx('throw'); for (let i = 0; i < 3; i++) eshot(x + d * (20 + i * 26), y, d > 0 ? 0 : Math.PI, 560, m, 0.8, 'rock'); if (!await bwA(m, 0.3)) return; } await bwA(m, 0.7); },
  async flare(m) { for (let i = 0; i < (m.phase ? 10 : 7); i++) { icicle(clamp(heroCX() + rnd(-200, 200), World.arena[0] + 20, World.arena[1] - 20), m, 0.7, 1, 'firedrop'); if (!await bwA(m, 0.16)) return; } await bwA(m, 0.9); },
  async freeze(m) { const e = ev('k8f'); if (e) floatW(e.x, e.y - 90, '지금이야!', '#c4e8ff', 22, 1); Snd.sfx('ice'); m.frz = 3.2; emit(m.x + m.w / 2, m.y + m.h, 40, { cols: ICE, ang: -Math.PI / 2, spread: 1.2, smin: 40, smax: 180, size: 6, lmax: 0.8, layer: 1 }); m.open = 3; await bwA(m, 3.2); },
};
{ const dm = dmgMon; dmgMon = function (m, o) { if (m && m.id === 'k8captain' && m.alive && !(m.frz > 0) && !(m.groggy > 0) && !o.dot && !(o.fixed > 9999) && (Math.sign(heroCX() - m.x - m.w / 2) || 1) === m.face) { if (gameTime - (m.clang || 0) > 0.4) { m.clang = gameTime; floatW(m.x + m.w / 2 + m.face * 40, m.y + 20, '막음', '#d4cede', 18); } o = Object.assign({}, o, { pw: (o.pw || 0) * 0.2, fixed: o.fixed ? o.fixed * 0.2 : o.fixed }); } return dm.call(this, m, o, ...[...arguments].slice(2)); }; }
