# Gemini prop delivery (REQ-ART-030~032) -> small game props (drawn 2x in game).
# magenta key, drop small specks (watermark star), crop, BOX-reduce to fit the requested size, hard alpha.
# usage: python3 assets/pipeline/props_gemini.py
import os
from PIL import Image
from collections import deque

RAW = 'assets/design/raw/gemini/REQ-ART-%s_%s.png'
RAWF = 'assets/design/raw/gemini/FREE_%s_%s.png'  # free picks: req = date
OUT = 'assets/game/%s.png'
PROPS = {  # name: (req, target w, target h)
    'ti_coffin': ('030', 48, 24), 'ti_flower': ('030', 12, 12), 'ti_pillar': ('030', 16, 48), 'ti_mural': ('030', 40, 32),
    'jr_rock': ('031', 32, 20), 'jr_brazier': ('031', 20, 24), 'jr_badge': ('031', 12, 12),
    'prop_altar': ('021', 48, 48), 'prop_altar_lit': ('021', 48, 48), 'prop_beacon': ('021', 24, 40), 'prop_board': ('021', 40, 40),
    'prop_anvil': ('021', 32, 24), 'prop_inn_sign': ('021', 32, 32),
    # skill effect stills (REQ-ART-004/017), drawn by src/07y_gemfx.js
    'fx_s_fireball': ('004', 48, 32), 'fx_s_meteor': ('004', 64, 64), 'fx_s_meteor_boom': ('004', 128, 96),
    'fx_s_bomb': ('017', 16, 16), 'fx_s_dragonslash': ('017', 128, 96), 'fx_s_flameblade': ('017', 48, 48), 'fx_s_phoenix': ('017', 96, 64),
    'fx_s_pillar': ('017', 32, 96), 'fx_s_sunfall': ('017', 128, 128),
    # theme ground props (REQ-ART-010), scattered by src/08c_decor.js
    'prop_forest_fern': ('010', 16, 14), 'prop_forest_log': ('010', 28, 12), 'prop_forest_rock': ('010', 18, 12),
    'prop_mine_cart': ('010', 28, 22), 'prop_mine_pickaxe': ('010', 14, 16), 'prop_mine_support': ('010', 22, 40),
    'prop_plain_bush': ('010', 20, 14), 'prop_plain_fence': ('010', 30, 16), 'prop_plain_rock': ('010', 18, 12),
    'prop_snow_bush': ('010', 20, 14), 'prop_snow_rock': ('010', 18, 12), 'prop_snow_icicle': ('010', 12, 20),
    # free picks
    'fx_heal_burst': ('20261221', 24, 32),
    'prop_campfire_lit': ('20261221', 22, 22), 'prop_frozen_lantern': ('20261221', 16, 28), 'prop_frozen_shrine': ('20261221', 28, 36),
    'prop_rune_obelisk': ('20261220', 20, 44), 'prop_brazier_lit': ('20261220', 20, 26),
    'prop_chest_closed': ('20261221', 18, 14), 'prop_chest_open': ('20261221', 18, 17),
    'rb_beam_ice': ('032', 40, 16), 'rb_bell': ('032', 20, 22), 'rb_post': ('032', 36, 40), 'rb_well_ice': ('032', 28, 34),
}

def bg(c): return c[3] < 128 or (c[0] > 150 and c[2] > 150 and c[1] < 120 and abs(c[0] - c[2]) < 60)

def clean(im):
    W, H = im.size; p = im.load()
    for y in range(H):
        for x in range(W):
            if bg(p[x, y]): p[x, y] = (0, 0, 0, 0)
    seen = bytearray(W * H); keep = []; minsz = W * H * 0.0015
    for sy in range(H):
        for sx in range(W):
            if seen[sy * W + sx] or p[sx, sy][3] == 0: continue
            q = deque([(sx, sy)]); seen[sy * W + sx] = 1; pts = []
            while q:
                x, y = q.popleft(); pts.append((x, y))
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    nx, ny = x + dx, y + dy
                    if 0 <= nx < W and 0 <= ny < H and not seen[ny * W + nx] and p[nx, ny][3]: seen[ny * W + nx] = 1; q.append((nx, ny))
            if len(pts) < minsz:
                for x, y in pts: p[x, y] = (0, 0, 0, 0)
            else: keep.extend(pts)
    xs = [x for x, _ in keep]; ys = [y for _, y in keep]
    return im.crop((min(xs), min(ys), max(xs) + 1, max(ys) + 1))

def reduce(im, tw, th):
    s = min(tw / im.size[0], th / im.size[1])
    w, h = max(1, round(im.size[0] * s)), max(1, round(im.size[1] * s))
    r = im.convert('RGBa').resize((w, h), Image.BOX).convert('RGBA'); rp = r.load()
    for y in range(h):
        for x in range(w):
            c = rp[x, y]; rp[x, y] = (c[0], c[1], c[2], 255) if c[3] >= 110 else (0, 0, 0, 0)
    return r

import sys
if __name__ == '__main__':
    only = sys.argv[1:]
    for name, (req, tw, th) in PROPS.items():
        if only and name not in only: continue
        src = (RAWF if len(req) == 8 else RAW) % (req, name)
        if not os.path.exists(src): print('missing', src); continue
        out = reduce(clean(Image.open(src).convert('RGBA')), tw, th)
        out.save(OUT % name); print(name, out.size)
