// ======================= 「남쪽으로 가는 천막」 (IDEAS 29차-1, user: "본편 스토리·플탐 계속") =======================
// After Vaylen burns the tent on the ash path, Rian can walk the three Frostvale refugees (two adults, one child) to Bram at
// the Harven gate: ash path -> whispering forest -> ember plains -> village. They follow behind Rian; monsters that touch
// them hurt them. At 0 HP they only crouch (never die); Rian standing beside one for 2 s helps them up at half HP.
// One ambush in the forest (wolves) and one on the plains (cult scouts). Leaving a map is fine: they come along.
// New flags only: escortQ (walking), escortDone (arrived), escortHurt (how many times someone crouched).
// Old saves with vaylenDone already set skip it (the refugees are already in Harven). Rian's run only.
const ESCORT_MAPS = ['ashpath', 'forest', 'plains', 'village'];
const ESCORT_FOLK = [{ name: '피난민 아버지', look: 'reffather', gap: 60 }, { name: '피난민 어머니', look: 'refmother', gap: 104 }, { name: '피난민 아이', look: 'refkid', gap: 140, kid: 1 }];
const escortOn = () => !isKael() && P.flags.escortQ && !P.flags.escortDone && !P.flags.ending;

function escortCheck() {
  const want = escortOn() && ESCORT_MAPS.includes(World.id), list = allies(), have = list.filter(a => a.kind === 'refugee');
  if (want && !have.length) {
    const h = World.hero;
    ESCORT_FOLK.forEach((p, i) => { const hh = p.kid ? 44 : 56; list.push({ kind: 'refugee', slot: i, name: p.name, look: p.look, kid: p.kid, x: heroCX() - h.face * p.gap, y: h.y + h.h - hh, w: 20, h: hh, vx: 0, vy: 0, face: h.face, t: 0, anim: 0, life: 1e9, hp: 120, mhp: 120, hurtT: 0, upT: 0, down: 0, onGround: false }); });
  }
  if (!want && have.length) World.allies = list.filter(a => a.kind !== 'refugee');
}
function escortUpdate(a, dt) {
  const h = World.hero; a.life = 1e9; a.anim += dt; a.hurtT = Math.max(0, a.hurtT - dt);
  const gap = ESCORT_FOLK[a.slot].gap, tx = heroCX() - h.face * gap, dx = tx - (a.x + a.w / 2);
  if (World.busy || a.down) a.vx = 0;
  else { a.vx = Math.abs(dx) > 16 ? Math.sign(dx) * Math.min(a.kid ? 230 : 210, 120 + Math.abs(dx)) : 0; if (a.vx) a.face = Math.sign(a.vx); }
  if (a.onGround && a.hitWall && a.vx) a.vy = -620;
  a.vy = Math.min(MAXFALL, a.vy + GRAV * dt); physStep(a, dt);
  if (!a.down && (Math.abs(dx) > 460 || a.y > World.h * TS)) { a.x = heroCX() - a.w / 2 - h.face * 40; a.y = h.y + h.h - a.h; a.vy = 0; emit(a.x + 10, a.y + 30, 8, { cols: ['#9a90aa', '#fffaf0'], smin: 30, smax: 90, layer: 1 }); }
  if (a.down && a.y > World.h * TS) { a.x = heroCX() - a.w / 2; a.y = h.y + h.h - a.h; a.vy = 0; }
  if (World.busy) return;
  // monsters and their shots hurt the refugees on touch (they are slow and soft; Rian has to keep enemies off them)
  if (!a.down && a.hurtT <= 0) {
    let dmg = 0;
    for (const m of World.mons) if (m.alive && !m.hidden && !(m.spawnT > 0) && ov(a, m)) { dmg = Math.max(dmg, Math.round((m.d.atk || 10) * 0.6)); }
    for (const z of World.haz) if (!z.dead && z.atk && ov(a, z)) { dmg = Math.max(dmg, Math.round(z.atk * (z.pw || 1) * 0.6)); if (z.one) { z.dead = 1; z.life = 0; } }
    if (dmg) {
      a.hp = Math.max(0, a.hp - dmg); a.hurtT = 1; floatW(a.x + 10, a.y - 8, '-' + dmg, '#ef6a3a', 20);
      if (a.hp <= 0) { a.down = 1; a.upT = 0; P.flags.escortHurt = (P.flags.escortHurt || 0) + 1; floatW(a.x + 10, a.y - 24, a.name + ' 웅크림!', '#ffa630', 20, 1); toast(`${a.name}이(가) 웅크렸다 — 곁에 서서 일으켜 주자`, UI.accent); }
    }
  }
  // crouched: Rian stands beside them for 2 s and they get up at half HP
  if (a.down) {
    const near = Math.abs(heroCX() - (a.x + a.w / 2)) < 48 && Math.abs(h.y + h.h - (a.y + a.h)) < 40;
    a.upT = near ? a.upT + dt : Math.max(0, a.upT - dt);
    if (a.upT >= 2) { a.down = 0; a.hp = a.mhp / 2; a.hurtT = 1.5; floatW(a.x + 10, a.y - 16, '고마워요…', '#fffaf0', 20, 1); }
  }
}
function drawEscort(a, cx, cy) {
  const X = a.x + a.w / 2, Y = a.y + a.h;
  if (a.down) { // crouched: a dark huddle with a red mark
    const x = R2(X - cx - 14), y = R2(Y - cy - 22), cr = IMG['pl_n_' + a.look + '_crouch']; // Gemini crouch (REQ-ART-025)
    if (cr && cr.width) { const fl = a.face < 0; ctx.save(); ctx.translate(R2(X - cx), R2(Y - cy) - 62); if (fl) ctx.scale(-1, 1); ctx.drawImage(cr, -32, 0); ctx.restore(); }
    else { ctx.fillStyle = UI.ink; ctx.fillRect(x - 2, y - 2, 32, 24); ctx.fillStyle = '#4e4264'; ctx.fillRect(x, y, 28, 20); ctx.fillStyle = '#6e6284'; ctx.fillRect(x, y, 28, 4); }
    ctx.fillStyle = '#c63a34'; ctx.fillRect(R2(X - cx) - 2, y - 14, 4, 8); ctx.fillRect(R2(X - cx) - 2, y - 4, 4, 2);
    if (a.upT > 0) { ctx.fillStyle = UI.ink; ctx.fillRect(x - 2, y - 26, 32, 6); ctx.fillStyle = UI.accent; ctx.fillRect(x, y - 24, Math.round(28 * Math.min(1, a.upT / 2)), 2); }
    return;
  }
  if (a.hurtT > 0.8 && Math.floor(gameTime * 20) % 2) return;
  if (a.kid && a.look === 'refugee') { ctx.save(); ctx.translate(R2(X - cx), R2(Y - cy)); ctx.scale(0.78, 0.78); drawNPC({ look: a.look, x: cx, y: cy, face: a.face, t: a.anim, vx: a.vx }, cx, cy); ctx.restore(); }
  else drawNPC({ look: a.look, x: X, y: Y, face: a.face, t: a.anim, vx: a.vx }, cx, cy);
  if (a.hp < a.mhp) { const x = R2(X - cx - 14), y = R2(Y - cy - a.h - 14); ctx.fillStyle = UI.ink; ctx.fillRect(x, y, 28, 4); ctx.fillStyle = a.hp > a.mhp * 0.4 ? '#9a90aa' : '#c63a34'; ctx.fillRect(x + 1, y + 1, Math.round(26 * a.hp / a.mhp), 2); }
}
{ // hook into the ally loop, drawing and map changes
  const up = allyUpdate;
  allyUpdate = function (dt) { if (World.allies) for (const a of World.allies) if (a.kind === 'refugee') escortUpdate(a, dt); return up.apply(this, arguments); };
  const dr = drawAllies;
  drawAllies = function (cx, cy) {
    const keep = World.allies; if (!keep) return dr.apply(this, arguments);
    for (const a of keep) if (a.kind === 'refugee') drawEscort(a, cx, cy);
    World.allies = keep.filter(a => a.kind !== 'refugee'); try { return dr.apply(this, arguments); } finally { World.allies = keep; }
  };
  const fol = alliesFollow;
  alliesFollow = function () {
    const r = fol.apply(this, arguments), h = World.hero; if (!World.allies || !h) return r;
    for (const a of World.allies) if (a.kind === 'refugee') { a.x = heroCX() - a.w / 2 - h.face * (30 + a.slot * 30); a.y = h.y + h.h - a.h; a.vy = 0; a.vx = 0; if (a.down) { a.down = 0; a.hp = a.mhp / 2; } }
    return r;
  };
  const ac = eldaAllyCheck;
  eldaAllyCheck = function () { const r = ac.apply(this, arguments); escortCheck(); return r; };
}

// the choice at the end of the Vaylen scene (only reached by saves that have not beaten him yet)
{
  const vs = vaylenScene;
  vaylenScene = async function (e) {
    const sayOld = say; let hooked = false;
    // run the scene; when Rian says "하르벤으로 가세요" offer to walk them there instead
    say = async function (who, line) {
      if (!hooked && typeof line === 'string' && line.startsWith('하르벤으로 가세요')) {
        hooked = true; say = sayOld;
        await sayOld('피난민', '…하르벤. 그 먼 길을, 아픈 아이를 데리고…');
        const c = await choose(['하르벤까지 같이 간다', '하르벤으로 가라고 한다']);
        if (c === 0) {
          await sayOld(R_(), '같이 가요. 숲에 늑대가 많아요. 제 뒤에 바짝 붙어 오세요.');
          await sayOld('피난민', '…화로지기님이 앞장서 주신다면야. 얘, 일어나렴. 걸을 수 있지?');
          await sayOld('이그니', '세 사람 다 지켜야 해, 리안. 쓰러지면 곁에 서 있어 줘. 그럼 다시 일어날 거야.');
          P.flags.escortQ = 1; P.flags.escortHurt = 0; World._escortStart = 1;
          return;
        }
      }
      return sayOld.apply(this, arguments);
    };
    try { return await vs.apply(this, arguments); } finally { if (say !== sayOld) say = sayOld; if (World._escortStart) { World._escortStart = 0; escortCheck(); } }
  };
}

// ambushes: wolves in the forest, cult scouts on the plains (once each, while escorting)
function escortAmbush(key, ids, line) {
  return { type: 'trig', w: 2, cond: () => escortOn() && !P.flags[key], fn: async () => {
    if (!escortOn() || P.flags[key]) return;
    const h = World.hero;
    await say('', line);
    await say('피난민 어머니', '화로지기님…!');
    const r = await battle(ids, { x: h.x + h.face * 260, arena: [h.x - 12 * TS, h.x + 12 * TS], canLose: 1 });
    if (r !== 'win') return;
    P.flags[key] = 1;
    const down = allies().filter(a => a.kind === 'refugee' && a.down).length;
    await say('피난민 아버지', down ? '…괜찮습니다. 조금 다쳤을 뿐이에요. 가요.' : '다친 사람 없어요. …정말 고맙습니다.');
  } };
}
function escortPlace(id, x, ch, e) { const m = MAPS[id]; if (!m) return; for (let y = 2; y < m.rows.length - 1 && !m.legend[ch]; y++) placeObj(id, x, y, ch, e); }
escortPlace('forest', 72, 'ⓔ', escortAmbush('escAmbF', ['wolf', 'wolf', 'wolf'], '덤불이 흔들린다. 피 냄새를 맡은 늑대들이 천막 사람들을 노린다!'));
escortPlace('plains', 64, 'ⓕ', escortAmbush('escAmbP', ['cultist0', 'cultist0'], '서리 교단원 둘이 길을 막는다. "얼음술사의 피가 남쪽으로 내려간다고? 감찰관께 보고해야겠군."'));

// arrival: Bram at the Harven gate
async function escortArrive() {
  const f = P.flags, h = World.hero, bram = World.ents.find(e => e.id === 'bram');
  heroFace(-1);
  await say('문지기 브람', '…누구냐. 그 사람들은…');
  await say(R_(), '그을린 오솔길에서 만났어요. 서리골에서 내려온 분들이에요. 엘다 스승님께 데려가 주세요.');
  await say('문지기 브람', '서리골…. (오래 말이 없다.)');
  await say('문지기 브람', '북쪽에서 온 사람을 내 손으로 문 안에 들이는 건… 15년 만이다.');
  await say('문지기 브람', '들어오시오. 광장 화로 옆이 따뜻하오. 아이부터 불 쬐게 하시오.');
  await say('피난민 아이', '…불, 무섭지 않아? 그 사람들은 불로 천막을 태웠는데.');
  await say(R_(), '같은 불이라도 쓰는 사람 나름이야. 이 불은 너 따뜻하라고 있는 거야.');
  const hurt = f.escortHurt || 0;
  if (!hurt) await say('피난민 아버지', '셋 다 다친 데 하나 없이 왔습니다. 이 은혜는… 서리골 사람은 잊지 않아요.');
  else await say('피난민 아버지', '몇 번이나 넘어졌지만, 화로지기님이 매번 일으켜 주셨지요. 잊지 않겠습니다.');
  f.escortDone = 1; f.escortQ = 0;
  World.allies = allies().filter(a => a.kind !== 'refugee');
  emit(bram ? bram.x : heroCX(), h.y + 20, 12, { cols: ['#ffa630', '#fffaf0'], smin: 20, smax: 80, layer: 1 });
  await give('hipotion', 2); gainExpW(hurt ? 200 : 400);
  toast(hurt ? '호위 완료' : '호위 완료 — 아무도 웅크리지 않았다 (경험치 추가)', UI.accent);
}
placeObj('village', 52, 10, 'ⓖ', { type: 'trig', w: 3, cond: () => escortOn(), fn: async () => { if (escortOn()) await escortArrive(); } });

// the eve farewell and the ending remember who brought them
{
  const p = EVE_PROMISES.find(q => q.who === '서리골 피난민');
  if (p) { const s0 = p.say; Object.defineProperty(p, 'say', { get: () => P.flags.escortDone ? ['숲에서도, 평원에서도… 넘어질 때마다 네가 곁에 서 있었지. 우리 셋, 여기 천막에서 살고 있어.', s0[1]] : s0 }); }
  ENDING_LINES.push([() => P.flags.escortDone, '하르벤 광장 화로 옆에는 서리골 천막 하나가 오래 서 있었다. 그 집 아이는 불을 무서워하지 않았다.']);
}
{ // quest log line
  const ql = questList;
  questList = function () {
    const q = ql(), f = P.flags;
    if (f.escortQ || f.escortDone) q.push(['남쪽으로 가는 천막', f.escortDone ? '완료' : '피난민 셋을 하르벤 문지기 브람에게 데려다주자. (쓰러지면 곁에 서서 일으키기)', !!f.escortDone]);
    return q;
  };
}
