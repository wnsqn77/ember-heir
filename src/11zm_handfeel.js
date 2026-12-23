// ===================== Two small touches to the hands (IDEAS 56차-2 · 57차-2) =====================
// 「세 박자 불꽃탄」: shots fired within 0.6 s of each other count up; the third is drawn bigger, sounds lower and shoves (knockback 60 -> 160).
//   Power, cooldown and hitbox are the same. Not for blades, not for Kael; bosses are never shoved.
// 「띄워 놓고 몰아치기」: 대지 가시 said it lifts enemies but hardly did. Now it throws them about 2.5 tiles up (heavy ones about 1), and other
//   hits on an enemy in the air keep it up a little, four times at most. Damage is unchanged; flyers and bosses stay put.
// 「내리꽂기」 (IDEAS 81차-2): the next hit after those four slams it into the ground. Landing staggers and shoves the others around it. No extra damage;
//   bosses and flyers do not mind.
// New flags only: b3Tip, jugTip, slamTip.
const BEAT = { gap: 0.6, kb: 160, n: 0, t: -9 };
const JUG = { up: 520, heavy: 360, again: 220, max: 4, slam: 900, wave: 120, daze: 0.9 };
{
  const b0 = A.basic;
  A.basic = function (r) {
    const n0 = World.hits.length, out = b0.apply(this, arguments);
    if (isKael() || isBlade()) { BEAT.n = 0; return out; }
    BEAT.n = gameTime - BEAT.t <= BEAT.gap ? BEAT.n % 3 + 1 : 1; BEAT.t = gameTime;
    if (BEAT.n === 3) {
      const o = World.hits.slice(n0).find(q => q.draw === 'bolt' && !q.ember);
      if (o) { o.beat = 1; o.kb = BEAT.kb; o.light = 80; Snd.sfx('beat3'); emit(o.x, o.y + 4, 8, { cols: fxCols('firebolt'), ang: World.hero.face > 0 ? Math.PI : 0, spread: 0.8, smin: 60, smax: 180, size: 4, lmax: 0.25, layer: 1 }); }
    }
    return out;
  };
  const bolt = HITDRAW.bolt;
  HITDRAW.bolt = function (o, x, y, k) {
    if (!o.beat) return bolt(o, x, y, k);
    ctx.save(); ctx.translate(R2(x), R2(y)); ctx.scale(2, 2); bolt(o, 0, 0, k); ctx.restore();
  };
  const sfx = Snd.sfx;
  Snd.sfx = function (n) { if (n !== 'beat3') return sfx.apply(this, arguments); if (!this.ac) return; this.tone(150, 0.16, 'square', 0.08, 0, null, 60); this.noise(0.18, 0.2, 700, 0, 1, 120); };

  const dm0 = dmgMon;
  dmgMon = function (m, o) {
    const d = dm0(m, o); if (!(d > 0) || m.boss || !m.alive) return d;
    if (o.beat) {
      kick(Math.sign(o.vx || 1) * 3, 0); fxMark('ring', o.x, o.y, 0.18, { id: 'firebolt', r0: 8, r1: 26, th: 4, ci: 2 });
      if (!P.flags.b3Tip) { P.flags.b3Tip = 1; toast('이어 쏜 세 번째 불꽃탄은 적을 밀어낸다', UI.accent); }
    }
    if (m.fly) return d;
    const k = m.elite === 'iron' ? 0.7 : 1, up = v => { m.vy = -v * k; m.onGround = false; m.stun = Math.max(m.stun, 2 * v * k / GRAV); };
    if (o.lift && !m.jug) {
      m.jug = { n: 0, t: gameTime }; up(m.d.ai === 'heavy' ? JUG.heavy : JUG.up); m.vx *= 0.3;
      emit(m.x + m.w / 2, m.y + m.h, 8, { cols: ['#e6c48e', '#bf9058', '#6e4630'], ang: -Math.PI / 2, spread: 0.8, smin: 60, smax: 180, size: 4, lmax: 0.4, grav: 600, layer: 1 });
      if (!P.flags.jugTip) { P.flags.jugTip = 1; toast('떠 있는 적을 맞히면 조금 더 뜬다', UI.accent); }
    } else if (m.jug && !o.lift && gameTime - m.jug.t > 0.08 && m.jug.n < JUG.max) { m.jug.n++; m.jug.t = gameTime; up(JUG.again); Snd.tone([392, 440, 523, 659][m.jug.n - 1] || 659, 0.09, 'triangle', 0.07); }
    else if (m.jug && !o.lift && !m.jug.slam && m.jug.n >= JUG.max && gameTime - m.jug.t > 0.08) {
      m.jug.slam = 1; m.vy = JUG.slam; m.vx = 0; m.stun = Math.max(m.stun, 0.6); Snd.sfx('crit'); Snd.tone(196, 0.22, 'triangle', 0.09, 0, null, 98);
      emit(m.x + m.w / 2, m.y, 8, { cols: ['#fffaf0', '#ffe070', '#ffa630'], ang: -Math.PI / 2, spread: 0.6, smin: 80, smax: 220, size: 5, lmax: 0.3, layer: 1 });
    }
    return d;
  };
  const slamLand = m => { // the ground shakes: whoever stands near is staggered and pushed off
    const x = m.x + m.w / 2, y = m.y + m.h; let n = 0; m.jug = null; m.vx = 0; m.stun = Math.max(m.stun, JUG.daze);
    for (const o of World.mons) {
      if (o === m || !o.alive || o.boss || o.fly || o.spawnT > 0 || !o.onGround || Math.abs(o.x + o.w / 2 - x) > JUG.wave + o.w / 2 || Math.abs(o.y + o.h - y) > 40) continue;
      n++; o.stun = Math.max(o.stun || 0, JUG.daze); o.vx = (Math.sign(o.x + o.w / 2 - x) || 1) * 120;
    }
    m.slamN = n; weakFloorHit(x, y, 0, m); /* 11zye */ Snd.sfx('quake'); shake(4); fxMark('ring', x, y - 6, 0.25, { id: 'firebolt', r0: 14, r1: JUG.wave * 0.7, th: 5, ci: 2 });
    for (const s of [-1, 1]) for (let i = 1; i < 4; i++) emit(x + s * i * 30, y - 3, 4, { cols: ['#e6c48e', '#bf9058', '#6e4630'], ang: -Math.PI / 2 + s * 0.5, spread: 0.5, smin: 60, smax: 200, size: 5, lmax: 0.45, grav: 600, layer: 1 });
    if (!P.flags.slamTip) { P.flags.slamTip = 1; toast('내리꽂기! 띄운 적을 계속 맞히면 땅으로 떨어지며 둘레의 적이 비틀거린다', UI.accent); }
  };
  const mu0 = monUpdate;
  monUpdate = function (m, dt) {
    mu0(m, dt); if (!m.jug) return;
    if (!m.alive) { m.jug = null; return; }
    if (m.jug.slam && m.onGround) return slamLand(m);
    if (m.onGround && gameTime - m.jug.t > 0.05) { m.jug = null; m.vx = 0; m.stun = Math.min(m.stun, 0.15); emit(m.x + m.w / 2, m.y + m.h, 6, { cols: ['#d4cede', '#9a90aa'], ang: -Math.PI / 2, spread: 1.4, smin: 20, smax: 70, size: 4, lmax: 0.3, layer: 1 }); }
  };
}
