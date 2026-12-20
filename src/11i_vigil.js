// IDEAS 24차-1 「문 앞의 밤샘」, small version: back from the eve, Rian finds Kael holding the throne door alone and joins him
// for three waves until dawn, then tells him one farewell from Harven. New flag vigilDone; old saves past the eve just get the scene.
// shortcut: no door "tightening" gauge, no Kael down/revive, no gift effects; add them if the fight feels flat.
mainQ.vigilNeeded = () => P.flags.eveDone && !P.flags.vigilDone && P.flags.kaelAlly && !P.flags.kaelDone && !P.flags.ending && !isKael();
async function vigilScene() {
  const h = World.hero, arena = [h.x - 10 * TS, h.x + 10 * TS];
  await say('', '왕좌 문 앞. 바닥에 타다 만 뿌리 조각이 흩어져 있다. 카엘의 어깨까지 서리가 올라와 있다.');
  await say('카엘', '…왔나. 네가 간 뒤로 밤새 뿌리 찌꺼기가 문틈으로 기어 나오더군. 심장이 마지막 힘을 짜내고 있다.');
  if (P.eq && P.eq.acc === 'olenbadge') await say('카엘', '순찰대 휘장이군. 그 마을은 너를 잘 키웠다.');
  await say(R_(), '등 맡길게요, 카엘. 동틀 때까지!');
  const waves = [['rootling', 'rootling', 'ghost'], ['rootling', 'ghost', 'ghost', 'rootling'], ['knight', 'rootling', 'ghost']];
  for (let n = 0; n < waves.length; n++) {
    toast(`문 앞의 밤샘 ${n + 1}/${waves.length}`, UI.accent);
    const r = await battle(waves[n], { x: h.x + (n % 2 ? -1 : 1) * 200, arena, canLose: 1 });
    if (r !== 'win') return; // canLose revives in place; talk to the door again to retry
  }
  P.flags.vigilDone = 1; Snd.sfx('item'); flash('#ffe070', 0.4);
  await say('', '성채 창 너머로 희미하게 동이 튼다. 문틈의 고동이 잦아들었다.');
  await say('카엘', '(언 손을 리안의 불에 녹이며) …네 마을 사람들 얘기를 해 다오. 들어가기 전에.');
  const kept = EVE_PROMISES.filter(p => p.cond());
  const pick = kept.length ? kept[(await choose(kept.map(p => p.who), {})) || 0] : null;
  if (pick) { await say(R_(), `${pick.who}이(가) 그랬어요. 「${pick.say[pick.say.length - 1]}」`); await say('카엘', '…좋은 말이군. 서리골에도 그런 사람들이 다시 살게 될 거다.'); }
  else { await say(R_(), '스승님이 그러셨어요. 「다녀오렴」이라고.'); await say('카엘', '…돌아올 곳이 있다는 말이군. 그럼 돌아가야지, 둘 다.'); }
  toast('주 임무: 왕좌로');
}
{ // the throne door: after the eve, the vigil
  const v = MAPS.citadel2.legend.V.e, oldLock = v.lock, oldLocked = v.locked;
  v.lock = () => oldLock() && !mainQ.vigilNeeded();
  v.locked = async () => { if (!oldLock() || !mainQ.vigilNeeded()) return oldLocked(); await vigilScene(); };
}
