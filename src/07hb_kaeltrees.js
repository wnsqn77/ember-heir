// ===================== Kael's four trees (2026-12-27 user: 「카엘 스킬트리 리안처럼 만들껀데」 → 서리창·빙결·서리 걸음·얼음 갑옷) =====================
// Kael used to have one tree of ten skills. Now, like Rian: a first page ('K') and four open branches, each with an attribute of its own.
//   KL 서리창 (지능) far, piercing · KF 빙결 (정신) freeze and break · KS 서리 걸음 (힘) in, cut, out · KG 얼음 갑옷 (인내) hold and give back
// The ten old skills keep their ids, ranks and numbers (saves stay good); they only moved to a branch. Drawn with the ice pictures there are; their own are asked for in REQ-ART-139~142.
const KTREES = ['KL', 'KF', 'KS', 'KG'], isIceTree = t => t === 'K' || KTREES.includes(t);
Object.assign(BRANCH_NAME, { KL: '서리창', KF: '빙결', KS: '서리 걸음', KG: '얼음 갑옷' });
Object.assign(TREE_TITLE, { K: '얼음술 기초', KL: '서리창', KF: '빙결', KS: '서리 걸음', KG: '얼음 갑옷' });
Object.assign(TREE_ATTR, { KL: 'int', KF: 'spi', KS: 'str', KG: 'end' });
const KATTR = { int: 'KL', spi: 'KF', str: 'KS', end: 'KG' }, attrTree = k => (isKael() ? KATTR[k] : ATTR[k].tree); // which branch an attribute feeds, for the hero in hand
const kMove = (id, tree, x, y, o = {}) => { const s = SKILLS[id]; delete s.req; Object.assign(s, { tree, x, y }, o); };
kMove('icebolt', 'K', 2, 0); kMove('frostmind', 'K', 1, 1);
kMove('shards', 'KL', 1, 0); kMove('glacier', 'KF', 1, 1, { req: [['frostfield', 1]] }); kMove('permafrost', 'KF', 3, 0, { tier: 0 }); kMove('shatter', 'KF', 3, 1, { tier: 0, req: [['permafrost', 1]] }); kMove('absolutezero', 'KF', 2, 3, { req: [['glacier', 3]] });
kMove('frostblink', 'KS', 1, 0); kMove('snowleap', 'KS', 3, 0); kMove('frostarmor', 'KG', 1, 0);
const kpct = (id, r) => pct(SKILLS[id].pw(r));
Object.assign(SKILLS, {
  // ----- K: the first page -----
  coldpool: { name: '냉기 모으기', tree: 'K', x: 3, y: 1, max: 3, icon: 'frostmind', col: '#9ad8ff',
    pass: r => ({ heatGain: 0.2 * r }), desc: r => `냉기가 ${20 * r}% 더 빨리 찬다` },
  iceheart: { name: '얼음 심장', tree: 'K', x: 1, y: 2, max: 3, icon: 'heart', col: '#c4e8ff', req: [['frostmind', 1]],
    pass: r => ({ absorb: [0, 0.02, 0.035, 0.05][r] }), desc: r => `적에게 준 피해의 ${[0, 2, 3.5, 5][r]}%만큼 HP를 회복한다` },
  crackice: { name: '갈라진 틈', tree: 'K', x: 3, y: 2, max: 3, icon: 'shards', col: '#82b6e2', req: [['coldpool', 1]],
    pass: r => ({ pierce: 0.12 * r }), desc: r => `적 방어력의 ${12 * r}%를 무시한다` },
  // ----- KL 서리창 -----
  longeye: { name: '먼 눈', tree: 'KL', x: 3, y: 0, max: 3, icon: 'eye', col: '#9ad8ff',
    pass: r => ({ farDmg: 0.07 * r }), desc: r => `5칸보다 멀리 있는 적에게 주는 피해 +${7 * r}%` },
  frostlance: { name: '서리창', tree: 'KL', x: 1, y: 1, max: 5, act: 1, icon: 'icebolt', col: '#c4e8ff', heat: 4, req: [['shards', 1]],
    mp: r => 11 + r, cd: r => 4, pw: r => 2.4 + 0.35 * (r - 1),
    desc: r => `커다란 얼음 창을 던진다 (위력 ${kpct('frostlance', r)}). 줄지어 선 적을 모두 꿰뚫고 벽에 닿을 때까지 날아간다`, cast: r => A.frostlance(r) },
  frostmark: { name: '서리 표식', tree: 'KL', x: 3, y: 1, max: 3, icon: 'eye', col: '#82b6e2', req: [['longeye', 1]],
    pass: r => ({ iceMark: 0.03 * r }), desc: r => `같은 적을 얼음으로 이어 맞힐 때마다 피해 +${3 * r}%, 다섯 번까지 쌓인다. 3초 동안 못 맞히면 사라진다` },
  iciclerain: { name: '고드름 비', tree: 'KL', x: 1, y: 2, max: 5, act: 1, icon: 'shards', col: '#9ad8ff', heat: 1, tier: 2, req: [['frostlance', 2]],
    mp: r => 16 + r, cd: r => 9, pw: r => 0.75 + 0.1 * (r - 1),
    desc: r => `앞쪽 적의 머리 위에서 고드름 8개가 차례로 떨어진다 (각 위력 ${kpct('iciclerain', r)})`, cast: r => A.iciclerain(r) },
  splinter: { name: '갈라지는 창', tree: 'KL', x: 3, y: 2, max: 3, icon: 'shards', col: '#c4e8ff', tier: 2,
    pass: r => ({ splinter: r }), desc: r => `서리창이 적을 맞힐 때마다 얼음 조각 ${r + 1}개가 뒤로 튄다 (각 위력 40%)` },
  winterspear: { name: '겨울의 창', tree: 'KL', x: 2, y: 3, max: 1, act: 1, ult: 1, icon: 'absolutezero', col: '#fffaf0', heat: 0, tier: 2, req: [['frostlance', 3]],
    mp: r => 30, cd: r => 3, pw: r => 1.8, desc: r => '[궁극기 · 냉기 100 소모] 거대한 창 세 자루가 위, 가운데, 아래로 잇달아 화면을 가로지른다 (각 위력 180%)', cast: r => A.winterspear(r) },
  // ----- KF 빙결 -----
  frostfield: { name: '서리 바닥', tree: 'KF', x: 1, y: 0, max: 5, act: 1, icon: 'permafrost', col: '#82b6e2', heat: 1,
    mp: r => 9 + r, cd: r => 9, pw: r => 0.35 + 0.05 * (r - 1),
    desc: r => `앞쪽 바닥을 6초 동안 얼린다 (0.5초마다 위력 ${kpct('frostfield', r)}). 밟은 적은 때때로 0.7초 얼어붙는다`, cast: r => A.frostfield(r) },
  avalanche: { name: '눈사태', tree: 'KF', x: 1, y: 2, max: 5, act: 1, icon: 'glacier', col: '#fffaf0', heat: 5, tier: 2, req: [['glacier', 2]],
    mp: r => 17 + r, cd: r => 8, pw: r => 2.6 + 0.35 * (r - 1),
    desc: r => `눈더미가 땅을 타고 굴러가 적을 쓸어 간다 (위력 ${kpct('avalanche', r)}), 보스가 아니면 1초 얼린다`, cast: r => A.avalanche(r) },
  contagion: { name: '번지는 서리', tree: 'KF', x: 3, y: 2, max: 3, icon: 'shatter', col: '#9ad8ff', tier: 2,
    pass: r => ({ contagion: r }), desc: r => `얼어붙은 적을 쓰러뜨리면 둘레 4칸의 적이 ${(0.5 + 0.3 * r).toFixed(1)}초 얼어붙는다` },
  // ----- KS 서리 걸음 -----
  iceglide: { name: '얼음 활주', tree: 'KS', x: 1, y: 1, max: 5, act: 1, icon: 'sword', col: '#c4e8ff', heat: 3, req: [['frostblink', 1]],
    mp: r => 9 + r, cd: r => 5, pw: r => 1.7 + 0.25 * (r - 1),
    desc: r => `얼음을 타고 5칸 미끄러지며 지나친 적을 모두 벤다 (공격+마력, 위력 ${kpct('iceglide', r)}). 미끄러지는 동안 맞지 않는다`, cast: r => A.iceglide(r) },
  coldstep: { name: '시린 발걸음', tree: 'KS', x: 3, y: 1, max: 3, icon: 'boot', col: '#9ad8ff', req: [['snowleap', 1]],
    pass: r => ({ coldstep: 0.07 * r }), desc: r => `구르기, 서리 걸음, 얼음 활주를 쓴 뒤 3초 동안 주는 피해 +${7 * r}%` },
  frostdance: { name: '서리 칼춤', tree: 'KS', x: 1, y: 2, max: 5, act: 1, icon: 'sword', col: '#fffaf0', heat: 2, tier: 2, req: [['iceglide', 2]],
    mp: r => 14 + r, cd: r => 7, pw: r => 0.8 + 0.1 * (r - 1),
    desc: r => `몸을 돌리며 앞뒤로 네 번 벤다 (공격+마력, 각 위력 ${kpct('frostdance', r)}). 마지막 베기는 0.8초 얼린다`, cast: r => A.frostdance(r) },
  coldchase: { name: '뒤쫓는 추위', tree: 'KS', x: 3, y: 2, max: 3, icon: 'up', col: '#82b6e2', tier: 2,
    pass: r => ({ coldchase: 0.6 * r }), desc: r => `적을 쓰러뜨리면 서리 걸음과 얼음 활주의 대기 시간이 ${(0.6 * r).toFixed(1)}초 줄어든다` },
  whiteout: { name: '하얀 폭풍', tree: 'KS', x: 2, y: 3, max: 1, act: 1, ult: 1, icon: 'absolutezero', col: '#c4e8ff', heat: 0, tier: 2, req: [['iceglide', 3]],
    mp: r => 30, cd: r => 3, pw: r => 0.28, desc: r => '[궁극기 · 냉기 100 소모] 5초 동안 눈보라가 몸을 감싸고 따라다니며 둘레의 적을 스무 번 벤다 (공격+마력, 각 위력 28%)', cast: r => A.whiteout(r) },
  // ----- KG 얼음 갑옷 -----
  frostskin: { name: '언 살갗', tree: 'KG', x: 3, y: 0, max: 3, icon: 'shield', col: '#c4e8ff',
    pass: r => ({ defPct: 0.1 * r, hpPct: 0.06 * r }), desc: r => `방어력 +${10 * r}%, 최대 HP +${6 * r}%` },
  icemirror: { name: '얼음 거울', tree: 'KG', x: 1, y: 1, max: 5, act: 1, icon: 'shield', col: '#fffaf0', heat: 0, req: [['frostarmor', 1]],
    mp: r => 8 + r, cd: r => 8, pw: r => 2.6 + 0.4 * (r - 1),
    desc: r => `0.9초 동안 거울을 든다. 그 사이에 맞으면 피해를 받지 않고 둘레에 되돌려 준다 (위력 ${kpct('icemirror', r)})`, cast: r => A.icemirror(r) },
  frostthorn: { name: '서리 가시', tree: 'KG', x: 3, y: 1, max: 3, icon: 'spikes', col: '#82b6e2', req: [['frostskin', 1]],
    pass: r => ({ thorn: 0.2 * r }), desc: r => `맞으면 ${20 * r}% 확률로 몸에서 얼음 가시가 돋는다 (위력 120%)` },
  icewall: { name: '얼음벽', tree: 'KG', x: 1, y: 2, max: 3, act: 1, icon: 'glacier', col: '#c4e8ff', heat: 3, tier: 2, req: [['icemirror', 2]],
    mp: r => 14 + r, cd: r => 14, pw: r => 1.6 + 0.3 * (r - 1),
    desc: r => `앞에 얼음벽을 ${4 + r}초 세운다. 보스가 아닌 적과 날아오는 것을 막고, 사라질 때 깨지며 터진다 (위력 ${kpct('icewall', r)})`, cast: r => A.icewall(r) },
  deepwinter: { name: '깊은 겨울', tree: 'KG', x: 3, y: 2, max: 3, icon: 'obsidian', col: '#4a7eb6', tier: 2,
    pass: r => ({ dmgRed: 0.04 * r, lowGuard: 0.08 * r }), desc: r => `받는 피해 -${4 * r}%. HP가 30% 이하일 때는 ${8 * r}% 더 줄어든다` },
  frostkeep: { name: '서리 성채', tree: 'KG', x: 2, y: 3, max: 1, act: 1, ult: 1, icon: 'frostarmor', col: '#fffaf0', heat: 0, tier: 2, req: [['icemirror', 3]],
    mp: r => 30, cd: r => 3, pw: r => 0.9, desc: r => '[궁극기 · 냉기 100 소모] 6초 동안 받는 피해 -60%, 1초마다 둘레로 서리 물결이 퍼진다 (각 위력 90%)', cast: r => A.frostkeep(r) },
});
{ // colours, and pictures for the slots: shapes that are there already, in ice colours, until REQ-ART-139 comes
  const C = ['#fffaf0', '#c4e8ff', '#82b6e2', '#4a7eb6'], D = ['#fffaf0', '#82b6e2', '#4a7eb6', '#2e5284'], SHAPE = { coldpool: 'surge', iceheart: 'absorb', crackice: 'meteor', longeye: 'focus', frostlance: 'holyfire', frostmark: 'hotspot', iciclerain: 'w_lava', splinter: 'amp', winterspear: 'firebolt', frostfield: 'w_ignar', avalanche: 'fireball', contagion: 'purify', iceglide: 'w_dragoncut', coldstep: 'w_wing', frostdance: 'dance', coldchase: 'feather', whiteout: 'storm', frostskin: 'scales', icemirror: 'counter', frostthorn: 'overload', icewall: 'release', deepwinter: 'ashguard', frostkeep: 'flamewall' };
  for (const id in SHAPE) SFXID[id] = { c: SKILLS[id].act ? C : D, shape: '' };
  const si = skillIcon, made = {};
  skillIcon = function (id) { if (!SHAPE[id]) return si.apply(this, arguments); if (made[id]) return made[id]; const im = iconFrom(SKILL_ICON[SHAPE[id]], SHAPE[id] === 'focus' ? ['#1e1830', '#fffaf0', '#c4e8ff', '#82b6e2'] : SKILLS[id].act ? C : D), c = mk(17, 17); c.getContext('2d').drawImage(im, (17 - im.width) >> 1, (17 - im.height) >> 1); return made[id] = c; };
}
// ---- drawings: only pictures the game has ----
HITDRAW.klance = (o, x, y) => { const a = Math.atan2(o.vy, o.vx), s = o.big ? 5 : 3; ctx.save(); ctx.translate(R2(x), R2(y)); ctx.rotate(a); drawAnim('fx_s_icebolt', Math.floor(o.t * 12) % 4, o.big ? -30 : -14, 6 * s, { scale: s }); ctx.restore(); };
HITDRAW.kicicle = (o, x, y) => { const im = IMG.fx_m_ice_shard; if (im) { ctx.save(); ctx.translate(R2(x), R2(y)); ctx.scale(1, -1); ctx.drawImage(im, -10, -30, 20, 60); ctx.restore(); } };
HITDRAW.kfield = (o, x, y) => { if (o.life - o.t < 1 && Math.floor(o.t * 8) % 2) return; for (let i = -1; i <= 0; i++) gfx('fx_m_frostfloor', x + i * 110 + 55, y + o.h / 2 + 2, 2, 0.5, 1); };
HITDRAW.ksnow = (o, x, y) => { gfx('fx_m_snowball', x, y + o.h / 2 + 4 - (Math.floor(o.t * 12) % 2) * 2, 2.5, 0.5, 1, o.vx < 0); gfx('fx_m_snowball', x - Math.sign(o.vx) * 46, y + o.h / 2 + 4 - (Math.floor(o.t * 12 + 1) % 2) * 2, 1.5, 0.5, 1, o.vx < 0); };
HITDRAW.kwall = (o, x, y) => { const k = Math.min(1, o.t / 0.12), left = o.life - o.t; if (left < 0.8 && Math.floor(o.t * 10) % 2) return; for (const [dx, s] of [[-14, 1], [14, 1], [0, 1.5]]) { const im = IMG.fx_m_spike_ice; if (!im) return; const w = im.width * s, h = im.height * s; ctx.drawImage(im, 0, 0, im.width, Math.ceil(im.height * k), R2(x + dx - w / 2), R2(y + o.h / 2 - h * k), w, h * k); } };
HIT_BACK.kfield = 1;
const iceDust = (x, y, n, v = 160, up) => emit(x, y, n, { cols: ICE, ang: up ? -Math.PI / 2 : undefined, spread: up ? 0.7 : undefined, smin: 40, smax: v, size: 4, lmax: 0.45, layer: 1 });
Object.assign(A, {
  frostlance(r) {
    const h = World.hero; Snd.sfx('ishot'); Snd.sfx('ice'); const x = heroCX() + h.face * 16, y = h.y + 26, [vx, vy] = aimAssist(x, y, h.face, 760), sp = stats().p.splinter || 0, tr = CUR_TREE;
    addHit({ x, y, w: 54, h: 20, vx, vy, life: 0.95, pw: SKILLS.frostlance.pw(r), el: 'ice', pierce: 99, wall: 1, heat: 3, kb: 110, draw: 'klance', light: 60, fxid: 'frostlance', fx: o => { if (Math.random() < 0.6) emit(o.x - Math.sign(o.vx) * 20, o.y + rnd(-6, 6), 1, { cols: ICE, smin: 5, smax: 40, lmax: 0.35, size: 3, grav: 40, layer: 0 }); },
      onHit: (o, m) => { if (!sp) return; for (let i = 0; i <= sp; i++) { const a = (i - sp / 2) * 0.35; addHit({ x: m.x + m.w / 2, y: o.y, w: 14, h: 12, vx: Math.cos(a) * 460 * Math.sign(o.vx), vy: Math.sin(a) * 460, life: 0.4, pw: 0.4, el: 'ice', pierce: 0, wall: 1, heat: 0.5, tree: tr, draw: 'icebolt' }).hitSet.set(m, 0); } },
      onEnd: o => { iceDust(o.x, o.y, 14, 200); Snd.sfx('ishot'); } });
  },
  iciclerain(r) {
    const h = World.hero, m = nearMon(420, true), cx = m ? m.x + m.w / 2 : heroCX() + h.face * 190, fy = floorY(cx, m ? m.y + m.h - 10 : h.y + 32); Snd.sfx('ice'); fxMark('rune', cx, fy - 2, 0.4, { id: 'iciclerain', w: 170 });
    for (let i = 0; i < 8; i++) { const x = cx + [0, -52, 40, -24, 66, 16, -70, 0][i]; addHit({ x, y: fy - 250, w: 22, h: 54, vy: 620, delay: 0.25 + i * 0.1, life: 0.37, pw: SKILLS.iciclerain.pw(r), el: 'ice', pierce: 99, heat: 1, kb: 20, draw: 'kicicle', onEnd: o => { iceDust(o.x, fy - 4, 7, 150, 1); if (i % 2 === 0) Snd.sfx('ishot'); } }); }
  },
  winterspear() {
    const h = World.hero, y = h.y + 30; flash('#c4e8ff', 0.4);
    [0, -56, 40].forEach((dy, i) => setTimeoutW(i * 0.22, () => { Snd.sfx('ice'); shake(5); const f = World.hero.face; addHit({ x: heroCX() - f * 40, y: Math.min(y + dy, h.y + 56), w: 120, h: 58, vx: f * 1300, life: 0.85, pw: SKILLS.winterspear.pw(1), el: 'ice', pierce: 99, heat: 0, kb: 200, frz: 0.8, draw: 'klance', big: 1, light: 120, fx: o => emit(o.x - f * 40, o.y + rnd(-18, 18), 1, { cols: ICE, smin: 5, smax: 50, lmax: 0.5, size: 5, layer: 0 }) }); }));
  },
  frostfield(r) {
    const h = World.hero, x = heroCX() + h.face * 120, fy = floorY(x, h.y + 32); Snd.sfx('ice'); iceDust(x, fy - 4, 20, 150, 1);
    addHit({ x, y: fy - 16, w: 220, h: 36, life: 6, tick: 0.5, pw: SKILLS.frostfield.pw(r), el: 'ice', pierce: 9999, heat: 1, frz: 0.7, frzCh: 0.22, draw: 'kfield', light: 60, fx: o => { if (Math.random() < 0.15) emit(o.x + rnd(-100, 100), o.y + 14, 1, { cols: ICE, ang: -Math.PI / 2, spread: 0.2, smin: 10, smax: 40, lmax: 0.6, size: 2, layer: 0 }); } });
  },
  avalanche(r) {
    const h = World.hero, f = h.face; Snd.sfx('quake'); Snd.sfx('ice'); shake(4);
    addHit({ x: heroCX() + f * 40, y: h.y + h.h - 40, w: 96, h: 80, vx: f * 420, life: 1.0, pw: SKILLS.avalanche.pw(r), el: 'ice', pierce: 99, heat: 5, kb: 260, frz: 1, draw: 'ksnow', fx: (o, dt) => { const gy = floorY(o.x, o.y); if (Math.abs(gy - (o.y + 40)) < 40) o.y = gy - 40; else if (gy > o.y + 40) o.y += 420 * dt; if (solidT(Math.floor((o.x + f * 30) / TS), Math.floor((o.y + 10) / TS))) endHit(o); emit(o.x + rnd(-40, 40), o.y + 36, 2, { cols: ['#fffaf0', '#c4e8ff', '#d4cede'], ang: -Math.PI / 2, spread: 0.8, smin: 30, smax: 150, grav: 300, size: 5, lmax: 0.5, layer: 1 }); }, onEnd: o => iceDust(o.x, o.y + 20, 24, 220, 1) });
  },
  iceglide(r) {
    const h = World.hero, x0 = heroCX(); Snd.sfx('dash'); Snd.sfx('slash'); heroGhost('#82b6e2', 0.3); h.dash = { t: 0, dur: 0.22, dir: h.face, sp: 730 }; h.inv = Math.max(h.inv, 0.35); h.stepT = gameTime + 3;
    const hit = addHit({ x: x0, y: h.y + 32, w: 60, h: 62, life: 0.26, pw: SKILLS.iceglide.pw(r), kind: 'hyb', el: 'ice', pierce: 99, heat: 3, kb: 60, draw: 'none', light: 60, fx: o => { o.x = heroCX(); o.y = World.hero.y + 32; emit(o.x, World.hero.y + 62, 2, { cols: ICE, ang: -Math.PI / 2, spread: 0.5, smin: 20, smax: 90, lmax: 0.4, size: 3, layer: 0 }); } });
    hit.onEnd = () => fxMark('ring', heroCX(), World.hero.y + 34, 0.2, { id: 'iceglide', r0: 12, r1: 48, th: 4, ci: 1 });
  },
  frostdance(r) {
    const h = World.hero; for (let k = 0; k < 4; k++) setTimeoutW(k * 0.11, () => { const w = World.hero, d = k % 2 ? -w.face : w.face, last = k === 3; Snd.sfx('slash'); heroGhost('#c4e8ff', 0.16); addHit({ x: heroCX() + (last ? 0 : d * 44), y: w.y + 32, w: last ? 190 : 116, h: 72, life: 0.1, pw: SKILLS.frostdance.pw(r), kind: 'hyb', el: 'ice', pierce: 99, heat: 2, kb: last ? 180 : 20, frz: last ? 0.8 : 0, draw: 'crescent', dir: d, fxid: 'frostdance', light: 50 }); if (last) fxMark('ring', heroCX(), w.y + 34, 0.25, { id: 'frostdance', r0: 20, r1: 96, th: 6, ci: 1 }); });
    h.inv = Math.max(h.inv, 0.2);
  },
  whiteout() {
    const h = World.hero; Snd.sfx('wind'); Snd.sfx('ice'); flash('#c4e8ff', 0.4); h.whiteT = gameTime + 5;
    addHit({ x: heroCX(), y: h.y + 32, w: 230, h: 130, life: 5, tick: 0.25, pw: SKILLS.whiteout.pw(1), kind: 'hyb', el: 'ice', pierce: 9999, heat: 0, kb: 10, draw: 'none', light: 120, fx: o => { const w = World.hero; if (!w || w.dead) return endHit(o); o.x = heroCX(); o.y = w.y + 32; for (let i = 0; i < 3; i++) { const a = o.t * 9 + i * 2.1, q = 60 + (i * 23 + o.t * 40) % 56; emit(o.x + Math.cos(a) * q, o.y + Math.sin(a) * q * 0.5, 1, { cols: ICE, ang: a + Math.PI / 2, spread: 0.2, smin: 120, smax: 240, grav: 0, lmax: 0.3, size: 4, layer: i % 2 }); } } });
  },
  icemirror() { const h = World.hero; Snd.sfx('ice'); h.buffs.mirror = { t: 0.9 }; h.vx = 0; fxMark('ring', heroCX(), h.y + 34, 0.3, { id: 'icemirror', r0: 54, r1: 40, th: 6, ci: 1 }); },
  icewall(r) {
    const h = World.hero, f = h.face, x = heroCX() + f * 62, fy = floorY(x, h.y + 32), pw = SKILLS.icewall.pw(r), tr = CUR_TREE; if (Math.abs(fy - h.y - h.h) > 40 || solidT(Math.floor(x / TS), Math.floor((fy - 40) / TS))) { floatW(heroCX(), h.y - 14, '세울 자리가 없다', '#9ad8ff', 16); h.cd.icewall = 0.4; P.mp += SKILLS.icewall.mp(r); return; }
    Snd.sfx('quake'); Snd.sfx('ice'); shake(3); iceDust(x, fy - 4, 22, 220, 1);
    addHit({ x, y: fy - 60, w: 44, h: 120, life: 4 + r, noDmg: 1, pierce: 99, draw: 'kwall', light: 50, fx: o => {
      const L = o.x - 26, R = o.x + 26; for (const m of World.mons) if (m.alive && !m.boss && !m.hidden && m.x + m.w > L && m.x < R && m.y + m.h > o.y - 60 && m.y < o.y + 60) { const right = m.x + m.w / 2 > o.x; m.x = right ? R : L - m.w; m.vx = 0; }
      for (const q of World.haz) if (!q.dead && Math.abs(q.vx) > 30 && q.x + q.w > L + 6 && q.x < R - 6 && q.y + q.h > o.y - 60 && q.y < o.y + 60) { q.dead = 1; shatter(q); Snd.sfx('ishot'); }
    }, onEnd: o => { Snd.sfx('shatter'); shake(4); iceDust(o.x, o.y, 34, 280); addHit({ x: o.x, y: o.y, w: 190, h: 130, life: 0.1, pw, el: 'ice', pierce: 99, heat: 3, kb: 220, frz: 0.8, tree: tr, draw: 'none' }); } });
  },
  frostkeep() {
    const h = World.hero; Snd.sfx('buff'); Snd.sfx('ice'); shake(5); flash('#c4e8ff', 0.4); h.buffs.wall = { t: 6, ice: 1, keep: 1, red: 0.6, tickT: 0, tick: (b, dt) => { b.tickT -= dt; if (b.tickT > 0) return; b.tickT = 1; const w = World.hero; Snd.sfx('ice'); fxMark('ring', heroCX(), w.y + 34, 0.4, { id: 'frostkeep', r0: 30, r1: 150, th: 8, ci: 1 }); for (const d of [-1, 1]) fxMark('icespike', heroCX() + d * 70, floorY(heroCX() + d * 70, w.y + 32), 0.5, { s: 0.9 }); addHit({ x: heroCX(), y: w.y + 32, w: 290, h: 110, life: 0.1, pw: SKILLS.frostkeep.pw(1), el: 'ice', pierce: 99, heat: 0, kb: 160, frz: 0.5, frzCh: 0.4, tree: 'KG' }); } };
  },
});
// ---- the passives ----
{
  const im = iceDmgMul;
  iceDmgMul = function (m, o, p) {
    let k = im.apply(this, arguments); if (!isKael() || o.fixed) return k; const h = World.hero;
    if (p.farDmg && Math.abs(m.x + m.w / 2 - heroCX()) > 5 * TS) k *= 1 + p.farDmg;
    if (p.coldstep && (h.stepT || 0) > gameTime) k *= 1 + p.coldstep;
    if (p.iceMark && o.el === 'ice') { if ((m.markT || 0) < gameTime) m.markN = 0; k *= 1 + p.iceMark * (m.markN || 0); m.markN = Math.min(5, (m.markN || 0) + 1); m.markT = gameTime + 3; }
    return k;
  };
  const dg = dmgMon;
  dmgMon = function (m, o) {
    const frozen = m && m.alive && isFrozen(m), was = m && m.alive, r = dg.apply(this, arguments); if (!was || m.alive || !isKael()) return r; const p = stats().p, h = World.hero;
    if (frozen && p.contagion) { fxMark('ring', m.x + m.w / 2, m.y + m.h / 2, 0.3, { id: 'contagion', r0: 16, r1: 120, th: 4, ci: 1 }); for (const q of World.mons) if (q !== m && q.alive && !q.hidden && Math.hypot(q.x + q.w / 2 - m.x - m.w / 2, q.y + q.h / 2 - m.y - m.h / 2) < 4 * TS) freezeMon(q, 0.5 + 0.3 * p.contagion); }
    if (p.coldchase) for (const id of ['frostblink', 'iceglide']) if (h.cd[id] > 0) h.cd[id] = Math.max(0, h.cd[id] - p.coldchase);
    return r;
  };
  const hh = hurtHero;
  hurtHero = function (atk, kind, src, o) {
    const h = World.hero, M = h && h.buffs.mirror;
    if (M && !h.dead && !World.busy && h.inv <= 0 && !(h.roll && h.roll.t < ROLL.inv) && !(o && o.pct)) {
      delete h.buffs.mirror; h.inv = 0.6; Snd.sfx('shatter'); shake(5); hitStop(0.06, true); floatW(heroCX(), h.y - 16, '되받아침!', '#c4e8ff', 24, 1); iceDust(heroCX(), h.y + 32, 26, 260); fxMark('ring', heroCX(), h.y + 34, 0.3, { id: 'icemirror', r0: 20, r1: 110, th: 8, ci: 1 });
      addHit({ x: heroCX(), y: h.y + 32, w: 230, h: 110, life: 0.1, pw: SKILLS.icemirror.pw(Math.max(1, skillRank('icemirror'))), el: 'ice', pierce: 99, heat: 8, kb: 240, frz: 1, tree: 'KG' }); return;
    }
    const hp = P.hp, r = hh.apply(this, arguments);
    if (isKael() && h && !h.dead && P.hp < hp) { const c = stats().p.thorn; if (c && Math.random() < c) { Snd.sfx('ishot'); for (const d of [-1, 1]) fxMark('icespike', heroCX() + d * 26, h.y + h.h, 0.4, { s: 0.6 }); addHit({ x: heroCX(), y: h.y + 32, w: 130, h: 80, life: 0.1, pw: 1.2, el: 'ice', pierce: 99, heat: 2, kb: 200, frz: 0.5, frzCh: 0.5, tree: 'KG' }); } }
    return r;
  };
  const hu = heroUpdate; heroUpdate = function (h) { const r = hu.apply(this, arguments); if (h === World.hero && h.roll && isKael()) h.stepT = gameTime + 3; return r; };
  const bs = A.blinkSkill; A.blinkSkill = function (r, ice) { if (ice) World.hero.stepT = gameTime + 3; return bs.apply(this, arguments); };
  const fd = fxDraw; fxDraw = function (cx, cy, back) { fd.apply(this, arguments); const h = World.hero; if (back || !h || h.dead || !h.buffs.mirror) return; if (ASSET_MAN.fx_k_mirror) return; const im = IMG.iceblock; if (!im) return; ctx.globalAlpha = 0.75; ctx.drawImage(im, 0, 0, 32, 64, R2(heroCX() - cx) - 24, R2(h.y - cy) - 10, 48, 84); ctx.globalAlpha = 1; };
}
// ---- points: one branch filled after the first page (chapter 9, when his fire turns to ice), or evenly over all ----
function kaelFill(pick) {
  const L = t => Object.keys(SKILLS).filter(id => SKILLS[id].tree === t).sort((a, b) => SKILLS[a].y - SKILLS[b].y || (SKILLS[b].act || 0) - (SKILLS[a].act || 0)), learn = id => P.sp > 0 && canLearn(id).ok && (learnSkill(id), true);
  learn('icebolt'); if (pick) { for (let k = 0; k < 9; k++) for (const id of L(pick)) learn(id); } for (let more = true; more && P.sp > 0;) { more = false; for (const t of pick ? ['K'] : ['K', ...KTREES]) for (const id of L(t)) if (learn(id)) more = true; }
}
window.tIce = () => ({ SKILLS, KTREES, isIceTree, skillRank, canLearn, attrs, treeMul, makeSkillTree, makeStatus, spawnMon, floorY, tryCast, hurtHero, dmgMon, haz, isFrozen, basicSkill, World, now: () => gameTime }); // tests only
