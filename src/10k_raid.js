// 2026-12-18 IDEAS 7차 TOP 1 「서리 습격」: the cult re-freezes one lit beacon. Walk there and hold off the waves.
// A raided beacon drops out of the beacon paths until it is relit. Only one raid at a time.
const RAID_MAPS = ['plains', 'forest', 'ashpath'];
const raidOk = () => P.flags.gateSnow && P.flags.beaconQ && !isKael() && !P.flags.ending;
function startRaid(why) {
  if (!raidOk() || P.raid) return;
  const lit = [1, 2, 3].filter(i => P.flags['beacon' + i]); if (!lit.length) return;
  const i = lit[Math.floor(Math.random() * lit.length)];
  P.raid = i; P.raidT = P.time;
  const nm = MAPS[RAID_MAPS[i - 1]].name.split(' · ')[0];
  setTimeoutW(why === 'boss' ? 4.5 : 1.2, () => toast(`서리 습격 — ${nm} 봉화가 얼어붙었다`, UI.accent));
}
{ // triggers: a boss falls, or 25 minutes of play pass since the last raid
  const bd = bossDie; bossDie = function (m) { bd(m); startRaid('boss'); };
  const wt = warpTo; warpTo = async function (map, sp) { await wt(map, sp); if (P.time - (P.raidT || 0) > 25 * 60) startRaid('time'); };
}
{ // raided beacons are not on the path
  const pn = pathNodes; pathNodes = () => pn().filter(n => !(P.raid && n[1] === 'beacon' + P.raid));
}
const RAID_WAVES = () => {
  const w = [['frostwolf', 'wisp', 'priest'], ['frostwolf', 'frostwolf', 'wisp', 'priest']];
  if (P.flags.gateCit) w.push(['knight', 'frostwolf', 'priest']);
  return w;
};
RAID_MAPS.forEach((id, k) => {
  const i = k + 1;
  for (const ch in MAPS[id].legend) {
    const e = MAPS[id].legend[ch].e; if (!e || e.id !== 'beacon' + i) continue;
    e.fire = () => !!P.flags['beacon' + i] && P.raid !== i; e.fireY = 40; e.fireS = 1.1;
    const old = e.talk;
    e.talk = async function () {
      if (P.raid !== i) return old.apply(this, arguments);
      await say('', '봉화가 두꺼운 서리에 덮여 있다. 얼음 결정 사이로 교단의 문장이 빛난다.');
      await say('이그니', '교단 놈들이 또 얼렸어! 다시 붙이려면… 주변을 먼저 치워야 해!');
      const h = World.hero, waves = RAID_WAVES();
      for (let n = 0; n < waves.length; n++) {
        toast(`서리 습격 ${n + 1}/${waves.length}`, UI.accent);
        const r = await battle(waves[n], { x: h.x + h.w / 2 + (n % 2 ? -1 : 1) * 200, arena: [h.x - 12 * TS, h.x + 12 * TS], canLose: 0 });
        if (r !== 'win') return;
      }
      P.raid = 0; P.raidT = P.time; P.flags.raidsDone = (P.flags.raidsDone || 0) + 1;
      Snd.sfx('boom'); flash('#ffa630', 0.4);
      for (let j = 0; j < 30; j++) emit(this.x + rnd(-10, 10), this.y - 30, 1, { cols: FIRE, ang: -Math.PI / 2, spread: 0.5, smin: 60, smax: 200, size: 6, lmax: 0.8, layer: 1 });
      await say('', '서리가 녹아내리고 봉화가 다시 타오른다!');
      const g = 150 + 50 * waves.length; P.gold += g;
      await give('ore', 3); await give('pelt', 2); toast(`+${g} 골드`);
    };
  }
});
{ // quest log line
  const ql = questList;
  questList = function () {
    const q = ql();
    if (P.raid && !isKael()) q.splice(1, 0, ['서리 습격', `얼어붙은 ${MAPS[RAID_MAPS[P.raid - 1]].name.split(' · ')[0]} 봉화로 가서 교단을 몰아내자. (봉화 길로는 갈 수 없다)`]);
    return q;
  };
}
