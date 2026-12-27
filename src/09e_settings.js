// ===================== SETTINGS (2026-12-27 user: "인게임 내 키매핑이랑 볼륨조절 이런거 등등 설정부분 만들어줘") =====================
// One screen for the title and the pause menu: 소리 / 키보드 / 패드 / 화면·편의. Kept in its own place in the browser store
// (CFG_KEY), never in a game record: a new game, an old record and the settings do not touch each other. Broken data = defaults,
// and the defaults are the game as it was.
// Keys: KEYMAP / PADMAP (01_engine and later files) are the default table, read once when first asked for. In the field a key does
// what the player gave it; in menus and talks the arrows, Enter, Esc and Backspace always do their usual work, so no choice can
// lock a menu. The pad follows the player's choice in the field and the default table in menus.
// Every text that names a key asks keyName(action) (keyJ adds the right particle, keyMini is the 1-2 letter form for the slots).
const CFG_KEY = 'ember_heir_settings_v1';
const CFG_DEF = { all: 10, mus: 10, sfx: 10, amb: 10, mob: 1, mute: 0, shake: 0, flash: 0, nums: 1, text: 1, away: 1, hint: 2 }; // hint 2: pad names only while a pad is being used
const CFG_MAX = { all: 10, mus: 10, sfx: 10, amb: 10, mob: 1, mute: 1, shake: 2, flash: 2, nums: 1, text: 3, away: 1, hint: 2 };
const CFG = Object.assign({
  keys: null, pad: null, // null = the default table
  shakeK() { return [1, 0.4, 0][this.shake]; }, flashK() { return [1, 0.3, 0][this.flash]; }, textK() { return [0.6, 1, 2, 2][this.text]; },
}, CFG_DEF);
{
  let d = null; try { d = JSON.parse(localStorage.getItem(CFG_KEY)); } catch (e) { }
  if (d && typeof d === 'object') {
    for (const k in CFG_DEF) if (Number.isInteger(d[k]) && d[k] >= 0 && d[k] <= CFG_MAX[k]) CFG[k] = d[k];
    if (d.amb === undefined) CFG.amb = CFG.sfx; // settings from before 2026-12-28: the place was as loud as the effects
    if (d.keys && typeof d.keys === 'object') CFG.keys = d.keys; if (Array.isArray(d.pad)) CFG.pad = d.pad; // looked at closely in keyTab / padTab
  }
}
function cfgSave() { const o = { v: 1 }; for (const k in CFG_DEF) o[k] = CFG[k]; if (CFG.keys) o.keys = CFG.keys; if (CFG.pad) o.pad = CFG.pad; try { localStorage.setItem(CFG_KEY, JSON.stringify(o)); return true; } catch (e) { return false; } }
const volStep = n => Math.pow(n / 10, 1.5); // the ear hears steps evenly this way; 10 = as loud as before
function cfgSound() { Snd.vAll = volStep(CFG.all); Snd.vMus = volStep(CFG.mus); Snd.vSfx = volStep(CFG.sfx); Snd.vAmb = volStep(CFG.amb); Snd.on = !CFG.mute; Snd.applyVol(); if (typeof AudioF !== 'undefined') AudioF.tick(); }
cfgSound();

// ---------- keys ----------
const KEY_ACTS = [['left', '왼쪽'], ['right', '오른쪽'], ['up', '위 · 대화 · 문 · 조사'], ['down', '아래'], ['atk', '공격 · 결정'], ['jump', '점프 · 취소'], ['roll', '구르기'],
  ['s1', '스킬 1'], ['s2', '스킬 2'], ['s3', '스킬 3'], ['s4', '스킬 4'], ['kset', '스킬 묶음 바꾸기'], ['ws', '무기 기술'], ['duo', '리안 · 카엘 바꾸기'], ['hp', 'HP 물약'], ['mpot', 'MP 물약'], ['menu', '메뉴'], ['map', '지도'], ['bag', '가방']];
const actLabel = a => (KEY_ACTS.find(k => k[0] === a) || [a, a])[1];
const IN_MENU = ['s1', 's2', 's3', 's4', 'kset', 'menu', 'map', 'bag']; // these work inside menus too, where the arrows move the cursor
const KEY_FIX = { ArrowUp: ['up'], ArrowDown: ['down'], ArrowLeft: ['left'], ArrowRight: ['right'], Enter: ['ok'], NumpadEnter: ['ok'], Escape: ['cancel', 'menu'], Backspace: ['cancel'] };
const KEY_SHORT = { Space: ['Space', 'SP'], ShiftLeft: ['Shift', 'SH'], Tab: ['Tab', 'TB'], ArrowUp: ['↑', '↑'], ArrowDown: ['↓', '↓'], ArrowLeft: ['←', '←'], ArrowRight: ['→', '→'], Insert: ['Ins', 'IN'], Delete: ['Del', 'DE'], Home: ['Home', 'HM'], End: ['End', 'EN'], PageUp: ['PgUp', 'PU'], PageDown: ['PgDn', 'PD'],
  Semicolon: [';', ';'], Quote: ["'", "'"], Comma: [',', ','], Period: ['.', '.'], Slash: ['/', '/'], BracketLeft: ['[', '['], BracketRight: [']', ']'], Minus: ['-', '-'], Equal: ['=', '='], Backquote: ['`', '`'], Backslash: ['\\', '\\'],
  NumpadAdd: ['Num+', 'N+'], NumpadSubtract: ['Num-', 'N-'], NumpadMultiply: ['Num*', 'N*'], NumpadDivide: ['Num/', 'N/'], NumpadDecimal: ['Num.', 'N.'] };
const keyNorm = c => c === 'ShiftRight' ? 'ShiftLeft' : c; // both Shift keys are one
function codeNames(c) { // [name, short name] of a physical key that may be given to an action, else null
  if (typeof c !== 'string') return null; if (Object.prototype.hasOwnProperty.call(KEY_SHORT, c)) return c === 'Delete' ? null : KEY_SHORT[c];
  const m = /^(?:Key([A-Z])|Digit(\d)|Numpad(\d))$/.exec(c); return !m ? null : m[3] ? ['Num' + m[3], 'N' + m[3]] : [m[1] || m[2], m[1] || m[2]];
}
const codeName = c => c ? codeNames(c)[0] : '—';
let keyDefT = null, keyT = null; // { action: [code, code | null] }
function keyDef() {
  if (keyDefT) return keyDefT; const t = {};
  for (const [a] of KEY_ACTS) { const L = [...new Set(Object.keys(KEYMAP).filter(c => KEYMAP[c].includes(a) && c !== 'Escape' && codeNames(keyNorm(c))).map(keyNorm))]; if (L.length) t[a] = [L[0], L[1] || null]; }
  return keyDefT = t;
}
const keyCopy = t => { const o = {}; for (const a in t) o[a] = t[a].slice(); return o; };
function keyTab() {
  if (keyT) return keyT; const D = keyDef(), S = CFG.keys; if (!S) return keyT = keyCopy(D);
  const used = new Set(), out = {}; let ok = true; // a stored table: every key known, none twice, and none of the old actions without a key
  for (const a in D) if (Array.isArray(S[a])) { const [p, q = null] = S[a]; if (!codeNames(p) || (q !== null && !codeNames(q))) { ok = false; break; } for (const c of [p, q]) if (c) { if (used.has(c) || (/^Arrow/.test(c) && IN_MENU.includes(a))) ok = false; used.add(c); } out[a] = [p, q]; }
  if (!ok || !out.atk || !out.jump || !out.menu || !out.left || !out.right || !out.up || !out.down) { CFG.keys = null; return keyT = keyCopy(D); }
  for (const a in D) if (!out[a]) { const L = D[a].filter(c => c && !used.has(c)); L.forEach(c => used.add(c)); out[a] = [L[0] || null, L[1] || null]; } // an action that is newer than the stored table
  return keyT = out;
}
const keySame = (A, B) => Object.keys(A).every(a => B[a] && A[a][0] === B[a][0] && A[a][1] === B[a][1]);
function keyStore() { CFG.keys = keySame(keyDef(), keyTab()) ? null : keyCopy(keyTab()); keyHelpLine(); return cfgSave(); }
const keyOwner = c => { const T = keyTab(); for (const a in T) if (T[a][0] === c || T[a][1] === c) return a; return null; };
const actsOf = (a, c) => a === 'atk' ? ['atk', 'ok'] : a === 'jump' ? ['jump', c === 'Space' ? 'ok' : 'cancel'] : [a]; // the space bar goes on in talks, as ever
const inField = () => Game.top() === WorldMode;
function keyActs(code) {
  const c = keyNorm(code), a = keyOwner(c), F = KEY_FIX[c], own = a && actsOf(a, c);
  if (F) return own && inField() ? own : F;
  if (own) return own; const D = KEYMAP[c]; return D && !D.some(x => keyDef()[x] || x === 'ok' || x === 'cancel') ? D : null; // an action the list does not know
}
// a wish for a key: { ok, msg }. A key that is taken is swapped with the one it replaces.
function keySet(a, col, code) {
  const c = keyNorm(code), T = keyTab(), cur = T[a][col], A = actLabel(a), no = msg => ({ ok: false, msg });
  if (c === 'Delete') { if (!col) return no('첫째 키는 비울 수 없다. Delete는 둘째 키를 비울 때 쓴다.'); if (!cur) return { ok: true, msg: `「${A}」의 둘째 키는 이미 비어 있다.` }; T[a][1] = null; keyStore(); return { ok: true, msg: `「${A}」의 둘째 키를 비웠다.` }; }
  if (/^(Enter|NumpadEnter|Backspace)$/.test(c)) return no(`${c === 'Backspace' ? 'Backspace는 언제나 취소' : 'Enter는 언제나 결정'} 키라 줄 수 없다. 다른 키를 누르자.`);
  if (/^F\d+$/.test(c)) return no('F1~F12는 창과 브라우저가 쓰는 키라 줄 수 없다. 다른 키를 누르자.');
  if (/^(Control|Alt|Meta|OS|ContextMenu)/.test(c)) return no('Ctrl·Alt·윈도 키는 창과 브라우저가 쓰는 키라 줄 수 없다.');
  if (/^(Lang|Hangul|Hanja|Convert|NonConvert|Kana|CapsLock|NumLock|ScrollLock)/.test(c)) return no('한/영·한자·Lock 키는 누른 것을 바르게 알 수 없어 줄 수 없다.');
  if (!codeNames(c)) return no('이 키는 쓸 수 없다. 다른 키를 누르자.');
  const N = codeName(c); if (cur === c) return { ok: true, msg: `그대로 두었다: ${A} = ${N}` };
  if (/^Arrow/.test(c) && IN_MENU.includes(a)) return no(`화살표는 메뉴에서 움직이는 키라 「${A}」에는 줄 수 없다.`);
  const b = keyOwner(c); if (b === a) { T[a].reverse(); if (!T[a][0]) T[a].reverse(); keyStore(); return { ok: true, msg: `${A}: 첫째 ${codeName(T[a][0])} · 둘째 ${codeName(T[a][1])}` }; }
  if (b) {
    const B = actLabel(b), j = T[b][0] === c ? 0 : 1;
    if (cur && /^Arrow/.test(cur) && IN_MENU.includes(b)) return no(`${N}: 「${B}」의 키다. 화살표와 맞바꿀 수 없으니 「${B}」부터 옮기자. (맨 위의 「WASD」도 있다)`);
    if (!cur && j === 0 && !T[b][1]) return no(`${N}: 「${B}」의 하나뿐인 키라 가져올 수 없다. 첫째 키 자리에서 바꾸면 서로 맞바꾼다.`);
    T[a][col] = c; T[b][j] = cur; if (!T[b][0]) T[b] = [T[b][1], null]; keyStore();
    return { ok: true, swap: b, msg: cur ? `쓰던 키라 서로 맞바꾸었다: ${A} = ${N} · ${B} = ${codeName(cur)}` : `${A} = ${N} · 「${B}」에서 가져왔다.` };
  }
  T[a][col] = c; if (!T[a][0]) T[a].reverse(); keyStore(); return { ok: true, msg: `${A} = ${N}` };
}
const KEY_WASD = { left: ['KeyA', 'ArrowLeft'], right: ['KeyD', 'ArrowRight'], up: ['KeyW', 'ArrowUp'], down: ['KeyS', 'ArrowDown'], atk: ['KeyJ', null], jump: ['KeyK', 'Space'], roll: ['ShiftLeft', 'KeyL'], s1: ['KeyU', null], s2: ['KeyI', null], s3: ['KeyO', null], s4: ['KeyP', null], kset: ['KeyR', null], ws: ['KeyH', null], duo: ['KeyG', null], hp: ['KeyQ', null], mpot: ['KeyE', null], menu: ['KeyC', 'Tab'], map: ['KeyM', null], bag: ['KeyB', null] };
function keyPresets() { const w = keyCopy(keyDef()); for (const a in w) if (KEY_WASD[a]) w[a] = KEY_WASD[a].slice(); return [['화살표 (처음 값)', keyDef()], ['WASD', w]]; }
const keyPresetNo = () => keyPresets().findIndex(p => keySame(p[1], keyTab()));
function keyUse(t) { keyT = keyCopy(t); keyStore(); }

// ---------- pad ----------
const PAD_BTN = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'Back', 'Start', 'L스틱', 'R스틱'], PAD_MINI = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'BK', 'ST', 'LS', 'RS'];
let padT = null; // padT[default button] = the button that does its work now
function padTab() { if (padT) return padT; const S = CFG.pad; if (S && !(S.length === 12 && [...S].sort((a, b) => a - b).every((v, i) => v === i))) CFG.pad = null; return padT = CFG.pad ? CFG.pad.slice() : PAD_BTN.map((_, i) => i); }
function padActs(b) { const c = b > 11 || !inField() ? b : padTab().indexOf(b); return PADMAP[c]; }
const padLabel = c => PADMAP[c].includes('kset') && PADMAP[c].includes('duo') ? '스킬 묶음 · 동료 바꾸기' : PADMAP[c].filter(a => a !== 'ok' && a !== 'cancel').map(a => a === 'atk' ? '공격' : a === 'jump' ? '점프' : actLabel(a)).join(' · ');
function padSet(c, b) { // work c goes on button b; the work that was there takes the old button
  if (b > 11) return { ok: false, msg: '방향 단추는 언제나 이동이라 줄 수 없다. 다른 단추를 누르자.' }; const T = padTab(), old = T[c], o = T.indexOf(b); if (old === b) return { ok: true, msg: `그대로 두었다: ${padLabel(c)} = ${PAD_BTN[b]}` };
  T[c] = b; T[o] = old; CFG.pad = T.every((v, i) => v === i) ? null : T.slice(); cfgSave(); return { ok: true, msg: `서로 맞바꾸었다: ${padLabel(c)} = ${PAD_BTN[b]} · ${padLabel(o)} = ${PAD_BTN[old]}` };
}
function padFind() { try { for (const g of navigator.getGamepads ? navigator.getGamepads() : []) if (g && g.connected) return g; } catch (e) { } return null; }

// ---------- names of the keys, for every text in the game ----------
const padHints = () => CFG.hint === 1 || (CFG.hint === 2 && Input.dev === 'pad');
function keyOf(a, i) { // i: 0 = name, 1 = short name
  if (padHints()) { const d = { up: '↑', down: '↓', left: '←', right: '→' }[a]; if (d) return d; const c = Object.keys(PADMAP).find(b => b < 12 && PADMAP[b].includes(a)); if (c != null) return (i ? PAD_MINI : PAD_BTN)[inField() && a !== 'ok' && a !== 'cancel' ? padTab()[c] : c]; }
  const T = keyTab();
  if (a === 'ok' || a === 'cancel') { const c = [...T[a === 'ok' ? 'atk' : 'jump'], ...T.jump, ...T.atk].find(c => c && !KEY_FIX[c] && actsOf(keyOwner(c), c).includes(a)); return c ? codeNames(c)[i] : a === 'ok' ? 'Enter' : 'Esc'; }
  return T[a] && T[a][0] ? codeNames(T[a][0])[i] : a === 'menu' ? 'Esc' : '-';
}
function keyName(a) { return keyOf(a, 0); }
function keyMini(a) { return keyOf(a, 1); }
function keyTail(s) { // final sound of a key name read aloud: '' | 'l' | 'c'
  const c = s.slice(-1), u = c.charCodeAt(0); if (u >= 0xAC00 && u <= 0xD7A3) { const t = (u - 0xAC00) % 28; return t === 8 ? 'l' : t ? 'c' : ''; }
  if (/^(Tab|Home|PgUp|PgDn|Back)$/.test(s)) return 'c'; if (s.length > 1 && !/\d$/.test(s) && !/^[LR][BT]$/.test(s)) return ''; return /[LR178]/.test(c) ? 'l' : /[MN036]/.test(c) ? 'c' : '';
}
function josa(s, j) { const t = keyTail(s); return s + (j === '로' ? (t === 'c' ? '으로' : '로') : j === '를' ? (t ? '을' : '를') : j === '나' ? (t ? '이나' : '나') : j); }
function keyJ(a, j) { return josa(keyName(a), j); }
function keyPair(a, b, j) { const x = keyName(a), y = keyName(b), s = /^[←→↑↓]$/.test(x + y) || (x.length === 1 && y.length === 1 && /[←→↑↓]/.test(x) && /[←→↑↓]/.test(y)) ? x + y : `${x}·${y}`; return j ? s + josa(y, j).slice(y.length) : s; }
function keyBoth(a) { const T = keyTab()[a]; return padHints() || !T[1] ? keyName(a) : `${keyName(a)}/${codeName(T[1])}`; }
function jumpKeys() { const T = keyTab().jump; return padHints() || !T[1] ? keyJ('jump', '로') : `${keyJ('jump', '나')} ${josa(codeName(T[1]), '로')}`; }
// the help line under the picture (web page only)
function keyHelpLine() {
  if (typeof document === 'undefined') return; const el = document.querySelector('.help.k'); if (!el) return; if (el.dataset.first == null) el.dataset.first = el.innerHTML; if (!CFG.keys) { el.innerHTML = el.dataset.first; return; }
  const T = keyTab(), k = a => T[a] ? T[a].filter(Boolean).map(c => `<kbd>${codeName(c).replace(/[<&]/g, '')}</kbd>`).join('/') : ''; el.innerHTML = `${k('left')} ${k('right')} 이동 · ${k('up')} 대화·문·조사 · ${k('down')}+점프 발판 내려가기 · ${k('atk')} 공격·결정 · ${k('jump')} 점프 · ${k('s1')} ${k('s2')} ${k('s3')} ${k('s4')} 스킬 · ${k('ws')} 무기 기술 · ${k('roll')} 구르기 · ${k('hp')} ${k('mpot')} 물약 · ${k('menu')} 메뉴`;
}
setTimeout(keyHelpLine, 0);

// ---------- full screen ----------
// The PC build gives window.pcWin (desktop/preload.js); a browser has its own full screen, where Esc is asked back for the menu.
const fsOn = () => typeof pcWin !== 'undefined' ? !!pcWin.isFull() : !!document.fullscreenElement;
const fsCan = () => typeof pcWin !== 'undefined' || !!document.documentElement.requestFullscreen;
function fsSet(on, fail) {
  if (typeof pcWin !== 'undefined') { pcWin.full(on); return; }
  try {
    if (!on) { if (document.fullscreenElement) document.exitFullscreen().catch(() => { }); return; }
    document.documentElement.requestFullscreen().then(() => { if (navigator.keyboard && navigator.keyboard.lock) navigator.keyboard.lock(['Escape']).catch(() => { }); }).catch(() => fail && fail());
  } catch (e) { if (fail) fail(); }
}
if (typeof document !== 'undefined') document.addEventListener('fullscreenchange', () => { // the picture fills the screen; on a touch screen the buttons stay
  const own = /[?&]pc=1/.test(location.search), touch = matchMedia('(hover:none),(pointer:coarse)').matches; document.documentElement.classList.toggle('pc', own || (!!document.fullscreenElement && !touch)); fitCanvas();
});

// ---------- the screen ----------
const SET_PAGES = [['소리', '소리'], ['조작 · 키보드', '키보드'], ['조작 · 패드', '패드'], ['화면 · 편의', '화면 · 편의'], ['돌아가기', '']];
const setRow = (k, name, vals, desc) => ({ t: 'pick', k, name, vals, desc, get: () => CFG[k], set: v => { CFG[k] = v; cfgSave(); } });
const setVol = (k, name, desc) => ({ t: 'vol', k, name, desc, get: () => CFG[k], set: v => { CFG[k] = v; cfgSound(); cfgSave(); } });
function setTest(k) { // a sound to judge the new loudness by, at once
  if (k === 'amb') return; // heard by itself, on a map
  if (k === 'sfx') Snd.sfx('slash'); else if (k === 'all') Snd.sfx('ok');
  else if (!AudioF.mus && !Snd.timer) [523, 659, 784].forEach((f, i) => Snd.tone(f, 0.22, 'triangle', 0.16, i * 0.1, Snd.mg)); // no music here: three notes on the music line
}
const SET_ROWS = [
  () => [setVol('all', '전체 소리', '모든 소리의 크기.'), setVol('mus', '배경음', '음악의 크기. 바꾸면 바로 들린다.'), setVol('sfx', '효과음', '때리고 뛰고 고르는 소리의 크기. 바꾸면 한 번 들려준다.'),
    setVol('amb', '맵 바탕 소리', '바람과 동굴 같은 장소의 소리. 맵 안에서 바꾸면 바로 들린다.'),
    setRow('mob', '몬스터 소리', ['끔', '켬'], '작은 몬스터가 내는 소리. 늑대 우두머리와 보스의 소리는 그대로 난다.'),
    { t: 'pick', k: 'mute', name: '소리 끄기', vals: ['끄지 않음', '모두 끔'], desc: '크기는 그대로 두고 모든 소리를 끈다.', get: () => CFG.mute, set: v => { CFG.mute = v; cfgSound(); cfgSave(); } },
    { t: 'reset', name: '처음 값으로', what: '소리', go: () => { for (const k of ['all', 'mus', 'sfx', 'amb', 'mob', 'mute']) CFG[k] = CFG_DEF[k]; cfgSound(); cfgSave(); } }],
  () => [{ t: 'preset', name: '키 묶음' }, ...Object.keys(keyDef()).map(a => ({ t: 'key', a, name: actLabel(a) })), { t: 'reset', name: '처음 값으로', what: '모든 키', go: () => keyUse(keyDef()) }],
  () => [setRow('hint', '안내에 나오는 이름', ['키보드', '패드', '쓰는 쪽'], '게임 안내에 나오는 키 이름. 쓰는 쪽: 마지막에 누른 것을 따른다.'), ...PAD_BTN.map((_, c) => ({ t: 'pad', c, name: padLabel(c) })), { t: 'reset', name: '처음 값으로', what: '모든 단추', go: () => { CFG.pad = null; padT = null; CFG.hint = CFG_DEF.hint; cfgSave(); } }],
  () => [{ t: 'pick', k: 'view', name: '화면 크기', vals: CAM_VIEWS.map(v => v[0]), desc: '가까이 볼수록 사람이 크고, 멀리 볼수록 길이 넓게 보인다.', get: () => camView.i, set: v => camViewNext(v - camView.i) },
    { t: 'pick', k: 'full', name: '전체 화면', vals: ['창', '전체 화면'], desc: 'F11 키로도 바꿀 수 있다.', get: () => fsOn() ? 1 : 0, set(v, m) { if (!fsCan()) { m.say('여기서는 전체 화면을 쓸 수 없다.', 1); return; } fsSet(!!v, () => m.say('브라우저가 전체 화면을 막았다. F11 키를 눌러 보자.', 1)); } },
    setRow('shake', '화면 흔들림', ['보통', '약하게', '끔'], '크게 때리거나 맞을 때 화면이 흔들리는 세기.'),
    setRow('flash', '화면 번쩍임', ['보통', '약하게', '끔'], '화면 전체가 하얗게 번쩍이는 세기. 눈이 아프면 줄이자.'),
    setRow('nums', '피해 숫자', ['숨김', '보임'], '때리거나 맞거나 나을 때 떠오르는 숫자.'),
    setRow('text', '대사 빠르기', ['느리게', '보통', '빠르게', '바로'], '대화 글자가 나오는 빠르기.'),
    setRow('away', '다른 창으로 가면', ['멈추지 않음', '멈춤'], '게임 창을 벗어나면 게임과 소리가 멈춘다.'),
    { t: 'reset', name: '처음 값으로', what: '화면과 편의', go: () => { for (const k of ['shake', 'flash', 'nums', 'text', 'away']) CFG[k] = CFG_DEF[k]; camViewNext(2 - camView.i); cfgSave(); } }],
];
function makeSettings() {
  const X = 264, Y = 68, PW = W - 280, PH = 580, x0 = X + 24;
  return {
    pg: 0, inside: false, i: 0, col: 0, msg: '', msgBad: 0, wait: 0, sure: 0, hot: [], popT: -9,
    rows() { return SET_ROWS[this.pg] ? SET_ROWS[this.pg]() : []; },
    say(s, bad) { this.msg = s; this.msgBad = bad ? 1 : 0; if (bad) Snd.sfx('bad'); },
    goIn(i = 0) { this.inside = true; this.i = i; this.col = 0; this.msg = ''; this.sure = 0; Input.rep.right = Infinity; }, // the → that came in here does not go on to change the first row while it is held
    // waiting for a new key
    listen(r) {
      this.wait = r.t === 'key' ? 1 : 2; this.msg = ''; this.msgBad = 0;
      const done = R => { if (!R.ok) { this.say(R.msg, 1); return; } this.stopWait(); this.say(R.msg); this.popT = gameTime; Snd.sfx('ok'); };
      if (this.wait === 1) Input.keyCatch = c => { if (c === 'Escape') { this.stopWait(); this.say('바꾸지 않았다.'); Snd.sfx('cancel'); } else done(keySet(r.a, this.col, c)); };
      else Input.padCatch = b => done(padSet(r.c, b));
    },
    stopWait() { this.wait = 0; Input.keyCatch = Input.padCatch = null; },
    change(r, d, wrap) {
      if (r.t === 'preset') { const L = keyPresets(), n = keyPresetNo(), k = n < 0 ? d > 0 ? 0 : L.length - 1 : (n + d + L.length) % L.length;
        if (n < 0 && this.sure !== d) { this.sure = d; Snd.sfx('cur'); this.say(`따로 맞춘 키가 지워진다. 한 번 더 누르면 「${L[k][0]}」로 바꾼다.`); return; } this.sure = 0; keyUse(L[k][1]); this.say(`키 묶음: ${L[k][0]}`); Snd.sfx('ok'); this.popT = gameTime; return; }
      const v = r.get(), n = r.t === 'vol' ? 11 : r.vals.length, w = wrap || r.t === 'pick' ? (v + d + n) % n : clamp(v + d, 0, n - 1); if (w === v && r.t === 'vol') { Snd.sfx('cur'); return; }
      this.msg = ''; r.set(w, this); this.popT = gameTime; if (r.t === 'vol') setTest(r.k); else if (!this.msg) Snd.sfx('cur');
      if (r.t === 'vol' && CFG.mute) this.say('「소리 끄기」가 켜져 있어 들리지 않는다.');
    },
    press(r) {
      if (r.t !== 'reset' && r.t !== 'preset') this.sure = 0;
      if (r.t === 'vol') { setTest(r.k); return; } if (r.t === 'pick' || r.t === 'preset') { this.change(r, 1); return; }
      if (r.t === 'key' || r.t === 'pad') { if (r.t === 'pad' && !padFind()) { this.say('패드가 보이지 않는다. 꽂거나 켠 뒤 패드의 아무 단추나 누르자.', 1); return; } Snd.sfx('ok'); this.listen(r); return; }
      if (!this.sure) { this.sure = 1; Snd.sfx('cur'); this.say(`한 번 더 누르면 ${josa(r.what, '를')} 처음 값으로 되돌린다.`); return; } this.sure = 0; r.go(); Snd.sfx('ok'); this.say(`${josa(r.what, '를')} 처음 값으로 되돌렸다.`);
    },
    close() { this.stopWait(); Snd.sfx('cancel'); Game.pop(this); },
    update() {
      if (this.wait) { if (pr('cancel') || pr('menu') || (this.wait === 1 && pr('ok'))) { consume('cancel'); consume('menu'); consume('ok'); this.stopWait(); this.say('바꾸지 않았다.'); Snd.sfx('cancel'); } return; }
      if (pr('cancel') || pr('menu')) { consume('cancel'); consume('menu'); if (this.inside) { this.inside = false; this.msg = ''; this.sure = 0; Snd.sfx('cancel'); } else this.close(); return; }
      if (!this.inside) {
        const n = SET_PAGES.length; if (nav('up')) { this.pg = (this.pg + n - 1) % n; this.msg = ''; Snd.sfx('cur'); } if (nav('down')) { this.pg = (this.pg + 1) % n; this.msg = ''; Snd.sfx('cur'); }
        if (pr('ok') || nav('right')) { const ok = pr('ok'); consume('ok'); if (this.pg === n - 1) { if (ok) this.close(); return; } this.goIn(); Snd.sfx('ok'); } return;
      }
      const L = this.rows(), n = L.length; if (nav('up') || nav('down')) { this.i = (this.i + (nav('up') ? n - 1 : 1)) % n; this.msg = ''; this.sure = 0; Snd.sfx('cur'); }
      const r = L[this.i], d = nav('left') ? -1 : nav('right') ? 1 : 0;
      if (d && r.t === 'key') { this.col = 1 - this.col; Snd.sfx('cur'); } else if (d && (r.t === 'vol' || r.t === 'pick' || r.t === 'preset')) this.change(r, d);
      if (pr('ok')) { consume('ok'); this.press(r); }
    },
    tap(x, y) { // a finger or the mouse: the last drawn spots
      if (this.wait) { this.stopWait(); this.say('바꾸지 않았다.'); return; } const h = this.hot.findLast ? this.hot.findLast(h => x >= h[0] && x < h[0] + h[2] && y >= h[1] && y < h[1] + h[3]) : null; if (h) h[4](x);
    },
    draw() {
      const hot = this.hot = [], m = this; ctx.fillStyle = 'rgba(13,10,20,0.7)'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = UI.ink; ctx.fillRect(0, Y + PH + 8, W, H); // the title's own key line stays hidden
      win(16, 16, W - 32, 44); txt('설정', 32, 26, UI.accent, 24);
      win(16, Y, 240, SET_PAGES.length * 40 + 24);
      SET_PAGES.forEach(([s], i) => { const y = Y + 12 + i * 40, on = i === this.pg; selRow(24, y, 224, 36, on); txt(s, 40 + (on && !this.inside ? 4 : 0), y + 8, on ? this.inside ? UI.text : UI.accent : UI.text, 20); hot.push([24, y, 224, 36, () => { m.pg = i; m.msg = ''; m.inside = false; if (i === SET_PAGES.length - 1) m.close(); else { m.goIn(); Snd.sfx('ok'); } }]); });
      const ty = Y + SET_PAGES.length * 40 + 32; win(16, ty, 240, Y + PH - ty); txt('알아 두기', 32, ty + 14, UI.dim, 20);
      { let y = ty + 44; for (const s of ['열기는 화염 스킬을 쓰거나 맞으면 차오른다. 가득 차면 궁극기의 연료.', `모닥불 · 화로 앞에서 ${keyJ('up', '로')} 쉬고 기록한다.`]) { for (const l of wrap(s, 208, 20)) { txt(l, 32, y, UI.text, 20); y += 24; } y += 12; } }
      const kn = a => codeName(keyTab()[a][0]), L = this.rows(); if (L.length) {
        win(X, Y, PW, PH); const two = this.pg === 1 || this.pg === 2, p = two ? Math.min(32, Math.floor((PH - 32 - 26) / L.length)) : 56, top = Y + 16 + (two ? 26 : 8), RW = two ? 636 : PW - 32;
        if (this.pg === 1) { txt('첫째 키', x0 + 372, Y + 14, UI.dim, 20, 'center'); txt('둘째 키', x0 + 532, Y + 14, UI.dim, 20, 'center'); } if (this.pg === 2) txt('단추', x0 + 372, Y + 14, UI.dim, 20, 'center');
        L.forEach((r, i) => {
          const y = top + i * p, on = this.inside && i === this.i, rh = Math.min(p, 40), cy = y + Math.floor((rh - 20) / 2), col = on ? UI.accent : UI.text, pop = on && gameTime - this.popT < 0.12 ? 2 : 0;
          selRow(X + 16, y, RW, rh, on); txt(r.name, x0 + 8 + (on ? 4 : 0), cy, col, 20); const pick = () => { if (!m.inside) m.goIn(i); if (m.i !== i) { m.i = i; m.msg = ''; m.sure = 0; Snd.sfx('cur'); } }; hot.push([X + 16, y, RW, rh, () => { pick(); if (r.t === 'reset') m.press(r); }]);
          const arrows = (a, b) => { txt('◀', a, cy, on ? UI.accent : '#6e6284', 20, 'center'); txt('▶', b, cy, on ? UI.accent : '#6e6284', 20, 'center'); hot.push([a - 24, y, 48, rh, () => { pick(); m.change(r, -1); }]); hot.push([b - 24, y, 48, rh, () => { pick(); m.change(r, 1); }]); };
          if (r.t === 'vol') { const v = r.get(), bx = x0 + 300; for (let k = 0; k < 10; k++) { ctx.fillStyle = UI.ink; ctx.fillRect(bx + k * 32, y + 8, 28, rh - 16); ctx.fillStyle = k < v ? CFG.mute ? UI.dim : k === v - 1 && on ? '#ffe070' : UI.accent : '#342a48'; ctx.fillRect(bx + k * 32 + 2, y + 10, 24, rh - 20); } arrows(bx - 28, bx + 344); hot.push([bx, y, 320, rh, px => { pick(); m.change(r, clamp(Math.ceil((px - bx) / 32), 1, 10) - r.get()); }]); txt(v ? String(v) : '없음', bx + 420, cy - pop, v ? UI.text : '#ef6a3a', 20, 'right'); }
          else if (r.t === 'pick' || r.t === 'preset') { const n = r.t === 'preset' ? keyPresetNo() : 0, v = r.t === 'preset' ? n < 0 ? '내 마음대로' : keyPresets()[n][0] : r.vals[r.get()], mx = x0 + (two ? 452 : 456), hw = two ? 148 : 184; txt(v, mx, cy - pop, on ? UI.text : '#8cae52', 20, 'center'); arrows(mx - hw, mx + hw); }
          else if (r.t === 'key' || r.t === 'pad') {
            const cells = r.t === 'key' ? keyTab()[r.a].map(codeName) : [PAD_BTN[padTab()[r.c]]];
            cells.forEach((s, c) => { const kx = x0 + 312 + c * 160, sel = on && c === (r.t === 'key' ? this.col : 0), w8 = sel && this.wait; nine(sel ? 'sel' : 'dim', kx, y + 1, 120, rh - 2); txt(w8 ? Math.floor(gameTime * 3) % 2 ? '누르세요' : '' : s, kx + 60, cy - 2 - (sel ? pop : 0), w8 ? UI.accent : s === '—' ? '#6e6284' : UI.text, 20, 'center'); hot.push([kx, y, 120, rh, () => { pick(); m.col = c; m.press(r); }]); });
          }
        });
        if (this.pg === 1) this.side(X + RW + 32, '언제나 되는 키', ['메뉴에서는 화살표 · Enter · Esc · Backspace가 늘 움직임 · 결정 · 취소다.', 'Esc는 언제나 메뉴를 연다.'], '함께 누르기', [[`${kn('down')} + ${kn('jump')}`, '발판 내려가기'], [`공중 ${kn('down')} + ${kn('atk')}`, '내려찍기'], [`공중 ${kn('roll')}`, '맞힌 직후: 뛰어넘기']]);
        if (this.pg === 2) { const g = padFind(); this.side(X + RW + 32, g ? '패드가 이어져 있다' : '패드가 없다', [g ? '바꿀 줄에서 결정을 누르고 새 단추를 누르자.' : '패드를 꽂고 아무 단추나 누르면 알아본다.', '왼쪽 스틱과 방향 단추는 언제나 이동이다.'], '메뉴에서는 늘 같다', [['A', '결정'], ['B', '취소'], ['X Y LB RB', '스킬 1~4 자리'], ['Start', '메뉴']]); }
      }
      // the line at the bottom: what this is, or what just happened
      win(16, Y + PH + 8, W - 32, 48); const r = this.inside && L[this.i], by = Y + PH + 22, ok = keyName('ok'), no = keyName('cancel');
      const hint = this.wait ? 'Esc 그만두기' : !this.inside ? this.pg === SET_PAGES.length - 1 ? `${ok} 닫기` : `↑↓ 고르기 · ${ok} 들어가기 · ${no} 닫기` : r.t === 'key' ? `←→ 첫째·둘째 · ${ok} 바꾸기 · ${no} 뒤로` : r.t === 'pad' ? `${ok} 바꾸기 · ${no} 뒤로` : r.t === 'reset' ? `${ok} 되돌리기 · ${no} 뒤로` : `←→ 바꾸기 · ${no} 뒤로`;
      const say = this.msg || (this.wait === 1 ? `「${r.name}」에 쓸 키를 누르세요.${this.col ? ' (Delete: 비우기)' : ''}` : this.wait ? `「${r.name}」에 쓸 단추를 패드에서 누르세요.` : !r ? ['소리의 크기를 정한다.', '키를 마음대로 바꾼다.', '패드 단추를 마음대로 바꾼다.', '화면과 글자를 편한 대로 맞춘다.', '설정은 저절로 저장된다.'][this.pg] : r.t === 'preset' ? '한 번에 바꾸기: 화살표로 움직이기, 또는 WASD로 움직이기.' : r.t === 'key' ? '이미 쓰는 키를 고르면 서로 맞바꾼다.' : r.t === 'pad' ? '이미 쓰는 단추를 고르면 서로 맞바꾼다.' : r.t === 'reset' ? `${josa(r.what, '를')} 처음 값으로 되돌린다.` : r.desc);
      txt(say, 32, by, this.msg ? this.msgBad ? '#ef6a3a' : '#8cae52' : UI.text, 20); if (txtW(say, 20) + txtW(hint, 20) < W - 100) txt(hint, W - 32, by, UI.dim, 20, 'right');
    },
    side(x, t1, lines, t2, pairs) {
      const w = X + PW - 20 - x; let y = Y + 14; txt(t1, x, y, UI.accent, 20); y += 32; for (const s of lines) { for (const l of wrap(s, w, 20)) { txt(l, x, y, UI.text, 20); y += 24; } y += 10; }
      y += 10; ctx.fillStyle = '#342a48'; ctx.fillRect(x, y, w, 2); y += 14; txt(t2, x, y, UI.accent, 20); y += 32; for (const [k, v] of pairs) { txt(k, x, y, '#ffe070', 20); y += 24; txt(v, x + 12, y, UI.text, 20); y += 32; }
    },
  };
}
if (typeof cv !== 'undefined') cv.addEventListener('pointerdown', e => { const T = Game.top(); if (!T || !T.tap) return; const r = cv.getBoundingClientRect(); T.tap((e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height); });
Object.defineProperty(window, '__set', { get: () => ({ CFG, keyTab, keyDef, keySet, keyActs, padActs, padSet, padTab, keyName, keyMini, keyJ, josa, keyPair, keyBoth, jumpKeys, keyUse, keyPresets, Snd, open: () => Game.push(makeSettings()), key: CFG_KEY }) }); // tests only
