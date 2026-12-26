"""REQ-ART-033..043 (Gemini) -> townsfolk strips, props, icons, Greta's portrait. Cuts, scales and colour-fits only.
usage (repo root): python3 assets/pipeline/folk_gemini.py [outdir]
Folk: cells of 144 drawn at 1x like the heroes (2026-12-26), so their height here x 1.5 is the height in the game.
Later scripts changed some of the other pictures: run it into another folder and take only fk_*."""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image
from scipy import ndimage as nd
import hero_gemini as H
from pal import PALETTE, hex_rgb
RAW, OUT, CELL = 'assets/design/raw/gemini/REQ-ART-', sys.argv[1] if len(sys.argv) > 1 else 'assets/game', 96
PAL = np.array([hex_rgb(c) for c in PALETTE], float); INK = hex_rgb('#1e1830')

def cut(name, n):
    """n figures, left to right, each on its own transparent picture (watermark and specks dropped)"""
    a = np.array(Image.open(RAW + name + '.png').convert('RGBA')); r, g, b = [a[..., i].astype(int) for i in range(3)]
    on = ~((r > 130) & (b > 130) & (g < 125) & (abs(r - b) < 75)); lab, k = nd.label(on, np.ones((3, 3))); size = nd.sum(on, lab, range(1, k + 1)); W = on.shape[1]; out = []
    big = [i + 1 for i in range(k) if size[i] > size.max() * .04]; cx = {i: np.where(lab == i)[1].mean() for i in big}
    for j in range(n):
        m = np.isin(lab, [i for i in big if int(cx[i] / (W / n)) == j]); ys, xs = np.where(m); q = a.copy(); q[..., 3] = m * 255; out.append(Image.fromarray(q, 'RGBA').crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)))
    return out

def fit(im, s, k=.95):
    q = np.array(H.reduce(im, s)); m = q[..., 3] > 0; q[..., :3] = PAL[np.argmin(((q[..., None, :3].astype(float) * k - PAL) ** 2 * [.3, .59, .11]).sum(-1), -1)]; q[~m] = 0; return q

def line(c, col=INK):
    m = c[..., 3] > 0; c[nd.binary_dilation(m) & ~m] = [*col, 255]; return c

def strip(name, ims, s, cell=CELL, air=False, breathe=False):
    fk = name.startswith('fk_'); s, cell = (s * 1.5, cell * 3 // 2) if fk else (s, cell)
    cells = []
    for im in ims:
        q = fit(im, s); h, w = q.shape[:2]; m = q[..., 3] > 0; cx = int(np.median(np.where(m[int(h * .3):int(h * .7) + 1])[1])) if not air else w // 2
        c = np.zeros((cell, cell, 4), 'uint8'); x0 = cell // 2 - cx; y0 = (cell - h) // 2 if air else cell - 3 - h
        for y, x in zip(*np.where(m)):
            if 0 <= x + x0 < cell and 0 <= y + y0 < cell: c[y + y0, x + x0] = q[y, x]
        cells.append(line(c))
        if breathe:  # everything above the waist sinks one dot
            d = c.copy(); w_ = cell - 3 - int(h * .45); d[1:w_] = c[:w_ - 1]; cells.append(d)
    sh = np.hstack(cells); save(name, sh, cell, cell, len(cells)); man[name].update({'hd': 1} if fk else {})

man = {}
def save(name, a, fw, fh, n):
    Image.fromarray(a, 'RGBA').save(os.path.join(OUT, name + '.png')); man[name] = dict(file=name + '.png', fw=fw, fh=fh, n=n); print(name, fw, fh, n)

# (raw idle, figures in it, raw walk or None, height in dots)
FOLK = {'barka': ('033_npc_barka', 2, None, 48), 'moa': ('033_npc_moa', 2, None, 33), 'greta': ('036_npc_greta', 2, None, 44), 'irma': ('038_npc_irma_idle', 1, '038_npc_irma_walk', 49),
        'yuna': ('039_npc_yuna_idle', 1, '039_npc_yuna_walk', 46), 'heila': ('041_npc_heila_idle', 1, '041_npc_heila_walk', 47), 'rune': ('042_npc_rune', 1, None, 45), 'runekid': ('042_npc_rune_child', 1, None, 31)}
for k, (idle, n, walk, tall) in FOLK.items():
    w = cut(walk, 4) if walk else None; ims = [w[1]] if k in ('heila', 'yuna') else cut(idle, n)  # their standing drawings wear another colour than the walking ones
    strip('fk_%s_idle' % k, ims[:1], tall / ims[0].height, breathe=True)
    if w: strip('fk_%s_walk' % k, w, tall / np.median([i.height for i in w]))
    else: strip('fk_%s_walk' % k, ims[:1], tall / ims[0].height, breathe=True)
im = cut('039_npc_yuna_crouch', 1); strip('fk_yuna_crouch', im, 29 / im[0].height, breathe=True)
im = cut('035_m_ashbat_fly', 4); strip('g2_ashbat', im, 40 / max(i.width for i in im), 64, air=True)

# props are drawn at 2x
for name, raw, w, h in (('sk_bath_cold', '034_sk_bath_cold', 44, 0), ('sk_bath_warm', '034_sk_bath_warm', 44, 0), ('sk_hearth_off', '034_sk_hearth_off', 0, 40), ('sk_hearth_on', '034_sk_hearth_on', 0, 40), ('sk_stones', '034_sk_stones', 22, 0),
                       ('grave_frost', '040_prop_grave_frost', 0, 36), ('grave_melt', '040_prop_grave_melted', 0, 36), ('bell_ice', '043_prop_bell_wall_ice', 0, 48), ('bell_open', '043_prop_bell_wall_open', 0, 48)):
    im = cut(raw, 1)[0]; q = fit(im, w / im.width if w else h / im.height); q = line(np.pad(q, ((1, 0), (1, 1), (0, 0))), hex_rgb('#0d0a14')); save(name, q, q.shape[1], q.shape[0], 1)

# three keepsakes after the twelve item icons (12x12 cells)
old = np.array(Image.open('assets/game/ui_item_icons.png').convert('RGBA'))[:, :144]; add = []
for im in cut('037_ui_icons_sk', 3):
    q = fit(im, 12 / max(im.size)); c = np.zeros((12, 12, 4), 'uint8'); y, x = (12 - q.shape[0]) // 2, (12 - q.shape[1]) // 2; c[y:y + q.shape[0], x:x + q.shape[1]] = q[:12, :12]; add.append(c)
save('ui_item_icons', np.hstack([old] + add), 12, 12, 15)

# Greta: the same two cuts as tools/make_faces.py
im = Image.open(RAW + '036_por_greta.png').convert('RGB'); x, y, s = 190, 60, 640
save('por_greta', np.array(im.crop((0, 0, im.width, round(im.width * 122 / 108))).resize((108, 122), Image.BOX).convert('RGBA')), 108, 122, 1)
save('face_greta', np.array(im.crop((x, y, x + s, y + s)).resize((52, 52), Image.BOX).convert('RGBA')), 52, 52, 1)
if OUT == 'assets/game':
    p = 'assets/game/manifest.json'; M = json.load(open(p, encoding='utf8')); M.update(man); json.dump(M, open(p, 'w', encoding='utf8', newline='\n'), indent=1)

# the ash bat lives in dark caves: its greys go one step up the palette so it can be seen (2026-12-24)
UP = {(0x34,0x2a,0x48): (0x6e,0x62,0x84), (0x4e,0x42,0x64): (0x9a,0x90,0xaa), (0x6e,0x62,0x84): (0xd4,0xce,0xde), (0x1e,0x18,0x30): (0x4e,0x42,0x64)}
_p = os.path.join(OUT, 'g2_ashbat.png'); _a = np.array(Image.open(_p).convert('RGBA')); _b = _a.copy()
for _k, _v in UP.items(): _b[(_a[..., :3] == _k).all(-1) & (_a[..., 3] > 0), :3] = _v
Image.fromarray(_b).save(_p)
