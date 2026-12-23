// ===================== 「오늘의 사냥터」 (2026-12-25, IDEAS 83차-1) =====================
// The Harven board marks one map with a red nail. There the packs (11zs) are about twice as thick, come back sooner and carry half as much gold again.
// Sixty kills there pay a little and the nail moves to another map that has been visited. It is never asked for: walking in is enough.
// New save field: P.hunt { id, left, n }. New flag: huntTip. Rian's run only.
const HUNT = { need: 60, per: 2.3, cap: 88, back: 4, backNear: 8, gold: 1.5, maps: ['plains', 'forest', 'mines1', 'snow1', 'mines2', 'citadel1', 'snow2', 'citadel2', 'hotcave'].filter(id => MAPS[id]) };
const HUNT_OLD = { per: HORDE.per, cap: HORDE.cap, back: HORDE.back, backNear: HORDE.backNear };
const huntMaps = () => HUNT.maps.filter(id => nodeSeen(id) || (P.seen || {})[id]);
const huntOpen = () => !isKael() && !P.tale && !!P.flags.ember1 && huntMaps().length >= 2;
function huntNow() { // picks one when there is none
  if (!huntOpen()) return null; const H = P.hunt; if (H && MAPS[H.id] && H.left > 0) return H;
  const n = H ? H.n + 1 : 0, old = H && H.id, L = huntMaps().filter(id => id !== old); return P.hunt = { id: L[(n * 5 + 1) % L.length], left: HUNT.need, n };
}
const huntHere = () => { const H = huntNow(); return H && H.id === World.id ? H : null; };
async function huntBoard() {
  const H = huntNow(); if (!H) return;
  await say('의뢰 게시판', `붉은 못이 「${MAPS[H.id].name}」에 박혀 있다.\n지금 몬스터 떼가 몰려 있는 곳이다. 골드도 더 많이 떨어진다.\n${HUNT.need}마리를 잡으면 다른 곳으로 옮겨 간다. (남은 수 ${H.left})`);
}
function huntPay(H) {
  const g = 200 + P.lv * 20; P.gold += g; addItem('hipotion', 1); Snd.sfx('lvl'); H.left = 0; const nx = huntNow();
  toast(`사냥터 정리 끝! ${g} G · ${itemName('hipotion')}`, UI.accent); toast(`다음 사냥터: ${MAPS[nx.id].name}`, UI.accent);
}
{
  const ld = World.load; World.load = function (id) {
    const H = P && P.flags && MAPS[id] ? huntNow() : null, on = !!H && H.id === id; Object.assign(HORDE, on ? { per: HUNT.per, cap: HUNT.cap, back: HUNT.back, backNear: HUNT.backNear } : HUNT_OLD);
    const r = ld.apply(this, arguments);
    if (on && this.id === id) { for (const m of this.mons) if (m.horde) m.d.gold = Math.max(1, Math.round((m.d.gold || 0) * HUNT.gold)); toast(`오늘의 사냥터 (남은 수 ${H.left})`, UI.accent); if (!P.flags.huntTip) { P.flags.huntTip = 1; toast('떼가 몰려 있고 골드가 더 떨어진다', UI.accent); } }
    return r;
  };
  const km = killMon; killMon = function (m) {
    const was = m && m.alive && !m.boss, r = km.apply(this, arguments); if (!was || m.alive) return r; const H = huntHere(); if (!H) return r;
    H.left--; if (H.left <= 0) huntPay(H); else if (H.left === 30 || H.left === 10) toast(`오늘의 사냥터: ${H.left}마리 남았다`, UI.accent); return r;
  };
}
window.tHunt = () => ({ now: huntNow(), maps: huntMaps(), H: Object.assign({}, HORDE) }); // tests only
