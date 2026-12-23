// ===================== 「둘씩 만나는 눈길」 (IDEAS 61차-4): the same monsters of the snowfield road, met in pairs around its hazards =====================
// Six of them move, none is added: experience, gold and the wolf quest stay as they were. Each pair is within the pack-alert range.
//   water   wolf 39 + wisp 44 over the pool | spikes 76~79: spider 74, wolf 81 -> 80 | hill: wolf 102, spider 107 | spike pit 121~126: wisp 125, wolf 131
for (const [x, y, nx, ny] of [[46, 8, 44, 8], [70, 9, 74, 11], [81, 11, 80, 11], [100, 11, 102, 11], [140, 11, 125, 9], [133, 11, 131, 11]]) {
  const r = MAPS.snow1.rows, ch = r[y][x]; if (!MAPS.snow1.mons[ch] || r[ny][nx] !== '.') continue;
  patchCell('snow1', x, y, '.'); patchCell('snow1', nx, ny, ch);
}
{ // the spirits hang higher than the usual pack height (90 px): on this road a pair wakes together all the same
  const pa = packAlert;
  packAlert = function (m) {
    pa(m); if (World.id !== 'snow1') return;
    for (const o of World.mons) if (o !== m && o.alive && !o.boss && (o.fly || m.fly) && Math.abs(o.x - m.x) < 300 && Math.abs(o.y + o.h - m.y - m.h) < 160) o.angry = Math.max(o.angry, 4);
  };
}
