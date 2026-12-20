// ======================= 「사슬을 쥔 수호자장」 오린의 장 3막 (IDEAS 20차-3; user: "본편 스토리 늘려줘", "진득하게 플레이하려면?") =======================
// After the ending the heart sleeps, so the last chain can be let go. Orin climbs the tower with Rian. The warden chief, half swallowed by
// the cold that ran up the chain for fifty years, fights first. His chest runes light up as a sentence, one rune per attack, so the
// player can read what comes next: 화 = falling embers, 회 = chain pull + slam, 명 = three light columns. The sentence grows 3 -> 4 -> 5
// with his phases; if it starts with a rune word the player has socketed, those attacks land weaker ("아는 문장"). Reward: the third set
// 「사슬 수호자」 (one part), the fifth oath, and an epilogue. Rian's run only.
LOOT_SETS.chainward = { name: '사슬 수호자', story: 1, parts: ['chain_w', 'chain_a', 'chain_c'], b2: { pass: { hpPct: 0.08 }, d: '최대HP +8%' }, b3: { pass: { absorb: 0.02, crit: 0.04 }, d: '피해 흡수 2%, 치명타 +4%' } };
Object.assign(EQUIP, {
  chain_w: { slot: 'wpn', name: '수호자장의 사슬검', rar: 5, atk: 40, mag: 22, hp: 50, crit: 5, price: 1200, look: 'great', set: 'chainward' },
  chain_a: { slot: 'arm', name: '수호자장의 사슬 갑주', rar: 5, def: 36, res: 30, hp: 90, price: 1200, set: 'chainward' },
  chain_c: { slot: 'acc', name: '수호자장의 룬 목걸이', rar: 5, mag: 14, mp: 30, res: 10, price: 900, set: 'chainward' },
});
if (typeof WPN_RAMP !== 'undefined') WPN_RAMP.chain_w = WPN_RAMP.sword3 || WPN_RAMP.sword2;
ENEMIES.wardenchief = { name: '사슬을 쥔 수호자장', sp: { key: 'm_skel_f2', fps: 6, fl: 1, scale: 2 }, art: 'knight', pal: 'knight', boss: 'wardenchief', scale: 3,
  hp: 6200, atk: 52, def: 22, exp: 1800, gold: 400, fire: 1, epi: '다섯 번째 사슬을 몸으로 묶은 자' };
const CHIEF_RUNE = { rune_hwa: ['화', '#ffa630'], rune_hoe: ['회', '#9a90aa'], rune_myeong: ['명', '#fffaf0'] };
function chiefKnown(seq) { // does the sentence start with a rune word the player wears?
  for (const sl of ['wpn', 'arm', 'acc']) { const g = P.gen && P.gen[P.eq[sl]]; const rw = g && runewordOf(g); if (rw && rw.seq.every((r, i) => seq[i] === r)) return rw.seq.length; }
  return 0;
}
BOSS.wardenchief = Object.assign({}, BOSS.giant, {
  phases: [{ hp: 0.66, say: '수호자장: 사슬은… 놓지 않는다…! 아직… 겨울이…!' }, { hp: 0.33, say: '수호자장: 오린…! 어디 있느냐… 글자를… 전했느냐…!' }],
  gap: 1.2,
  pats: () => ['sentence'],
  async sentence(m) {
    const ids = Object.keys(CHIEF_RUNE), n = 3 + (m.phase || 0), seq = [];
    for (let i = 0; i < n; i++) seq.push(ids[rndi(0, 2)]);
    if (Math.random() < 0.35) { const rw = RUNEWORDS[rndi(0, RUNEWORDS.length - 1)]; rw.seq.forEach((r, i) => { if (i < n) seq[i] = r; }); } // sometimes he speaks a real rune word
    const known = chiefKnown(seq);
    m.runeSeq = seq; m.runeIdx = -1; Snd.sfx('learn');
    if (known) floatW(m.x + m.w / 2, m.y - 60, '아는 문장!', '#ffe070', 24, 1);
    if (!await bwA(m, 1.0)) return;
    for (let i = 0; i < seq.length; i++) {
      m.runeIdx = i; const weak = i < known ? 0.6 : 1;
      if (!await this['r_' + seq[i]](m, weak)) { m.runeSeq = null; return; }
    }
    m.runeSeq = null; await bwA(m, 0.6);
  },
  async r_rune_hwa(m, k) { // embers fall around the hero
    Snd.sfx('fire');
    for (let i = 0; i < 6; i++) { icicle(clamp(heroCX() + rnd(-180, 180), World.arena[0] + 20, World.arena[1] - 20), m, 0.7, 1.1 * k, 'firedrop'); if (!await bwA(m, 0.12)) return false; }
    return bwA(m, 0.9);
  },
  async r_rune_hoe(m, k) { // the chain drags the hero in, then a slam in front
    const h = World.hero, dir = Math.sign(m.x + m.w / 2 - heroCX()) || 1;
    Snd.sfx('quake'); h.vx = dir * 520; h.vy = -160;
    for (let j = 0; j < 12; j++) emit(heroCX() + (m.x + m.w / 2 - heroCX()) * j / 12, h.y + 30, 1, { cols: ['#9a90aa', '#6e6284'], smin: 5, smax: 20, size: 4, lmax: 0.3, layer: 1 });
    if (!await bwA(m, 0.35)) return false;
    const fy = m.y + m.h, x = m.x + m.w / 2 + m.face * (m.w / 2 + 60);
    warn(x - 90, fy - 70, 180, 70, 0.7, () => { if (!m.alive) return; Snd.sfx('quake'); shake(8); haz({ x: x - 90, y: fy - 70, w: 180, h: 70, life: 0.2, atk: m.d.atk, pw: 1.6 * k, kind: 'phys', draw: 'smash' }); shockwave(x, fy, -1, m, 1.0 * k, 280); shockwave(x, fy, 1, m, 1.0 * k, 280); });
    return bwA(m, 1.4);
  },
  async r_rune_myeong(m, k) { // three columns of light
    const fy = World.arenaFloor, xs = [heroCX(), heroCX() - 130, heroCX() + 130].map(x => clamp(x, World.arena[0] + 30, World.arena[1] - 30));
    for (const x of xs) warn(x - 26, fy - 300, 52, 300, 0.9, () => { if (!m.alive) return; Snd.sfx('ult'); haz({ x: x - 26, y: fy - 300, w: 52, h: 300, life: 0.35, atk: m.d.atk, pw: 1.3 * k, kind: 'mag', fx: o => { for (let i = 0; i < 3; i++) emit(x + rnd(-20, 20), fy - rnd(0, 290), 1, { cols: ['#fffaf0', '#ffe070'], smin: 10, smax: 60, size: 6, lmax: 0.3, grav: -200, layer: 1 }); } }); }, { kind: 'col' });
    return bwA(m, 1.5);
  },
});
{ // the sentence above his head
  const fd = fxDraw;
  fxDraw = function (cx, cy, back) {
    fd(cx, cy, back); if (back) return;
    for (const m of World.mons) {
      if (!m.alive || !m.runeSeq) continue;
      const n = m.runeSeq.length, x0 = Math.round(m.x + m.w / 2 - cx - n * 18), y = Math.max(72, Math.round(m.y - cy - 44));
      m.runeSeq.forEach((r, i) => { const [g, c] = CHIEF_RUNE[r], on = i === m.runeIdx, x = x0 + i * 36; pxRect(x, y, 32, 32, UI.ink); pxRect(x + 2, y + 2, 28, 28, on ? c : i < m.runeIdx ? '#342a48' : '#1e1830'); txt(g, x + 16, y + 4, on ? UI.ink : i < m.runeIdx ? '#4e4264' : c, 20, 'center', false); });
    }
  };
}
async function chiefScene() {
  const f = P.flags, h = World.hero;
  const orin = { type: 'npc', id: 'orinT', look: 'carver', name: '룬새김꾼 오린', x: h.x - 60, y: h.y + h.h, face: 1, t: 0, vx: 0 };
  World.ents.push(orin);
  await say('룬새김꾼 오린', '…스승님. 오린입니다. 글자를… 전하며 살았습니다.');
  await say('', '석상의 가슴에서 룬이 깨어난다. 그러나 빛이 이상하다. 사슬을 타고 올라온 오십 년의 냉기가 돌 속까지 스며 있다.');
  await say('사슬을 쥔 수호자장', '…겨울이… 아직… 놓으면… 안 된다…!');
  await say('이그니', '심장의 냉기에 먹혔어! 리안, 가슴의 룬을 봐. 빛나는 순서대로 공격이 와!');
  await say('룬새김꾼 오린', '스승님은 늘 문장으로 싸우셨네. 화는 하늘, 회는 사슬, 명은 빛기둥. 자네가 끼운 문장과 같으면… 몸이 먼저 알아들을 걸세!');
  World.ents = World.ents.filter(e => e !== orin);
  const r = await battle(['wardenchief'], { x: 24 * TS, arena: [4 * TS, 44 * TS], music: 'boss', canLose: 1 });
  World.ents.push(orin);
  if (r !== 'win') { World.ents = World.ents.filter(e => e !== orin); return; }
  f.chiefDone = 1;
  await say('', '돌이 갈라지며 냉기가 빠져나간다. 사슬이 바닥으로 미끄러져 떨어진다.');
  await say('사슬을 쥔 수호자장', '……오린. 컸구나.');
  await say('룬새김꾼 오린', '도망쳤습니다, 스승님. 그 밤에, 혼자서….');
  await say('사슬을 쥔 수호자장', '아니다. 살아서 글자를 전하라 했지. 너는 그걸 했다. …세린은?');
  await say(R_(), '시린… 세린은 성채에서 문을 지키다가, 심장과 함께 잠들었어요. 이름은 비석에 다시 새겨졌어요.');
  await say('사슬을 쥔 수호자장', '그런가. 그 아이도 끝까지 문지기였구나. …이제 쉬어도 되겠군.');
  Snd.sfx('learn'); flash('#ffe070', 0.6);
  await narrate([
    '그날, 북쪽 탑 꼭대기에서 오십 년 묶여 있던 사슬이 풀렸다.',
    '수호자장은 돌가루가 되어 바람에 흩어졌고, 오린은 그 자리에 작은 화로를 하나 놓았다.',
    '화로 옆 돌에는 여섯 개의 이름이 새겨졌다. 하겐, 이르마, 브렌, 솔베, 수호자장, 그리고 세린.',
  ]);
  await give('chain_a'); gainExpW(2000);
  toast('새 맹세 「이름을 새기는 손」 — 메뉴 특성 → 맹세', '#ffe070');
  await say('룬새김꾼 오린', '고맙네, 리안. 이제야 나도… 이 손을 펼 수 있겠어. 하르벤에 돌아가면, 아이들한테 수호자 이야기를 처음부터 다 해 줘야겠네.');
  World.ents = World.ents.filter(e => e !== orin);
}
// Orin after the ending: "the heart sleeps; come with me"
wrapTalk('village', '④', async () => {
  const f = P.flags; if (isKael() || !f.ending || !f.towerOrin || f.chiefTold) return false;
  await say('룬새김꾼 오린', '심장이 잠들었다지. …그렇다면 스승님도 사슬을 놓으실 수 있겠지.');
  await say('룬새김꾼 오린', '리안, 약속대로 같이 가 주게. 탑 꼭대기에서 기다리겠네. 늙은 다리지만, 이번엔 도망치지 않을 걸세.');
  f.chiefTold = 1; toast('「재의 룬 · 3막」 — 다섯 사슬의 탑 꼭대기로');
});
{
  const ql = questList;
  questList = function () {
    const q = ql(); const f = P.flags; if (isKael() || !f.chiefTold) return q;
    q.push(['재의 룬 · 3막', f.chiefDone ? '완료' : '「다섯 사슬의 탑」 꼭대기에서 오린과 함께 수호자장의 사슬을 풀자.', !!f.chiefDone]);
    return q;
  };
}
// polish: the chief read as a red skull, not a statue; the pale stone ramp (no new art)
ENEMIES.wardenchief.sp = Object.assign({}, ENEMIES.wardenchief.sp, { mode: 'pale' });
