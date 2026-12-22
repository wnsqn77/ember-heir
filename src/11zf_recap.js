// ======================= 「지난 이야기」 (IDEAS 50차-5) =======================
// Continuing a save from the title after 3 hours or more opens one small window: the chapter closed last, the main task, and up
// to two open main-road chapters. The world waits behind it and any key closes it, so nothing is lost by reading slowly.
// Everything is read from the save (P.lastSave, questList). New flag only: chLast (title of the chapter closed last).
const RECAP_AFTER = 3 * 3600e3;
function awayText(ms) { const h = Math.floor(ms / 3600e3); return h < 24 ? `${h}시간 만에` : `${Math.floor(h / 24)}일 만에`; }
function recapRows() {
  const f = P.flags, q = questList() || [], rows = [];
  if (f.chLast && !isKael()) rows.push(['마지막에 마친 장', f.chLast]);
  const m = q.find(e => !e[2] && (e[0] === '주 임무' || e[0] === '카엘의 이야기'));
  if (m) rows.push(['지금 할 일', m[1]]);
  if (!isKael()) {
    const open = q.filter(e => !e[2] && CH_MAIN.has(chName(e[0])));
    for (const e of open.slice(0, 2)) rows.push([`이어지는 장: ${chName(e[0])}`, e[1]]);
    if (open.length > 2) rows.push(['그 밖에', `열려 있는 본편 장이 ${open.length - 2}개 더 있다.`]);
  }
  return rows;
}
function makeRecap(away) {
  const bw = 760, rows = recapRows().map(([k, v]) => [k, wrap(String(v), bw - 72, 20).slice(0, 2)]);
  const bh = R4(124 + rows.reduce((s, r) => s + 36 + r[1].length * 28 + 8, 0));
  return {
    recap: rows, t: 0,
    update(dt) { this.t += dt; if (this.t > 0.35 && (Input.any || pr('ok') || pr('cancel'))) { Input.pressed = {}; Input.any = false; Snd.sfx('ok'); Game.pop(this); } },
    draw() {
      const x = R4((W - bw) / 2), y = R4((H - bh) / 2);
      ctx.fillStyle = 'rgba(13,10,20,0.6)'; ctx.fillRect(0, 0, W, H);
      win(x, y, bw, bh);
      txt('지난 이야기', x + 32, y + 20, UI.accent, 24);
      txt(`${World.m ? World.m.name : ''} · ${awayText(away)} 돌아왔다`, x + bw - 32, y + 23, '#9a90aa', 20, 'right');
      let yy = y + 68;
      for (const [k, ls] of rows) { txt(k, x + 32, yy, '#ffa630', 20); yy += 30; for (const l of ls) { txt(l, x + 40, yy, UI.text, 20); yy += 28; } yy += 14; }
      if (this.t > 0.35) txt('아무 키나 누르면 이어서 한다', W / 2, y + bh - 40, '#9a90aa', 20, 'center');
    }
  };
}
// called by the title's 이어하기 once the map has faded in
function recapMaybe(last) {
  const away = Date.now() - last;
  if (!last || !(away >= RECAP_AFTER) || Game.top() !== WorldMode || World.busy) return;
  const m = makeRecap(away); if (m.recap.length) Game.push(m);
}
