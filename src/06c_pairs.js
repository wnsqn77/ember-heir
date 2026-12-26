// ===================== 「갈래 어울림」 (IDEAS 49차-2) =====================
// When two attributes are both 10 or more, that pair lights up and one skill gains a behaviour. No damage, cooldown or
// duration number changes: only who gets aimed at, who gets pushed, and a little heat. Rian's run only (attrsOn).
// Hooks: 07e (spirit target, golem target, golem rush), 07_action hurtHero (knockback), 09 status screen; casts are wrapped in 11zd_.
const PAIR_NEED = 10;
const PAIRS = [
  { a: 'int', b: 'spi', name: '가리킨 불', desc: '작열에 맞은 적을 불씨 정령이 먼저 노린다' },
  { a: 'str', b: 'end', name: '뿌리박은 칼', desc: '내 용암 웅덩이 위에서는 맞아도 밀려나지 않는다' },
  { a: 'str', b: 'spi', name: '셋째 칼의 어깨', desc: '화염검 세 번째마다 화염 골렘이 어깨로 들이받는다' },
  { a: 'int', b: 'end', name: '끓는 땅의 불', desc: '내 용암 웅덩이 위에서 작열을 쓰면 열기 +3' },
  { a: 'str', b: 'int', name: '칼끝의 눈', desc: '화염검 검기가 앞쪽 적의 높이를 따라간다' },
  { a: 'spi', b: 'end', name: '지켜 주는 돌', desc: '나를 때린 적에게 화염 골렘이 먼저 간다' },
];
const pairLit = (p, at) => at[p.a] >= PAIR_NEED && at[p.b] >= PAIR_NEED;
function pairOn(a, b) { if (!attrsOn() || isKael()) return false; const at = attrs(); return at[a] >= PAIR_NEED && at[b] >= PAIR_NEED; }
function pairsLit() { if (!attrsOn() || isKael()) return []; const at = attrs(); return PAIRS.filter(p => pairLit(p, at)); }
const pairNear = (m, x, y, r) => m && m.alive && !m.hidden && !(m.spawnT > 0) && World.mons.includes(m) && Math.hypot(m.x + m.w / 2 - x, m.y + m.h / 2 - y) < r;
// is the hero standing on a lava pool he threw?
function onOwnLava() {
  const h = World.hero, fy = h.y + h.h;
  return World.hits.some(o => o.draw === 'lavapool' && o.t < o.life && Math.abs(o.x - heroCX()) < o.w / 2 + 6 && Math.abs(o.y + o.h / 2 - fy) < 20);
}
// 지능+정신: the last enemy scorch hit, for 4 s
function pairMarked(a, r) { const k = World.pairMark; return k && gameTime < k.until && pairNear(k.m, a.x, a.y, r) && pairOn('int', 'spi') ? k.m : null; }
// 정신+인내: the last enemy that hit Rian, for 4 s
function pairGuard(a, r) { const k = World.pairFoe; return k && gameTime < k.until && pairNear(k.m, a.x + a.w / 2, a.y + a.h / 2, r) && pairOn('spi', 'end') ? k.m : null; }
function pairHurt(src) {
  let m = src && src.d && src.alive ? src : null;
  if (!m && src && src.vx) { // a shot does not know who fired it: take the nearest enemy on the side it came from
    const x = heroCX(), side = -Math.sign(src.vx); let bd = 480;
    for (const o of World.mons) { const dx = (o.x + o.w / 2 - x) * side; if (o.alive && !o.hidden && dx > 0 && dx < bd) { bd = dx; m = o; } }
  }
  if (m) World.pairFoe = { m, until: gameTime + 4 };
}
// 힘+인내
function pairStand() { return pairOn('str', 'end') && onOwnLava(); }
// 힘+정신: the golem's short shoulder charge — a stagger, no damage
function pairRush(a, dt) {
  a.rushT -= dt; a.vx = a.face * 380;
  const m = World.mons.find(m => m.alive && !m.hidden && !(m.spawnT > 0) && ov(a, m)); if (!m) return;
  a.rushT = 0; a.vx = 0; a.atkT = Math.max(a.atkT, 0.3);
  if (!m.boss) { m.stun = Math.max(m.stun || 0, 0.2); m.vx = a.face * 120; }
  Snd.sfx('hit'); shake(2); fxMark('impact', m.x + m.w / 2, m.y + m.h / 2, 0.12, { dir: a.face, big: 1, acc: '#ffa630' });
}
// status screen: names of the lit pairs, and what each does one after another
function drawPairs(x, y) {
  const L = pairsLit(); txt('어울림', x, y, UI.accent, 20);
  if (!L.length) { txt(`두 능력치가 모두 ${PAIR_NEED} 이상이면 켜진다`, x, y + 26, UI.dim, 20); return; }
  const cur = Math.floor(gameTime / 3) % L.length;
  L.forEach((p, i) => txt(p.name, x + (i % 2) * 170, y + 26 + Math.floor(i / 2) * 26, i === cur ? UI.text : UI.dim, 20));
  txt(`${ATTR[L[cur].a].name}+${ATTR[L[cur].b].name} · ${L[cur].desc}`, x, 420, UI.text, 20);
}
