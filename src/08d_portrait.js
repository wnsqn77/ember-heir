// 2026-12-19 user: "캐릭터 일러스트야 … 대화할 때 일러스트도 나오면 좋겠어"
// 2026-12-22 user: "인게임 대화창 일러스트가 너무커 대사 옆에 붙여줘 옛날 쯔꾸르 게임처럼" → a square face cut from the 108x122
// illustration, inside the dialog window left of the text (was the whole bust at 2x in its own window above it).
const FACE = { s: 52, k: 2, cut: { por_igni: [2, 14, 104] } }; // [x, y, size]: Igni needs his whole flame
const heroPor = () => P.hero === 'kaelf' ? (P.young && IMG.por_kaelkid ? 'por_kaelkid' : IMG.por_kaelfire ? 'por_kaelfire' : 'por_kael') : /^kael/.test(P.hero) ? 'por_kael' : 'por_rian'; // REQ-ART-091, 093: the boy, the fire keeper, the frost king
function portraitKey(name, look) {
  if (!P) return null;
  if (name === P.name) return heroPor();
  if (look === 'kaelfire' && IMG.por_kaelfire) return 'por_kaelfire';
  if (name === '카엘' || /^kael/.test(look || '')) return 'por_kael';
  if (name === '리안' || look === 'rian') return 'por_rian';
  const NPC_POR = { '엘다': 'por_elda', '문지기 브람': 'por_bram', '브람': 'por_bram', '시린': 'por_sirin', '대사제 시린': 'por_sirin', '이그니': 'por_igni', '그레타 할머니': 'por_greta', '흰 가면': 'por_whitemask', '모르칸': 'por_whitemask' }; // REQ-ART-012 (Gemini)
  return NPC_POR[name] && IMG[NPC_POR[name]] ? NPC_POR[name] : null;
}
function heroFace40(x, y, d) { // small square of the hero's illustration at 1x, for the menu plates
  const im = IMG[heroPor()], [cx, cy] = [54, 46];
  if (im && im.width) ctx.drawImage(im, cx - d / 2, cy - d / 2, d, d, x, y, d, d); else ctx.drawImage(heroPortrait(heroLook(), 'normal'), x, y, 32, 32);
}
function drawFace(key, x, y) {
  const own = IMG[key.replace('por_', 'face_')], d0 = FACE.s * FACE.k; // whole-head faces made by tools/make_faces.py
  if (own && own.width) { ctx.fillStyle = UI.ink; ctx.fillRect(x - 2, y - 2, d0 + 4, d0 + 4); ctx.drawImage(own, x, y, d0, d0); return; }
  const im = IMG[key]; if (!im || !im.width) return;
  const [sx, sy, s = FACE.s] = FACE.cut[key] || [28, 14], d = FACE.s * FACE.k;
  ctx.fillStyle = UI.ink; ctx.fillRect(x - 2, y - 2, d + 4, d + 4);
  ctx.drawImage(im, sx, sy, s, s, x, y, d, d);
}
{
  const md = makeDialog;
  makeDialog = function (name, text, o = {}) {
    const d = md(name, text, o), en = d.enter;
    d.enter = function (...a) { const r = en ? en.apply(this, a) : undefined; const k = portraitKey(name, this.look); if (k && IMG[k] && IMG[k].width) { this.por = k; this.look = null; this.igni = false; } return r; }; // T-20261221-5: one face per line — the illustration wins over the small sprite picture
    return d;
  };
}
