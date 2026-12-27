"""REQ-ART-170 (Gemini, 2026-12-27): the last gathered request -> sixteen old bosses in strips (g3_<name>, g3_<name>_act), seven villagers, Kael's staff poses, five boss walks, the white hand, two title pictures.
Cuts, scales, colour-fits only.   usage (repo root): python3 assets/pipeline/last_170.py [outdir] [word in the job name]"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image
import last_boss1 as B
from dev_087 import man, OUT, GAME, save, clean, box, reduce, rim
only = sys.argv[2] if len(sys.argv) > 2 else ''
R = '170_'

# name: height on the screen, height of the same body (weapon left out) in the raw walk strip, size of the act strip's drawing against the walk strip's, cell
BOSS = dict(hardun=(182, 470, .93, 288, 224), ifrit=(160, 440, .93, 272, 208), sirin=(168, 446, .82, 288, 224), nightmare=(150, 390, 1., 272, 208), hellcat=(76, 220, .95, 256, 112), eraser=(156, 436, .9, 256, 184), captain=(150, 410, .95, 288, 192),
            iska=(124, 388, 1., 224, 152), berk=(130, 440, .82, 256, 176), vaylen=(122, 414, .97, 272, 144), tombwarden=(156, 430, .9, 256, 192), archwarden=(150, 412, .96, 336, 192), wardenchief=(152, 442, .82, 288, 192), forgekeeper=(152, 455, .8, 256, 192))
WALK = dict(shardhardun=(140, 224, 176), firestatue=(141, 256, 160), morkan2=(124, 208, 176), stonehearth=(106, 176, 160), whiteexam=(108, 192, 128))


def boss(k):
    t, raw, a, w, h = BOSS[k]; d = raw / t
    B.strip('g3_' + k, R + 'g3_' + k, w, h, d, mid='feet'); B.strip('g3_%s_act' % k, R + 'g3_%s_act' % k, w, h, d * a, mid='box' if k == 'hellcat' else 'feet')


def walk(k): t, w, h = WALK[k]; q = B.cutup(R + 'g2_' + k, 4); ys = np.where(q[1][..., 3] > 0)[0]; B.strip('g2_' + k, R + 'g2_' + k, w, h, (ys.max() - ys.min() + 1) / t, mid='box' if k == 'morkan2' else 'mass')


def flyers():
    B.strip('g3_heart', R + 'g3_heart', 280, 280, 1.75, mid='box', fly=True); B.strip('g3_heart_act', R + 'g3_heart_act', 280, 280, 1.72, mid='box', fly=True)
    B.strip('g3_ignar', R + 'g3_ignar', 288, 240, 2., mid='mass'); B.strip('g3_ignar_act', R + 'g3_ignar_act', 288, 240, 2., mid='mass')


def hand():
    r = []
    for c in B.cutup(R + 'g2_whitehand', 4): q = box(c); t = rim(reduce(q, max(1, round(q.shape[1] / 6.4)), max(1, round(q.shape[0] / 6.4)), .45)); o = np.zeros((64, 80, 4), 'uint8'); y = (64 - t.shape[0]) // 2; o[y:y + t.shape[0], 3:3 + t.shape[1]] = t[:, :77]; r.append(o)
    save('g2_whiteclaw', np.hstack(r), 80)


def folk():  # where the two strips show different clothes, the standing figure is the one walking figure that has its feet together (as for the palace man)
    import last_folk as F, people_092 as P
    D = lambda k, tall, wt=None, still=None: dict(i=(R + 'fk_%s_walk' % k, 4, still) if still is not None else (R + 'fk_%s_idle' % k, 2, 0), w=(R + 'fk_%s_walk' % k, 4), tall=tall, wt=wt or tall)
    # bram (white beard, helmet) and sirin (no hood) are left out: their faces beside the words, and the bodies they have, are a brown-haired man and a hooded woman
    for k, f in dict(hild=D('hild', 47, still=3), reffather=D('reffather', 46), refkid=D('refkid', 36), defector=D('defector', 48, still=3), fvhunter=D('fvhunter', 46)).items(): F.folk(k, f)
    man.update(P.man)


def titles():
    from scipy import ndimage as nd
    for k in ('kael', 'rian2'):
        a = np.array(Image.open('assets/design/raw/gemini/REQ-ART-170_title_%s.png' % k).convert('RGB'))
        for X, Y in ((1222, 644), (1301, 720)) if k == 'kael' else ((1222, 644),):  # the maker's marks: only their own dots take the nearest ground
            c = a[Y - 34:min(756, Y + 34), X - 34:X + 34]; L = c.astype(int).sum(2); on = nd.binary_dilation(L > np.median(L) + 24, iterations=3) & (np.hypot(*(np.mgrid[0:c.shape[0], 0:c.shape[1]] - 34)) < 33); i = nd.distance_transform_edt(on, return_indices=True)[1]; c[:] = c[i[0], i[1]]
        im = Image.fromarray(a).resize((640, 360), Image.BOX); save('title_' + k, np.asarray(im.convert('RGBA')), 640)


def poses():  # the five movements again, now with the crystal on the staff; the raised staff (67) stays
    import hero_093 as H
    a = np.array(Image.open(GAME + 'hero_kael.png').convert('RGBA'))
    for k, (at, s) in dict(throw=(63, .225), glide=(71, .19), spin=(75, .212), guard=(79, .2), kneel=(83, .182)).items():
        for j, q in enumerate(H.cut(R + 'kael_sk_' + k, 4)):
            if k == 'guard': q = q.copy(); L = (q[..., :3] @ np.array(H.W3)); w = (q[..., 0].astype(int) - q[..., 2] > 14) & (L < 112) & (q[..., 3] > 0); q[w, :3] = np.stack([np.interp(L[w], [30, 60, 110], v) for v in ((30, 52, 78), (24, 42, 66), (48, 72, 100))], -1)  # brown trousers only in this strip
            cry = (q[..., 2].astype(int) - q[..., 0] > 46) & (q[..., 2] > 150); keep = q[..., :3].copy(); tone = lambda c: np.where(cry[..., None], keep, H.kael(c)); t = H.small(q, s, tone); t = H.outline(np.pad(t, ((1, 1), (1, 1), (0, 0))))
            xs = np.where((q[int(q.shape[0] * .35):int(q.shape[0] * .7), :, 3] > 0) & (q[int(q.shape[0] * .35):int(q.shape[0] * .7), :, :3].min(2) > 90))[1]; m = np.median(xs) * s
            h, w = t.shape[:2]; x = max(0, min(int(72 - m), 144 - w)); t = t[-141:]; c = np.zeros((144, 144, 4), 'uint8'); c[141 - t.shape[0]:141, x:x + w] = t[:, :144 - x]; a[:, (at + j) * 144:(at + j + 1) * 144] = c
    save('hero_kael', a, 144)


# Not in the game: hardun, ifrit, berk, iska, sirin, archwarden, heart, eraser came as other people than the ones in the story and on the faces; nightmare, forgekeeper and ignar wear other things in the two strips; four walks still differ from their _act strips. The numbers above stay for the day they are wanted.
USE = ('captain', 'wardenchief', 'vaylen', 'hellcat')
JOBS = {**{'boss_' + k: (lambda k=k: boss(k)) for k in USE}, 'walk_stonehearth': lambda: walk('stonehearth'), 'hand': hand, 'folk': folk, 'titles': titles, 'poses': poses}
if __name__ == '__main__':
    for n, f in JOBS.items():
        if only in n: f()
    if os.path.abspath(OUT) == os.path.abspath(GAME): mp = GAME + 'manifest.json'; m = json.load(open(mp, encoding='utf8')); m.update(man); json.dump(m, open(mp, 'w', encoding='utf8', newline='\n'), indent=1)
