"""Skill icons (REQ-ART-044~046) and skill effects (REQ-ART-047~050) -> game sheets. Cuts, scales, colour-fits only.
usage (repo root): python3 assets/pipeline/skill_044.py [outdir]"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image
import dev_087 as D
from dev_087 import clean, reduce, rim, save, man, OUT, GAME
from hero_093 import cut

ICONS = [('044_icons_basic_15', 5, 3), ('045_icons_archmage_summoner_14', 7, 2), ('046_icons_spellblade_magmamancer_14', 7, 2)]


def icons():
    r = []
    for name, nx, ny in ICONS:
        a = clean(name); on = a[..., 3] > 0
        def runs(v, n):  # n bands of ink along one side
            q = np.where(np.diff(np.concatenate([[0], (v > .25).astype(int), [0]])))[0].reshape(-1, 2); q = sorted(q, key=lambda t: t[0] - t[1])[:n]; return sorted(map(tuple, q))
        ys, xs = runs(on.mean(1) / on.mean(1).max(), ny), runs(on.mean(0) / on.mean(0).max(), nx); print(name, len(xs), len(ys))
        for y0, y1 in ys:
            for x0, x1 in xs:
                p = a[y0:y1, x0:x1].copy(); p[..., 3] = 255; m = int((x1 - x0) * .05); s = reduce(p[m:-m, m:-m], 15, 15); o = np.zeros((17, 17, 4), 'uint8'); o[...] = (13, 10, 20, 255); o[1:16, 1:16] = s; r.append(o)
    save('skicons2', np.hstack(r), 17)


def fx(k, q, w, h, side='c', line=False, tone=1., foot=True):
    b = [np.where(c[..., 3] > 0) for c in q]; y0, y1 = min(v[0].min() for v in b), max(v[0].max() for v in b) + 1; W = max(v[1].max() - v[1].min() + 1 for v in b); s = min(w / W, h / (y1 - y0)); r = []
    for c, v in zip(q, b):
        x0, x1 = v[1].min(), v[1].max() + 1; fw, fh = int(np.ceil(w / s)), int(np.ceil(h / s)); src = np.zeros((fh, fw, 4), int); g = c[y0:y1, x0:x1]; X = 0 if side == 'l' else (fw - g.shape[1]) // 2; Y = fh - g.shape[0] if foot else (fh - g.shape[0]) // 2
        src[Y:Y + g.shape[0], X:X + g.shape[1]] = g; src[..., :3] = src[..., :3] * tone; t = reduce(src, w, h, .42); r.append(rim(t) if line else t)
    save(k, np.hstack(r), w)


C = D.cells
if __name__ == '__main__':
    icons()
    fx('sk_wall', C('047_fx_flame_wall', 5), 28, 48); fx('sk_storm', C('047_fx_fire_storm', 4), 48, 72); fx('sk_hot', C('047_fx_hot_spot', 3), 56, 28, foot=False); fx('sk_whip', C('047_fx_flame_whip', 4), 62, 24, 'l', foot=False)
    q = C('047_fx_flame_chain', 3); fx('sk_chain', q[:2], 20, 10, foot=False); fx('sk_hook', q[2:], 20, 20, foot=False); fx('sk_aura', C('047_fx_heat_aura', 4), 50, 66)
    fx('sk_spirit', cut('048_fx_ember_spirit', 6), 24, 24, line=True); fx('sk_golem', cut('048_fx_fire_golem', 9), 64, 56, line=True); fx('sk_revive', C('048_fx_phoenix_revive', 5), 60, 72); fx('sk_legion', C('048_fx_spirit_legion', 4), 56, 80)
    fx('sk_dance', C('049_fx_blade_dance', 4), 76, 56, foot=False); fx('sk_counter', C('049_fx_counter_ember', 3), 60, 60, foot=False); fx('sk_breath', C('049_fx_dragon_breath', 4), 112, 48, 'l', foot=False); fx('sk_release', C('049_fx_dragon_release', 6), 60, 110); fx('sk_armor', C('049_fx_ember_armor', 4), 50, 64)
    fx('sk_spike', C('050_fx_earth_spike', 5), 34, 48); fx('sk_quake', C('050_fx_earthquake', 4), 112, 28); q = [c[:int(c.shape[0] * .592)] for c in C('050_fx_volcano_descent', 6)]; fx('sk_volcano', q[:4] + q[5:], 84, 80, tone=.9); v = np.asarray(Image.open(os.path.join(OUT, 'sk_volcano.png'))).copy()
    for x in range(v.shape[1]): v[:(x // 3 * 7919) % 12, x] = 0
    save('sk_volcano', v, 84)  # without the painted ground and the frame on a filled sky; fx('sk_obsid', C('050_fx_obsidian_skin', 2), 46, 62); fx('sk_ash', C('050_fx_volcanic_ash', 4), 64, 32)
    q = C('050_fx_lava_pool', 4); a = [D.box(c) for c in q]; save('sk_pool', np.hstack([D.loop_x(reduce(c, 72, 12, .4), 64) for c in a]), 64)
    if OUT == GAME: mp = GAME + 'manifest.json'; m = json.load(open(mp, encoding='utf8')); m.update(man); json.dump(m, open(mp, 'w', encoding='utf8', newline='\n'), indent=1)
