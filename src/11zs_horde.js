// ===================== 「대격변」 1: 무리 (2026-12-23 user: "몬스터 재생수가 너무 적어, 대격변이 필요해") =====================
// Every field map that has monsters gets packs of the same kinds around them, on every floor a monster can stand on, and they come back fast.
// Pack members are weaker and give less, so one clear is worth more than before without doubling the level curve. Placed monsters are untouched.
const HORDE = {
  per: 4.5,       // one monster for this many floor tiles
  cap: 64,        // most monsters on one map
  reach: 14,      // only within this many tiles of a placed monster: boss rooms, camps and story corners stay as empty as they were
  hp: 0.55, atk: 0.7, exp: 0.4, gold: 0.4, drop: 0.3,
  back: 7, backNear: 12, // seconds until a dead one returns: hero off its screen / hero close
};
const HORDE_OFF = ['cartrun', 'hollowtree', 'mirrorhall', 'trial', 'roots', 'chaintower'];
const HORDE_NO = { golem: 1, frostgolem: 1, crucible: 1, lavacrab: 1, charbrute: 1 }; // big or one-of-a-kind monsters are not multiplied
function hordeWeak(m) {
  const d = m.d; if (m.boss || m.elite) return m;
  m.d = Object.assign({}, d, { hp: Math.max(1, Math.round(d.hp * HORDE.hp)), atk: Math.max(1, Math.round(d.atk * HORDE.atk)), exp: Math.max(1, Math.round(d.exp * HORDE.exp)), gold: Math.round((d.gold || 0) * HORDE.gold), drop: (d.drop || []).map(([id, c]) => [id, c * HORDE.drop]) });
  m.hp = m.max = m.d.hp; m.horde = 1; return m;
}
// floors the hero can get to: flood from the entrances through open cells, then keep runs of 3+ standing tiles
function hordeFloors() {
  const W0 = World, w = W0.w, h = W0.h, open = (x, y) => x >= 0 && x < w && y >= 0 && y < h && W0.grid[y][x] !== '#' && W0.grid[y][x] !== 'I';
  const seen = new Uint8Array(w * h), q = []; const push = (x, y) => { if (open(x, y) && !seen[y * w + x]) { seen[y * w + x] = 1; q.push([x, y]); } };
  push(Math.floor(heroCX() / TS), Math.floor((W0.hero.y + W0.hero.h - 4) / TS));
  while (q.length) { const [x, y] = q.pop(); push(x + 1, y); push(x - 1, y); push(x, y + 1); push(x, y - 1); }
  const stand = (x, y) => y > 1 && y < h - 1 && seen[y * w + x] && W0.grid[y][x] === '.' && W0.grid[y - 1][x] === '.' && (W0.grid[y + 1][x] === '#' || W0.grid[y + 1][x] === '=') && !(W0.m.thinAt && W0.m.thinAt(x, y + 1)); // nobody is born on thin ice
  const runs = [];
  for (let y = 2; y < h - 1; y++) for (let x = 1; x < w - 1; x++) if (stand(x, y)) { let e = x; while (e + 1 < w - 1 && stand(e + 1, y)) e++; if (e - x >= 2) runs.push([x, e, y]); x = e + 1; }
  return runs;
}
function hordeFill() {
  const W0 = World, m = W0.m; if (!m || m.safe || HORDE_OFF.includes(W0.id) || (window.__noHorde && !m.hordeTest)) return;
  const base = W0.mons.filter(o => o.alive && !o.boss && o.respawn !== false || o.elite); if (base.length < 4) return;
  const tile = o => [o.sx / TS - 0.5, Math.round(o.sy / TS) - 1];
  const bt = base.map(o => ({ o, t: tile(o) })), pool = bt.filter(b => !b.o.elite && !HORDE_NO[b.o.id]); if (!pool.length) return;
  const keep = W0.ents.filter(e => ['npc', 'save', 'door', 'portal', 'trig', 'obj'].includes(e.type)).map(e => [e.x / TS, e.y / TS - 1]);
  const hx = heroCX() / TS, hy = (W0.hero.y + W0.hero.h) / TS - 1;
  const doors = Object.values(W0.sps || {}).map(p => [p[0] / TS, p[1] / TS - 1]);
  let n = W0.mons.length;
  for (const [x0, x1, y] of hordeFloors()) {
    let have = bt.filter(b => b.t[0] >= x0 - 1 && b.t[0] <= x1 + 1 && Math.abs(b.t[1] - y) <= 3).length;
    const want = Math.round((x1 - x0 + 1) / HORDE.per); if (want <= have) continue;
    for (let i = 0; i < want - have && n < HORDE.cap; i++) {
      const x = x0 + 0.5 + (i + 0.5) * (x1 - x0) / (want - have) + rnd(-0.6, 0.6);
      if (keep.some(k => Math.abs(k[0] - x) < 6 && Math.abs(k[1] - y) < 4) || doors.some(k => Math.abs(k[0] - x) < 8 && Math.abs(k[1] - y) < 5) || (Math.abs(hx - x) < 12 && Math.abs(hy - y) < 6)) continue;
      let best = null, bd = 1e9; for (const b of pool) { const d = Math.abs(b.t[0] - x) + Math.abs(b.t[1] - y) * 1.5 + rnd(0, 8); if (d < bd) { bd = d; best = b; } }
      if (!bt.some(b => Math.abs(b.t[0] - x) < HORDE.reach)) continue;
      const px = x * TS + TS / 2 - TS / 2, py = (y + 1) * TS, o = spawnMon(!best.o.fly && typeof swarmPick === 'function' && swarmPick(m) || best.o.id, px, best.o.fly ? py - rnd(1, 2.5) * TS : py);
      const bad = [0, 1].some(k => solidT(Math.floor((o.x + (k ? o.w - 2 : 2)) / TS), Math.floor((o.y + 4) / TS))); // too tall for a low ceiling
      if (bad) { W0.mons.pop(); continue; }
      hordeWeak(o); n++;
    }
  }
}
{
  const ld = World.load;
  World.load = function () { const r = ld.apply(this, arguments); if (this.hero && MAPS[this.id]) hordeFill(); return r; };
}
// faster return: called from monUpdate (07_action.js)
function monBack(m) {
  const off = Math.abs(heroCX() - m.sx) > W * 0.55 || Math.abs(World.hero.y - m.sy) > VIEW_H * 0.7;
  return m.deadT > (off ? HORDE.back : HORDE.backNear) && (off || Math.abs(heroCX() - m.sx) > 200);
}
window.HORDE = HORDE;
