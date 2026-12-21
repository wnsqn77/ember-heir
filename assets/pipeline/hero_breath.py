# REQ-ART-029 Rian "breath" pose (2 cells) -> frames 36-37 of hero.png, without touching frames 0-29.
# Frames 30-35 are kept for the climb/hang strip that heroFrame reads from 36-frame sheets; until it is drawn they
# repeat the old climb cells (16, 17; hang = 16), so climbing looks exactly as before. hero_kael.png gets the same layout with
# its idle cells in 36-37 (Kael's breath is on hold with part 2).
# usage (repo root): python3 assets/pipeline/hero_breath.py
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import hero_gemini as H
from PIL import Image

C = H.CELL
def cell(sheet, i): return sheet.crop((i * C, 0, i * C + C, C))
def grow(fn, extra):
    sh = Image.open(fn).convert('RGBA'); base = [cell(sh, i) for i in range(30)]
    cells = base + [base[16], base[17], base[16], base[17], base[16], base[16]] + extra(base)
    out = Image.new('RGBA', (C * len(cells), C))
    for i, c in enumerate(cells): out.alpha_composite(c, (i * C, 0))
    out.save(fn); return len(cells)

H.STRIPS['breath'] = ('029', 2)
idle = H.load('lian', 'idle'); br = H.load('lian', 'breath')
mid = lambda L, i: sorted(v[i] for v in L if v is not None)[len(L) // 2]
s_idle = H.BODY_H / sorted(f.size[1] for f, _ in idle)[len(idle) // 2]
face_h = mid([fc for _, fc in idle], 2) * s_idle
s = face_h / mid([fc for _, fc in br], 2)
def lian_extra(base):
    out = []
    for fr, face in br:
        r = H.reduce(fr, s); fx = face[0] * s if face else r.size[0] / 2
        ox = round(H.FACE_X - fx); oy = C - 2 - r.size[1]; c = Image.new('RGBA', (C, C))
        if oy < 0: r = r.crop((0, -oy, r.size[0], r.size[1])); oy = 0
        c.alpha_composite(r, (max(0, ox), oy), (max(0, -ox), 0)); out.append(c)
    return out
print('hero.png', grow('assets/game/hero.png', lian_extra), 'scale', round(s, 4))
print('hero_kael.png', grow('assets/game/hero_kael.png', lambda b: [b[0], b[2]]))
