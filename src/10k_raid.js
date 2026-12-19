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
// raiders appear on the beacon's own ledge (the beacons stand on small high platforms), both ends in turn
async function raidBattle(ids, bx, by, side) {
  const ly = Math.floor(by / TS), tx = Math.floor(bx / TS); // ly = the ledge row under the beacon
  const fl = x => /[#=]/.test(((World.grid[ly] || [])[x]) || '');
  let a = tx; while (a > 0 && fl(a - 1)) a--;
  let b = tx; while (b < World.w - 1 && fl(b + 1)) b++;
  const spots = []; for (let x = a; x <= b; x++) if (Math.abs(x - tx) >= 2) spots.push(x);
  if (!spots.length) spots.push(tx - 3, tx + 3);
  spots.sort((p, q) => side * (q - p));
  const list = ids.map((id, k) => { const x = spots[k % spots.length] * TS + TS / 2; return spawnMon(id, x, floorY(x, by - 40), { respawn: false, angry: 30, spawnT: 0.6 + k * 0.2, inFight: 1 }); });
  World.arenaFloor = by;
  return fight(list, { arena: [bx - 12 * TS, bx + 12 * TS], canLose: 0 });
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
    Object.defineProperty(e, 'fireS', { get() { return this.fireBig && gameTime - this.fireBig < 3 ? 2.2 : 1.1; }, set() {}, configurable: true });
    const old = e.talk;
    e.talk = async function () {
      if (P.raid !== i) return old.apply(this, arguments);
      await say('', '봉화가 두꺼운 서리에 덮여 있다. 얼음 결정 사이로 교단의 문장이 빛난다.');
      await say('이그니', '교단 놈들이 또 얼렸어! 다시 붙이려면… 주변을 먼저 치워야 해!');
      const waves = RAID_WAVES(), bx = this.x, by = this.y;
      const B = World.raidB = { x: bx, y: by, warm: 100, failed: false, t: 0 };
      for (let n = 0; n < waves.length; n++) {
        toast(`서리 습격 ${n + 1}/${waves.length} — 봉화를 지켜라`, UI.accent);
        const side = n % 2 ? -1 : 1;
        const r = await raidBattle(waves[n], bx, by, side);
        if (r !== 'win') { World.raidB = null; return; }
        if (B.failed) break;
        B.warm = Math.min(100, B.warm + 15);
      }
      World.raidB = null;
      if (B.failed) { Snd.sfx('ice'); await say('', '봉화가 완전히 얼어붙었다… 교단은 물러갔지만 불은 다시 붙지 않았다.'); await say('이그니', '한 번 더 해 보자! 이번엔 봉화 곁을 지키면서!'); return; }
      P.raid = 0; P.raidT = P.time; P.flags.raidsDone = (P.flags.raidsDone || 0) + 1;
      Snd.sfx('boom'); flash('#ffa630', 0.4); this.fireBig = gameTime;
      for (let j = 0; j < 30; j++) emit(bx + rnd(-10, 10), by - 30, 1, { cols: FIRE, ang: -Math.PI / 2, spread: 0.5, smin: 60, smax: 200, size: 6, lmax: 0.8, layer: 1 });
      const w = Math.round(B.warm);
      await say('', `서리가 녹아내리고 봉화가 다시 타오른다! (남은 온기 ${w})`);
      const g = 150 + 50 * waves.length; P.gold += g;
      if (w >= 30) { await give('ore', 3); await give('pelt', 2); } else { await give('ore', 2); await give('pelt', 1); }
      if (w >= 70) await give('heatgem', 1);
      toast(`+${g} 골드`);
    };
  }
});
{ // quest log line
  const ql = questList;
  questList = function () {
    const q = ql();
    if (P.raid && !isKael()) q.splice(0, 0, ['서리 습격', `얼어붙은 ${MAPS[RAID_MAPS[P.raid - 1]].name.split(' · ')[0]} 봉화로 가서 교단을 몰아내자. (봉화 길로는 갈 수 없다)`]);
    return q;
  };
}

// 「봉화 온기」 (IDEAS 8차-1): the raided beacon has 100 warmth. Raid monsters head for it when the hero is far away,
// drain it while they stand next to it, and their shots drain it too. Standing by the beacon warms it back up.
{
  const mu = monUpdate; let lastT = -1;
  monUpdate = function (m, dt) {
    const B = World.raidB;
    if (!B || !World.fight || !m.inFight || !m.alive) return mu(m, dt);
    if (lastT !== gameTime) { lastT = gameTime; raidTick(B, dt); }
    const h = World.hero, mx = m.x + m.w / 2, far = Math.abs(heroCX() - mx) > 4 * TS, nearB = Math.abs(mx - B.x) < 1.2 * TS;
    if (far && !nearB) { // walk toward the beacon instead of the hero
      const real = World.hero; World.hero = { x: B.x - 11, y: B.y - 64, w: 22, h: 64, st: {}, dead: false, face: 1, vx: 0, vy: 0 };
      try { m.angry = Math.max(m.angry || 0, 1); mu(m, dt); } finally { World.hero = real; }
      return;
    }
    return mu(m, dt);
  };
  function raidTick(B, dt) {
    if (B.failed) return;
    const near = World.fight.mons.filter(o => o.alive && Math.abs(o.x + o.w / 2 - B.x) < 1.2 * TS && Math.abs(o.y + o.h - B.y) < 2 * TS).length;
    B.warm -= near * 6 * dt;
    for (const o of World.haz) if (!o.raidHit && o.x < B.x + 16 && o.x + o.w > B.x - 16 && o.y < B.y && o.y + o.h > B.y - 48) { o.raidHit = 1; B.warm -= 4; }
    if (Math.abs(heroCX() - B.x) < 1.5 * TS) B.warm = Math.min(100, B.warm + 2 * dt);
    if (near && Math.random() < 0.2) emit(B.x + rnd(-10, 10), B.y - 30, 1, { cols: ['#fffaf0', '#cfeaff', '#7ab8f0'], ang: -Math.PI / 2, spread: 0.8, smin: 20, smax: 60, size: 4, lmax: 0.5, layer: 1 });
    if (B.warm <= 0) {
      B.warm = 0; B.failed = true;
      for (const o of World.fight.mons) if (o.alive) { o.alive = false; o.deadT = 9; o.respawn = false; emit(o.x + o.w / 2, o.y + o.h / 2, 10, { cols: ['#cfeaff', '#7ab8f0'], layer: 1 }); }
    }
  }
  const hud = drawHUD;
  drawHUD = function () {
    hud.apply(this, arguments);
    const B = World.raidB; if (!B || !World.fight) return;
    const cx = Math.round(B.x - World.cam.x), cy = Math.max(150, Math.round(B.y - World.cam.y) - 96);
    if (cx < -40 || cx > W + 40) return;
    ctx.fillStyle = UI.ink; ctx.fillRect(cx - 34, cy - 2, 68, 10);
    ctx.fillStyle = UI.frame; ctx.fillRect(cx - 32, cy, 64, 6);
    ctx.fillStyle = B.warm > 30 ? UI.accent : '#7ab8f0'; ctx.fillRect(cx - 32, cy, Math.round(64 * B.warm / 100), 6);
    txt('온기', cx, cy - 24, UI.text, 20, 'center');
  };
}
