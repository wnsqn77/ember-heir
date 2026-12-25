"""REQ-ART-093, 091 and 100 (Gemini) -> hero.png, hero_kael.png, hero_kaelfire.png, hero_kaelkid.png (60 cells of 96x96), Elda's strips,
the portraits (108x122), dialog faces (52x52) and the title picture. Cuts, sizes and colour-fits only.
usage (repo root): python3 assets/pipeline/hero_093.py [outdir]
One scale per strip, set from the height of the head, so the head is the same size in every pose (the strips come at different sizes).
Order (src/04_sprites.js heroFrame): 0-3 idle, 4-9 run, 10 rise, 11 fall, 12-14 cast, 15 hurt, 16-17 climb, 18 dash, 19 ult, 20 launch, 21 apex, 22 fall2, 23 land,
24 turn, 25 windup, 26 hurt2, 27-29 death, 30-33 climb, 34-35 hang, 36-37 breath, 38 dash2 (Rian rolls, Kael slides), 39 ult first half,
40-43 breath, 44-47 burst, 48-51 slam, 52-55 slash, 56-59 summon (REQ-ART-100: Kael has one calm cast and one slam for all five; the child uses his own cast)"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from pal import PALETTE, hex_rgb
RAW, CELL, FACE_X = 'assets/design/raw/gemini/REQ-ART-', 96, 49
INK = np.array(hex_rgb('#1e1830')); PAL = np.array([hex_rgb(c) for c in PALETTE if c not in ('#1c3024', '#30502e', '#52783a', '#8cae52', '#3a2a5a', '#8a6aa0')], float); W3 = [.3, .59, .11]
N = dict(idle=4, run=6, cast=4, jump=3, dash=2, hurt=2, ult=2, climb=4, down=3, breath=4, burst=4, slam=4, slash=4, summon=4, kcast=4)
# strips drawn later take the place of the first ones (REQ-ART-100). _v3 = the ten in use. The files without a suffix are v5 (2026-12-25): a new Rian and Kael, 5.5 heads tall,
# to be used only when idle, run and the rest have come in that shape too (REQ-ART-122), or he would change body in the middle of a skill.
LATER = {('rian', k): '100_rian_' + v + '_v3' for k, v in dict(climb='climb', breath='sk_breath', burst='sk_burst', slam='sk_slam', slash='sk_slash', summon='sk_summon').items()}
LATER.update({('kael', k): '100_kael_' + v + '_v3' for k, v in dict(climb='climb', down='down', kcast='sk_cast', slam='sk_slam').items()})
SCALE = {'rian': dict(idle=.0915, run=.181, cast=.139, jump=.108, dash=.113, hurt=.094, ult=.103, climb=.082, down=.107, breath=.088, burst=.1, slam=.0872, slash=.1025, summon=.0755),
         'kael': dict(idle=.0915, run=.194, cast=.105, jump=.102, dash=.101, hurt=.0815, ult=.082, climb=.079, down=.105, kcast=.0825, slam=.099),
         'kaelkid': dict(idle=.083, run=.172, cast=.09, jump=.082, dash=.082, hurt=.072, climb=.079),
         'elda': dict(idle=.0955, walk=.0975, cast=.137, hurt=.078)}
ORDER = [('idle', 0), ('idle', 1), ('idle', 2), ('idle', 3)] + [('run', i) for i in range(6)] + [('jump', 0), ('jump', 2), ('cast', 1), ('cast', 2), ('cast', 3), ('hurt', 0), ('climb', 0), ('climb', 2), ('dash', 0), ('ult', 1),
    ('jump', 0), ('jump', 1), ('jump', 2), ('ult', 0), ('cast', 3), ('cast', 0), ('hurt', 1), ('down', 0), ('down', 1), ('down', 2)] + [('climb', i) for i in range(4)] + [('climb', 1), ('climb', 1), ('idle', 1), ('idle', 2), ('dash', 1), ('ult', 0)]
SK = ['breath', 'burst', 'slam', 'slash', 'summon']; ORDER += [(k, i) for k in SK for i in range(4)]

# The two were drawn in different proportions (Rian 3.5 heads tall, Kael 4.6), so side by side they looked like people from two games (2026-12-24 user).
# The head alone is resized about the chin: both, and Elda, are now about 4 heads tall. HEAD_H = height of the head in the raw strip, HEAD_AT = where it is when no face shows.
HEAD_K = {'rian': .885, 'kael': 1.1, 'elda': 1.1}
HEAD_H = {'rian': dict(idle=153, run=75, cast=97, jump=129, dash=105, hurt=146, ult=140, down=129), 'kael': dict(idle=126, run=52, cast=95, jump=92, dash=99, hurt=122, ult=132), 'elda': dict(idle=116, walk=112, cast=80, hurt=140)}
HEAD_AT = {}
# where the whole head is when a hand is the largest bare skin, or only the back of the head shows: x0, y0, x1, y1 in the cut figure
HEAD_BOX = {('kcast', 2): (88, 36, 226, 172), ('slam', 0): (74, 208, 176, 318), ('down', 1): (250, 0, 366, 112), ('down', 2): (345, 0, 440, 98), ('climb', 0): (100, 44, 198, 140), ('climb', 1): (92, 44, 196, 140), ('climb', 2): (98, 34, 200, 132), ('climb', 3): (90, 48, 196, 144)}
def head_fit(q, who, k, j):
    if who not in HEAD_K or k not in HEAD_H[who] or (who, k, j) in (('rian', 'dash', 0), ('rian', 'dash', 1), ('rian', 'down', 2)): return q  # head down or lying: left as drawn
    at = HEAD_AT.get((who, k, j)); H_ = HEAD_H[who][k]; f = head_x(q, who, 1) if at is None else at
    if f is None: return q
    cx, chin = f; chin = int(chin); cx = int(cx); hw = int(H_ * (.62 if who == 'rian' else .56)); y0, y1, x0, x1 = max(0, int(chin - H_ * 1.25)), chin, max(0, cx - hw), min(q.shape[1], cx + hw)
    part = Image.fromarray(q[y0:y1, x0:x1], 'RGBA'); z = HEAD_K[who]; w, h = round(part.width * z), round(part.height * z); part = np.array(part.resize((w, h), Image.NEAREST)); pad = max(0, h - y1) + 2
    q = np.pad(q, ((pad, 0), (pad, pad), (0, 0))); y1 += pad; x0 += pad; cx_ = x0 + (min(cx + hw, 10 ** 6) - max(0, cx - hw)) // 2 if x0 > pad else x0 + (x1 - max(0, cx - hw)) // 2
    if z < 1: q[y0 + pad:y1, x0:x0 + (x1 - max(0, cx - hw))] = 0
    ox = max(0, cx_ - w // 2); t = q[y1 - h:y1, ox:ox + w]; p = part[:t.shape[0], :t.shape[1]]; m = p[..., 3] > 0; t[m] = p[m]
    ys, xs = np.where(q[..., 3] > 0); return q[ys.min():ys.max() + 1, xs.min():xs.max() + 1]

def cut(name, n):
    """n figures, left to right (key colour, watermark star and specks dropped)"""
    a = np.array(Image.open(RAW + name + '.png').convert('RGBA')); r, g, b = [a[..., i].astype(int) for i in range(3)]
    key = (r > 120) & (b > 120) & (g < 125) & (abs(r - b) < 80); mix = nd.binary_dilation(key, iterations=4) & ~key & (np.minimum(r, b) - g > 26) & (b > g + 26); a[mix, :3] = INK  # the edge dots mixed with the key colour are outline
    on = ~((r > 120) & (b > 120) & (g < 125) & (abs(r - b) < 80)); lab, k = nd.label(on, np.ones((3, 3))); size = nd.sum(on, lab, range(1, k + 1)); W = on.shape[1]; out = []
    big = [i + 1 for i in range(k) if size[i] > size.max() * .04]; cx = {i: np.where(lab == i)[1].mean() for i in big}
    for j in range(n):
        m = np.isin(lab, [i for i in big if int(cx[i] / (W / n)) == j]); ys, xs = np.where(m); s = np.s_[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; q = a[s].copy(); q[..., 3] = m[s] * 255; out.append(q)
    return out

def small(q, s, tone, wide=1, face=None):
    """each dot takes the colour most of its area has (thin dark lines count a little less), so nothing is blurred"""
    on = q[..., 3] > 0; c = tone(q[..., :3].astype(float)); idx = np.argmin(((c[..., None, :] - PAL) ** 2 * W3).sum(-1), -1); h, w = on.shape
    H, W = max(1, round(h * s)), max(1, round(w * s * wide)); yy = (np.arange(h) * H // h); xx = (np.arange(w) * W // w); cell = (yy[:, None] * W + xx[None, :])
    lum = (PAL * W3).sum(-1); wt = np.where(lum < 30, .8, 1.); tot = np.bincount(cell.ravel(), minlength=H * W); cov = np.bincount(cell[on], minlength=H * W)
    v = np.zeros((H * W, len(PAL))); w8 = wt[idx]
    if face:  # the eyes keep their dark: inside the face, below the fringe, dark counts more and white less
        x0, x1, y0, y1 = face; f = np.zeros_like(on); f[y0 + int((y1 - y0) * .28):y0 + int((y1 - y0) * .72), x0 + int((x1 - x0) * .15):x1] = True; Lq = q[..., :3] @ np.array(W3); w8 = np.where(f & (Lq < 105), w8 * 2.6, np.where(f & (Lq > 232), w8 * .4, w8))
    np.add.at(v, (cell[on], idx[on]), w8[on]); best = v.argmax(1); o = (cov >= tot * .45); out = np.zeros((H * W, 4), 'uint8'); out[:, :3] = PAL[best]; out[:, 3] = 255; out[~o] = 0
    return out.reshape(H, W, 4)

def outline(c):
    """dark dots on the rim become the one outline colour; where the rim has none, a line is added outside"""
    m = c[..., 3] > 0; P4 = [[0, 1, 0], [1, 1, 1], [0, 1, 0]]; rim = m & ~nd.binary_erosion(m, P4); dark = (c[..., :3] @ np.array(W3)) < 52
    lit = rim & ~dark; c[rim & dark] = [*INK, 255]; add = nd.binary_dilation(lit, P4) & ~m; c[add] = [*INK, 255]; return c

def rian(c): return c * .96
def kid(c): return c * .95
def elda(c): return np.where((c[..., 0:1] > c[..., 1:2] * 1.9) & (c[..., 0:1] < 235), c * .84, c)  # the reds a step calmer
def kael(c):  # two strips are lilac, the rest icy blue: one white coat for all; full white is left to the eyes and the staff
    L = (c @ np.array(W3))[..., None]; r, b = c[..., 0:1], c[..., 2:3]; pale = (L > 118) & (np.abs(r - b) < 42); skin = (r - b > 24) & (L > 150)
    hi = np.percentile(L[pale], 80) if pale.any() else 212; Lp = np.clip(214 * (L / hi) ** 1.9, 96, 212)  # the shade between the locks and in the folds stays readable
    out = np.where(pale, Lp + np.array([2., -2, 10]), c); return np.where(skin, np.where(L > 188, np.array([230., 196, 142]), np.array([191., 144, 88])), out)

def head_x(q, who, chin=0, box=0):
    a = q[..., :3].astype(int); on = q[..., 3] > 0; h = q.shape[0]; r, g, b = a[..., 0], a[..., 1], a[..., 2]; sk = on & (r > 200) & (g > 130) & (g < 225) & (b > 90) & (b < 200) & (r - b > 25)
    lab, n = nd.label(nd.binary_dilation(sk, iterations=2)); 
    if not n: return None
    size = nd.sum(sk, lab, range(1, n + 1)); k = int(np.argmax(size)) + 1; ys, xs = np.where((lab == k) & sk)
    if box: return int(xs.min()), int(xs.max()) + 1, int(ys.min()), int(ys.max()) + 1
    return xs.mean() - (0 if not chin else (ys.max() - ys.min()) * .08), ys.max() if chin else (ys.min() + ys.max()) / 2

def cell_of(src, who, k, tone, turn=0, after=None, j=0):
    src = head_fit(src, who, k, j)
    s = SCALE[who][k]; hb = HEAD_BOX.get((k, j)) if who == 'kael' else None; f = (347, 250) if (who, k, j) == ('kael', 'ult', 1) else ((hb[0] * .34 + hb[2] * .66, hb[1] * .4 + hb[3] * .6) if hb else head_x(src, who)); a = src[..., :3].astype(float); L = a @ np.array(W3)
    if who == 'rian' and k != 'climb' and f:  # the same black hair in every strip
        hair = (L < 66) & (np.abs(a[..., 0] - a[..., 2]) < 40) & (np.arange(len(a))[:, None] < f[1] + 4 / s); src = src.copy(); src[hair, :3] = np.clip(a[hair] * (1.5 if k == 'idle' else .74) + (8 if k == 'idle' else 0), 0, 255)
    if who == 'kaelkid' and k == 'run': src = src.copy(); src[int(len(a) * .93):][L[int(len(a) * .93):] > 165] = 0  # the snow he kicks up: he also runs indoors
    if after is not None: src = after(src, f, hb)
    wide = 1.07 if who == 'kael' else 1; q = small(src, s, tone, wide, None if k in ('climb', 'dash', 'down') or f is None or (who, k, j) == ('kael', 'ult', 1) or hb else head_x(src, who, 0, 1))  # a little broader in the shoulder, next to Rian
    if k == 'climb' or f is None: f = (np.average(np.arange(src.shape[1]), weights=(src[..., 3] > 0).sum(0)), src.shape[0] * .13)
    fx, fy = f[0] * s * wide, f[1] * s
    if turn: q = np.rot90(q, 1).copy(); fy = 6
    if k in ('dash', 'down') or turn: fx = q.shape[1] / 2 + (4 if not turn else 0)  # balanced on the body, not on the head
    h, w = q.shape[:2]; c = np.zeros((CELL, CELL, 4), 'uint8'); ox = round(FACE_X - fx); oy = CELL - 3 - h
    if who == 'elda': ox = max(1, min(ox, CELL - 1 - w))  # the whole cape stays in the cell
    for y, x in zip(*np.where(q[..., 3] > 0)):
        if 0 <= x + ox < CELL and 0 <= y + oy < CELL: c[y + oy, x + ox] = q[y, x]
    lab, n = nd.label(c[..., 3] > 0, np.ones((3, 3)))
    for t in range(1, n + 1):
        if (lab == t).sum() < 4: c[lab == t] = 0
    if who == 'kael' and k != 'climb' and not turn and (k, j) != ('hurt', 0):  # one eye shows below the fringe (the raw one is a thin line that a face this small loses)
        ey = int(round(fy + oy)); win = c[max(0, ey - 5):ey + 6, FACE_X - 7:FACE_X + 8]; sk = np.isin(win[..., 0], (230, 191)) & (win[..., 3] > 0); ys, xs = np.where(sk)
        if len(xs) > 5:
            x = xs[np.argmin(abs(xs - xs.min() - (xs.max() - xs.min()) * .66))]; y = ys[xs == x].min(); win[y:y + 2, x] = [*INK, 255]
    return outline(c), int(round(fy + oy))

def sheet(who, prefix, tone, fix, after=None):
    names = {k: LATER.get((who, k), '%s_%s_%s' % (prefix, who, k)) for k in N}; ims = {k: cut(names[k], n) for k, n in N.items() if os.path.exists(RAW + names[k] + '.png')}; r = []
    for kj in ORDER: k, j, turn = fix.get(kj, (*kj, 0)); r.append(cell_of(ims[k][j], who, k, tone, turn, after, j))
    print('FACE', who, str([f for _, f in r]).replace(' ', '')); return np.hstack([c for c, _ in r])

def brown_coat(q, f, hb=None):
    """Kael while he still used fire (por_kael_fire): a brown coat with a red lining, and an ember on the staff"""
    q = q.copy(); a = q[..., :3].astype(float); L = a @ np.array(W3); r, b = a[..., 0], a[..., 2]; on = q[..., 3] > 0; h, w = on.shape; Y, X = np.mgrid[0:h, 0:w]
    head = (Y < f[1] + h * .05) & (np.abs(X - f[0]) < h * .12) if f else np.zeros_like(on)
    if hb: head = (X >= hb[0]) & (X < hb[2]) & (Y >= hb[1]) & (Y < hb[3])
    ice = on & ~head & (b - r > 42) & (L > 70); lab, n = nd.label(nd.binary_dilation(ice, iterations=3)); size = nd.sum(ice, lab, range(1, n + 1)); top = min((np.where(lab == i + 1)[0].mean(), i + 1) for i in range(n) if size[i] > size.max() * .2)[1] if n else 0  # the crystal is the highest of the blue parts, the lining lies lower
    gem = ice & (lab == top); coat = on & ~head & ~gem & (L > 88) & ~((r - b > 24) & (L > 150))
    q[..., :3] = np.clip(kael(a), 0, 255); q[head & (b - r > 34) & (L > 100), :3] = hex_rgb('#d4cede')
    t = np.clip((L - 88) / 150, 0, 1)[..., None]; q[coat, :3] = (np.array([52., 32, 24]) * (1 - t) + np.array([134., 92, 54]) * t)[coat]; q[ice & ~gem, :3] = hex_rgb('#5a1424')
    t = np.clip((L - 70) / 160, 0, 1)[..., None]; q[gem, :3] = (np.array([239., 106, 58]) * (1 - t) + np.array([255., 224, 112]) * t)[gem]; return q

man = {}
def save(out, name, a, fw, fh, n):
    im = a if isinstance(a, Image.Image) else Image.fromarray(a, 'RGBA'); im.convert('RGBA').save(os.path.join(out, name + '.png')); man[name] = dict(file=name + '.png', fw=fw, fh=fh, n=n)

# portraits: 859x970 of the 895x1120 original (the corner with the generator's mark falls outside), and the whole head for the dialog window
POR = {'rian': ('093_por_rian_v2', (150, 45, 570)), 'kael': ('093_por_kael_v2', (120, 60, 540)), 'kaelfire': ('093_por_kael_fire_v2', (145, 60, 570)), 'elda': ('093_por_elda_v2', (165, 60, 520)), 'kaelkid': ('091_por_kaelkid', (120, 70, 640)), 'whitemask': ('092_por_whitemask', (130, 90, 590))}

if __name__ == '__main__':
    out = sys.argv[1] if len(sys.argv) > 1 else 'assets/game'
    kf = {(k, i): ('slam' if k == 'slam' else 'kcast', i, 0) for k in SK for i in range(4)}
    kd = {('down', 0): ('hurt', 1, 0), ('down', 1): ('hurt', 1, 0), ('down', 2): ('hurt', 0, 1), ('ult', 0): ('cast', 1, 0), ('ult', 1): ('cast', 2, 0), **{(k, i): ('cast', i, 0) for k in SK for i in range(4)}}
    for name, a in (('hero', sheet('rian', '093', rian, {})), ('hero_kael', sheet('kael', '093', kael, kf)), ('hero_kaelfire', sheet('kael', '093', lambda c: c, kf, brown_coat)), ('hero_kaelkid', sheet('kaelkid', '091', kid, kd))): save(out, name, a, CELL, CELL, len(ORDER))
    for k, n in (('idle', 4), ('walk', 4), ('cast', 4), ('hurt', 2)): save(out, 'fk_elda_' + k, np.hstack([cell_of(q, 'elda', k, elda, 0, None, i)[0] for i, q in enumerate( cut('093_elda_' + k, n))]), CELL, CELL, n)
    for k, (raw, (x, y, s)) in POR.items():
        a = np.array(Image.open(RAW + raw + '.png').convert('RGB')); r, g, b = [a[..., i].astype(int) for i in range(3)]; a[(r > 120) & (b > 120) & (g < 125) & (abs(r - b) < 80)] = hex_rgb('#1e3458'); im = Image.fromarray(a)
        save(out, 'por_' + k, im.crop((18, 0, 877, 970)).resize((108, 122), Image.BOX), 108, 122, 1); save(out, 'face_' + k, im.crop((x, y, x + s, y + s)).resize((52, 52), Image.BOX), 52, 52, 1)
    save(out, 'title_bg', Image.open(RAW + '093_title_rian_v2.png').convert('RGB').crop((0, 40, 1190, 709)).resize((640, 360), Image.BOX), 640, 360, 1)
    M = 'assets/game/manifest.json'; m = json.load(open(M, encoding='utf8')); m.update(man)
    if out == 'assets/game': json.dump(m, open(M, 'w', encoding='utf8', newline='\n'), indent=1)
