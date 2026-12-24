// ===================== 「돌 되받아치기」 (2026-12-24, IDEAS 99차-1) =====================
// A thrown stone that is close in front of Rian when the basic attack is made, or that the bolt or the blade meets later, flies back to the one who threw it and bursts among those who stand with him: the foreman's
// volley (11zyq) is a danger and a chance. The attack itself is unchanged and goes on. Only stones thrown in an arc; not a boss's. New flag: stoneTip.
// 2026-12-25 (IDEAS 101차-1, 102차-3, 102차-5): the spore bags of the forest's swamp beasts (shroom) turn too, and those they burst on are left reeling; each return soon after the last sounds a note higher.
// New flag: sporeTip. The ice blocks of the citadel (11zyy) turn as well and freeze those they burst on.
const STB = { n: 0, last: -9, run: 3, spore: { pw: 1, stun: 1.8, r: 48 }, iceblk: { pw: 1.4, stun: 0.6, r: 58, frz: 2.4 }, near: 104, up: 150, late: 0.2, hitT: -9, down: 40, pad: 12, t: 0.5, g: 900, pw: 1.6, r: 34, kb: 160, stun: 0.6 };
function stoneReach() { // stones close in front of him; asked when the attack is made and for a moment after, so a press a little early still counts
  const h = World.hero, y = h.y + 30; for (const o of World.haz) if (o.from && !o.back && !o.dead) { const dx = (o.x + o.w / 2 - heroCX()) * h.face, dy = o.y + o.h / 2 - y; if (dx > -14 && dx < STB.near && dy > -STB.up && dy < STB.down) stoneBack(o); }
}
function stoneBack(o) {
  const m = o.from && o.from.alive ? o.from : null, x = o.x + o.w / 2, y = o.y + o.h / 2, T = STB.t, tx = m ? m.x + m.w / 2 : x - (Math.sign(o.vx) || 1) * 240, ty = m ? m.y + m.h * 0.45 : y + 40;
  Object.assign(o, { back: 1, harmless: 1, one: 0, t: 0, life: 2, grav: STB.g, vx: (tx - x) / T, vy: (ty - y - 0.5 * STB.g * T * T) / T, fx: stoneFly });
  STB.n = gameTime - STB.last < STB.run && gameTime >= STB.last ? STB.n + 1 : 1; STB.last = gameTime; if (P.bet && P.bet.k === 'back') betGot(P.bet.got + 1);
  Snd.sfx('crit'); Snd.tone(440 * Math.pow(2, Math.min(12, (STB.n - 1) * 2) / 12), 0.14, 'square', 0.05); hitStop(0.04); emit(x, y, 8, { cols: ['#fffaf0', '#ffe070', '#bf9058'], smin: 60, smax: 200, size: 4, lmax: 0.25, layer: 1 }); floatW(x, y - 34, STB.n > 1 ? `되받아쳤다! ×${STB.n}` : '되받아쳤다!', '#ffe070', 20);
}
function stoneFly(o) {
  const S = o.draw === 'spore' ? STB.spore : o.draw === 'iceblk' ? STB.iceblk : STB, x = o.x + o.w / 2, y = o.y + o.h / 2; if (o.dead || !World.mons.some(m => m.alive && !(m.spawnT > 0) && ov(o, m))) return; const B = { x: x - S.r, y: y - S.r, w: S.r * 2, h: S.r * 2 };
  o.dead = 1; shatter(o); if (S === STB) Snd.sfx('quake'); else if (S.frz) { Snd.sfx('shatter'); emit(x, y, 20, { cols: ICE, smin: 60, smax: 260, grav: 400, size: 6, lmax: 0.7, layer: 1 }); } else { Snd.noise(0.3, 0.14, 700, 0, 1, 200); emit(x, y, 16, { cols: POISON, smin: 20, smax: 120, grav: -20, size: 8, lmin: 0.5, lmax: 1.1, layer: 1 }); floatW(x, y - 96, '제 포자에 취했다', '#8cae52', 20); } for (const m of World.mons) if (m.alive && !(m.spawnT > 0) && ov(B, m)) { dmgMon(m, { x: x - Math.sign(o.vx) * 30, y, pw: S.pw, kind: 'mag', kb: m.boss ? 0 : STB.kb, heat: 1 }); if (m.alive && !m.boss) m.stun = Math.max(m.stun || 0, S.stun); if (S.frz) freezeMon(m, S.frz); }
}
{
  const ms = monShoot; monShoot = function (m, s) {
    const n = World.haz.length, r = ms.apply(this, arguments); const sp = s.kind === 'spore'; if (s.kind === 'iceblk') { for (const o of World.haz.slice(n)) if (o.draw === s.kind) o.from = m; return r; } if (!(sp || s.kind === 'rock') || !s.arc || m.boss) return r; for (const o of World.haz.slice(n)) if (o.draw === s.kind) o.from = m;
    if (sp) { if (P.flags.stoneTip && !P.flags.sporeTip && !World.busy) { P.flags.sporeTip = 1; toast('포자 주머니도 되받아칠 수 있다', UI.accent); } if (P.flags.stoneTip) return r; }
    if (!P.flags.stoneTip && !World.busy) { P.flags.stoneTip = 1; if (sp) P.flags.sporeTip = 1; toast(`날아오는 ${sp ? '포자 주머니' : '돌'}${sp ? '는' : '은'} 기본 공격으로 되받아칠 수 있다`, UI.accent); } return r;
  };
  for (const k of ['basic', 'icebolt']) { const f = A[k]; if (f) A[k] = function () { const n = World.hits.length, r = f.apply(this, arguments); for (const o of World.hits.slice(n)) o.basicHit = 1; STB.hitT = gameTime; stoneReach(); return r; }; }
  const hz = hazUpdate; hazUpdate = function (dt) {
    let H = null; if (gameTime - STB.hitT < STB.late && gameTime >= STB.hitT && World.hero && !World.hero.dead) stoneReach(); for (const o of World.haz) { if (!o.from || o.back || o.dead) continue; H = H || World.hits.filter(h => h.basicHit && !h.dead); if (!H.length) break; const b = { x: o.x - STB.pad, y: o.y - STB.pad, w: o.w + STB.pad * 2, h: o.h + STB.pad * 2 }; if (H.some(h => ov(cbox(h), b))) stoneBack(o); }
    return hz.apply(this, arguments);
  };
}
window.tThrow = m => monShoot(m, m.d.shot); window.tStb = STB; // tests only
