// ======================= 「한 몸, 세 자세」 (IDEAS 42차-3) =======================
// While a boss winds up a pattern its whole body holds a pose that says what is coming, then snaps out of it for
// 0.12 s when the attack actually lands (the first hazard the pattern spawns, or 1 s at most):
//   low  (charge, stomp, slam, dive, roots…): squashed and drawn back       → lunges forward
//   lift (rain, icicles, meteors, pillars…):  stretched up and raised       → drops
//   lean (breath, laser, fan, ring…):         leans away, a light dot at the front → jolts forward
//   call (summon, prison, patch, sentence…):  rises a little and trembles   → settles
// Drawing only: timings, hitboxes and damage are unchanged.

const STANCE_OF = (pk) =>
  /^(roots|stomp|slam|avalanche|dive|blink|charge|dash|strafe|stalk|glide)/.test(pk) ? 'low' :
  /^(rain|icicles|meteors|heaven|pillars|spears|end|leap)/.test(pk) ? 'lift' :
  /^(breath|laser|fireballs|fan|spores|frost|ring|spiral|zero|blizzard)/.test(pk) ? 'lean' : 'call';
const STANCE_HOLD = 1.0, STANCE_MIN = 0.18, STANCE_SNAP = 0.12;

{
  const bu = bossUpdate;
  bossUpdate = function (m, dt) {
    const was = m.busy; bu(m, dt);
    if (m.alive && (m.phase || 0) > (m.stPh || 0)) { m.stPh = m.phase; m.stance = 'lift'; m.stPhase = 1; m.stT = 0; m.snapT = 0; m.hazN = 1e9; phaseRain(m); } // 42차-5: phase break = a long lift
    else if (m.busy && !was && m.alive && !m.stPhase) { m.stance = STANCE_OF(m.last || ''); m.stT = 0; m.snapT = 0; m.hazN = World.haz.length; }
    if (m.stance) {
      m.stT += dt;
      if (!m.snapT && m.stT >= STANCE_MIN && (World.haz.length > m.hazN || m.stT >= STANCE_HOLD)) m.snapT = 1e-6;
      else if (m.snapT) { m.snapT += dt; if (m.snapT >= STANCE_SNAP) { m.stance = null; m.stPhase = 0; } }
      if (!m.busy && !m.snapT && !m.stPhase) m.stance = null;
      if (!m.stPhase && World.haz.length < m.hazN) m.hazN = World.haz.length;
    }
  };
}

function stancePose(m) {
  if (!m.stance || !m.alive) return null;
  const h = World.hero, away = h ? -(Math.sign(h.x + h.w / 2 - (m.x + m.w / 2)) || 1) : -1;
  if (m.snapT) { // release: overshoot the other way
    const k = 1 - m.snapT / STANCE_SNAP;
    return m.stance === 'low' ? { sx: 1 + 0.1 * k, sy: 1 - 0.06 * k, dx: -away * 8 * k, dy: 0 }
      : m.stance === 'lift' ? { sx: 1 + 0.08 * k, sy: 1 - 0.1 * k, dx: 0, dy: 0 }
      : m.stance === 'lean' ? { sx: 1.04, sy: 1, dx: -away * 8 * k, dy: 0 }
      : { sx: 1, sy: 1, dx: 0, dy: 0 };
  }
  const e = Math.min(1, m.stT / 0.25), k = e * (2 - e); // ease into the hold
  return m.stance === 'low' ? { sx: 1 + 0.06 * k, sy: 1 - 0.1 * k, dx: away * 6 * k, dy: 0 }
    : m.stance === 'lift' ? { sx: 1 - 0.05 * k, sy: 1 + 0.08 * k, dx: 0, dy: -6 * k }
    : m.stance === 'lean' ? { sx: 0.97, sy: 1, dx: away * 6 * k, dy: 0, dot: 1 }
    : { sx: 1, sy: 1 + 0.03 * k, dx: Math.floor(gameTime * 30) % 2 ? 1 : -1, dy: -3 * k };
}

{
  const dm0 = drawMon;
  drawMon = function (m, cx, cy) {
    const p = m.boss && stancePose(m);
    if (!p) return dm0(m, cx, cy);
    const fx = m.x + m.w / 2 - cx, fy = m.y + m.h - cy;
    ctx.save(); ctx.translate(R2(fx + p.dx), R2(fy + p.dy)); ctx.scale(p.sx, p.sy); ctx.translate(-fx, -fy);
    dm0(m, cx, cy); ctx.restore();
    if (p.dot && Math.floor(gameTime * 8) % 2) { // the light gathering at the front of the body (plain pixels, no glow)
      const fr = -(p.dx > 0 ? 1 : -1), x = R2(fx + p.dx + fr * (m.w / 2 - 6)), y = R2(m.y - cy + m.h * 0.3);
      ctx.fillStyle = UI.ink; ctx.fillRect(x - 3, y - 3, 6, 6); ctx.fillStyle = '#fffaf0'; ctx.fillRect(x - 2, y - 2, 4, 4);
    }
  };
}

// ======================= 「무대가 바뀌는 순간」 (IDEAS 42차-5) =======================
// The boss name card now pushes the boss in from the side, a black silhouette that fills with its own colours, above the
// epithet and name the card already had. A phase break holds the lift pose (above) and the arena sheds sparks or frost.
function phaseRain(m) {
  const A = World.arena; if (!A) return;
  const cols = m.d.fire < 1 ? FIRE : ['#d8f0ff', '#9adcf0', '#fffaf0'], top = World.cam.y + 8;
  for (let i = 0; i < 6; i++) setTimeoutW(i * 0.12, () => { if (!m.alive) return; for (let k = 0; k < 6; k++) emit(rnd(A[0], A[1]), top, 1, { cols, ang: Math.PI / 2, spread: 0.3, smin: 60, smax: 160, grav: 200, size: 4, lmax: 1.4, layer: 1 }); });
}
{
  const bb0 = drawBossBar;
  drawBossBar = function () {
    const F = World.fight, m = F && F.boss, I = World.bossIntro;
    if (m && I && I.m === m && I.t < BOSS_T.intro && I.t > 0.1) {
      const sp = m.d.sp, man = sp && sp.key && ASSET_MAN[sp.key];
      const fr = man && animFrame(sp.key, 0, sp.mode);
      if (fr) {
        const s = man.fh * 2 <= H - 208 ? 2 : 1, w = man.fw * s, h = man.fh * s;
        const t = I.t - 0.1, slide = Math.min(1, t / 0.35), e = slide * (2 - slide);
        const out = Math.max(0, (I.t - (BOSS_T.intro - 0.2)) / 0.2);
        const x = R2(W / 2 - w / 2 + (1 - e) * 240), y = R2(H - 160 - h);
        ctx.globalAlpha = 0.6 * Math.min(1, t / 0.2) * (1 - out); ctx.fillStyle = UI.ink; ctx.fillRect(0, 0, W, H); // dim the stage behind the card
        ctx.globalAlpha = 1 - out;
        const flip = !sp.fl; // face Rian's side of the screen (left)
        ctx.save(); ctx.translate(x + (flip ? w : 0), y); if (flip) ctx.scale(-1, 1);
        const sil = silCache.get(fr) || (silCache.set(fr, silhouette(fr, '#0d0a14')), silCache.get(fr));
        ctx.drawImage(fr, 0, 0, w, h);
        const k = Math.max(0, 1 - Math.max(0, t - 0.35) / 0.4); // silhouette fades off after the slide
        if (k > 0) { ctx.globalAlpha = (1 - out) * k; ctx.drawImage(sil, 0, 0, w, h); }
        ctx.restore(); ctx.globalAlpha = 1;
      }
    }
    return bb0();
  };
}
const silCache = new Map();
