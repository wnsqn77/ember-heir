// 2026-12-18 IDEAS 6차 TOP 1 「봉화 길」: lit beacons, rested campfires and lit citadel braziers link up.
// From any of them the hero can jump to another one. Opens after the three-beacon quest starts (P.flags.beaconQ).
const LINK_HOME = ['village', 'inn', '하르벤 마을'];
// every campfire save point gets a spawn marker one tile to its left
for (const id in MAPS) { const m = MAPS[id]; for (const k in (m.legend || {})) { const e = m.legend[k] && m.legend[k].e; if (e && typeof e === 'object' && e.type === 'save') e.spId = 'camp'; } }
['citadel1', 'citadel2'].forEach(id => { const r = MAPS[id] && MAPS[id].legend.r; if (r) r.e.spId = r.e.id; });
[1, 2, 3].forEach(i => { for (const id of ['plains', 'forest', 'ashpath']) for (const k in MAPS[id].legend) { const e = MAPS[id].legend[k].e; if (e && e.id === 'beacon' + i) e.spId = 'beacon' + i; } });
function pathNodes() {
  const L = [LINK_HOME], f = P.flags;
  [['plains', 1], ['forest', 2], ['ashpath', 3]].forEach(([m, i]) => { if (f['beacon' + i]) L.push([m, 'beacon' + i, MAPS[m].name.split(' · ')[0] + ' 봉화']); });
  for (const m of Object.keys(P.links || {})) if (MAPS[m]) L.push([m, 'camp', MAPS[m].name]);
  ['rest1', 'rest2'].forEach((r, i) => { if (f['lit_' + r]) L.push(['citadel' + (i + 1), r, MAPS['citadel' + (i + 1)].name + ' 화로']); });
  return L;
}
const pathOpen = () => P.flags.beaconQ && !isKael() && !World.fight && !World.arena;
async function beaconPath() {
  const here = World.id, L = pathNodes().filter(n => !(n[0] === here));
  if (!L.length) return say('이그니', '아직 이어진 불이 없어. 봉화나 모닥불에 불을 더 붙이자!');
  const c = await choose(L.map(n => n[2]).concat(['그만둔다']), { cancel: 1 });
  if (c == null || c < 0 || c >= L.length) return;
  const [m, sp] = L[c];
  Snd.sfx('fire'); flash('#ffa630', 0.5);
  for (let i = 0; i < 30; i++) emit(heroCX() + rnd(-12, 12), World.hero.y + 60, 1, { cols: FIRE, ang: -Math.PI / 2, spread: 0.3, smin: 120, smax: 320, size: 6, lmax: 0.7, layer: 1 });
  await wait(0.5);
  await warpTo(m, sp);
  for (let i = 0; i < 24; i++) emit(heroCX() + rnd(-16, 16), World.hero.y + 50, 1, { cols: FIRE, ang: -Math.PI / 2, spread: 1, smin: 60, smax: 200, size: 5, lmax: 0.6, layer: 1 });
}
restSave = async function (e) {
  if (!isKael()) { P.links = P.links || {}; P.links[World.id] = 1; }
  const opts = ['쉬면서 기록한다']; if (pathOpen()) opts.push('봉화 길'); opts.push('그만둔다');
  const c = await choose(opts, { cancel: 1 }); if (c == null || c < 0 || opts[c] === '그만둔다') return;
  if (opts[c] === '봉화 길') return beaconPath();
  const s = stats(); P.hp = s.hp; P.mp = s.mp; World.hero.st = {}; Snd.sfx('heal');
  for (let i = 0; i < 20; i++) emit(heroCX(), World.hero.y + 40, 1, { cols: ['#fff', '#ffe0a0', '#ffb040'], ang: -Math.PI / 2, spread: 0.8, smin: 30, smax: 120, size: 5, layer: 1 });
  saveGame();
  await say('', e.msg || '따뜻한 불 곁에서 쉬었다. HP와 MP가 회복되고, 여정이 기록되었다.');
};
// lit beacons and citadel braziers offer the path too
function wrapPathTalk(e, lit) {
  const old = e.talk;
  e.talk = async function () {
    if (lit() && pathOpen()) { const c = await choose(['봉화 길', '불을 살핀다'], { cancel: 1 }); if (c === 0) return beaconPath(); if (c == null || c < 0) return; }
    return old.apply(this, arguments);
  };
}
[['plains', 1], ['forest', 2], ['ashpath', 3]].forEach(([m, i]) => { for (const k in MAPS[m].legend) { const e = MAPS[m].legend[k].e; if (e && e.id === 'beacon' + i) wrapPathTalk(e, () => P.flags['beacon' + i]); } });
['citadel1', 'citadel2'].forEach(id => { const r = MAPS[id] && MAPS[id].legend.r; if (r) wrapPathTalk(r.e, () => P.flags['lit_' + r.e.id]); });
