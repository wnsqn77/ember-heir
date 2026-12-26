// ===================== CHARACTER SPRITES =====================
// dir: 0 down, 1 left, 2 right, 3 up ; frame 0 idle, 1 stepA, 2 stepB
const LOOKS = {
  hero0: { skin: '#f2c49b', hair: '#1e1830', hs: 'spiky', hat: 'wizard', hatC: '#c8352a', band: '#f0c040', robe: '#c8352a', trim: '#f0c040', style: 'robe', wpn: 'staff', orb: '#ffb030' },
  heroA1: { skin: '#f2c49b', hair: '#1e1830', hs: 'spiky', hat: 'wizard', hatC: '#7a1020', band: '#ffb030', robe: '#7a1020', trim: '#ffb030', style: 'robe', wpn: 'staff', orb: '#ff5020' },
  heroA2: { skin: '#f2c49b', hair: '#1e1830', hs: 'spiky', hat: 'wizard', hatC: '#2a0c14', band: '#ff7a1a', robe: '#2a0c14', trim: '#ff7a1a', style: 'robe', wpn: 'staff', orb: '#fff070' },
  heroB1: { skin: '#f2c49b', hair: '#1e1830', hs: 'spiky', hat: 'hood', hatC: '#f08a2a', robe: '#f4ead6', trim: '#ff9a2a', style: 'robe', wpn: 'staff', orb: '#ffe070' },
  heroB2: { skin: '#f2c49b', hair: '#1e1830', hs: 'spiky', hat: 'hood', hatC: '#e84a2a', robe: '#fff6e0', trim: '#ffd040', style: 'robe', wpn: 'staff', orb: '#fffbe0' },
  heroD1: { skin: '#f2c49b', hair: '#1e1830', hs: 'spiky', hat: 'hood', hatC: '#6e4630', robe: '#52603a', trim: '#ef6a3a', style: 'robe', wpn: 'staff', orb: '#ef6a3a' },
  heroD2: { skin: '#f2c49b', hair: '#1e1830', hs: 'spiky', hat: 'hood', hatC: '#4a3424', robe: '#3a3a1e', trim: '#ffa630', style: 'robe', wpn: 'staff', orb: '#ffe070' },
  heroC1: { skin: '#f2c49b', hair: '#1e1830', hs: 'spiky', hat: 'band', band: '#c8352a', robe: '#a8b0bc', trim: '#c8352a', style: 'armor', wpn: 'sword' },
  heroC2: { skin: '#f2c49b', hair: '#1e1830', hs: 'spiky', hat: 'helmet', hatC: '#7a2a2a', horns: 1, robe: '#7a2a2a', trim: '#ffb030', style: 'armor', wpn: 'sword' },
  elda: { skin: '#e8b890', hair: '#e8e8f0', hs: 'bun', robe: '#8a3a5a', trim: '#e8b040', style: 'robe', wpn: 'staff', orb: '#ff7a3a', old: 1 },
  eldaWeak: { skin: '#d8b8a0', hair: '#e8e8f0', hs: 'bun', robe: '#6a4a5a', trim: '#a89070', style: 'robe', old: 1 },
  kael2: { skin: '#e8c8b0', hair: '#fffaf0', hs: 'long', robe: '#1e3458', trim: '#c8e08a', style: 'robe', wpn: 'staff', orb: '#e0fff0' },
  kael: { skin: '#e8c8b0', hair: '#fffaf0', hs: 'long', robe: '#2a4a7a', trim: '#bfe4ff', style: 'robe', wpn: 'staff', orb: '#9ad8ff' },
  cultist: { skin: '#d8b8a0', hair: '#2a2a3a', hs: 'short', hat: 'hood', hatC: '#3a5a8a', robe: '#2a3a5a', trim: '#8ac0f0', style: 'robe' },
  mina: { skin: '#f6d0b0', hair: '#7a3a1a', hs: 'pig', robe: '#e85a8a', trim: '#fff', style: 'dress' },
  tom: { skin: '#e8b890', hair: '#5a3a1a', hs: 'short', hat: 'helmet', hatC: '#8a8a9a', robe: '#8a8a9a', trim: '#3a6ac8', style: 'armor', wpn: 'spear' },
  inn: { skin: '#f0c098', hair: '#3a2a1a', hs: 'short', robe: '#5a8a4a', trim: '#f0e0c0', style: 'tunic', beard: '#3a2a1a' },
  shop: { skin: '#f0c098', hair: '#c89a3a', hs: 'short', robe: '#3a6a9a', trim: '#e8d8a0', style: 'tunic' },
  granny: { skin: '#e8b890', hair: '#c8c8d0', hs: 'bun', robe: '#6a5a8a', trim: '#d8c8a0', style: 'dress', old: 1 },
  farmer: { skin: '#e0a878', hair: '#6a4a2a', hs: 'short', robe: '#8a6a3a', trim: '#4a6a2a', style: 'tunic' },
  woman: { skin: '#f6d0b0', hair: '#a83a2a', hs: 'long', robe: '#4a8a8a', trim: '#f0e0c0', style: 'dress' },
  boy: { skin: '#f0c098', hair: '#2a2a2a', hs: 'spiky', robe: '#3a8ac8', trim: '#f0e0c0', style: 'tunic' },
  miner: { skin: '#e0a878', hair: '#5a4a3a', hs: 'short', hat: 'helmet', hatC: '#d8a030', robe: '#6a5a4a', trim: '#3a3a3a', style: 'tunic', beard: '#6a5a4a' },
  hunter: { skin: '#f0c098', hair: '#d8d0c0', hs: 'long', hat: 'hood', hatC: '#7a6a5a', robe: '#5a6a4a', trim: '#a88a5a', style: 'tunic', wpn: 'spear' },
  merchant: { skin: '#e0a878', hair: '#3a2a1a', hs: 'short', hat: 'hood', hatC: '#8a4a8a', robe: '#6a3a6a', trim: '#f0c040', style: 'robe' },
  refugee: { skin: '#e8c8b0', hair: '#4a3a3a', hs: 'short', hat: 'hood', hatC: '#6a7a8a', robe: '#5a6a7a', trim: '#8a9aaa', style: 'robe' },
  child2: { skin: '#f6d0b0', hair: '#e8c040', hs: 'pig', robe: '#8ac85a', trim: '#fff', style: 'dress' },
  priest: { skin: '#e8c8b0', hair: '#8ac0f0', hs: 'short', hat: 'hood', hatC: '#e8f4ff', robe: '#4a6aa0', trim: '#e8f4ff', style: 'robe', wpn: 'staff', orb: '#bfe8ff' },
};
LOOKS.rian = LOOKS.hero0;
const charCache = {};
function charSprite(lookId, dir, fr) {
  const key = lookId + dir + fr; if (charCache[key]) return charCache[key];
  const o = LOOKS[lookId];
  let c;
  if (dir === 1) c = flipH(buildChar(o, 2, fr));
  else c = buildChar(o, dir, fr);
  outlineCanvas(c, '#1a1222');
  charCache[key] = c; return c;
}
function buildChar(o, dir, fr) {
  const c = mk(18, 22), g = c.getContext('2d');
  const P = (x, y, w, h, col) => { if (!col) return; g.fillStyle = col; g.fillRect(x + 1, y + 1, w, h); };
  const side = dir === 2, up = dir === 3, down = dir === 0;
  const skin = o.skin, skinD = shade(skin, -0.18), hair = o.hair, hairD = shade(hair, -0.28), hairL = shade(hair, 0.3);
  const robe = o.robe, robeD = shade(robe, -0.28), robeL = shade(robe, 0.2), trim = o.trim || '#ccc';
  const boots = '#4a2c20', eye = '#2a1a2a', wood = '#7a4a24';
  const metal = o.style === 'armor' ? robe : '#a0a8b8';
  // weapon behind (up view)
  const staff = (x, yTop) => { P(x, yTop + 2, 1, 12, wood); P(x - 1, yTop, 3, 3, o.orb || '#ffb030'); P(x - 1, yTop, 1, 1, '#fff'); };
  if (up && o.wpn === 'staff') staff(2, 6);
  if (up && o.wpn === 'spear') { P(2, 2, 1, 16, wood); P(2, 0, 1, 2, '#e0e8f0'); }
  if (up && o.wpn === 'sword') { P(2, 10, 1, 6, '#dfe6f2'); P(1, 15, 3, 1, '#c09030'); }
  // long hair behind body (down/side)
  if (o.hs === 'long' && down) { P(3, 8, 1, 8, hair); P(12, 8, 1, 8, hair); }
  // feet
  if (!side) {
    const ly = fr === 1 ? -1 : 0, ry = fr === 2 ? -1 : 0;
    P(5, 18 + ly, 2, 2, boots); P(9, 18 + ry, 2, 2, boots);
  } else {
    if (fr === 0) { P(6, 18, 2, 2, boots); P(9, 18, 2, 2, boots); }
    else if (fr === 1) { P(5, 18, 2, 2, boots); P(10, 18, 2, 2, boots); }
    else { P(7, 18, 2, 2, boots); P(8, 17, 2, 2, shade(boots, -0.2)); }
  }
  // body
  const robeStyle = o.style === 'robe' || o.style === 'dress';
  if (!side) {
    if (robeStyle) {
      P(4, 13, 8, 4, robe); P(3, 16, 10, 2, robe); P(10, 13, 2, 4, robeD); P(10, 16, 3, 2, robeD);
      P(3, 17, 10, 1, o.style === 'dress' ? shade(robe, -0.15) : trim);
      if (down) { P(6, 13, 4, 1, trim); if (o.style === 'robe') P(7, 14, 2, 3, shade(robe, -0.12)); }
    } else if (o.style === 'armor') {
      P(4, 13, 8, 5, metal); P(4, 13, 8, 1, shade(metal, 0.3)); P(10, 13, 2, 5, shade(metal, -0.25));
      if (down) { P(6, 14, 4, 4, trim); P(6, 14, 4, 1, shade(trim, 0.25)); }
      P(5, 17, 2, 1, '#3a3a44'); P(9, 17, 2, 1, '#3a3a44');
    } else {
      P(4, 13, 8, 4, robe); P(10, 13, 2, 4, robeD); P(4, 15, 8, 1, '#5a3a1a'); if (down) P(7, 15, 2, 1, '#d8b040');
      P(5, 17, 2, 1, '#4a3a5a'); P(9, 17, 2, 1, '#4a3a5a');
    }
    // arms
    const armC = o.style === 'armor' ? shade(metal, -0.1) : robe;
    P(3, 13, 1, 4, armC); P(12, 13, 1, 4, shade(armC, -0.25));
    P(3, 17, 1, 1, skin); P(12, 17, 1, 1, skin);
  } else {
    if (robeStyle) { P(5, 13, 6, 4, robe); P(4, 16, 8, 2, robe); P(5, 13, 1, 5, robeD); P(4, 17, 8, 1, o.style === 'dress' ? shade(robe, -0.15) : trim); P(10, 13, 1, 1, trim); }
    else if (o.style === 'armor') { P(5, 13, 6, 5, metal); P(5, 13, 6, 1, shade(metal, 0.3)); P(9, 14, 2, 4, trim); P(6, 17, 2, 1, '#3a3a44'); }
    else { P(5, 13, 6, 4, robe); P(5, 15, 6, 1, '#5a3a1a'); P(6, 17, 2, 1, '#4a3a5a'); P(9, 17, 1, 1, '#4a3a5a'); }
    const sw = fr === 1 ? 1 : fr === 2 ? -1 : 0;
    P(7 + sw, 14, 2, 3, o.style === 'armor' ? shade(metal, -0.2) : robeD); P(8 + sw, 17, 1, 1, skin);
  }
  // head
  if (up) {
    P(4, 6, 8, 7, hair); P(4, 6, 8, 1, hairL); P(4, 12, 8, 1, hairD);
    if (o.hs === 'long') P(4, 12, 8, 4, hair);
    if (o.hs === 'pig') { P(2, 8, 2, 4, hair); P(12, 8, 2, 4, hair); }
    if (o.hs === 'bun') { P(6, 3, 4, 3, hair); P(6, 3, 4, 1, hairL); }
    if (o.hs === 'spiky') { P(4, 5, 1, 1, hair); P(6, 4, 2, 2, hair); P(9, 5, 2, 1, hair); P(11, 5, 1, 1, hair); P(5, 12, 1, 2, hair); P(10, 12, 1, 2, hair); }
  } else if (down) {
    P(4, 6, 8, 7, skin); P(4, 12, 8, 1, skinD);
    P(6, 9, 1, 2, eye); P(9, 9, 1, 2, eye);
    if (!o.old) { P(5, 11, 1, 1, '#f0907a'); P(10, 11, 1, 1, '#f0907a'); } else { P(5, 10, 1, 1, skinD); P(10, 10, 1, 1, skinD); }
    P(4, 6, 8, 2, hair); P(4, 8, 1, 3, hair); P(11, 8, 1, 3, hair); P(5, 8, 2, 1, hair); P(8, 8, 1, 1, hair); P(10, 8, 1, 1, hair); P(6, 6, 2, 1, hairL);
    if (o.hs === 'spiky') { P(4, 5, 1, 1, hair); P(6, 4, 2, 2, hair); P(9, 5, 2, 1, hair); P(11, 5, 1, 1, hair); P(7, 4, 1, 1, hairL); }
    if (o.hs === 'long') { P(3, 7, 1, 9, hair); P(12, 7, 1, 9, hair); }
    if (o.hs === 'pig') { P(2, 8, 2, 4, hair); P(12, 8, 2, 4, hair); P(2, 8, 2, 1, '#e8506a'); P(12, 8, 2, 1, '#e8506a'); }
    if (o.hs === 'bun') { P(6, 3, 4, 3, hair); P(6, 3, 4, 1, hairL); }
    if (o.beard) { P(5, 11, 6, 3, o.beard); P(6, 11, 4, 1, skin); }
  } else { // side right
    P(5, 6, 7, 7, skin); P(5, 12, 7, 1, skinD);
    P(10, 9, 1, 2, eye); if (!o.old) P(10, 11, 1, 1, '#f0907a');
    P(5, 6, 7, 2, hair); P(5, 8, 3, 4, hair); P(11, 8, 1, 1, hair); P(6, 6, 2, 1, hairL);
    if (o.hs === 'spiky') { P(5, 5, 1, 1, hair); P(7, 4, 2, 2, hair); P(10, 5, 1, 1, hair); P(4, 7, 1, 2, hair); }
    if (o.hs === 'long') P(4, 8, 2, 8, hair);
    if (o.hs === 'pig') P(3, 8, 2, 4, hair);
    if (o.hs === 'bun') { P(3, 5, 3, 3, hair); }
    if (o.beard) P(8, 11, 4, 3, o.beard);
  }
  // hats
  const hatC = o.hatC || robe, hatD = shade(hatC, -0.3), hatL = shade(hatC, 0.2);
  if (o.hat === 'wizard') {
    if (!side) {
      P(4, 4, 8, 3, hatC); P(5, 2, 6, 2, hatC); P(6, 1, 4, 1, hatC); P(8, 0, 3, 1, hatC); P(11, 0, 1, 1, hatC);
      P(5, 3, 2, 3, hatL); P(4, 6, 8, 1, o.band || trim); P(2, 7, 12, 1, hatD);
    } else {
      P(5, 4, 7, 3, hatC); P(6, 2, 5, 2, hatC); P(6, 1, 4, 1, hatC); P(4, 0, 4, 1, hatC); P(3, 1, 1, 1, hatC);
      P(7, 3, 2, 3, hatL); P(5, 6, 7, 1, o.band || trim); P(3, 7, 11, 1, hatD);
    }
  } else if (o.hat === 'hood') {
    if (down) { P(3, 5, 10, 3, hatC); P(3, 8, 1, 5, hatC); P(12, 8, 1, 5, hatC); P(4, 5, 8, 1, hatL); P(3, 12, 10, 1, hatD); }
    else if (up) { P(3, 5, 10, 9, hatC); P(4, 5, 8, 1, hatL); P(3, 13, 10, 1, hatD); }
    else { P(4, 5, 8, 3, hatC); P(4, 8, 4, 5, hatC); P(5, 5, 6, 1, hatL); }
  } else if (o.hat === 'helmet') {
    if (!side) { P(4, 4, 8, 4, hatC); P(4, 4, 8, 1, hatL); P(3, 7, 10, 1, hatD); if (down) P(7, 5, 2, 2, o.trim); if (o.horns) { P(2, 2, 1, 4, '#f0e0c0'); P(13, 2, 1, 4, '#f0e0c0'); P(3, 4, 1, 1, '#f0e0c0'); P(12, 4, 1, 1, '#f0e0c0'); } }
    else { P(5, 4, 7, 4, hatC); P(5, 4, 7, 1, hatL); P(4, 7, 9, 1, hatD); if (o.horns) { P(6, 1, 1, 3, '#f0e0c0'); P(5, 1, 1, 1, '#f0e0c0'); } }
  } else if (o.hat === 'band') {
    if (!side) P(4, 7, 8, 1, o.band); else { P(5, 7, 7, 1, o.band); P(4, 8, 1, 3, o.band); }
  }
  // weapon front
  if (down && o.wpn === 'staff') staff(13, 6);
  if (side && o.wpn === 'staff') staff(12, 6);
  if (down && o.wpn === 'spear') { P(13, 3, 1, 16, wood); P(13, 0, 1, 3, '#e0e8f0'); P(12, 2, 3, 1, '#e0e8f0'); }
  if (side && o.wpn === 'spear') { P(12, 3, 1, 16, wood); P(12, 0, 1, 3, '#e0e8f0'); }
  if (down && o.wpn === 'sword') { P(13, 10, 1, 7, '#dfe6f2'); P(13, 10, 1, 1, '#fff'); P(12, 16, 3, 1, '#c09030'); P(13, 17, 1, 1, '#7a4a24'); }
  if (side && o.wpn === 'sword') { P(12, 10, 1, 7, '#dfe6f2'); P(11, 16, 3, 1, '#c09030'); }
  return c;
}

// ---- Igni (fire spirit companion) ----
const igniCache = {};
function igniSprite(fr, stage = 1) {
  const key = fr + '_' + stage; if (igniCache[key]) return igniCache[key];
  const c = mk(14, 16), g = c.getContext('2d');
  const P = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  const outer = stage >= 3 ? '#6ab8ff' : '#ff6a1a', mid = stage >= 2 ? '#ffb02e' : '#ff9a2a', core = '#fff3b0';
  const sway = [0, 1, 0, -1][fr];
  P(3, 7, 8, 7, outer); P(2, 9, 10, 4, outer); P(4, 5 + 0, 6, 2, outer); P(5 + sway, 3, 4, 2, outer); P(6 + sway, 1, 2, 2, outer); P(9 + sway, 3, 1, 2, outer); P(3 - sway, 5, 1, 2, outer);
  P(4, 8, 6, 5, mid); P(5, 6, 4, 2, mid); P(6 + sway, 4, 2, 2, mid);
  P(5, 10, 4, 3, core); P(6, 8, 2, 2, core);
  P(5, 9, 1, 2, '#3a1010'); P(8, 9, 1, 2, '#3a1010');
  if (stage >= 3) { P(2, 9, 1, 2, '#bfe8ff'); P(11, 9, 1, 2, '#bfe8ff'); }
  outlineCanvas(c, '#3a1208');
  return igniCache[key] = c;
}
const CAT = [strSprite([
  '..o......o..',
  '..oo....oo..',
  '..oooooooo..',
  '..oeooooeo..',
  '..oooppooo..',
  '...oooooo...o',
  '...ooowooo.oo',
  '..oooowwoooo.',
  '..ooooooooo..',
  '..oo.oo.oo...'], { o: '#4a4a52', e: '#e8d040', p: '#f0a0b0', w: '#e8e8f0' }),
strSprite([
  '..o......o..',
  '..oo....oo..',
  '..oooooooo..',
  '..oeooooeo..',
  '..oooppooo..',
  '...oooooo..o.',
  '...ooowooo.o.',
  '..oooowwoooo.',
  '..ooooooooo..',
  '...oo.oo.oo..'], { o: '#4a4a52', e: '#e8d040', p: '#f0a0b0', w: '#e8e8f0' })];

// ===================== MONSTER SPRITES =====================
const MON_ART = {
  slime: [
    '......bbbb......',
    '....bbbbbbbb....',
    '...bwwbbbbbbb...',
    '..bwwbbbbbbbbb..',
    '..bbbbbbbbbbbb..',
    '.bbbbebbbbebbbb.',
    '.bbbbebbbbebbbb.',
    'bbbbbbbbbbbbbbbb',
    'bbbbbbbmmbbbbbbc',
    'cbbbbbbbbbbbbbcc',
    '.ccbbbbbbbbbbcc.',
    '..cccccccccccc..'],
  shroom: [
    '.....rrrrrr.....',
    '...rrwwrrrrrr...',
    '..rwwwrrrrwwrr..',
    '.rrwwrrrrrwwwrr.',
    '.rrrrrrrwrrwrrr.',
    'rrwwrrrrrrrrrrrr',
    'rwwwrrrrrrwwrrrd',
    'drrrrrrrrrwwrrdd',
    '.dddddddddddddd.',
    '....ssssssss....',
    '....sesssses....',
    '....sesssses....',
    '....sssmmsss....',
    '...ssssssssss...',
    '..ss.ssssss.ss..',
    '.....tt..tt.....',
    '....ttt..ttt....'],
  wolf: [
    '...................g..',
    '..................gg..',
    '.................ggg..',
    '.......gggggggggggggg.',
    '.....ggggggggggggggwgg',
    '...gggggggggggggggggggn',
    '..gggggggggggggggggll.',
    '.gg.ggggggggggggggl...',
    'gg..gggggggggggggg....',
    'g...ggggllllllgggg....',
    '....ggg.......gggg....',
    '....gg.........gg.....',
    '....gg.........gg.....',
    '...dd.........dd......'],
  moth: [
    '.ww............ww.',
    '..ww..........ww..',
    '....a........a....',
    '.pppp...bb...pppp.',
    'ppqqpp.bbbb.ppqqpp',
    'pqqqqppbeebppqqqqp',
    'pqyyqppbbbbppqyyqp',
    'pqqqqppbbbbppqqqqp',
    'ppqqpp.bbbb.ppqqpp',
    '.pppp..bbbb..pppp.',
    '..pp...bbbb...pp..',
    '........bb........'],
  bat: [
    '..a..............a..',
    '.aaa...b....b...aaa.',
    'aaaaa..bb..bb..aaaaa',
    'aaaaaa.bbbbbb.aaaaaa',
    'aaaaaaabebbebbaaaaaa',
    'aaaaaaabbbbbbbaaaaaa',
    '.aaa.aaabbbbbaaa.aaa',
    '..a...aa.wbw.aa...a.',
    '.......a.....a......'],
  kobold: [
    '...e.......e....',
    '...ee.....ee....',
    '...eeeeeeeee....',
    '..eeweeeeewee...',
    '..eeeeeeeeeee...',
    '..eeeennneeee...',
    '...eeeeeeeee..h.',
    '....ccccccc..hhh',
    '...ccccccccc.hh.',
    '..eeccccccccee..',
    '..e.ccccccc..e..',
    '....bbbbbbb.....',
    '....ee...ee.....',
    '...eee...eee....'],
  golem: [
    '.......ssssssss.........',
    '......ssssssssss........',
    '......sllsssssss........',
    '......sseessseess.......',
    '......ssssssssss........',
    '..ssss.ssssssss.ssss....',
    '.sssssssssssssssssssss..',
    'sllssssssccsssssssslss..',
    'ssssssssccccsssssssssss.',
    'sssss.ssscccsssss.sssss.',
    'ssss..ssssssssssss.ssss.',
    'sss...sssssssssss...sss.',
    'ccc...ssssddssssss..ccc.',
    'ccc...sssddddsssss..ccc.',
    '......ssss..sssss.......',
    '.....ssss....ssss.......',
    '....sssss....sssss......',
    '....ccccc....ccccc......'],
  wisp: [
    '.......w........',
    '......ww....w...',
    '...w..www..ww...',
    '...wwwwwwwwww...',
    '..wwbbbbbbbbww..',
    '..wbbbbbbbbbbw..',
    '.wbbbbbbbbbbbbw.',
    '.wbbebbbbbbebbw.',
    '.wbbebbbbbbebbw.',
    '.wbbbbbbmbbbbbw.',
    '..wbbbbbbbbbbw..',
    '..wwbbbbbbbbww..',
    '...wwbbbbbbww...',
    '....wwbbbbww....',
    '......wwww......',
    '.......ww.......'],
  yeti: [
    '.......wwwwwwww.......',
    '.....wwwwwwwwwwww.....',
    '....wwwwwwwwwwwwww....',
    '....wwsssssssssww.....',
    '....wssbsssssbssw.....',
    '....wssssssssssw......',
    '...wwwsmmmmmmswww.....',
    '..wwwwwsmttmsswwww....',
    '.wwwwwwwwwwwwwwwwww...',
    'wwwwwwwwwwwwwwwwwwww..',
    'wwww.wwwwwwwwwww.wwww.',
    'www..wwwwwwwwwww..www.',
    'www..wwwwwwwwwww..www.',
    'sss..wwwwwwwwwww..sss.',
    'sss..wwwwwwwwwww..sss.',
    '.....wwwww.wwwww......',
    '.....wwww...wwww......',
    '....wwwww...wwwww.....',
    '....sssss...sssss.....'],
  knight: [
    '.......bbbb.......',
    '......bwwbbb......',
    '.....bbbbbbbb.....',
    '.....bdddddddb....',
    '.....bdeeddedb....',
    '.....bbbbbbbbb....',
    '...wwbbbbbbbbbww..',
    '..wwbbbwwwwbbbbww.',
    '..wbbbbwbbwbbbbbw.',
    '..wbbbbbwwbbbbbbw.',
    '..bb.bbbbbbbbb.bb.',
    '..bb.ccccccccc.bb.',
    '..ss.bbbbbbbbb.ss.',
    '..ss.bbbbbbbbb.ss.',
    '..ss.bbbb.bbbb....',
    '..ss.bbb...bbb....',
    '..s..bbb...bbb....',
    '....wbbb...bbbw...',
    '....wwww...wwww...'],
  ghost: [
    '.....wwwwww.....',
    '...wwwwwwwwww...',
    '..wwwwwwwwwwww..',
    '.wwwwwwwwwwwwww.',
    '.wwweewwwweewww.',
    '.wwweewwwweewww.',
    '.wwwwwwwwwwwwww.',
    '.wwwwwwmmwwwwww.',
    'wwwwwwmmmmwwwwww',
    'wwwwwwwwwwwwwwww',
    '.wwwwwwwwwwwwww.',
    '..wwwwwwwwwwwww.',
    '..wwwwwwwwwwwwww',
    '.wwww.wwww.wwww.',
    '.ww....ww....ww.'],
  treant: [
    '..........ll..ll...l...........',
    '......lll.llllllll.ll..ll......',
    '....llllllllllllllllllllll.....',
    '...lllllddllllllllllddllllll...',
    '..lllllllllllldllllllllllllll..',
    '..llddlllllllllllllllllddllll..',
    '.lllllllllllllllllllllllllllll.',
    '.lllllllddlllllllllllllllllll..',
    '..lllllllllllbbbbbbbllllllll...',
    '...lllllllbbbbbbbbbbbblllll....',
    '.....lllbbbbbbbbbbbbbbbll......',
    '.......bbbbbbbbbbbbbbbbb.......',
    '.......bbbbeebbbbbbeebbb.......',
    '.......bbbbeebbbbbbeebbb.......',
    '.......bbbbbbbbbbbbbbbbb.......',
    '...bb..bbbbbbbmmmmbbbbbb..bb...',
    '..bbbb.bbbbbbmmmmmmbbbbb.bbbb..',
    '.bb.bbbbbbbbbbmmmmbbbbbbbbb.bb.',
    '.b...bbbbbbbbbbbbbbbbbbbbb...b.',
    '......bbbbbbbbbbbbbbbbbbbb.....',
    '.......bbbbbbbbbbbbbbbbbb......',
    '.......bbbbbbbbbbbbbbbbbb......',
    '......bbbbbbbbbbbbbbbbbbbb.....',
    '.....bbbbb.bbbbbbbbbb.bbbbb....',
    '....bbbb...bbbb..bbbb...bbbb...',
    '...bbb....bbbb....bbbb....bbb..',
    '..bb.....bbb........bbb.....bb.'],
  heart: [
    '..........ww........ww..........',
    '.........wbbw......wbbw.........',
    '.......wwbbbbww..wwbbbbww.......',
    '......wbbbbbbbbwwbbbbbbbbw......',
    '.....wbbllbbbbbbbbbbbbbbbbw.....',
    '....wbblllbbbbbbbbbbbbbbbbbw....',
    '....wbbllbbbbbbbbbbbbbbbbbbw....',
    '...wbbbbbbbbbbbbbbbbbbbbbbbbw...',
    '...wbbbbbbbbbbccccbbbbbbbbbbw...',
    '...wbbbbbbbbbccrrccbbbbbbbbbw...',
    '...wbbbbbbbbbcrrrrcbbbbbbbbbw...',
    '....wbbbbbbbbccrrccbbbbbbbbw....',
    '....wbbbbbbbbbccccbbbbbbbbbw....',
    '.....wbbbbbbbbbbbbbbbbbbbbw.....',
    '......wbbbbbbbbbbbbbbbbbbw......',
    '.......wbbbbbbbbbbbbbbbbw.......',
    '........wbbbbbbbbbbbbbbw........',
    '.........wbbbbbbbbbbbbw.........',
    '..........wbbbbbbbbbbw..........',
    '...........wbbbbbbbbw...........',
    '............wbbbbbbw............',
    '.............wbbbbw.............',
    '..............wbbw..............',
    '...............ww...............'],
  dragon: [
    '..........................hh....',
    '.........................hh.....',
    '..................rrrrrrrrr.....',
    '.................rrrrrrrrrrrr...',
    '................rrrrrrrerrrrrrn.',
    '.....w.........rrrrrrrrrrrrrrrrr',
    '....ww........rrrrrrrryyyyyy....',
    '...www.......rrrrrr.............',
    '..wwww......rrrrrr..............',
    '.wwwwww....rrrrrr...............',
    'wwwwwwww..rrrrrrr...............',
    'wwwwwwwwwrrrrrrrrr..............',
    '.wwwwwwwrrrrrrrrrrr.............',
    '..wwwwwrrrrryyyyyrrr............',
    '...wwwrrrrryyyyyyyrrr...........',
    '....rrrrrrryyyyyyyrrrr..........',
    '...rrrrrrrryyyyyyyrrrrr.........',
    '..rrrrrrrrrryyyyyrrrrrrr........',
    '.rrrr.rrrrrrrrrrrrrr.rrrr.......',
    'rrr...rrrr.....rrrr...rrrrr.....',
    'rr....rrr.......rrr.....rrrrr...',
    '.....ccc........ccc.......rrrrr.',
    '...........................rrrr'],
};
const MON_PAL = {
  slime_g: { b: '#5ac85a', c: '#2e8a3a', w: '#d8ffd0', e: '#1a2a1a', m: '#1a4a2a' },
  slime_l: { b: '#ff7a2a', c: '#c83a1a', w: '#fff0a0', e: '#3a0a0a', m: '#6a1a0a' },
  slime_i: { b: '#8ad0ff', c: '#4a8ad0', w: '#ffffff', e: '#1a2a4a', m: '#2a4a7a' },
  shroom: { r: '#d83a3a', w: '#fff0e0', d: '#8a2020', s: '#f0e0c0', e: '#2a1a1a', m: '#a86a5a', t: '#8a6a4a' },
  wolf_g: { g: '#7a7a88', l: '#b8b8c4', w: '#ffd040', n: '#1a1a1a', d: '#4a4a56' },
  wolf_b: { g: '#8a5a3a', l: '#c8a07a', w: '#ffd040', n: '#1a1a1a', d: '#5a3a24' },
  wolf_i: { g: '#c8e4f8', l: '#ffffff', w: '#3ab0ff', n: '#2a3a5a', d: '#8ab0d0' },
  moth: { w: '#c8b870', a: '#c8b870', p: '#8a5ac8', q: '#c89af0', y: '#f0e060', b: '#5a4a3a', e: '#ff4040' },
  bat: { a: '#5a3a6a', b: '#7a5a8a', e: '#ff4040', w: '#fff' },
  kobold: { e: '#c88a4a', w: '#1a1a1a', n: '#3a2a1a', c: '#6a6a3a', b: '#5a3a1a', h: '#9aa0aa' },
  golem_r: { s: '#8a7a6a', l: '#aa9a8a', c: '#5a4a3a', e: '#ffb030', d: '#3a2a1a' },
  golem_c: { s: '#8a6ae8', l: '#d0c0ff', c: '#5a3ab8', e: '#ffffff', d: '#2a1a6a' },
  wisp: { w: '#e8f8ff', b: '#6ab8f0', e: '#1a2a5a', m: '#2a4a8a' },
  wisp_f: { w: '#fff0c0', b: '#ff8a3a', e: '#3a0a0a', m: '#6a1a0a' },
  yeti: { w: '#eef4fa', s: '#8ab0d0', b: '#1a2a4a', m: '#3a1a2a', t: '#ffffff' },
  yeti_g: { w: '#bcd8f0', s: '#5a7aa8', b: '#ff4040', m: '#1a1a3a', t: '#ffffff' },
  knight: { b: '#6a9ad0', w: '#d8f0ff', d: '#1a2a4a', e: '#7af0ff', c: '#3a5a8a', s: '#c8e8ff' },
  ghost: { w: '#c8e0f8', e: '#2a3a6a', m: '#4a6a9a' },
  treant: { l: '#4a7a3a', d: '#2a5a2a', b: '#6a4a3a', e: '#8affff', m: '#2a1a1a' },
  heart: { w: '#e8f8ff', b: '#5a9ae0', l: '#c8ecff', c: '#2a4a9a', r: '#ff3a5a' },
  heart2: { w: '#ffffff', b: '#3a5ac0', l: '#a8d8ff', c: '#1a2a6a', r: '#ff1a3a' },
  dragon: { r: '#c83a1a', y: '#ffb030', w: '#7a1a10', e: '#ffff60', h: '#f0e0c0', n: '#1a0a0a', c: '#3a1a0a' },
};
const monCache = {};
function monSprite(art, pal) {
  const k = art + '|' + pal; if (monCache[k]) return monCache[k];
  const s = strSprite(MON_ART[art], MON_PAL[pal]);
  return monCache[k] = { n: s, w: silhouette(s, '#ffffff'), r: tint(s, '#ff2020', 0.5) };
}
// big char-based enemies (cultist/kael)
function charMon(look) {
  const k = 'char|' + look; if (monCache[k]) return monCache[k];
  const s = charSprite(look, 2, 0);
  return monCache[k] = { n: s, w: silhouette(s, '#fff'), r: tint(s, '#ff2020', 0.5) };
}

// ===================== ICONS =====================
const ICON_ART = {
  bolt: ['....oo..', '...oyyo.', '..oyywo.', '.oyyyyo.', 'oyyyyo..', '.oyyo...', '..oo....', '........'],
  ball: ['..oooo..', '.oyyyyo.', 'oyywwyyo', 'oyywwyyo', 'oyyyyyyo', 'oyyyyyyo', '.oyyyyo.', '..oooo..'],
  wave: ['o..o..o.', 'yo.yo.yo', '.yo.yo.y', '..yy.yy.', 'o..o..o.', 'yo.yo.yo', '.yo.yo.y', '..yy.yy.'],
  shield: ['.oooooo.', 'oyyyyyyo', 'oyywwyyo', 'oyywwyyo', 'oyyyyyyo', '.oyyyyo.', '..oyyo..', '...oo...'],
  heart: ['.oo..oo.', 'oyyooyyo', 'oywyyyyo', 'oyyyyyyo', '.oyyyyo.', '..oyyo..', '...oo...', '........'],
  star: ['...oo...', '...yy...', 'oyyyyyyo', '.oyyyyo.', '..oyyo..', '.oyooyo.', '.yo..oy.', '........'],
  sword: ['......oo', '.....oyo', '....oyo.', '.o.oyo..', '..oyo...', '..yo....', '.o.o....', 'o.......'],
  eye: ['........', '..oooo..', '.oyyyyo.', 'oyywwyyo', 'oyywwyyo', '.oyyyyo.', '..oooo..', '........'],
  up: ['...oo...', '..oyyo..', '.oyyyyo.', 'oyyyyyyo', '...yy...', '...yy...', '...yy...', '...oo...'],
  wing: ['o.......', 'yo......', 'yyo...o.', 'yyyo.oy.', '.yyyoyy.', '..yyyyy.', '...yyy..', '....o...'],
  drop: ['...oo...', '..oyyo..', '..oyyo..', '.oyyyyo.', 'oyywyyyo', 'oyyyyyyo', '.oyyyyo.', '..oooo..'],
  sun: ['y..oo..y', '.y.yy.y.', '..oyyo..', 'oyywwyyo', 'oyywwyyo', '..oyyo..', '.y.yy.y.', 'y..oo..y'],
};
const iconCache = {};
function icon(name, col) {
  if (typeof SKILL_ICON !== 'undefined' && SKILL_ICON[name]) return skillIcon(name);
  const k = name + col; if (iconCache[k]) return iconCache[k];
  return iconCache[k] = strSprite(ICON_ART[name] || ICON_ART.star, { o: shade(col, -0.45), y: col, w: shade(col, 0.6) }, { outline: false });
}

// ---------- Hero (asset sheet assets/game/hero.png, drawn by tools/make_hero.py) ----------
// key colours of the sheet -> per-look replacements
const HERO_KEY = { hat0: '1e1830', hat1: '342a48', hat2: '4e4264', band: 'd8a040', band2: 'fad678', rb0: '2a1a18', rb1: '5a1424', rb2: '8e2230', tr0: 'b07830', tr1: 'e8be60', cp0: '801c28', cp1: 'c63a34', cp2: 'ef6a3a', gm0: 'f07828', gm1: 'ffdc78', gm2: 'ffffdc', hair0: '3c1c1e', hair1: '682c24', eye: '1e141e', pn0: '241c28', pn1: '3c2e3c', bt0: '281a1a', bt1: '4e3228', st0: '4e2e1e', st1: '825432', in0: '14101a', in1: '2c2438' };
const HERO_LOOKS = { // 색표: 디자인팀 RES-DSN-009 (assets/specs/hero_looks_proposal.json) — 리안 머리 검정, 카엘 흰색 (사용자 지시)
  hero0: { hat0: '2a1a18', hat1: '5a1424', hat2: '8e2230', band: 'bf9058', band2: 'ffe070', rb0: '5a1424', rb1: '8e2230', rb2: 'c63a34', tr0: 'bf9058', tr1: 'ffe070', hair0: '0d0a14', hair1: '1e1830', eye: '5a1424', pn0: '0d0a14', pn1: '1e1830', bt0: '2a1a18', bt1: '6e4630', st0: '2a1a18', st1: '4a2e22', gm0: 'ef6a3a', gm1: 'ffa630', gm2: 'ffe070', in0: '0d0a14', in1: '1e1830' }, // 2026-12-19 user illustration (tools/draw_heroes.py)
  heroA1: { hat0: '0d0a14', hat1: '2a1a18', hat2: '5a1424', rb0: '2a1a18', rb1: '5a1424', rb2: 'c63a34', cp0: 'ef6a3a', cp1: 'ffa630', cp2: 'ffe070', tr0: 'ffa630', tr1: 'ffe070', band: 'ffe070', band2: 'fffaf0', hair0: '342a48', hair1: '4e4264', gm0: 'ffe070', gm1: 'fffaf0', gm2: 'fffaf0' },
  heroA2: { hat0: '120608', hat1: '2a0a0c', hat2: '481012', rb0: '3a0606', rb1: '6a0e08', rb2: 'a8200c', tr0: 'e8a020', tr1: 'fff070', cp0: '2a0a04', cp1: '5a1606', cp2: '8a2a0a', gm0: 'ff5010', gm1: 'ffd040', band: 'ffe060', band2: 'ffffff', hair0: '342a48', hair1: '4e4264' },
  heroB1: { hat0: '1e1830', hat1: '3a2a5a', hat2: '8a6aa0', rb0: '1e1830', rb1: '3a2a5a', rb2: '8a6aa0', cp0: 'ef6a3a', cp1: 'ffa630', cp2: 'ffe070', tr0: 'ffa630', tr1: 'ffe070', band: 'ffa630', band2: 'ffe070', hair0: '342a48', hair1: '4e4264' },
  heroB2: { hat0: '1e1030', hat1: '3a1e52', hat2: '5e3a7e', rb0: '1e1030', rb1: '3a1e52', rb2: '5e3a7e', tr0: 'e8a020', tr1: 'fff070', cp0: 'd84a1a', cp1: 'ffa630', cp2: 'ffe070', gm0: 'ffa630', gm1: 'fffaf0', hair0: '342a48', hair1: '4e4264' },
  heroD1: { hat0: '2a1a18', hat1: '4a2e22', hat2: '6e4630', rb0: '0d0a14', rb1: '2a1a18', rb2: '4a2e22', cp0: 'c63a34', cp1: 'ef6a3a', cp2: 'ffa630', tr0: 'ef6a3a', tr1: 'ffa630', band: 'ef6a3a', band2: 'ffa630', hair0: '342a48', hair1: '4e4264', gm0: 'ef6a3a', gm1: 'ffa630' },
  heroD2: { hat0: '1a1214', hat1: '2a1a18', hat2: '4a3424', rb0: '1e1e14', rb1: '3a3a1e', rb2: '52603a', tr0: 'c63a34', tr1: 'ffa630', cp0: '5a1424', cp1: 'c63a34', cp2: 'ffa630', gm0: 'ff5010', gm1: 'ffe070', band: 'ffa630', band2: 'ffe070', hair0: '342a48', hair1: '4e4264' },
  heroC1: { hat0: '1e1830', hat1: '4e4264', hat2: '9a90aa', rb0: '342a48', rb1: '6e6284', rb2: '9a90aa', cp0: '8e2230', cp1: 'c63a34', cp2: 'ef6a3a', tr0: 'd4cede', tr1: 'fffaf0', band: 'c63a34', band2: 'ef6a3a', hair0: '342a48', hair1: '4e4264' },
  heroC2: { hat0: '1a1a22', hat1: '34343e', hat2: '5a5a66', rb0: '24242c', rb1: '3e3e48', rb2: '62626e', tr0: 'e86a10', tr1: 'ffb030', cp0: '7a1406', cp1: 'b0240a', cp2: 'e8401a', gm0: 'ff4010', gm1: 'ffc030', hair0: '342a48', hair1: '4e4264' },
  kael2: { hat0: '0a1222', hat1: '16243e', hat2: '2a4066', rb0: '0e1830', rb1: '1e3458', rb2: '345a8e', tr0: '8cae52', tr1: 'd8f0b0', cp0: 'd8f0ff', cp1: 'fffaf0', cp2: 'ffffff', gm0: '8ad8ff', gm1: 'e0fff0', gm2: 'ffffff', hair0: 'd4cede', hair1: 'fffaf0', band: 'c8e08a', band2: 'ffffff' },
  kael: { rb0: '9a90aa', rb1: 'd4cede', rb2: 'fffaf0', tr0: '1e3458', tr1: 'd4cede', hair0: 'd4cede', hair1: 'fffaf0', eye: '1e1830', pn0: '0d0a14', pn1: '1e1830', bt0: '1e1830', bt1: '4e4264', st0: '6aa0d8', st1: 'bfe4ff', gm0: '5ab0ff', gm1: 'c8f0ff', gm2: 'ffffff', in0: '0d0a14', in1: '1e1830' }, // user illustration: white coat, navy trim, black shirt, white hair
};
const heroSheetCache = {};
function heroSheet(look) {
  if (heroSheetCache[look]) return heroSheetCache[look];
  const im = (/^kael/.test(look) && IMG.hero_kael) || IMG.hero; if (!im) return null;
  const rep = HERO_LOOKS[look] || {}; const c = mk(im.width, im.height), g = c.getContext('2d'); g.drawImage(im, 0, 0);
  if (Object.keys(rep).length && im.height < 64) { // 64-cell PixelLab sheets are already in their final colours
    const map = {}; for (const k in rep) map[HERO_KEY[k]] = hexRgb('#' + rep[k]);
    const d = g.getImageData(0, 0, c.width, c.height), p = d.data;
    for (let i = 0; i < p.length; i += 4) { if (!p[i + 3]) continue; const hx = ((p[i] << 16) | (p[i + 1] << 8) | p[i + 2]).toString(16).padStart(6, '0'); const r = map[hx]; if (r) { p[i] = r[0]; p[i + 1] = r[1]; p[i + 2] = r[2]; } }
    g.putImageData(d, 0, 0);
  }
  quantizeCanvas(c);
  c.facesLeft = false; // 2026-12-21: Gemini motion sheets (REQ-ART-026/027, assets/pipeline/hero_gemini.py) face right. (The old PixelLab Rian sheet faced left.)
  return heroSheetCache[look] = c;
}
// frame index for a hero-like body {onGround, vx, vy, climb, castT, dash, inv, poseT, anim, hurtT, dead, deadT, turnT, landT, launchT}
// sheet: 0-3 idle, 4-9 run, 10 rise, 11 fall, 12-14 cast, 15 hurt, 16-17 climb, 18 dash, 19 ult,
//        20 launch, 21 apex, 22 fall2, 23 land, 24 turn, 25 windup, 26 hurt2, 27-29 death, 38 roll, 39 ult first half, 40-59 five skill poses of four (11zz6_art097.js)
function heroCell() { return (IMG.hero && IMG.hero.height) || 48; }
// on-screen size of one hero cell: 48 art px at 2x, or a 64 PixelLab cell at 1x (same pixel size as the 1x monster sheets)
// 2026-12-23 user: "the character is too small". 1x art (hero, townsfolk, small monsters) is drawn 4/3 larger: with the
// everyday 1.5 view one art dot is then exactly 2 screen dots, and the hero fills the 64 px body it is hit in.
const BODY_K = 1.5;
const HERO_FACE = { hero: [51,51,51,51,57,57,57,57,57,57,56,58,55,57,58,53,46,46,66,56,56,63,58,56,58,57,55,64,70,88,46,50,46,45,50,50,51,51,68,56,48,54,56,58,59,53,53,50,50,50,67,51,55,57,58,56,51,54,51,51,62,73,71], kael: [49,49,49,49,51,50,51,51,50,51,53,52,49,50,50,50,45,45,61,56,53,55,52,52,50,51,50,64,69,84,45,45,45,45,45,45,49,49,64,52,49,49,49,49,49,49,49,49,49,50,51,50,49,49,49,49,49,49,49,49,46,51,46], kid: [66,66,65,66,65,66,63,65,65,65,60,64,63,64,63,61,58,58,67,64,60,69,64,63,63,63,63,63,63,67,58,59,58,59,59,59,66,65,86,63,63,63,64,63,63,63,64,63,63,63,64,63,63,63,64,63,63,63,64,63,63,63,64] }; // face height in each 96 cell (x is always 49), printed by hero_093.py
const heroFaceY = (look, fi) => (HERO_FACE[look === 'kaelkid' ? 'kid' : /^kael/.test(look) ? 'kael' : 'hero'] || [])[fi] || 58;
const heroBox = src => src.height >= 144 ? src.height : src.height >= 64 ? src.height * BODY_K : src.height * 2; // the heroes' cells of 144 (hero_093.py) are the old 96 cut finer: same size on the screen, more dots
function heroFrame(h) {
  if (h.dead) { const t = h.deadT || 0; return t < 0.12 ? 15 : t < 0.3 ? 27 : t < 0.42 ? 28 : 29; }
  if (h.poseT > 0 && h.pose === 'ult') { if (!(h.poseM >= h.poseT)) h.poseM = h.poseT; return ((ASSET_MAN.hero && ASSET_MAN.hero.n) || 30) >= 40 && h.poseT > h.poseM * 0.72 ? 39 : 19; } h.poseM = 0; // he gathers it first, then lets go (REQ-ART-093)
  if (h.climb) { if (((ASSET_MAN.hero && ASSET_MAN.hero.n) || 30) >= 36) return h.climbMv > 0 ? 30 + Math.floor((h.anim || 0) * 8) % 4 : 34 + Math.floor(gameTime * 2) % 2; return 16 + (Math.floor((h.anim || 0) * 6) % 2); } // 30-33 climbing, 34-35 hanging (36-frame sheets)
  if (h.roll && h.roll.t > 0.07 && ((ASSET_MAN.hero && ASSET_MAN.hero.n) || 30) >= 40) return 38; // Rian tumbles, Kael slides
  if (h.dash || h.roll) return 18;
  if (h.hurtT > 0) return h.hurtT > 0.1 ? 15 : 26; // 2026-12-23: only a blow (was tied to h.inv, which a hit no longer reaches)
  if (h.castT > 0) { if (h.castAt != null && (h.anim || 0) - h.castAt < 0.05) return 25; const q = h.castAt === -9 ? 0.75 : 1; return h.castT > 0.2 * q ? 12 : h.castT > 0.08 * q ? 13 : 14; }
  if (!h.onGround) { if (h.launchT > 0) return 20; if (h.vy < -260) return 10; if (h.vy < 140) return 21; return Math.floor((h.anim || 0) * 8) % 2 ? 22 : 11; }
  if (h.landT > 0) return 23;
  if (h.turnT > 0) return 24;
  if (h.breathT > 0 && Math.abs(h.vx) <= 20 && ((ASSET_MAN.hero && ASSET_MAN.hero.n) || 30) >= 38) return h.breathT > 0.7 ? 36 : 37; // 32차-5 「숨」 (REQ-ART-029)
  if (Math.abs(h.vx) > 20) return 4 + Math.floor((h.anim || 0) * (heroCell() >= 64 ? 11 : 10)) % 6; // 2026-12-21: 64-cell sheets now have a 6-frame run too
  return Math.floor((h.anim || 0) * 4) % 4;
}
// ---------- Hero face portrait (16x16 art, drawn at 2x) with expressions ----------
const FACE_BASE = [
  '.xX.............', '..hh............', '...hhH..........', '....hHHh........', '....hhHHHhh.....', '...bbbbbbBbbb...',
  '.hhhhhhhhhhhhhh.', '..rrRRRRRRRr....', '..rRkkkkkkkkr...', '..rrkkkkkkkkk...', '..rrkkkkkkkkk...', '..rrskkkkkkkks..',
  '..rrsskkkkkkk...', '...rrsskkkkk....', '...fffFFFFff....', '..ffcfFFFFfcc...'];
// expression overrides: [x, y, key]
const FACE_EXPR = {
  normal: [[6, 9, 'e'], [6, 10, 'e'], [10, 9, 'e'], [10, 10, 'e'], [8, 12, 's'], [9, 12, 's']],
  blink: [[6, 10, 'e'], [10, 10, 'e'], [8, 12, 's'], [9, 12, 's']],
  hurt: [[5, 9, 'e'], [6, 10, 'e'], [11, 9, 'e'], [10, 10, 'e'], [8, 12, 'm'], [9, 12, 'm'], [8, 13, 'm'], [9, 13, 'm'], [4, 11, 'p'], [12, 11, 'p']],
  low: [[6, 9, 'e'], [6, 10, 'e'], [10, 9, 'e'], [10, 10, 'e'], [5, 8, 'e'], [11, 8, 'e'], [8, 12, 'e'], [9, 12, 'e'], [13, 8, 'w'], [13, 9, 'w'], [12, 10, 'w']],
  cast: [[6, 9, 'g'], [6, 10, 'e'], [10, 9, 'g'], [10, 10, 'e'], [5, 8, 'r'], [6, 8, 'r'], [10, 8, 'r'], [11, 8, 'r'], [8, 12, 'e'], [9, 12, 'e']],
  down: [[5, 10, 'e'], [6, 10, 'e'], [10, 10, 'e'], [11, 10, 'e'], [8, 12, 's'], [9, 12, 's']],
};
const faceCache = {};
function heroPortrait(look, expr = 'normal') {
  const k = look + '|' + expr; if (faceCache[k]) return faceCache[k];
  const L = Object.assign({}, HERO_LOOKS[look] || {}), col = key => '#' + (L[key] || HERO_KEY[key]);
  const pal = { h: col('hat2'), H: col('hat1'), x: col('gm0'), X: col('gm1'), f: col('cp1'), F: col('cp2'), b: col('band'), B: col('band2'), r: col('hair0'), R: col('hair1'), k: '#e6c48e', s: '#bf9058', e: UI.ink, c: col('rb1'), C: col('rb2'), m: '#5a1424', p: '#ef6a3a', w: '#c4e8ff', g: '#ffe070' };
  const rows = FACE_BASE.map(r => [...r]); for (const [x, y, key] of FACE_EXPR[expr] || []) rows[y][x] = key;
  const c = mk(16, 16), g = c.getContext('2d');
  rows.forEach((r, y) => r.forEach((ch, x) => { if (ch !== '.') { g.fillStyle = pal[ch]; g.fillRect(x, y, 1, 1); } }));
  quantizeCanvas(c);
  return faceCache[k] = c;
}
// which face to show right now
function heroExpr() {
  const h = World.hero; if (!h) return 'normal';
  if (h.dead) return 'down';
  if (HUD.hurtT > 0) return 'hurt';
  if (h.poseT > 0 && h.castAt != null && h.anim - h.castAt < 0.35) return 'cast';
  if (P.hp / stats().hp < 0.3) return 'low';
  return (gameTime % 3.2) < 0.12 ? 'blink' : 'normal';
}
const heroWhite = {};
const sqCv = mk(200, 200), sqg = sqCv.getContext('2d');
// a one-dot lit edge around the hero (Rian warm, Kael cold), so a dark coat never sinks into a dark cave or wood
const heroRimC = {};
function heroRim(look, sh) {
  if (sh.height >= 96) return sh; // hero_match.py sheets carry the same ink line as the townsfolk (2026-12-23 user: match the heroes to the NPCs)
  const k = heroRimC[look]; if (k && k.of === sh) return k.c;
  const c = mk(sh.width, sh.height), g = c.getContext('2d'), s = silhouette(sh, /kael(?!kid|fire)/.test(look) ? '#82b6e2' : '#bf9058');
  for (const [x, y] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) g.drawImage(s, x, y); g.drawImage(sh, 0, 0); heroRimC[look] = { of: sh, c }; return c;
}
function drawHeroSprite(h, cx, cy, look, o = {}) {
  const sh = heroSheet(look); if (!sh) return;
  const fi = o.frame != null ? o.frame : heroFrame(h), flip = (h.face < 0) !== !!sh.facesLeft;
  const w = heroBox(sh), hh = w, x = R2(h.x + h.w / 2 - cx - w / 2), y = R2(h.y + h.h - cy - hh + (sh.height >= 64 ? 5 : 4));
  let src = heroRim(look, sh);
  if (o.white) { const k = look; if (!heroWhite[k]) heroWhite[k] = silhouette(sh, '#ffffff'); src = heroWhite[k]; }
  if (o.alpha != null) ctx.globalAlpha = o.alpha;
  const sqx = h.sqx || 1, sqy = h.sqy || 1;
  if (Math.abs(sqx - 1) > 0.03 || Math.abs(sqy - 1) > 0.03) {
    // squash & stretch at art resolution (nearest), then the usual 2x: pixels stay on the 2x2 grid
    const HC = src.height, aw = Math.round(HC * sqx), ah = Math.round(HC * sqy);
    if (sqCv.width < aw) sqCv.width = aw + 8; sqg.clearRect(0, 0, sqCv.width, sqCv.height); sqg.imageSmoothingEnabled = false;
    sqg.drawImage(src, fi * HC, 0, HC, HC, 0, 0, aw, ah);
    const dw = aw * w / HC, dh = ah * w / HC, dx = x + w / 2 - dw / 2, dy = y + hh - dh;
    if (flip) { ctx.save(); ctx.translate(dx + dw, dy); ctx.scale(-1, 1); ctx.drawImage(sqCv, 0, 0, aw, ah, 0, 0, dw, dh); ctx.restore(); }
    else ctx.drawImage(sqCv, 0, 0, aw, ah, dx, dy, dw, dh);
  } else if (flip) { ctx.save(); ctx.translate(x + w, y); ctx.scale(-1, 1); ctx.drawImage(src, fi * src.height, 0, src.height, src.height, 0, 0, w, hh); ctx.restore(); }
  else ctx.drawImage(src, fi * src.height, 0, src.height, src.height, x, y, w, hh); // cells are square: 48 (2x) or 64 (1x, PixelLab sheets)
  ctx.globalAlpha = 1;
}
