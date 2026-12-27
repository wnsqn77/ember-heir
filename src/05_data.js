// ===================== GAME DATA =====================
const CLASSES = {
  apprentice: { name: '견습 화염술사', tier: 0, look: 'hero0', growth: { hp: 7, mp: 4, atk: 1.2, mag: 2.4, def: 1.1, res: 1.4, spd: 1, luk: 0.5 }, desc: '불꽃을 막 다루기 시작한 화로지기의 견습생.' },
  inferno: { name: '대마법사', tier: 1, branch: 'A', look: 'heroA1', growth: { hp: 7, mp: 5, atk: 1, mag: 3.4, def: 1, res: 1.5, spd: 1.2, luk: 0.6 }, bonus: { mag: 6, mp: 15 }, next: 'pyrelord',
    desc: '불꽃의 이치를 끝까지 파고든 마법사. 강력한 광역 마법과 화상 피해에 특화된다.', role: '공격 마법 · 화상 · 광역' },
  pyrelord: { name: '원초의 대마법사', tier: 2, branch: 'A', look: 'heroA2', growth: { hp: 8, mp: 6, atk: 1, mag: 4.2, def: 1.2, res: 1.8, spd: 1.3, luk: 0.7 }, bonus: { mag: 14, mp: 30, spd: 4 },
    desc: '태양마저 무너뜨린다는 전설의 경지.' },
  phoenix: { name: '소환사', tier: 1, branch: 'B', look: 'heroB1', growth: { hp: 10, mp: 5, atk: 1, mag: 2.8, def: 1.5, res: 2.4, spd: 1, luk: 0.8 }, bonus: { hp: 30, res: 6 }, next: 'phoenixsage',
    desc: '불의 정령과 계약한 소환사. 불씨 정령과 화염 골렘을 불러 함께 싸운다.', role: '소환 · 지속 피해 · 생존' },
  phoenixsage: { name: '불사조 소환사', tier: 2, branch: 'B', look: 'heroB2', growth: { hp: 12, mp: 6, atk: 1, mag: 3.4, def: 1.8, res: 2.8, spd: 1.1, luk: 0.9 }, bonus: { hp: 60, res: 12, mag: 8 },
    desc: '불사조마저 부르는 경지의 소환사.' },
  blade: { name: '마검사', tier: 1, branch: 'C', look: 'heroC1', growth: { hp: 11, mp: 3, atk: 3, mag: 1.8, def: 2.2, res: 1.3, spd: 1.3, luk: 0.7 }, bonus: { hp: 30, atk: 10, def: 6 }, next: 'dragonknight',
    desc: '검에 마력을 실어 싸우는 마검사. 높은 체력과 방어, 물리와 화염을 섞은 일격.', role: '근접 · 방어 · 반격' },
  dragonknight: { name: '용염 마검사', tier: 2, branch: 'C', look: 'heroC2', growth: { hp: 14, mp: 4, atk: 3.8, mag: 2.2, def: 2.8, res: 1.7, spd: 1.4, luk: 0.8 }, bonus: { hp: 60, atk: 16, def: 10 },
    desc: '용의 불길을 갑주처럼 두른 마검사.' },
  lavamage: { name: '용암법사', tier: 1, branch: 'D', look: 'heroD1', growth: { hp: 9, mp: 5, atk: 1.2, mag: 3, def: 1.8, res: 1.6, spd: 1, luk: 0.6 }, bonus: { hp: 20, mag: 6, def: 4 }, next: 'volcanosage',
    desc: '땅속의 불과 대지를 함께 다루는 자연의 법사. 바위 가시와 용암으로 전장을 바꾼다.', role: '지형 · 광역 · 단단함' },
  volcanosage: { name: '화산의 현자', tier: 2, branch: 'D', look: 'heroD2', growth: { hp: 11, mp: 6, atk: 1.3, mag: 3.6, def: 2.3, res: 2, spd: 1.1, luk: 0.7 }, bonus: { hp: 50, mag: 12, def: 10 },
    desc: '화산 그 자체를 부르는 대지의 현자.' },
  // Kael's own story (opens after the first ending)
  icemage: { name: '서리골의 얼음술사', tier: 1, branch: 'K', look: 'kael', growth: { hp: 9, mp: 5, atk: 1.1, mag: 3.2, def: 1.5, res: 2, spd: 1.2, luk: 0.6 }, next: 'frostlord',
    desc: '겨울의 심장에서 풀려난 서리골의 마법사. 얼리고, 깨뜨린다.', role: '빙결 · 제어 · 관통' },
  frostlord: { name: '봄을 부르는 서리', tier: 2, branch: 'K', look: 'kael2', growth: { hp: 11, mp: 6, atk: 1.2, mag: 4, def: 1.9, res: 2.4, spd: 1.3, luk: 0.7 }, bonus: { hp: 40, mag: 12, res: 8 },
    desc: '얼음으로 봄을 지키는 법을 깨친 서리골의 수호자.' },
};
const BRANCH_NAME = { A: '대마법사', B: '소환사', C: '마검사', D: '용암법사', K: '얼음술' };

// ---- Skills (tree nodes, real-time) ----
// cast(r) runs when the hotkey is pressed. A = action API (07_action.js)
const pct = v => Math.round(v * 100) + '%';
const SKILLS = {
  // ----- base -----
  firebolt: { name: '불꽃탄', tree: 'base', x: 2, y: 0, max: 5, act: 1, basic: 1, icon: 'bolt', col: '#ff8a2a', heat: 2,
    mp: r => 0, cd: r => 0.36, pw: r => 1 + 0.15 * (r - 1),
    desc: r => `[기본 공격 · ${keyName('atk')}] 불꽃탄을 날린다 (위력 ${pct(SKILLS.firebolt.pw(r))})${r >= 3 ? `, 적 ${r >= 5 ? 3 : 2}명 관통` : ''}. 검·대검·단검을 들면 근접 베기로 바뀐다.`,
    cast: r => A.basic(r) },
  mana: { name: '마나 순환', tree: 'base', x: 0, y: 1, max: 3, icon: 'drop', col: '#6ab0ff',
    pass: r => ({ mpPct: 0.1 * r, mpRegen: r }), desc: r => `최대 MP +${10 * r}%, 2초마다 MP ${r} 추가 회복` },
  ignite: { name: '점화', tree: 'base', x: 2, y: 1, max: 3, icon: 'ball', col: '#ff5a2a', req: [['firebolt', 1]],
    pass: r => ({ burnCh: 0.05 + 0.1 * r }), desc: r => `화염 피해 시 ${5 + 10 * r}% 확률로 화상 (3초간 지속 피해)` },
  focus: { name: '집중', tree: 'base', x: 4, y: 1, max: 3, icon: 'eye', col: '#ffe066',
    pass: r => ({ crit: 0.04 * r, critDmg: 0.1 * r }), desc: r => `치명타 확률 +${4 * r}%, 치명타 피해 +${10 * r}%` },
  fireball: { name: '화염구', tree: 'base', x: 1, y: 2, max: 5, act: 1, icon: 'ball', col: '#ff7a1a', heat: 4, req: [['firebolt', 2]],
    mp: r => 5 + r, cd: r => 1.1, pw: r => 1.6 + 0.25 * (r - 1),
    desc: r => `부딪히면 폭발하는 화염구. 주변 적 모두에게 피해 (위력 ${pct(SKILLS.fireball.pw(r))})`,
    cast: r => A.fireball(r) },
  flamewall: { name: '불의 장막', tree: 'base', x: 3, y: 2, max: 3, act: 1, icon: 'shield', col: '#ffb02e', heat: 0, req: [['mana', 1]],
    mp: r => 8 + r, cd: r => 18, pw: r => 0.6 + 0.1 * r,
    desc: r => `12초간 받는 피해 -${15 + 5 * r}%, 닿는 적을 태운다 (위력 ${pct(SKILLS.flamewall.pw(r))})`,
    cast: r => A.flamewall(r) },
  absorb: { name: '열기 흡수', tree: 'base', x: 1, y: 3, max: 3, icon: 'heart', col: '#ff6a6a', req: [['fireball', 1]],
    pass: r => ({ absorb: [0, 0.03, 0.05, 0.07][r] }), desc: r => `입힌 피해의 ${[0, 3, 5, 6][r]}%만큼 HP 회복 (장비와 합쳐 6%까지)` },
  surge: { name: '열기 폭주', tree: 'base', x: 3, y: 3, max: 3, icon: 'up', col: '#ff9a3a', req: [['flamewall', 1]],
    pass: r => ({ heatGain: 0.25 * r, mpRegen: r }), desc: r => `열기 획득량 +${25 * r}%, 2초마다 MP ${r} 추가 회복` },
  // ----- A: Inferno -----
  scorch: { name: '작열', tree: 'A', x: 1, y: 0, max: 5, act: 1, icon: 'sun', col: '#ff5020', heat: 6,
    mp: r => 8 + r, cd: r => 2.2, pw: r => 3 + 0.4 * (r - 1),
    desc: r => `앞쪽의 가장 가까운 적 발밑에서 불기둥이 솟는다 (위력 ${pct(SKILLS.scorch.pw(r))}), 화상 확률 +30%`,
    cast: r => A.scorch(r) },
  amp: { name: '연소 증폭', tree: 'A', x: 3, y: 0, max: 3, icon: 'up', col: '#ff3a1a',
    pass: r => ({ burnDmg: 0.5 * r, vsBurn: 0.1 * r }), desc: r => `화상 피해 +${50 * r}%, 화상 상태의 적에게 주는 피해 +${10 * r}%` },
  storm: { name: '화염 폭풍', tree: 'A', x: 1, y: 1, max: 5, act: 1, icon: 'wave', col: '#ff7a1a', heat: 3, req: [['scorch', 1]],
    mp: r => 12 + r, cd: r => 4.5, pw: r => 0.9 + 0.12 * (r - 1),
    desc: r => `적을 쫓아가는 불꽃 6발을 연속으로 쏜다 (각 위력 ${pct(SKILLS.storm.pw(r))})`,
    cast: r => A.storm(r) },
  hotspot: { name: '열점', tree: 'A', x: 3, y: 1, max: 3, icon: 'eye', col: '#ffd040', req: [['amp', 1]],
    pass: r => ({ pierce: 0.2 * r }), desc: r => `적의 화염 저항과 방어를 ${20 * r}% 무시` },
  meteor: { name: '메테오', tree: 'A', x: 1, y: 2, max: 5, act: 1, icon: 'ball', col: '#e8401c', heat: 5, tier: 2, req: [['storm', 2]],
    mp: r => 20 + 2 * r, cd: r => 8, pw: r => 2.4 + 0.3 * (r - 1),
    desc: r => `앞쪽에 불타는 운석 5개를 떨어뜨린다 (각 폭발 위력 ${pct(SKILLS.meteor.pw(r))})`,
    cast: r => A.meteor(r) },
  overload: { name: '마력 과부하', tree: 'A', x: 3, y: 2, max: 3, icon: 'star', col: '#ffe066', tier: 2,
    pass: r => ({ magPct: 0.08 * r }), desc: r => `마력 +${8 * r}%` },
  sunfall: { name: '태양 붕괴', tree: 'A', x: 2, y: 3, max: 1, act: 1, ult: 1, icon: 'sun', col: '#fff070', tier: 2, req: [['storm', 3]],
    mp: r => 30, cd: r => 3, pw: r => 9,
    desc: r => `[궁극기 · 열기 100 소모] 작은 태양을 떨어뜨려 화면의 모든 적에게 방어 무시 피해 (위력 900%)`,
    cast: r => A.sunfall(r) },
  // ----- B: Summoner (소환사) -----
  spirit: { name: '불씨 정령', tree: 'B', x: 1, y: 0, max: 5, act: 1, icon: 'spirit', col: '#ffa630', heat: 2,
    mp: r => 10 + r, cd: r => 8, pw: r => 0.45 + 0.08 * (r - 1),
    desc: r => `불씨 정령을 불러낸다 (${Math.round(16 * (1 + (passives().sumDur || 0)))}초). 가까운 적에게 불꽃을 쏜다 (위력 ${pct(SKILLS.spirit.pw(r))})`,
    cast: r => A.spirit(r) },
  pact: { name: '불꽃 계약', tree: 'B', x: 3, y: 0, max: 3, icon: 'pact', col: '#e6c48e',
    pass: r => ({ sumDmg: 0.15 * r, sumDur: 0.15 * r }), desc: r => `소환수 피해 +${15 * r}%, 소환 시간 +${15 * r}%` },
  golem: { name: '화염 골렘', tree: 'B', x: 1, y: 1, max: 5, act: 1, icon: 'golem', col: '#c63a34', heat: 3, req: [['spirit', 1]],
    mp: r => 18 + r, cd: r => 14, pw: r => 1.6 + 0.25 * (r - 1),
    desc: r => `화염 골렘을 소환한다 (${Math.round(12 * (1 + (passives().sumDur || 0)))}초). 골렘은 적에게 걸어가 땅을 내리찍는다 (위력 ${pct(SKILLS.golem.pw(r))}), 날아오는 탄을 대신 맞아 준다. 내리찍기에 머리 위의 고드름과 샹들리에도 떨어진다`,
    cast: r => A.golem(r) },
  feather: { name: '불사조 깃털', tree: 'B', x: 3, y: 1, max: 1, icon: 'wing', col: '#ff8a3a', req: [['pact', 1]],
    pass: r => ({ revive: 0.4 }), desc: r => `쓰러지면 HP 40%로 부활 (재사용 대기 3분)` },
  legion: { name: '정령 군단', tree: 'B', x: 1, y: 2, max: 3, icon: 'legion', col: '#ffa630', tier: 2,
    pass: r => ({ sumCount: 1, sumRate: 0.15 * r }), desc: r => `불씨 정령이 둘씩 나온다. 정령의 공격 속도 +${15 * r}%` },
  bond: { name: '영혼의 끈', tree: 'B', x: 3, y: 2, max: 3, icon: 'bond', col: '#ff6a6a', tier: 2,
    pass: r => ({ sumHeal: 0.004 * r, sumDmg: 0.1 * r }), desc: r => `소환수가 적을 맞힐 때마다 최대 HP ${(0.4 * r).toFixed(1)}% 회복, 소환수 피해 +${10 * r}%` },
  descent: { name: '불사조 강림', tree: 'B', x: 2, y: 3, max: 1, act: 1, ult: 1, icon: 'wing', col: '#fffbe0', tier: 2, req: [['golem', 2]],
    mp: r => 30, cd: r => 3, pw: r => 6,
    desc: r => `[궁극기 · 열기 100 소모] 불사조가 화면을 가로지르며 모든 적에게 성화 피해(위력 600%), HP 완전 회복, 15초간 마력·방어 +30%`,
    cast: r => A.descent(r) },
  // ----- C: Flame blade -----
  flameblade: { name: '화염검', tree: 'C', x: 1, y: 0, max: 5, act: 1, icon: 'sword', col: '#ff7a2a', heat: 4,
    mp: r => 4 + r, cd: r => 0.8, pw: r => 1.8 + 0.25 * (r - 1),
    desc: r => `크게 베어내며 앞으로 나아가는 불꽃 검기를 날린다. 공격력과 마력을 합한 피해 (베기 위력 ${pct(SKILLS.flameblade.pw(r))}, 검기 ${pct(SKILLS.flameblade.pw(r) * 0.7)}), 관통`,
    cast: r => A.flameblade(r) },
  ashguard: { name: '잿불 갑주', tree: 'C', x: 3, y: 0, max: 3, icon: 'shield', col: '#c8a080',
    pass: r => ({ defPct: 0.15 * r, hpPct: 0.08 * r }), desc: r => `방어 +${15 * r}%, 최대 HP +${8 * r}%` },
  breath: { name: '용의 숨결', tree: 'C', x: 1, y: 1, max: 5, act: 1, icon: 'wave', col: '#ff5a1a', heat: 2, req: [['flameblade', 2]],
    mp: r => 9 + r, cd: r => 4, pw: r => 0.55 + 0.08 * (r - 1),
    desc: r => `검으로 화염의 숨결을 뿜어 앞쪽 넓은 범위에 6연타 (각 위력 ${pct(SKILLS.breath.pw(r))})`,
    cast: r => A.breath(r) },
  counter: { name: '반격의 불씨', tree: 'C', x: 3, y: 1, max: 3, icon: 'sword', col: '#ffb02e', req: [['ashguard', 1]],
    pass: r => ({ counter: 0.2 * r }), desc: r => `적에게 맞으면 ${20 * r}% 확률로 주변에 화염 반격 (위력 150%)` },
  dance: { name: '검무', tree: 'C', x: 1, y: 2, max: 3, act: 1, icon: 'sword', col: '#ffd040', heat: 4, tier: 2,
    mp: r => 14 + r, cd: r => 5, pw: r => 1.2 + 0.15 * (r - 1),
    desc: r => `앞으로 질주하며 지나간 적을 최대 3번 베어낸다 (각 위력 ${pct(SKILLS.dance.pw(r))}). 질주 중 무적`,
    cast: r => A.dance(r) },
  scales: { name: '용린', tree: 'C', x: 3, y: 2, max: 3, icon: 'shield', col: '#ff6a3a', tier: 2,
    pass: r => ({ dmgRed: 0.06 * r, atkPct: 0.08 * r }), desc: r => `받는 피해 -${6 * r}%, 공격력 +${8 * r}%` },
  release: { name: '용염 해방', tree: 'C', x: 2, y: 3, max: 1, act: 1, ult: 1, icon: 'sun', col: '#ff3a1a', tier: 2, req: [['breath', 3]],
    mp: r => 25, cd: r => 3, pw: r => 10,
    desc: r => `[궁극기 · 열기 100 소모] 용의 불꽃을 해방해 앞쪽을 거대하게 베어낸다 (위력 1000%), 15초간 공격력 +40%`,
    cast: r => A.release(r) },
  // ----- D: Lava / nature (용암법사) -----
  spikes: { name: '대지 가시', tree: 'D', x: 1, y: 0, max: 5, act: 1, icon: 'spikes', col: '#bf9058', heat: 3,
    mp: r => 5 + r, cd: r => 1.4, pw: r => 1.3 + 0.2 * (r - 1),
    desc: r => `앞쪽 땅에서 바위 가시가 네 번 차례로 솟아 적을 띄운다 (각 위력 ${pct(SKILLS.spikes.pw(r))}). 대지 속성이라 불에 강한 적에게도 그대로 들어간다`,
    cast: r => A.spikes(r) },
  ashfall: { name: '화산재', tree: 'D', x: 3, y: 0, max: 3, icon: 'ashfall', col: '#9a90aa',
    pass: r => ({ burnCh: 0.08 * r, burnDmg: 0.2 * r }), desc: r => `화염 공격의 화상 확률 +${8 * r}%, 화상 피해 +${20 * r}%` },
  magma: { name: '용암 웅덩이', tree: 'D', x: 1, y: 1, max: 5, act: 1, icon: 'magma', col: '#ef6a3a', heat: 2, req: [['spikes', 1]],
    mp: r => 12 + r, cd: r => 7, pw: r => 0.5 + 0.08 * (r - 1),
    desc: r => `앞에 용암 덩이를 던져 4초 동안 끓는 웅덩이를 만든다. 위에 있는 적은 0.4초마다 화염 피해 (위력 ${pct(SKILLS.magma.pw(r))})`,
    cast: r => A.magma(r) },
  earthheart: { name: '대지의 심장', tree: 'D', x: 3, y: 1, max: 3, icon: 'earthheart', col: '#8cae52', req: [['ashfall', 1]],
    pass: r => ({ hpPct: 0.08 * r, defPct: 0.08 * r }), desc: r => `최대 HP +${8 * r}%, 방어 +${8 * r}%` },
  quake: { name: '지진', tree: 'D', x: 1, y: 2, max: 3, act: 1, icon: 'quake', col: '#bf9058', heat: 4, tier: 2,
    mp: r => 20 + r, cd: r => 9, pw: r => 2 + 0.3 * (r - 1),
    desc: r => `땅을 내리쳐 좌우 넓은 범위의 땅 위 적 모두에게 피해 (위력 ${pct(SKILLS.quake.pw(r))})를 주고 0.8초 기절시킨다. 천장에 매달린 고드름과 샹들리에도 떨어진다`,
    cast: r => A.quake(r) },
  obsidian: { name: '흑요석 피부', tree: 'D', x: 3, y: 2, max: 3, icon: 'obsidian', col: '#6e6284', tier: 2,
    pass: r => ({ dmgRed: 0.05 * r, magPct: 0.06 * r }), desc: r => `받는 피해 -${5 * r}%, 마력 +${6 * r}%` },
  volcano: { name: '화산 강림', tree: 'D', x: 2, y: 3, max: 1, act: 1, ult: 1, icon: 'volcano', col: '#ef6a3a', tier: 2, req: [['magma', 3]],
    mp: r => 30, cd: r => 3, pw: r => 1.4,
    desc: r => `[궁극기 · 열기 100 소모] 화면 곳곳에서 용암 기둥 8개가 솟는다. 적이 있으면 적의 발밑부터 (각 위력 140%)`,
    cast: r => A.volcano(r) },
  // ----- K: Kael's frost (second story only) -----
  icebolt: { name: '얼음탄', tree: 'K', x: 2, y: 0, max: 5, act: 1, basic: 1, icon: 'icebolt', col: '#9ad8ff', heat: 2,
    mp: r => 0, cd: r => 0.38, pw: r => 1 + 0.15 * (r - 1),
    desc: r => `[기본 공격 · ${keyName('atk')}] 얼음탄을 날린다 (위력 ${pct(SKILLS.icebolt.pw(r))})${r >= 3 ? `, 적 ${r >= 5 ? 3 : 2}명 관통` : ''}. 불의 적에게 더 아프다.`,
    cast: r => A.icebolt(r) },
  shards: { name: '얼음 파편', tree: 'K', x: 1, y: 0, max: 5, act: 1, icon: 'shards', col: '#c4e8ff', heat: 3,
    mp: r => 6 + r, cd: r => 1.4, pw: r => 0.9 + 0.15 * (r - 1),
    desc: r => `얼음 조각 5개를 부채꼴로 흩뿌린다 (각 위력 ${pct(SKILLS.shards.pw(r))}), 조각마다 적을 꿰뚫는다`,
    cast: r => A.shards(r) },
  frostmind: { name: '서리 정신', tree: 'K', x: 3, y: 0, max: 3, icon: 'frostmind', col: '#82b6e2',
    pass: r => ({ mpPct: 0.1 * r, mpRegen: r, crit: 0.03 * r }), desc: r => `최대 MP +${10 * r}%, 2초마다 MP ${r} 추가 회복, 치명타 확률 +${3 * r}%` },
  glacier: { name: '빙하 쐐기', tree: 'K', x: 1, y: 1, max: 5, act: 1, icon: 'glacier', col: '#82b6e2', heat: 6, req: [['shards', 1]],
    mp: r => 10 + r, cd: r => 3.2, pw: r => 2.6 + 0.35 * (r - 1),
    desc: r => `앞쪽 가까운 적 발밑에서 얼음 쐐기가 솟는다 (위력 ${pct(SKILLS.glacier.pw(r))}), 보스가 아니면 1.2초 얼린다`,
    cast: r => A.glacier(r) },
  frostarmor: { name: '서리 갑옷', tree: 'K', x: 3, y: 1, max: 3, act: 1, icon: 'frostarmor', col: '#c4e8ff', heat: 0, req: [['frostmind', 1]],
    mp: r => 10 + r, cd: r => 20, pw: r => 0.5 + 0.1 * r,
    desc: r => `12초간 받는 피해 -${15 + 5 * r}%, 닿는 적을 얼려 붙인다 (위력 ${pct(SKILLS.frostarmor.pw(r))})`,
    cast: r => A.frostarmor(r) },
  shatter: { name: '산산조각', tree: 'K', x: 1, y: 2, max: 3, icon: 'shatter', col: '#fffaf0', tier: 2,
    pass: r => ({ vsFrozen: 0.2 + 0.15 * (r - 1) }), desc: r => `얼어붙은 적에게 주는 피해 +${20 + 15 * (r - 1)}%` },
  permafrost: { name: '영구동토', tree: 'K', x: 3, y: 2, max: 3, icon: 'permafrost', col: '#4a7eb6', tier: 2,
    pass: r => ({ freezeCh: 0.06 * r, frzDur: 0.2 * r }), desc: r => `얼음 피해 시 ${6 * r}% 확률로 적을 얼린다, 얼리는 시간 +${(0.2 * r).toFixed(1)}초` },
  absolutezero: { name: '절대영도', tree: 'K', x: 2, y: 3, max: 1, act: 1, ult: 1, icon: 'absolutezero', col: '#fffaf0', tier: 2, req: [['glacier', 3]],
    mp: r => 30, cd: r => 3, pw: r => 5,
    desc: r => `[궁극기 · 냉기 100 소모] 화면 전체를 얼려 붙인 뒤 한꺼번에 깨뜨린다 (위력 500%), 보스가 아니면 3초 얼린다`,
    cast: r => A.absolutezero(r) },
  // ---- weapon skills (무기 기술): no tree, usable while the weapon is equipped, key E ----
  w_lava: { name: '용암 분출', wsk: 1, max: 1, act: 1, mp: r => 10, cd: r => 12, pw: r => 1.5,
    desc: r => '앞쪽 땅에서 용암 기둥 3개가 차례로 솟는다 (공격+마력, 위력 150% ×3)', cast: r => WA.lava() },
  w_volcano: { name: '화산탄', wsk: 1, max: 1, act: 1, mp: r => 12, cd: r => 12, pw: r => 1.6,
    desc: r => '용암 덩어리 3개를 앞으로 흩뿌린다. 떨어진 곳이 폭발한다 (위력 160% ×3)', cast: r => WA.volcano() },
  w_dragoncut: { name: '용염 베기', wsk: 1, max: 1, act: 1, mp: r => 10, cd: r => 10, pw: r => 2.4,
    desc: r => '앞으로 짧게 돌진하며 크게 벤다 (공격+마력, 위력 240%), 돌진 중 무적', cast: r => WA.dragoncut() },
  w_backdraft: { name: '역류하는 불', wsk: 1, max: 1, act: 1, mp: r => 14, cd: r => 15, pw: r => 2.2,
    desc: r => '몸 안의 불을 한꺼번에 터뜨려 주변 적을 날려 보낸다 (위력 220%), 상태이상 해제', cast: r => WA.backdraft() },
  w_wing: { name: '불사조 날개', wsk: 1, max: 1, act: 1, mp: r => 15, cd: r => 20, pw: r => 1.2,
    desc: r => '날개를 펼쳐 주변 적을 밀쳐 내고 (위력 120%) HP 15% 회복, 1.5초 무적', cast: r => WA.wing() },
  w_fangrush: { name: '용아 난무', wsk: 1, max: 1, act: 1, mp: r => 14, cd: r => 14, pw: r => 0.9,
    desc: r => '앞쪽을 다섯 번 빠르게 벤다 (공격+마력, 위력 90% ×5)', cast: r => WA.fangrush() },
  w_ignar: { name: '염천 강림', wsk: 1, max: 1, act: 1, mp: r => 30, cd: r => 25, pw: r => 3,
    desc: r => '화면 안의 모든 적 머리 위로 불기둥이 내리꽂힌다 (위력 300%)', cast: r => WA.ignar() },
  w_claw: { name: '불꽃 발톱', wsk: 1, max: 1, act: 1, mp: r => 9, cd: r => 9, pw: r => 1.3,
    desc: r => '가장 가까운 적을 불꽃 발톱으로 세 번 할퀸다 (위력 130% ×3)', cast: r => WA.claw() },
  w_oath: { name: '서약의 일격', wsk: 1, max: 1, act: 1, mp: r => 12, cd: r => 12, pw: r => 2,
    desc: r => '검을 땅에 내리꽂아 양옆으로 충격파를 보낸다 (공격+마력, 위력 200%), 시전 중 무적', cast: r => WA.oath() },
  w_rush: { name: '홍염 폭주', wsk: 1, max: 1, act: 1, mp: r => 20, cd: r => 30, pw: r => 0,
    desc: r => '6초 동안 다른 스킬의 재사용 대기 시간이 두 배 빨리 흐른다', cast: r => WA.rush() },
};
for (const id in SKILLS) if (SKILL_ICON[id]) SKILLS[id].icon = id; // every skill has its own icon (04b_icons.js)
const TREE_TITLE = { base: '화염술 기초', A: '대마법사의 길', B: '소환사의 길', C: '마검사의 길', D: '용암법사의 길', K: '얼음술사의 길' };
const TREE_ORDER = ['B', 'C', 'A', 'D']; // tab order: 소환사 / 마검사 / 대마법사 / 용암법사
// No class change: the first skill learned in a branch picks that path for good (the other three close forever).
// Lv 15 awakens the path's second form automatically. Class data below only drives looks, titles and growth.
const PATH_CLASS = { A: 'inferno', B: 'phoenix', C: 'blade', D: 'lavamage', K: 'icemage' };
const PATH_LV = 10, DEEP_LV = 17; // 2026-12-18 user: 기본스킬을 다 찍고 전직 (was 7/15)
// choice pairs: learning one seals the other forever. Kael's story only: on Rian's trees both can be learned
// (user 2026-12-22 「스킬트리 아무거나 찍어도 괜찮게」, the leftover lock was removed 2026-12-23). P.locked in old saves is kept but not read for Rian.
const SKILL_EXCL = [['absorb', 'surge'], ['meteor', 'overload'], ['legion', 'bond'], ['quake', 'obsidian'], ['dance', 'scales'], ['shatter', 'permafrost']];
// Korean particle after a word: jo('작열','을','를') -> '작열을'
// the last letter that is read aloud decides: closing brackets are skipped, digits are read in Korean (0 1 3 6 7 8 end in a consonant)
const jo = (w, a, b) => { w = String(w); const l = w.replace(/[」』”’)\]]+$/, ''), c = l.charCodeAt(l.length - 1); return w + ((c >= 0xAC00 && c <= 0xD7A3 ? (c - 0xAC00) % 28 : /[013678]$/.test(l)) ? a : b); };
const exclOf = () => null; // 2026-12-27: Kael's last pair (산산조각 / 영구동토) is open too, as Rian's are


// ---- Items ----
const ITEMS = {
  potion: { name: '회복 물약', desc: 'HP를 60 회복한다.', price: 25, kind: 'heal', v: 60, bt: 1, fd: 1 },
  hipotion: { name: '고급 회복 물약', desc: 'HP를 200 회복한다.', price: 100, kind: 'heal', v: 200, bt: 1, fd: 1 },
  megapotion: { name: '불사조의 눈물', desc: 'HP를 500 회복한다.', price: 300, kind: 'heal', v: 500, bt: 1, fd: 1 },
  ether: { name: '마나 물약', desc: 'MP를 30 회복한다.', price: 35, kind: 'mp', v: 30, bt: 1, fd: 1 },
  hiether: { name: '고급 마나 물약', desc: 'MP를 90 회복한다.', price: 120, kind: 'mp', v: 90, bt: 1, fd: 1 },
  elixir: { name: '엘릭서', desc: 'HP와 MP를 모두 회복한다.', price: 600, kind: 'full', bt: 1, fd: 1 },
  antidote: { name: '해독초', desc: '독·빙결 등 상태이상을 회복한다.', price: 15, kind: 'cure', bt: 1, fd: 1 },
  bomb: { name: '불씨 폭탄', desc: '앞으로 던지면 넓게 터진다. 화염 피해 80. (전투 전용)', price: 50, kind: 'bomb', v: 80, bt: 1 },
  bigbomb: { name: '화산 폭탄', desc: '앞으로 던지면 넓게 터진다. 화염 피해 250. (전투 전용)', price: 180, kind: 'bomb', v: 250, bt: 1 },
  heatgem: { name: '열기 결정', desc: '열기를 50 얻는다. (전투 전용)', price: 100, kind: 'heat', v: 50, bt: 1 },
  warp: { name: '귀환석', desc: '하르벤 마을로 순간 이동한다. (필드 전용)', price: 60, kind: 'warp', fd: 1 },
  forget: { name: '망각의 물약', desc: '배운 스킬을 모두 잊고 스킬 포인트를 돌려받는다.', price: 300, kind: 'forget', fd: 1 },
  ore: { name: '불꽃 광석', desc: '따뜻한 빛을 내는 광석. 상점에 팔 수 있다.', price: 60, kind: 'none' },
  pelt: { name: '서리 늑대 가죽', desc: '두껍고 부드러운 가죽. 상점에 팔 수 있다.', price: 80, kind: 'none' },
};
const EQUIP = {
  // weapons: rar 0 일반 · 1 고급 · 2 희귀 · 3 전설. crit/cdr are percent. pass = passive keys (same as skill passives).
  // uniq = 고유 효과 (the effect itself is in WPN_FX, 07c_weapons.js), ws = 무기 기술 (a SKILLS entry with wsk:1, key E)
  staff0: { slot: 'wpn', name: '견습 지팡이', rar: 0, mag: 3, price: 10, look: 'staff' },
  dagger: { slot: 'wpn', name: '낡은 단검', rar: 0, atk: 5, crit: 3, price: 40, look: 'dagger' },
  staff1: { slot: 'wpn', name: '참나무 지팡이', rar: 0, mag: 8, mp: 5, price: 150, look: 'staff' },
  nightstaff: { slot: 'wpn', name: '악몽갈기 지팡이', rar: 1, mag: 12, mp: 8, spd: 4, price: 220, look: 'staff2',
    uniq: ['악몽', '적중한 적을 8% 확률로 1초간 공포에 빠뜨려 멈춘다 (보스 제외)'] },
  sword1: { slot: 'wpn', name: '강철 검', rar: 0, atk: 11, mag: 2, def: 2, price: 180, look: 'sword' },
  fang: { slot: 'wpn', name: '늑대 송곳니', rar: 1, atk: 14, mag: 4, crit: 10, price: 260, look: 'dagger',
    pass: { critDmg: 0.25 }, uniq: ['약점 물기', '치명타 피해 +25%'] },
  staff2: { slot: 'wpn', name: '홍옥 지팡이', rar: 1, mag: 15, mp: 10, crit: 3, price: 520, look: 'staff',
    uniq: ['홍옥 공명', '치명타가 터지면 MP 3 회복'] },
  sword2: { slot: 'wpn', name: '화염 대검', rar: 1, atk: 21, mag: 6, hp: 20, price: 700, look: 'great',
    pass: { burnCh: 0.1 }, uniq: ['달군 칼날', '화상 확률 +10%'] },
  ifritclaw: { slot: 'wpn', name: '이프리트의 발톱', rar: 2, atk: 26, mag: 10, hp: 30, crit: 4, price: 900, look: 'great',
    uniq: ['용암 피', '피격당하면 주변 적에게 용암이 튄다 (마력 60%)'], ws: 'w_lava' },
  pickblade: { slot: 'wpn', name: '광부의 곡괭이날', rar: 1, atk: 18, mag: 5, def: 4, price: 320, look: 'great',
    pass: { dmgRed: 0.05 }, uniq: ['단단한 날', '받는 피해 -5%'] },
  catstaff: { slot: 'wpn', name: '지옥묘 수염 지팡이', rar: 2, mag: 22, spd: 6, crit: 6, price: 1100, look: 'staff2',
    uniq: ['아홉 목숨', '적을 쓰러뜨리면 HP 2% 회복'], ws: 'w_claw' },
  staff3: { slot: 'wpn', name: '화산석 지팡이', rar: 2, mag: 25, mp: 5, crit: 5, price: 1400, look: 'staff2',
    uniq: ['분화', '스킬 적중 시 12% 확률로 작은 폭발 (마력 50%)'], ws: 'w_volcano' },
  sword3: { slot: 'wpn', name: '용염도', rar: 2, atk: 32, mag: 10, crit: 5, price: 1600, look: 'sword',
    uniq: ['용의 기세', '적을 쓰러뜨리면 열기 +6'], ws: 'w_dragoncut' },
  frostheart: { slot: 'wpn', name: '하르둔의 심장', rar: 2, mag: 30, mp: 20, res: 8, crit: 4, cdr: 5, price: 1800, look: 'staff2',
    pass: { freezeImm: 1, burnDmg: 0.2 }, uniq: ['얼음 속 불씨', '빙결 면역, 화상 피해 +20%'], ws: 'w_backdraft' },
  oathsword: { slot: 'wpn', name: '맹세의 검', rar: 2, atk: 38, mag: 12, def: 6, crit: 5, price: 2000, look: 'sword',
    pass: { lowGuard: 0.2 }, uniq: ['서약', 'HP가 30% 이하이면 받는 피해 -20%'], ws: 'w_oath' },
  staff4: { slot: 'wpn', name: '불사조 지팡이', rar: 3, mag: 36, mp: 30, res: 6, cdr: 5, price: 0, look: 'staff3',
    pass: { revive: 0.3 }, uniq: ['재의 부활', '쓰러지면 HP 30%로 되살아난다 (3분에 한 번)'], ws: 'w_wing' },
  sword4: { slot: 'wpn', name: '용아검', rar: 3, atk: 46, mag: 14, crit: 8, price: 0, look: 'great',
    pass: { pierce: 0.25, critDmg: 0.3 }, uniq: ['용의 송곳니', '적 방어 25% 무시, 치명타 피해 +30%'], ws: 'w_fangrush' },
  staff5: { slot: 'wpn', name: '이그나르의 지팡이', rar: 3, mag: 52, mp: 40, spd: 6, cdr: 10, price: 0, look: 'staff3',
    pass: { heatGain: 0.25 }, uniq: ['염천의 가호', '열기 획득 +25%'], ws: 'w_ignar' },
  kaelstaff: { slot: 'wpn', name: '서리꽃 지팡이', rar: 1, mag: 14, mp: 10, res: 4, price: 0, look: 'staff2' },
  robe0: { slot: 'arm', name: '견습 로브', def: 2, res: 3, price: 10 },
  armor1: { slot: 'arm', name: '가죽 갑옷', def: 8, res: 2, price: 120 },
  robe1: { slot: 'arm', name: '비단 로브', def: 5, res: 9, price: 140 },
  armor2: { slot: 'arm', name: '철 갑옷', def: 17, res: 5, price: 550 },
  robe2: { slot: 'arm', name: '화염 로브', def: 9, res: 17, price: 600 },
  armor3: { slot: 'arm', name: '흑철 갑옷', def: 26, res: 10, hp: 30, price: 1500 },
  robe3: { slot: 'arm', name: '설원의 법의', def: 14, res: 26, mp: 20, price: 1400 },
  robe4: { slot: 'arm', name: '성화의 법의', def: 20, res: 36, hp: 50, price: 0 },
  armor4: { slot: 'arm', name: '용린 갑옷', def: 38, res: 18, hp: 80, price: 0 },
  ring1: { slot: 'acc', name: '구리 반지', luk: 4, price: 80 },
  neck1: { slot: 'acc', name: '마나 목걸이', mp: 25, price: 0 },
  charm: { slot: 'acc', name: '수호 부적', def: 6, res: 6, price: 0 },
  boots: { slot: 'acc', name: '신속의 장화', spd: 10, price: 0 },
  pendant: { slot: 'acc', name: '열기의 펜던트', heatGain: 30, mag: 4, price: 900 },
  frostring: { slot: 'acc', name: '서리 저항 반지', freezeImm: 1, res: 6, price: 700 },
  trial5: { slot: 'acc', name: '시련의 증표', hp: 25, mag: 6, def: 4, price: 0 },
  trial10: { slot: 'acc', name: '잿불 왕관', mag: 14, atk: 8, heatGain: 15, price: 0 },
  trial15: { slot: 'acc', name: '불멸의 불꽃', hp: 70, mp: 30, mag: 20, res: 10, heatGain: 25, price: 0 },
  trial20: { slot: 'wpn', name: '시련의 홍염장', rar: 3, mag: 58, mp: 30, atk: 12, crit: 6, price: 0, look: 'staff3',
    pass: { dmgHi: 0.1 }, uniq: ['시련의 불꽃', 'HP가 절반 이상이면 주는 피해 +10%'], ws: 'w_rush' },
  dheart: { slot: 'acc', name: '고룡의 심장', hp: 60, mp: 30, atk: 8, mag: 8, def: 8, res: 8, spd: 8, luk: 8, price: 0 },
};
const STAT_KO = { hp: '최대HP', mp: '최대MP', atk: '공격', mag: '마력', def: '방어', res: '마방', spd: '속도', luk: '행운' };
const RARITY = [{ name: '일반', col: '#d4cede' }, { name: '고급', col: '#8cae52' }, { name: '희귀', col: '#82b6e2' }, { name: '전설', col: '#ffa630' }];
const rarOf = id => RARITY[(EQUIP[id] && EQUIP[id].rar) || 0];
// stat lines for the equipment screen: [label, value text]
function equipSpec(id) {
  const d = EQUIP[id]; if (!d) return [];
  const o = [];
  for (const k of ['str', 'int', 'spi', 'end']) if (d[k] && STAT_KO[k]) o.push([STAT_KO[k], `+${d[k]}`]); // 능력치 (06b_attrs)
  for (const k of ['atk', 'mag', 'hp', 'mp', 'def', 'res', 'spd', 'luk']) if (d[k]) o.push([STAT_KO[k], `+${d[k]}`]);
  if (d.crit) o.push(['치명타', `+${d.crit}%`]);
  if (d.cdr) o.push(['재사용', `-${d.cdr}%`]);
  if (d.heatGain) o.push(['열기 획득', `+${d.heatGain}%`]);
  if (d.freezeImm) o.push(['빙결', '면역']);
  return o;
}
// bosses hand over their weapon the first time they fall
const BOSS_WEAPON = { treant: 'nightstaff', crystal: 'ifritclaw', giant: 'frostheart' };
function equipDesc(e) {
  const d = EQUIP[e]; if (!d) return '';
  const parts = [];
  for (const k of ['str', 'int', 'spi', 'end']) if (d[k] && STAT_KO[k]) parts.push(`${STAT_KO[k]}+${d[k]}`); // 능력치 (06b_attrs)
  for (const k of ['hp', 'mp', 'atk', 'mag', 'def', 'res', 'spd', 'luk']) if (d[k]) parts.push(`${STAT_KO[k]}+${d[k]}`);
  if (d.crit) parts.push(`치명+${d.crit}%`);
  if (d.cdr) parts.push(`재사용-${d.cdr}%`);
  if (d.heatGain) parts.push(`열기획득+${d.heatGain}%`);
  if (d.freezeImm) parts.push('빙결 면역');
  return parts.join(' ');
}

// ---- Enemies (real-time) ----
// ai: walk | hop | dash | fly | float | heavy   shot: ranged attack
const ENEMIES = {
  cultist0: { name: '서리 교단원', sp: { key: 'pl_m_frostcultist', atk: 'pl_m_frostcultist_atk', fps: 6, scale: 1 }, look: 'cultist', ai: 'walk', hp: 70, atk: 8, def: 2, spd: 50, exp: 10, gold: 15, fire: 1, aggro: 260,
    shot: { kind: 'ice', cd: 2.2, pw: 1, sp: 260, range: 300 } },
  slime: { name: '숲 거미', sp: { key: 'pl_m_spider', fps: 8, scale: 1 }, art: 'slime', pal: 'slime_g', ai: 'hop', hp: 38, atk: 7, def: 1, spd: 50, exp: 5, gold: 3, fire: 1, drop: [['potion', 0.05]] },
  dog: { name: '들개', sp: { key: 'pl_m_wolf', fps: 8, mode: 'hue-20', scale: 1 }, art: 'wolf', pal: 'wolf_b', ai: 'dash', hp: 48, atk: 9, def: 2, spd: 70, exp: 6, gold: 4, fire: 1, aggro: 220 },
  moth: { name: '독 망령', sp: { key: 'pl_m_wraith', fps: 5, scale: 1 }, art: 'moth', pal: 'moth', ai: 'fly', hp: 40, atk: 8, def: 1, spd: 70, exp: 7, gold: 4, fire: 1.3, poison: 0.3, aggro: 260 },
  shroom: { name: '늪지 괴물', sp: { key: 'pl_m_swamp', atk: 'pl_m_swamp_atk', fps: 5, scale: 1 }, art: 'shroom', pal: 'shroom', ai: 'walk', hp: 90, atk: 11, def: 4, spd: 35, exp: 11, gold: 6, fire: 1.5, drop: [['antidote', 0.1]],
    shot: { kind: 'spore', cd: 3, pw: 0.8, sp: 180, range: 240, arc: 1, poison: 0.5 } },
  wolf: { name: '숲 늑대', sp: { key: 'pl_m_wolf', fps: 10, scale: 1 }, art: 'wolf', pal: 'wolf_g', ai: 'dash', hp: 110, atk: 14, def: 4, spd: 80, exp: 14, gold: 8, fire: 1, drop: [['potion', 0.08], ['fang', 0.03]], aggro: 260 },
  treant: { name: '서리갈기 악몽마', sp: { key: 'pl_b_nightmare', atk: 'pl_b_nightmare_atk', fps: 8, scale: 2 }, art: 'treant', pal: 'treant', boss: 'treant', scale: 4, hp: 2200, atk: 16, def: 6, exp: 160, gold: 200, fire: 1.5 },
  bat: { name: '불꽃 해골', sp: { key: 'm_skull', fps: 10, scale: 1, fl: 1, mode: 'violet' }, art: 'bat', pal: 'bat', ai: 'fly', hp: 110, atk: 20, def: 6, spd: 110, exp: 16, gold: 10, fire: 1.2, aggro: 300 },
  kobold: { name: '해골 광부', sp: { key: 'pl_m_miner', atk: 'pl_m_miner_atk', fps: 6, scale: 1 }, art: 'kobold', pal: 'kobold', ai: 'walk', hp: 170, atk: 22, def: 10, spd: 55, exp: 22, gold: 18, fire: 1, drop: [['ore', 0.2], ['potion', 0.08], ['pickblade', 0.04]], aggro: 280,
    shot: { kind: 'rock', cd: 2.6, pw: 0.9, sp: 240, range: 280, arc: 1 } },
  lavaslime: { name: '불타는 구울', sp: { key: 'pl_m_ghoul', atk: 'pl_m_ghoul_atk', fps: 6, scale: 2 }, art: 'slime', pal: 'slime_l', ai: 'hop', hp: 190, atk: 24, def: 10, spd: 60, exp: 24, gold: 16, fire: 0.4, drop: [['ore', 0.15]], burnTouch: 1 },
  golem: { name: '지옥묘', sp: { key: 'pl_m_hellcat', atk: 'pl_m_hellcat_atk', fps: 6, scale: 2 }, art: 'golem', pal: 'golem_r', ai: 'heavy', hp: 420, atk: 32, def: 18, spd: 35, exp: 40, gold: 30, fire: 0.8, drop: [['ore', 0.35], ['catstaff', 0.04]], scale: 2.5, aggro: 240 },
  crystal: { name: '용암 마수 이프리트', sp: { key: 'pl_b_ifrit', atk: 'pl_b_ifrit_atk', fps: 6, scale: 2 }, art: 'golem', pal: 'golem_c', boss: 'crystal', scale: 5, hp: 2800, atk: 34, def: 12, exp: 700, gold: 600, fire: 0.75 },
  frostwolf: { name: '서리 늑대', sp: { key: 'pl_m_wolf', fps: 10, mode: 'ice', scale: 1 }, art: 'wolf', pal: 'wolf_i', ai: 'dash', hp: 330, atk: 36, def: 14, spd: 95, exp: 48, gold: 22, fire: 1.5, drop: [['pelt', 0.3]], freeze: 0.25, aggro: 300 },
  wisp: { name: '얼음 정령', sp: { key: 'pl_m_icewisp', fps: 8, scale: 2 }, art: 'wisp', pal: 'wisp', ai: 'float', hp: 260, atk: 30, def: 10, spd: 70, exp: 50, gold: 24, fire: 1.6, drop: [['ether', 0.12]], aggro: 320,
    shot: { kind: 'ice', cd: 2.4, pw: 1, sp: 280, range: 320, aim: 1, freeze: 0.2 } },
  iceslime: { name: '서리 거미', sp: { key: 'pl_m_spider', fps: 8, mode: 'ice', scale: 1 }, art: 'slime', pal: 'slime_i', ai: 'hop', hp: 360, atk: 32, def: 16, spd: 60, exp: 44, gold: 20, fire: 1.5, freeze: 0.2 },
  yeti: { name: '서리 마귀', sp: { key: 'pl_m_frostfiend', atk: 'pl_m_frostfiend_atk', fps: 6, scale: 2 }, art: 'yeti', pal: 'yeti', ai: 'heavy', hp: 700, atk: 48, def: 20, spd: 45, exp: 80, gold: 45, fire: 1.3, drop: [['hipotion', 0.1]], scale: 2.5, aggro: 260 },
  giant: { name: '서리 마수 하르둔', sp: { key: 'pl_b_hardun', atk: 'pl_b_hardun_atk', fps: 6, scale: 2 }, art: 'yeti', pal: 'yeti_g', boss: 'giant', scale: 6, hp: 6000, atk: 52, def: 24, exp: 1600, gold: 1000, fire: 1.3 },
  knight: { name: '얼음 해골병', sp: { key: 'pl_m_iceskel', atk: 'pl_m_iceskel_atk', fps: 6, scale: 2 }, art: 'knight', pal: 'knight', ai: 'heavy', hp: 800, atk: 60, def: 34, spd: 50, exp: 110, gold: 60, fire: 1.4, drop: [['hipotion', 0.12], ['oathsword', 0.03]], scale: 2.2, aggro: 280 },
  priest: { name: '서리 교단 사제', sp: { key: 'pl_m_priest', atk: 'pl_m_priest_atk', fps: 6, scale: 1 }, look: 'priest', ai: 'walk', hp: 600, atk: 55, def: 18, spd: 45, exp: 105, gold: 70, fire: 1, drop: [['hiether', 0.12]], aggro: 340,
    shot: { kind: 'ice', cd: 1.8, pw: 1, sp: 320, range: 360, aim: 1, freeze: 0.25 } },
  ghost: { name: '서리 망령', sp: { key: 'pl_m_frostghost', fps: 8, scale: 2 }, art: 'ghost', pal: 'ghost', ai: 'fly', ghost: 1, hp: 520, atk: 52, def: 12, spd: 80, exp: 100, gold: 50, fire: 1.2, holy: 1.6, freeze: 0.2, aggro: 340 },
  sirin: { name: '대사제 시린', sp: { key: 'pl_b_sirin', atk: 'pl_b_sirin_atk', fps: 6, scale: 2 }, look: 'priest', boss: 'sirin', scale: 3, hp: 7500, atk: 58, def: 24, exp: 1900, gold: 1200, fire: 1 },
  kael: { name: '카엘', sp: { hero: 'kael' }, look: 'kael', boss: 'kael', scale: 3, hp: 9000, atk: 66, def: 28, exp: 0, gold: 0, fire: 1 },
  heart: { name: '겨울의 심장', sp: { key: 'pl_b_heart', fps: 5, scale: 2 }, art: 'heart', pal: 'heart', boss: 'heart', scale: 5, hp: 12000, atk: 74, def: 30, exp: 0, gold: 0, fire: 1.2, holy: 1.2 },
  dragon: { name: '염천사 이그나르', sp: { key: 'pl_b_ignar', atk: 'pl_b_ignar_atk', fps: 6, scale: 2 }, art: 'dragon', pal: 'dragon', boss: 'dragon', scale: 5, hp: 20000, atk: 100, def: 40, exp: 6000, gold: 5000, fire: 0.6, holy: 1 },
};
