// ======================= 「일손이 보이는 하르벤」 (IDEAS 41차-5) =======================
// The village looks lived in: Bern hammers at the anvil (1.2 s beat, squash, sparks, a small clang when Rian is near),
// the inn sign sways a pixel, and after the escort the Frostvale family has a tent at the east end of the street —
// the father carries wood between the pile and the tent, the mother crouches stirring a pot, and the kid hides behind
// her when Rian comes within 3 tiles. No new flags: escortDone / escortHurt only.

const VL_FAMILY = () => !!P.flags.escortDone && !isKael();
MAPS.village.props.push(['gbarrel', 80, 10, 0, VL_FAMILY], ['tent', 87, 10, 0, VL_FAMILY]);

placeObj('village', 82, 10, 'Ⓐ', { type: 'npc', id: 'tfather', look: 'reffather', name: '아버지', face: 1, wander: 1.5,
  cond: VL_FAMILY,
  talk: async () => say('피난민 아버지', (P.flags.escortHurt || 0) ? '장작은 쌓아도 쌓아도 모자라네요. 그래도 여기선 밤에 문 걱정은 안 합니다.' : '셋 다 성한 몸으로 왔으니 일이라도 해야지요. 하르벤 장작은 잘 마르네요.') });
placeObj('village', 86, 10, 'Ⓑ', { type: 'npc', id: 'tmother', look: 'refmother', name: '어머니', face: -1, wander: 0, crouch: 1,
  cond: VL_FAMILY,
  talk: async () => say('피난민 어머니', (P.flags.escortHurt || 0) ? '길에서 몇 번이나 주저앉았는데… 이젠 솥 앞에만 앉아요. 한 숟갈 들고 가요.' : '서리골 보리죽이에요. 숲에서 넘어질 일이 없었으니 솥도 멀쩡히 왔지요.') });
placeObj('village', 88, 10, 'Ⓒ', { type: 'npc', id: 'tkid', look: 'refkid', name: '아이', face: -1, wander: 0,
  cond: VL_FAMILY,
  talk: async () => say('피난민 아이', (P.flags.escortHurt || 0) ? '…엄마 뒤에 있을래. 그래도, 넘어졌을 때 일으켜 준 거 기억해.' : '…불 쓰는 형이다. 안 무서워. 그냥 좀 부끄러운 거야.') });

// the kid edges behind the mother when Rian is close, and comes back out when Rian walks off
{
  const up0 = World.update;
  World.update = function (dt) {
    const r = up0.call(this, dt);
    if (World.id === 'village' && World.hero && VL_FAMILY()) {
      const kid = World.ents.find(e => e.id === 'tkid'), mom = World.ents.find(e => e.id === 'tmother');
      if (kid && mom) {
        const hx = heroCX(), near = Math.abs(hx - mom.x) < TS * 3;
        const tx = near ? mom.x + (hx < mom.x ? 14 : -14) : kid.hx, d = tx - kid.x;
        kid.vx = Math.abs(d) > 2 ? Math.sign(d) * 50 : 0; kid.x += Math.max(-Math.abs(d), Math.min(Math.abs(d), kid.vx * dt));
        kid.face = near ? Math.sign(hx - kid.x) || -1 : (kid.vx ? Math.sign(kid.vx) : -1);
      }
      if (mom && Math.random() < dt * 1.5) emit(mom.x + mom.face * 18, mom.y - 10, 1, { cols: ['#9a90aa', '#fffaf0'], ang: -Math.PI / 2, spread: 0.3, smin: 8, smax: 20, grav: -10, size: 3, lmax: 0.9, layer: 1 });
    }
    return r;
  };
}

// Bern's hammer beat and the crouching mother are drawing tweaks on top of drawNPC
{
  const dn0 = drawNPC;
  drawNPC = function (e, cx, cy) {
    if (e.crouch) {
      const cr = IMG['pl_n_' + e.look + '_crouch'];
      if (cr && cr.width) { ctx.save(); ctx.translate(R2(e.x - cx), R2(e.y - cy) - 62); if (e.face < 0) ctx.scale(-1, 1); ctx.drawImage(cr, -32, 0); ctx.restore(); return; }
    }
    if (e.id === 'bern' && World.id === 'village' && !World.busy) {
      const ph = (gameTime % 1.2) / 1.2, hit = ph < 0.12;
      if (hit) { ctx.save(); ctx.translate(R2(e.x - cx), R2(e.y - cy)); ctx.scale(1, 0.94); dn0({ ...e, x: cx, y: cy }, cx, cy); ctx.restore(); }
      else dn0(e, cx, cy);
      const beat = Math.floor(gameTime / 1.2);
      if (beat !== e.beat) {
        e.beat = beat;
        const ax = 68 * TS + TS / 2, ay = 11 * TS - 18;
        emit(ax, ay, 5, { cols: ['#ffa630', '#fffaf0', '#ffd27a'], ang: -Math.PI / 2, spread: 1.2, smin: 40, smax: 110, grav: 260, size: 2, lmax: 0.35, layer: 1 });
        if (World.hero && Math.abs(heroCX() - ax) < TS * 5) Snd.tone(1500, 0.07, 'square', 0.022), Snd.tone(2250, 0.05, 'square', 0.012, 0.01);
      }
      return;
    }
    return dn0(e, cx, cy);
  };
}

// the inn sign hangs on a bracket: one pixel of sway
{
  const dp0 = drawProp;
  drawProp = function (name, x, y, cx, cy, o) {
    if (name === 'prop_inn_sign') x += Math.round(Math.sin(gameTime * 1.6)) * 2;
    return dp0(name, x, y, cx, cy, o);
  };
}
