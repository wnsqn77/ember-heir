"""REQ-ART-134, 135, 150, 151, 152, 165 (Gemini) -> the midwife and the hearth-keepers' people, the name-eater and its shadows, and the folk of Frostvale, Stoneknee, Harben, the capital and the plains.
Cuts, sizes and colour-fits only.   usage (repo root): python3 assets/pipeline/last_folk.py [outdir] [word in the name]
Standing = one figure of the strip and the same one with everything above the waist a dot lower (folk_082.breathe), so nothing but the breath moves. Walking = the four figures at one scale, head held over the same column."""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image
import hero_093 as H, people_092 as P
from folk_082 import breathe, calm  # also sets H.PAL to the heroes' colours and the greens
from pal import PALETTE, hex_rgb
only = sys.argv[2] if len(sys.argv) > 2 else ''
C = 144
FULL = np.array([hex_rgb(c) for c in PALETTE], float)
lum = lambda a: a[..., :3].astype(float) @ np.array(H.W3)
ramp = lambda L, stops: np.stack([np.interp(L, [s[0] for s in stops], [hex_rgb(s[1])[i] for s in stops]) for i in range(3)], -1)
GREY = [(40, '#1e1830'), (95, '#6e6284'), (125, '#9a90aa'), (150, '#d4cede'), (175, '#fffaf0')]


def zone(q, y0, y1, x0=0., x1=1.):
    h, w = q.shape[:2]; Y, X = np.mgrid[0:h, 0:w]; return (Y >= h * y0) & (Y < h * y1) & (X >= w * x0) & (X < w * x1) & (q[..., 3] > 0)


def warm(q): a = q[..., :3].astype(int); return a[..., 0] - a[..., 2] > 30


def white_hair(q):  # Kael's mother: the family has white hair (asked for so; the strip came blonde). Hair is the browns up to the shine; skin is lighter
    q = q.copy(); L = lum(q); a = q[..., :3].astype(int); m = zone(q, 0, .47) & warm(q) & (L > 60) & (L < 168) & (a[..., 0] < 214) | zone(q, 0, .1) & warm(q) & (L > 60); q[m, :3] = ramp(L[m], GREY); return q


def grey_beard(q):  # the old singer: the short brown beard goes grey
    q = q.copy(); L = lum(q); m = zone(q, .165, .27, .3, .8) & warm(q) & (L < 140); q[m, :3] = ramp(L[m] + 28, GREY); return q


def old_walk(q):  # and the hair that shows under his fur hat
    q = q.copy(); L = lum(q); m = zone(q, .13, .25, .25, .8) & warm(q) & (L < 150) & (L > 34); q[m, :3] = ramp(L[m] + 28, GREY); return q


def brown_hair(q):  # Noah walks with black hair, but stands with brown
    q = q.copy(); L = lum(q); a = q[..., :3].astype(int); m = zone(q, 0, .33) & (a[..., 2] - a[..., 0] > 8) & (L > 30); q[m, :3] = ramp(L[m], [(30, '#2a1a18'), (60, '#4a2e22'), (90, '#6e4630')]); return q


def black_hair(q):  # and the other boy is Noah's drawing with black hair
    q = q.copy(); L = lum(q); m = zone(q, 0, .36) & warm(q) & (L < 112); q[m, :3] = ramp(L[m], [(28, '#1e1830'), (60, '#342a48'), (95, '#4e4264')]); return q


def warm_coat(q):  # the father's coat is the brown one he walks in
    q = q.copy(); L = lum(q); a = q[..., :3].astype(int); m = (zone(q, .17, .31, 0, .4) | zone(q, .31, .83)) & (L > 46) & (a[..., 0] - a[..., 2] < 40); q[m, :3] = np.clip(np.where(L[m][:, None] > 105, q[m, :3] * np.array([1.15, .96, .66]), q[m, :3] * np.array([1.12, .88, .56])), 0, 255); return q


def ice_coat(q): q = q.copy(); a = q[..., :3].astype(int); m = (a[..., 2] - a[..., 0] > 18) & (q[..., 3] > 0) & (lum(q) > 90); q[m, :3] = np.clip(q[m, :3] * np.array([.82, 1.02, 1.13]), 0, 255); return q
def blue_dress(q): q = q.copy(); a = q[..., :3].astype(int); m = zone(q, .2, 1) & (a[..., 2] - a[..., 0] > 60); q[m, :3] = np.clip(q[m, :3] * np.array([1.1, 1.16, 1.16]), 0, 255); return q


def cool(q, y=1.):  # greys that lie between brown and purple go to one side, or the cloth comes out speckled
    q = q.copy(); a = q[..., :3].astype(int); m = zone(q, 0, y) & (a[..., 0] - a[..., 2] < 34) & (abs(a[..., 0] - a[..., 1]) < 40) & (lum(q) > 40) & (lum(q) < 150); q[m, :3] = np.clip(q[m, :3] * np.array([.94, .92, 1.28]), 0, 255); return q


def lift(q): q = q.copy(); m = (q[..., 3] > 0) & (lum(q) > 60); q[m, :3] = np.clip(q[m, :3] * 1.18, 0, 255); return q


def dark_hair(q, y=.2, k=.55):  # the standing strip came with lighter hair than the walking one
    q = q.copy(); L = lum(q); m = zone(q, 0, y) & warm(q) & (L < 135); q[m, :3] = q[m, :3] * k; return q


def city_woman(q): q = dark_hair(q, .2, .62); a = q[..., :3].astype(int); m = zone(q, .3, 1) & (a[..., 2] - a[..., 0] > 26); q[m, :3] = np.clip(q[m, :3] * np.array([.75, 1.02, 1.22]), 0, 255); return q
def city_kid(q):
    q = q.copy(); a = q[..., :3].astype(int); m = zone(q, .3, .9) & (a[..., 2] - a[..., 0] > 16); q[m, :3] = np.clip(q[m, :3] * np.array([.62, .92, 1.16]), 0, 255)
    L = lum(q); p = zone(q, .84, 1) & warm(q) & (L < 120); q[p, :3] = ramp(L[p] + 20, [(30, '#1e1830'), (70, '#4e4264'), (110, '#6e6284')]); w = zone(q, .25, .5, .62, 1) & warm(q) & (L > 105); q[w, :3] = np.where(L[w][:, None] > 135, hex_rgb('#ffa630'), hex_rgb('#ef6a3a')); return q


# key: raw standing strip (how many, which one), height in old dots, raw walking strip, its height, colour change of the standing one, of the walking ones
A = lambda nr, k, tall, idle=(4, 0), walk=4, fs=None, fw=None, wt=None: dict(i=('%d_fk_%s_idle' % (nr, k),) + idle, w=('%d_fk_%s_walk' % (nr, k), walk), tall=tall, wt=wt or tall, fs=fs, fw=fw)
FOLK = {
    'midwife': A(134, 'midwife', 43, fs=lambda q: cool(q, .5), fw=lambda q: cool(q, .5)), 'inspector': dict(i=('134_fk_inspector_idle', 4, 0), w=None, tall=48), 'palace': dict(i=('134_fk_inspector_walk', 4, 3), w=('134_fk_inspector_walk', 4), tall=50, wt=50),
    'father': A(150, 'father', 50, fs=warm_coat), 'mother': A(150, 'mother', 46, fs=white_hair, fw=white_hair), 'noah': A(150, 'noah', 35, fw=brown_hair),
    'kid2': A(150, 'noah', 35, fs=black_hair), 'singer': A(150, 'singer', 46, fs=grey_beard, fw=old_walk), 'woodman': dict(i=('150_fk_neighbor_idle', 4, 0), w=None, tall=47),
    'snowgirl': A(150, 'snowgirl', 33, fs=ice_coat, fw=ice_coat), 'vkid': A(150, 'vkid', 33),
    'hana': A(151, 'hana', 41, (2, 0)), 'bran': A(151, 'bran', 49), 'toby': A(151, 'toby', 38), 'kidtom': A(151, 'kidtom', 35), 'bathkeeper': A(151, 'bathkeeper', 46), 'stoneelder': A(151, 'stoneelder', 43),
    'prisoner': A(151, 'prisoner', 43, fs=lift, fw=lift), 'smithback': A(151, 'smithback', 50),
    'citywoman': A(152, 'citywoman', 46, (2, 0), fs=city_woman, fw=blue_dress), 'lampseller': A(152, 'lampseller', 47, (2, 1)), 'citykid': A(152, 'citykid', 32, (2, 0), fs=city_kid), 'lampgranny': A(152, 'lampgranny', 40, (2, 0)),
    'springkid': A(152, 'springkid', 35, (2, 0), fs=lambda q: dark_hair(q, .17, .6)), 'millelder': A(152, 'millelder', 44, (2, 0)), 'shepherd': A(152, 'shepherd', 50, (2, 0)), 'peddler': A(152, 'peddler', 51, (2, 0)),
    'refelder': A(165, 'refelder', 45, (1, 0), 1, fs=cool, fw=cool),  # REQ-ART-165 came with one figure a sheet; only this one is still the same person
}
HEADROWS = {'peddler': (.10, .17), 'smithback': (.02, .08), 'lampseller': (.02, .12)}


def head_x(c, part): m = np.where((c[..., 3] > 0))[0]; y0, h = m.min(), m.max() - m.min(); x = np.where(c[y0 + int(h * part[0]):y0 + int(h * part[1]) + 1, :, 3] > 0)[1]; return int(round((x.min() + x.max()) / 2))


def shift(c, d): o = np.zeros_like(c); o[:, max(0, d):C + min(0, d)] = c[:, max(0, -d):C - max(0, d)]; return o


def folk(k, f):
    raw, n, at = f['i']; q = H.cut(raw, n)[at]; q = f['fs'](q) if f.get('fs') else q; one = P.body(q, f['tall'] * P.HD / q.shape[0], C, C, calm); part = HEADROWS.get(k, (0, .12))
    if f['w']:
        w = H.cut(*f['w']); w = [f['fw'](i) for i in w] if f.get('fw') else w; s = f['wt'] * P.HD / float(np.median([i.shape[0] for i in w])); r = [P.body(i, s, C, C, calm) for i in w]; lean = float(np.median([head_x(c, part) for c in r]))
        r = [shift(c, int(round(lean - head_x(c, part)))) for c in r]; r = r if len(r) > 1 else [r[0], one]
    else: r = [one]
    P.save('fk_%s_walk' % k, np.hstack(r), C, C, len(r)); P.save('fk_%s_idle' % k, breathe(one, f['tall']), C, C, 2)
    for p in ('idle', 'walk'): P.man['fk_%s_%s' % (k, p)]['hd'] = 1


def beast(key, raw, n, W, HH, s, tone=1.):  # big ones at one dot, middle of the mass on the middle of the cell; feet two dots above the bottom
    q = H.cut(raw, n); keep = H.PAL; H.PAL = FULL; r = []; print(key, 'h', [round(i.shape[0] * s) for i in q], 'w', [round(i.shape[1] * s) for i in q])
    for i in q:
        c = H.small(i, s, lambda c: c * tone); m = c[..., 3] > 0; h, w = m.shape; o = np.zeros((HH, W, 4), 'uint8'); x = int(round(W / 2 - np.where(m)[1].mean())); x = max(1, min(W - w - 1, x)); y = HH - 3 - h; o[y:y + h, x:x + w] = c; r.append(H.outline(o))
    H.PAL = keep; P.save(key, np.hstack(r), W, HH, n); return r


def alias(key, of): P.man[key] = dict(P.man[of])


if __name__ == '__main__':
    for k, f in FOLK.items():
        if only in k: folk(k, f)
    if only in 'chief':
        s = 108 / H.cut('134_g2_chief', 4)[0].shape[0]; r = beast('g2_chief', '134_g2_chief', 4, 192, 160, s); beast('g2_chief_act', '134_g2_chief_act', 4, 192, 160, s * 1.12, .86)
        one = r[1][16:, 24:168]; P.save('fk_chief_idle', breathe(one, 72), C, C, 2); P.save('fk_chief_walk', np.hstack([c[16:, 24:168] for c in r]), C, C, 4)
        for p in ('idle', 'walk'): P.man['fk_chief_' + p]['hd'] = 1
    if only in 'nameeater': s = 178 / H.cut('135_g2_nameeater', 4)[0].shape[1]; beast('g2_nameeater', '135_g2_nameeater', 4, 260, 184, s); beast('g2_nameeater_act', '135_g2_nameeater_act', 4, 260, 184, s * 1.06)
    if only in 'nameless': beast('g2_nameless', '135_g2_nameless', 4, 120, 108, 88 / H.cut('135_g2_nameless', 4)[0].shape[0]); alias('g2_nameless_act', 'g2_nameless')
    if only in 'housewinter': beast('g2_housewinter', '135_g2_housewinter', 4, 168, 220, 172 / H.cut('135_g2_housewinter', 4)[0].shape[0]); alias('g2_housewinter_act', 'g2_housewinter')
    if only in 'por_midwife':  # whole-head face for the dialog, cut above the maker's mark
        im = Image.open('assets/design/raw/gemini/REQ-ART-134_por_midwife.png').convert('RGB'); K = im.width / 895; box = lambda x, y, w, h: im.crop([round(v * K) for v in (x, y, x + w, y + h)])
        for key, b, z in (('por_midwife', (70, 60, 760, 760 * 122 / 108), (108, 122)), ('face_midwife', (150, 80, 640, 640), (52, 52))): P.save(key, np.asarray(box(*b).resize(z, Image.BOX).convert('RGBA')), z[0], z[1], 1)
    if P.OUT == 'assets/game': M = 'assets/game/manifest.json'; m = json.load(open(M, encoding='utf8')); m.update(P.man); json.dump(m, open(M, 'w', encoding='utf8', newline='\n'), indent=1)
