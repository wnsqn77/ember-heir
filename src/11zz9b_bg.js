// ===================== PLACES WITH THEIR OWN BACKDROP (REQ-ART-136, 156~159, 2026-12-27) =====================
// Pictures 640x360 drawn 2x, three layers: far, middle, near (assets/pipeline/last_bg.py; each strip closes on itself sideways).
// Every layer stands on the ground in view (its lowest 40 dots are behind it) and can never sink so far that its cut top edge shows, however tall the map or close the camera.
const BG2 = {}, BG2_OF = {}, bg2St = { id: null, up: 0, t: 0, cx: 0, cy: 0 };
{
  const three = (k, o = {}) => { if (ASSET_MAN['bg_' + k + '_back']) BG2[k] = Object.assign({ L: [['bg_' + k + '_back', 0.05], ['bg_' + k + '_mid', 0.16], ['bg_' + k + '_fore', 0.32]].filter((l, i) => ASSET_MAN[l[0]] && !(o.no || []).includes(i)) }, o); };
  const one = (k, o = {}) => { if (ASSET_MAN['bg_' + k]) BG2[k] = Object.assign({ L: [['bg_' + k, 0.06]] }, o); };
  three('temple', { sink: [18] }); three('mirrorhall', { motes: 1, sink: [18] }); // their far picture ends in a black floor: a little deeper behind the ground
  three('harven', { sink: [0, 50] }); /* its near layer, a wall of posts and roofs, hid the town and is not used */ three('burning', { sink: [0, 60] }); // more sky over the roofs
  three('lair', { sink: [0, 100] }); // the spine over the ribs is seen
  for (const k of ['forge', 'hotcave', 'drumcave', 'tomb', 'starhall']) three(k);
  for (const k of ['archive', 'chaintower', 'roots', 'whitepass', 'snowplain', 'harvensnow']) three(k, { motes: 1 });
  one('capital', { sink: [110] }); one('springvale', { sink: [110] }); one('firstfire', { sink: [70] }); // the walls, the meadow and the stairs in front go behind the ground, so that the towers, the hills and the fire are seen
  const put = (bg, ...ids) => { for (const id of ids) if (MAPS[id]) BG2_OF[id] = bg; };
  put('temple', 'temple', 'trial', 'kt3', 'kt4', 'kt5', 'kt10', 'ktrial', 'r4temple', 'r10temple', 'windshrine', 'r5hall');
  put('harven', 'r3haven', 'tomyard');
  put(() => MAPS.village.cold() ? 'harvensnow' : 'harven', 'village'); // the sacred fire is gone: snow on the roofs until it is back
  put('harvensnow', 'kh3', 'kh4', 'kh7', 'kh10');
  put('lair', 'lair'); put('forge', 'forge1', 'forge2'); put('hotcave', 'hotcave'); put('drumcave', 'drumcave'); put('tomb', 'tomb', 'tombice');
  put('archive', 'archive'); put('chaintower', 'chaintower'); put('roots', 'roots'); put('mirrorhall', 'mirrorhall'); put('starhall', 'starhall');
  put('burning', 'kv2'); put('whitepass', 'kpass', 'r9climb'); put('snowplain', 'kpl4');
  put('capital', 'r5city'); put('firstfire', 'r6deep'); put('springvale', 'r2plain');
  if (BG2.mirrorhall) MAPS.mirrorhall.props = MAPS.mirrorhall.props.filter(p => !/^mir_wall/.test(p[0])); // the drawn hall stands in for the plain wall
  if (BG_SPEC.white) for (const id of ['r4white', 'r7white']) MAPS[id].bg = 'white'; // the same white room as in Kael's story
  if (BG_SPEC.bridge) MAPS.r8bridge.bg = 'bridge';
}
function bg2Key() { const f = BG2_OF[World.id], k = typeof f === 'function' ? f() : f; return k && BG2[k] && IMG[BG2[k].L[0][0]] ? k : null; }
function bg2Lift(cx, cy, low) { // how much ground covers the bottom of the view (the middle one of the columns seen), followed slowly so a jump never shakes the picture
  const L = [], z = CAMZ.z || 1, x0 = CAMZ.ox == null ? cx : -CAMZ.ox / z, a = Math.max(0, Math.floor(x0 / TS)), b = Math.min(World.w - 1, Math.floor((x0 + W / z) / TS)), y1 = Math.floor((low - 1) / TS), S = bg2St;
  for (let x = a; x <= b; x++) { let y = y1; while (y >= 0 && World.tileAt(x, Math.min(y, World.h - 1)) === '#') y--; const c = low - (y + 1) * TS; if (c < VIEW_H / z * 0.6) L.push(c); }
  L.sort((p, q) => p - q); const want = Math.max(0, (L[L.length >> 1] || 0) - 80), far = Math.abs(cx - S.cx) > 400 || Math.abs(cy - S.cy) > 400;
  if (S.id !== World.id || far) S.up = want; else S.up += (want - S.up) * Math.min(1, Math.max(0, gameTime - S.t) * 1.2);
  S.id = World.id; S.t = gameTime; S.cx = cx; S.cy = cy; return S.up;
}
function bg2Draw(S, cx, cy) {
  const z = CAMZ.z || 1, top = CAMZ.oy == null ? cy : -CAMZ.oy / z, low = Math.min(cy + VIEW_H, top + VIEW_H / z), up = bg2Lift(cx, cy, low), vt = top - cy, vb = low - cy, D = Math.max(0, World.h * TS - low);
  let Y = 1e9; S.L.forEach(([key, f], i) => {
    const im = IMG[key]; if (!im) return; const w = im.width * 2, h = im.height * 2, yb = R2(Math.min(vb - up + D * f * 0.6 + (S.sink && S.sink[i] || 0), vt + h));
    for (let x = -R2(((cx * f) % w + w) % w); x < W; x += w) ctx.drawImage(im, x, yb - h, w, h);
Y = Math.min(Y, yb);
  });
  if (Y < vb) { const d = mistCanvas('#0d0a14', 32); for (let x = -R2(((cx * 0.16) % 320 + 320) % 320); x < W; x += 320) ctx.drawImage(d, x, Y - 64, 320, 64); ctx.fillStyle = '#0d0a14'; ctx.fillRect(0, Y, W, VIEW_H - Y); } // a pit deeper than the picture: it goes down into the dark
  if (S.motes) { ctx.fillStyle = 'rgba(230,240,255,0.5)'; for (let i = 0; i < 30; i++) ctx.fillRect(R2(((i * 97 + gameTime * 12 - cx * 0.2) % W + W) % W), R2((i * 61 + gameTime * 20) % VIEW_H), 2, 2); }
}
{ const bg = drawBG; drawBG = function (m, cx, cy) { const k = m === World.m && bg2Key(); if (!k) return bg.apply(this, arguments); bg2Draw(BG2[k], cx, cy); if (World.id === STH.map) sthSky(cx, cy); }; }
window.tBg = { key: () => bg2Key(), of: BG2_OF, all: () => Object.keys(BG2) }; // tests only
