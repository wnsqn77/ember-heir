// ======================= 「주운 글 묶음」 (IDEAS 44차-5) =======================
// The quest window gets a second tab, 기록: every piece of writing Rian has read, grouped by where it belongs, to read again.
// No new save flags: each record is "read" by the flag its own quest already sets. Missing ones show 「??? — 맵 어딘가」.
// ←/→ switches tabs; ↑/↓ moves over the records; Z/X/menu closes as before. Off on Kael's run.
const mapName = id => (MAPS[id] && MAPS[id].name) || '어딘가';
const LORE = [
  { name: '엘다의 옛 일기', items: DIARY.map(([map, , , line], i) => ({ f: 'diary' + (i + 1), where: mapName(map), text: line })) },
  { name: '엘다의 견습 일지', items: JOURNAL.map((p, i) => ({ f: 'jrn' + (i + 1), where: mapName(p.map), text: p.line })) },
  { name: '룬 비석', items: RUNE_STONES.map(S => ({ f: 'rs' + S.n, where: S.where, text: S.lore[S.lore.length - 1] })) },
  { name: '세린의 자장가', items: VERSES.map(([map, , , line], i) => ({ f: 'verse' + (i + 1), where: mapName(map), text: line })) },
  { name: '얼어붙은 기록', items: ARC_REC.map((line, i) => ({ f: 'arcRec' + (i + 1), where: mapName('archive'), text: line })) },
];
const LORE_FLAT = LORE.flatMap((g, gi) => g.items.map((it, ii) => ({ ...it, gi, ii })));
const loreN = () => LORE_FLAT.filter(it => P.flags[it.f]).length;
{
  const mq0 = makeQuests;
  makeQuests = function () {
    const o = mq0(), up0 = o.update, dr0 = o.draw;
    o.tab = 0; o.i = 0;
    o.update = function () {
      if (!isKael() && (nav('left') || nav('right'))) { this.tab = 1 - this.tab; Snd.sfx('cur'); return; }
      if (this.tab === 1) {
        if (nav('up')) { this.i = (this.i + LORE_FLAT.length - 1) % LORE_FLAT.length; Snd.sfx('cur'); }
        if (nav('down')) { this.i = (this.i + 1) % LORE_FLAT.length; Snd.sfx('cur'); }
      }
      return up0.apply(this, arguments);
    };
    o.draw = function () {
      if (isKael() || this.tab === 0) { dr0.apply(this, arguments); if (!isKael()) loreTabs(0); return; }
      ctx.fillStyle = 'rgba(13,10,20,0.6)'; ctx.fillRect(0, 0, W, H);
      win(16, 16, W - 32, 44); txt('모험 일지', 32, 26, UI.accent, 24); loreTabs(1);
      win(16, 68, W - 32, 220);
      txt(`모은 기록 ${loreN()} / ${LORE_FLAT.length}`, W - 40, 80, UI.dim, 20, 'right');
      LORE.forEach((g, gi) => {
        const y = 84 + gi * 40, got = g.items.filter(it => P.flags[it.f]).length;
        txt(g.name, 32, y, got ? UI.text : UI.dim, 20);
        g.items.forEach((it, ii) => {
          const k = LORE_FLAT.findIndex(e => e.gi === gi && e.ii === ii), x = 300 + ii * 76, sel = k === this.i, has = !!P.flags[it.f];
          win(x, y - 6, 64, 36, { border: sel ? 'sel' : has ? undefined : 'dim' });
          txt(has ? `${ii + 1}장` : '?', x + 32, y, has ? (sel ? UI.accent : UI.text) : '#4e4264', 20, 'center');
        });
      });
      // the selected record
      const it = LORE_FLAT[this.i], has = !!P.flags[it.f];
      win(16, 296, W - 32, 168);
      txt(`${LORE[it.gi].name} · ${it.ii + 1}장`, 32, 308, UI.accent, 20);
      const L = has ? wrap(it.text, W - 80, 24) : [`??? — ${it.where} 어딘가`];
      L.slice(0, 4).forEach((l, j) => txt(l, 32, 340 + j * 28, has ? UI.text : UI.dim, 24));
    };
    return o;
  };
}
function loreTabs(t) {
  ['진행', '기록'].forEach((n, i) => { const x = W - 260 + i * 116; win(x, 20, 104, 36, { border: i === t ? 'sel' : 'dim' }); txt(n, x + 52, 26, i === t ? UI.accent : UI.dim, 20, 'center'); });
  txt('← →', W - 316, 28, UI.dim, 20, 'center');
}
