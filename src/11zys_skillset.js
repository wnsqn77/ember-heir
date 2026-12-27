// ===================== 「스킬 갈아 끼우기 묶음」 (2026-12-24, IDEAS 100차-1) =====================
// Two sets of the four skill slots; R (pad: right stick click) changes from one to the other, in the field and in the skill tree. The slots could always be
// changed in the menu, one at a time; cooldowns belong to the skill, so nothing comes back sooner. Not in a set fight (World.fight). The first change fills the
// second set with learned skills that have no slot. A new skill that finds no free slot goes to the other set.
// New save fields: P.keysB (the set that is put away), P.setB (1 = the second set is in hand). New flags: setTip, slotTip.
const SKSET = { gap: 0.4, t: -9, n: 4 };
KEYMAP.KeyR = ['kset']; PADMAP[11] = ['kset'];
const setNo = () => P && P.setB ? 2 : 1;
function setSwap(quiet) {
  if (gameTime - SKSET.t < SKSET.gap) return false;
  if (!P.keysB) { const rest = activeSkills().filter(id => !SKILLS[id].basic && !P.keys.includes(id)).slice(0, SKSET.n); if (!rest.length) { if (!quiet) { floatW(heroCX(), World.hero.y - 14, '아직 바꿀 스킬이 없다', '#9a90aa', 16); } Snd.sfx('bad'); return false; } P.keysB = Array.from({ length: SKSET.n }, (_, i) => rest[i] || null); }
  const a = P.keys; P.keys = P.keysB.map(id => id && SKILLS[id] ? id : null); P.keysB = a; P.setB = P.setB ? 0 : 1; SKSET.t = gameTime; Snd.sfx('ok'); if (World.hero) World.hero.castBuf = null; return true;
}
{
  const up = World.update; World.update = function () {
    const h = this.hero; if (h && !this.busy && !h.dead && pr('kset')) { consume('kset'); if (this.fight) { floatW(heroCX(), h.y - 14, '큰 싸움 중에는 바꿀 수 없다', '#9a90aa', 16); Snd.sfx('bad'); } else setSwap(); }
    if (h && !P.flags.slotTip && !this.busy && !this.fight && !h.dead && P.keys.includes(null)) { // a learned skill lies in no slot while one is empty: said once
      const id = activeSkills().find(id => !SKILLS[id].basic && !P.keys.includes(id) && !(P.keysB && P.keysB.includes(id)));
      if (id) { P.flags.slotTip = 1; toast(`빈 스킬 칸이 있다. ${keyName('menu')} → 스킬 트리에서 「${SKILLS[id].name}」 넣기`, UI.accent); }
    }
    return up.apply(this, arguments);
  };
  const ak = autoKey; autoKey = function (id) {
    ak.apply(this, arguments); const s = SKILLS[id]; if (!s || !s.act || s.basic || P.keys.includes(id)) return; if (P.keysB && P.keysB.includes(id)) return;
    P.keysB = P.keysB || [null, null, null, null]; const i = P.keysB.indexOf(null); if (i < 0) return; P.keysB[i] = id;
    if (World.toasts) { toast(`${s.name} → 다른 묶음 [${keyName('s' + (i + 1))}]`, '#ffd08a'); if (!P.flags.setTip) { P.flags.setTip = 1; toast(`${keyName('kset')} 키를 누르면 스킬 네 칸이 다른 묶음으로 바뀐다`, UI.accent); } }
  };
  const rs = resetSkills; resetSkills = function () { const r = rs.apply(this, arguments); delete P.keysB; P.setB = 0; return r; };
  // by the slots: the set in hand (two pips) and its key. The slots drop in for a moment when changed.
  const tag = (x, y, lit) => { ctx.fillStyle = UI.ink; ctx.fillRect(x, y, 48, 18); mini(keyMini('kset'), x + (keyMini('kset').length > 1 ? 1 : 4), y + 4, lit ? UI.accent : UI.text, { shadow: false }); for (let i = 0; i < 2; i++) { ctx.fillStyle = i === setNo() - 1 ? UI.accent : '#4e4264'; ctx.fillRect(x + 20 + i * 12, y + 5, 8, 8); } };
  const sl = drawSkillSlot; drawSkillSlot = function (i, x, y, o = {}) { const t = gameTime - SKSET.t; if (i < 0 || o.id || t > 0.16 + i * 0.03) return sl.apply(this, arguments); return sl.call(this, i, x, y - (t < 0.06 + i * 0.03 ? 8 : 4), o); };
  const hud = drawHUD; drawHUD = function () { hud.apply(this, arguments); if (!P.keysB) return; const sz = SLOT_SZ, by = H - sz - 12, x = W - 12 - 2 * sz - 4 - 12 - (4 * sz + 12); tag(x, by - 24, gameTime - SKSET.t < 0.5); };
  const mk = makeSkillTree; makeSkillTree = function () {
    const m = mk.apply(this, arguments), u = m.update, d = m.draw;
    m.update = function () { if (pr('kset') && !this.confirm) { consume('kset'); if (!setSwap(1) && !P.keysB) { this.err = '다른 묶음에 넣을 스킬이 없다'; this.errT = 1.5; } return; } return u.apply(this, arguments); };
    m.draw = function () { d.apply(this, arguments); if (this.confirm) return; const x = W - 236, y = 252; win(x, y, 220, 48); for (let k = 0; k < 4; k++) drawSkillSlot(k, x + 8 + k * 38, y + 5); tag(x + 166, y + 15); };
    return m;
  };
}
window.tSet = () => ({ keys: P.keys, other: P.keysB || null, no: setNo() }); window.tTree = () => Game.push(makeSkillTree()); window.tFight = () => { const m = spawnMon('slime', World.hero.x + 500, World.hero.y, { respawn: false }); m.d = Object.assign({}, m.d, { spd: 0 }); fight([m], {}); return m; }; window.tLearn = id => learnSkill(id); window.tSave = () => saveGame(); window.tReset = () => resetSkills(); // tests only
