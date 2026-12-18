"""REQ-DEV-001: burnt-forest parallax layers made from the CC0 forest layers (code-only edit).

- strips loose leaf specks (the dense canopy stays, read as charred leaves),
- recolours each layer with palette colours (smoke far away, charcoal near, ash ground with ember glints),
- keeps the layers seamless left/right (all work is done on a 3x wide wrap of the image).

usage: python3 assets/pipeline/burnt_forest.py OUT_DIR [--preview P.png]
"""
import argparse, os, sys
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pal import hex_rgb

R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'game')
MAPS = {
    'forest_back':   {(176, 112, 48): '#2a1a18', (201, 129, 57): '#4a2e22'},
    'forest_middle': {(68, 48, 37): '#1e1830'},
    'forest_front':  {(40, 40, 48): '#0d0a14', (115, 80, 52): '#4a2e22', (84, 67, 53): '#2a1a18', (103, 91, 75): '#5a1424'},
    'forest_lights': {(255, 246, 200): '#8e2230', (255, 237, 159): '#c63a34'},
}
LEAF_MAX = {'forest_middle': 60}  # connected specks smaller than this (px) are leaves


def wrap3(im):
    w = Image.new('RGBA', (im.width * 3, im.height))
    for i in range(3):
        w.paste(im, (i * im.width, 0))
    return w


def strip_specks(im, limit):
    W, H = im.size; px = im.load(); seen = bytearray(W * H)
    for y in range(H):
        for x in range(W):
            if seen[y * W + x] or not px[x, y][3]:
                continue
            comp, st = [], [(x, y)]; seen[y * W + x] = 1
            while st:
                cx, cy = st.pop(); comp.append((cx, cy))
                for dx in (-1, 0, 1):
                    for dy in (-1, 0, 1):
                        nx, ny = cx + dx, cy + dy
                        if 0 <= nx < W and 0 <= ny < H and not seen[ny * W + nx] and px[nx, ny][3]:
                            seen[ny * W + nx] = 1; st.append((nx, ny))
            if len(comp) < limit:
                for p in comp:
                    px[p] = (0, 0, 0, 0)


def ember_edges(im, col='#5a1424'):
    """Top edges of branches catch the glow: one palette colour on pixels with an empty pixel above."""
    px = im.load(); W, H = im.size; c = hex_rgb(col) + (255,)
    tops = [(x, y) for y in range(1, H) for x in range(W) if px[x, y][3] and not px[x, y - 1][3]]
    for p in tops:
        px[p] = c


def make(key):
    src = Image.open(os.path.join(R, key + '.png')).convert('RGBA')
    w = wrap3(src)
    if key in LEAF_MAX:
        strip_specks(w, LEAF_MAX[key])
    px = w.load(); m = {k: hex_rgb(v) for k, v in MAPS[key].items()}
    for y in range(w.height):
        for x in range(w.width):
            p = px[x, y]
            if p[3] > 127:
                px[x, y] = m.get(p[:3], p[:3]) + (255,)
            else:
                px[x, y] = (0, 0, 0, 0)
    if key == 'forest_middle':
        ember_edges(w)
    return w.crop((src.width, 0, src.width * 2, src.height))


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('out'); ap.add_argument('--preview'); a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    layers = {}
    for k in MAPS:
        im = make(k); name = k.replace('forest_', 'burnt_') + '.png'; im.save(os.path.join(a.out, name)); layers[k] = im
        print(name, im.size)
    if a.preview:
        W, H = 272 * 2, 160
        pv = Image.new('RGBA', (W, H), hex_rgb('#1a0606') + (255,))
        for k in ['forest_back', 'forest_lights', 'forest_middle', 'forest_front']:
            for i in range(2):
                pv.alpha_composite(layers[k], (i * 272, 0))
        pv.resize((W * 2, H * 2), Image.NEAREST).save(a.preview)


if __name__ == '__main__':
    main()
