// 옛 버전(12월 18·21·22일)이 실제로 만든 저장 열 개를 지금 게임에서 연다: 레벨·골드·스킬·능력치가 줄지 않고, 메뉴와 스킬이 오류 없이 된다.
// 저장은 그때 버전을 빌드해 만든 것이라 손으로 고치지 않는다(tools/oldsaves.json).
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a), ok = (n, v, x = '') => console.log((v ? 'ok   ' : 'BAD  ') + n, x), S = require('./oldsaves.json'); await t.wait(500);
  for (const n in S) {
    const { save, st } = S[n], r = await D(async save => {
      const d = __dbg, w = ms => new Promise(r => setTimeout(r, ms)), out = [], old = JSON.parse(JSON.stringify(save));
      d.Game.stack = [d.WorldMode]; d.World.hero = null; d.applySave(save); const P = d.P; d.MAPS.village.onEnter = null; d.World.load('village'); d.World.busy = 0; await w(200);
      const sp = P.sp; d.applySave(JSON.parse(JSON.stringify(P))); if (d.P.sp !== sp) out.push('skill points grow on every load'); const Q = d.P, s = d.stats();
      if (Q.lv !== old.lv || Q.gold !== old.gold) out.push('level or gold changed'); if (Q.sp < old.sp) out.push('skill points lost');
      for (const k in old.skills) if (d.SKILLS[k] && Q.skills[k] !== old.skills[k]) out.push('skill changed: ' + k);
      const walk = (o, k) => { for (const x in o) { const v = o[x]; if (typeof v === 'number' && !isFinite(v)) out.push('not a number: ' + k + x); else if (v && typeof v === 'object' && k.length < 40) walk(v, k + x + '.'); } }; walk(Q, 'P.'); walk(s, 'st.');
      for (const m of [() => d.Game.push(d.ui.makeSkillTree()), () => d.openMenu('status')]) { m(); await w(120); d.Game.stack = [d.WorldMode]; }
      const W = d.World, h = W.hero; W.busy = 0; W.mons.length = 0; h.inv = 1e9; const foe = d.spawnMon('golem', h.x + 90, h.y + h.h), act = Object.keys(Q.skills).filter(k => d.SKILLS[k] && d.SKILLS[k].act && d.SKILLS[k].cast);
      for (const id of act) { foe.hp = foe.max = 1e6; foe.x = h.x + 70 * h.face; foe.stun = 2; Q.mp = s.mp; h.cd = {}; try { d.SKILLS[id].cast(Q.skills[id]); } catch (e) { out.push(id + ': ' + e.message); } await w(150); if (!isFinite(foe.hp)) out.push(id + ' does no countable damage'); }
      return { out, st: Object.fromEntries(['hp', 'mp', 'atk', 'mag', 'def', 'res'].map(k => [k, Math.round(s[k])])), sp: [old.sp, Q.sp], n: act.length };
    }, save);
    const less = Object.keys(st).filter(k => r.st[k] < st[k]); ok(n, !r.out.length && !less.length && r.n > 0, `${r.n} skills, sp ${r.sp.join('->')} ${r.out.join('; ')} ${less.map(k => `${k} ${st[k]}->${r.st[k]}`).join(', ')}`);
  }
};
