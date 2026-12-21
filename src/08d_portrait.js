// 2026-12-19 user: "캐릭터 일러스트야 … 대화할 때 일러스트도 나오면 좋겠어"
// Big bust portraits (user-provided illustrations, reduced to 108x122 and the game palette) beside the dialog box.
const PORTRAIT = { w: 108, h: 122, k: 2, slide: 0.18 }; // user: "대화할 때 초상화는 좀 작게" (was 144x162 at 2x)
function portraitKey(name, look) {
  if (!P) return null;
  if (name === P.name) return P.hero === 'kael' ? 'por_kael' : 'por_rian';
  if (name === '카엘' || /^kael/.test(look || '')) return 'por_kael';
  if (name === '리안' || look === 'rian') return 'por_rian';
  const NPC_POR = { '엘다': 'por_elda', '문지기 브람': 'por_bram', '브람': 'por_bram', '시린': 'por_sirin', '대사제 시린': 'por_sirin', '이그니': 'por_igni' }; // REQ-ART-012 (Gemini)
  return NPC_POR[name] && IMG[NPC_POR[name]] ? NPC_POR[name] : null;
}
function drawBigPortrait(key, top, t) {
  const im = IMG[key]; if (!im || !im.width) return;
  const w = PORTRAIT.w * PORTRAIT.k, h = PORTRAIT.h * PORTRAIT.k, k = Math.min(1, t / PORTRAIT.slide);
  const boxY = top ? 16 : H - 146, y = top ? boxY + 138 : boxY - h - 16, x = R2(12 - 40 * (1 - k));
  ctx.globalAlpha = k;
  win(x, y, w + 16, h + 16);
  ctx.drawImage(im, x + 8, y + 8, w, h);
  ctx.globalAlpha = 1;
}
{
  const md = makeDialog;
  makeDialog = function (name, text, o = {}) {
    const d = md(name, text, o), en = d.enter, dr = d.draw, up = d.update;
    d.enter = function (...a) { const r = en ? en.apply(this, a) : undefined; this.por = portraitKey(name, this.look); this.pt = 0; if (this.por && IMG[this.por] && IMG[this.por].width) { this.look = null; this.igni = false; } return r; }; // T-20261221-5: one face per line — the big portrait wins over the small in-box picture
    d.update = function (dt, ...a) { this.pt = (this.pt || 0) + dt; return up.call(this, dt, ...a); };
    d.draw = function (...a) { if (this.por) drawBigPortrait(this.por, o.top, this.pt || 0); return dr.apply(this, a); };
    return d;
  };
}
