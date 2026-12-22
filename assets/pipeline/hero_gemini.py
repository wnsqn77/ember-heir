# REQ-ART-026/027/028/029 (Gemini motion strips) -> the game's 30-frame 64x64 hero sheets (hero.png / hero_kael.png).
# usage (repo root): python3 assets/pipeline/hero_gemini.py [outdir]   (default outdir assets/game)
# Steps per strip: magenta -> transparent, small specks and the bottom-right watermark star dropped (connected
# components below a size), components grouped into N equal-width cells by centre, one scale per strip chosen so the
# face (skin) is as tall as in the idle strip (strips come at different resolutions), premultiplied box reduce,
# alpha threshold. Each frame is placed with its face at a fixed x and its lowest pixel 2 px above the cell bottom.
# Frame order (src/04_sprites.js heroFrame): 0-3 idle, 4-9 run, 10 rise, 11 fall, 12-14 cast, 15 hurt, 16-17 climb,
# 18 dash, 19 ult, 20 launch, 21 apex, 22 fall2, 23 land, 24 turn, 25 windup, 26-27 hurt2, 28-29 death.
import sys
from PIL import Image
from collections import deque
RAW = 'assets/design/raw/gemini/REQ-ART-%s_hero_%s_%s.png'
OUT = sys.argv[1] if len(sys.argv) > 1 else 'assets/game'
STRIPS = {'idle': ('026', 4), 'run': ('026', 6), 'cast': ('026', 4), 'jump': ('026', 3), 'dash': ('026', 2), 'hurt': ('026', 2), 'ult': ('026', 2), 'extra': ('028', 5)}
CELL, FACE_X, BODY_H = 64, 33, 52

def bg(c): return c[3] < 128 or (c[0] > 150 and c[2] > 150 and c[1] < 120 and abs(c[0] - c[2]) < 60)
def skin(c): return c[3] > 0 and c[0] > 200 and 150 < c[1] < 225 and 110 < c[2] < 200 and c[0] - c[2] > 30

def load(who, name):
    req, n = STRIPS[name]
    if who == 'kael' and req == '026': req = '027'
    im = Image.open(RAW % (req, who, name)).convert('RGBA'); W, H = im.size; p = im.load()
    for y in range(H):
        for x in range(W):
            if bg(p[x, y]): p[x, y] = (0, 0, 0, 0)
    # connected components; drop small ones (watermark star, stray sparks)
    seen = bytearray(W * H); comps = []
    for sy in range(H):
        for sx in range(W):
            i = sy * W + sx
            if seen[i] or p[sx, sy][3] == 0: continue
            q = deque([(sx, sy)]); seen[i] = 1; pts = []
            while q:
                x, y = q.popleft(); pts.append((x, y))
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    nx, ny = x + dx, y + dy
                    if 0 <= nx < W and 0 <= ny < H and not seen[ny * W + nx] and p[nx, ny][3]: seen[ny * W + nx] = 1; q.append((nx, ny))
            comps.append(pts)
    minsz = W * H * 0.0015
    cells = [[] for _ in range(n)]
    for pts in comps:
        if len(pts) < minsz:
            for x, y in pts: p[x, y] = (0, 0, 0, 0)
            continue
        cx = sum(x for x, _ in pts) / len(pts); cells[min(n - 1, int(cx / (W / n)))].extend(pts)
    frames = []
    for pts in cells:
        xs = [x for x, _ in pts]; ys = [y for _, y in pts]
        box = (min(xs), min(ys), max(xs) + 1, max(ys) + 1)
        fr = Image.new('RGBA', (box[2] - box[0], box[3] - box[1]), (0, 0, 0, 0)); fp = fr.load()
        for x, y in pts: fp[x - box[0], y - box[1]] = p[x, y]
        # face: the topmost skin cluster (rows within 12% of the figure height under the first skin row)
        sk = [(x - box[0], y - box[1]) for x, y in pts if skin(p[x, y])]
        face = None
        if sk:
            top = min(y for _, y in sk); fs = [q for q in sk if q[1] <= top + 0.12 * fr.size[1]]
            face = (sum(x for x, _ in fs) / len(fs), top, max(y for _, y in fs) - top + 1)
        frames.append((fr, face))
    return frames

def reduce(fr, s):
    w, h = max(1, round(fr.size[0] * s)), max(1, round(fr.size[1] * s))
    r = fr.convert('RGBa').resize((w, h), Image.BOX).convert('RGBA'); rp = r.load()
    for y in range(h):
        for x in range(w):
            c = rp[x, y]; rp[x, y] = (c[0], c[1], c[2], 255) if c[3] >= 110 else (0, 0, 0, 0)
    return r

def build(who, ratio=None):
    S = {k: load(who, k) for k in STRIPS}
    # scale: idle figure height -> BODY_H; every other strip matched on face height
    idle_h = sorted(f.size[1] for f, _ in S['idle'])[len(S['idle']) // 2]
    s_idle = BODY_H / idle_h
    face_h = sorted(fc[2] for _, fc in S['idle'] if fc)[len(S['idle']) // 2] * s_idle
    def scale(k):
        if k == 'idle': return s_idle
        fh = [fc[2] for _, fc in S[k] if fc]
        return face_h / sorted(fh)[len(fh) // 2] if fh else s_idle
    sc = {k: scale(k) for k in S}
    # strips delivered at the same image size were drawn at the same resolution: share one scale (mean)
    size = {k: Image.open(RAW % (('027' if who == 'kael' and STRIPS[k][0] == '026' else STRIPS[k][0]), who, k)).size for k in S}
    # (2026-12-21 v3/v2 delivery: every strip is 1344x756 but drawn at its own scale, so the shared-size rule is off then)
    for k in (S if len(set(size.values())) > 1 else []):
        grp = [sc[j] for j in S if size[j] == size[k] and j != 'idle']
        if k != 'idle' and grp: sc[k] = sum(grp) / len(grp)
    # Kael's pale face is hard to find: with ratio (Rian's strip scale / idle scale, same artist and layout) use those
    if ratio: sc = {k: s_idle * ratio[k] for k in S}
    order = [('idle', 0), ('idle', 1), ('idle', 2), ('idle', 3)] + [('run', i) for i in range(6)] + [
        ('jump', 0), ('jump', 2), ('cast', 1), ('cast', 2), ('cast', 3), ('hurt', 0), ('idle', 0), ('idle', 2),
        ('dash', 0), ('ult', 1), ('jump', 0), ('jump', 1), ('jump', 2), ('extra', 0), ('extra', 2), ('cast', 0),
        ('hurt', 1), ('hurt', 0), ('extra', 0), ('dash', 1)]
    sheet = Image.new('RGBA', (CELL * len(order), CELL), (0, 0, 0, 0)); faces = []
    for i, (k, j) in enumerate(order):
        fr, face = S[k][j]; s = sc[k]; r = reduce(fr, s)
        fx = face[0] * s if face else r.size[0] / 2
        ox = round(FACE_X - fx); oy = CELL - 2 - r.size[1]
        if oy < 0: r = r.crop((0, -oy, r.size[0], r.size[1])); oy = 0
        sheet.alpha_composite(r, (i * CELL + max(0, ox), oy), (max(0, -ox), 0))
        faces.append([round(ox + fx), round(oy + (face[1] + face[2] / 2) * s) if face else 18])
    return sheet, faces, sc

if __name__ == '__main__':
    ratio = None
    for who, fn in (('lian', 'hero.png'), ('kael', 'hero_kael.png')):
        sheet, faces, sc = build(who, ratio)
        ratio = {k: v / sc['idle'] for k, v in sc.items()}
        sheet.save(OUT + '/' + fn)
        print(fn, {k: round(v, 4) for k, v in sc.items()})
        print('FACE', who, faces)
