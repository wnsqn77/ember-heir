// IDEAS 20차-1 「화로지기의 순회」, small version: after the ending the board sends Rian to a re-frozen beacon (the raid fight),
// stage 1~10, enemies +25% hp/atk per stage, a rarity-floored item on success.
// shortcut: no region pick, map variants or epilogue scenes; add them if players run out of reasons to repeat it.
const tourOk = () => P.flags.ending && !isKael() && [1, 2, 3].some(i => P.flags['beacon' + i]);
const tourLv = () => P.tourLv || 1;
{
  const bb = bountyBoard;
  bountyBoard = async function () {
    if (!tourOk()) return bb.apply(this, arguments);
    const c = await choose([P.raid ? '순회 중 (얼어붙은 봉화로)' : `화로지기의 순회 (불길 ${tourLv()}단계)`, '의뢰 게시판', '그만둔다'], { cancel: 1 });
    if (c === 1) return bb.apply(this, arguments);
    if (c !== 0 || P.raid) return;
    const lit = [1, 2, 3].filter(i => P.flags['beacon' + i]), i = lit[rndi(0, lit.length - 1)];
    P.raid = i; P.tourOn = 1;
    await say('엘다', `${MAPS[RAID_MAPS[i - 1]].name.split(' · ')[0]} 봉화가 다시 식었다는구나. 불길 ${tourLv()}단계, 만만치 않을 게다. 화로지기의 일이다.`);
  };
}
{ // stage scaling for the beacon fight only
  const _spawn = spawnMon;
  spawnMon = function (id, x, y, o) {
    const m = _spawn.apply(this, arguments);
    if (m && P.tourOn && World.raidB && o && o.inFight) { const k = 1 + 0.25 * tourLv(); m.d = Object.assign({}, m.d, { hp: Math.round(m.d.hp * k), atk: Math.round(m.d.atk * k) }); m.hp = m.max = m.d.hp; }
    return m;
  };
}
RAID_MAPS.forEach((id, k) => { // reward when the raid talk ends with the beacon relit
  for (const ch in MAPS[id].legend) {
    const e = MAPS[id].legend[ch].e; if (!e || e.id !== 'beacon' + (k + 1)) continue;
    const old = e.talk;
    e.talk = async function () {
      const was = P.tourOn && P.raid === k + 1;
      await old.apply(this, arguments);
      if (!was || P.raid) return;
      const lv = tourLv(), rar = Math.max(rollRarity(2), lv >= 6 ? 5 : lv >= 3 ? 4 : 3), gid = newGenId();
      LOOT_PENDING[gid] = genItem(rar, clamp(P.lv + 2, 1, 42)); genMaterialize(gid); dropItem(heroCX(), World.hero.y, gid);
      P.tourOn = 0; P.tourLv = Math.min(10, lv + 1);
      toast(lv < 10 ? `순회 완료 — 불길 ${P.tourLv}단계가 열렸다` : '순회 완료 — 불길 10단계', UI.accent);
    };
  }
});
