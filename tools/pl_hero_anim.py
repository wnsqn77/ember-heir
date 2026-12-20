"""Hero sheets (64x64 cells, 30 frames) animated by hand from one PixelLab base frame.

PixelLab's text animation changed the character's look from frame to frame, so only the
still base images are used (assets/design/raw/pl_rian_v5.png, pl_kael_v1.png) and every
pose is built here by moving parts of that one picture: legs are redrawn from a one-leg
template with a shear (no rotation, so the pixel grid stays clean), the upper body bobs,
the staff moves for casts, the whole body shears for hurt/dash, and death ends with an
exact 90-degree turn.

usage: python3 tools/pl_hero_anim.py          -> assets/game/hero.png, hero_kael.png
Frame order follows heroFrame() in src/04_sprites.js (64-cell sheets run on 4 run frames).
"""
import os
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, 'assets', 'design', 'raw')
C = 64

CFG = {
    'hero': dict(base='pl_rian_v5.png', yl=52, foot=61, legx=(22, 41), tpl=(32, 39), back=27, front=31,
                 staff=44, arm=(28, 35), hipcut=44, glow=[(0xff, 0xe0, 0x70), (0xff, 0xa6, 0x30)]),
    'hero_kael': dict(base='pl_kael_v1.png', yl=51, foot=61, legx=(24, 40), tpl=(26, 38), back=24, front=27,
                      staff=38, arm=(26, 33), hipcut=44, glow=[(0xc8, 0xf0, 0xff), (0x5a, 0xb0, 0xff)]),
}


def dark(c, k=0.68):
    return (int(c[0] * k), int(c[1] * k), int(c[2] * k), c[3])


class Base:
    def __init__(self, cfg):
        self.cfg = cfg
        self.im = Image.open(os.path.join(RAW, cfg['base'])).convert('RGBA')
        self.px = self.im.load()
        # the base stands ~2px high in its cell: put the soles on row 61 for every hero
        x0, x1 = cfg['tpl']
        self.leg = [[self.px[x, y] for x in range(x0, x1)] for y in range(cfg['yl'], cfg['foot'] + 1)]
        up = self.im.copy(); p = up.load()
        for y in range(cfg['yl'], C):
            for x in range(*cfg['legx']):
                p[x, y] = (0, 0, 0, 0)
        self.upper = up


def put(dst, x, y, c):
    if c[3] < 128 or not (0 <= x < C and 0 <= y < C):
        return
    dst[x, y] = c


def draw_leg(dp, b, x, foot, lift=0, shade=False, top=None):
    """one leg from the template: top row at (x, top), foot shifted by `foot` px, raised by `lift`."""
    cfg = b.cfg; rows = b.leg; n = len(rows)
    top = cfg['yl'] if top is None else top
    for i, row in enumerate(rows):
        t = i / max(1, n - 1)
        off = round(foot * t)
        yy = top + i - round(lift * t)
        for j, c in enumerate(row):
            if c[3] < 128:
                continue
            put(dp, x + j + off, yy, dark(c) if shade else c)


def frame(b, legs, bob=0, shear=0.0, staff_dx=0, flare=0, lean=0, crouch=0, staff_dy=0):
    """legs = ((back_foot, back_lift), (front_foot, front_lift)); shear > 0 leans back, < 0 forward."""
    cfg = b.cfg
    out = Image.new('RGBA', (C, C), (0, 0, 0, 0)); dp = out.load()
    (bf, bl), (ff, fl) = legs
    yl = cfg['yl'] + crouch
    draw_leg(dp, b, cfg['back'], bf, bl, True, yl)
    up = b.upper.copy()
    if staff_dx or staff_dy:
        moved = Image.new('RGBA', (C, C), (0, 0, 0, 0))
        moved.paste(up.crop((cfg['staff'], 0, C, C)), (cfg['staff'] + staff_dx, staff_dy))
        q = up.load()
        for y in range(C):
            for x in range(cfg['staff'], C):
                q[x, y] = (0, 0, 0, 0)
        if staff_dx > 0:  # stretch the sleeve so the hand stays attached
            for y in range(*cfg['arm']):
                c = q[cfg['staff'] - 5, y]  # sleeve colour, not the glove
                if c[3] < 128:
                    continue
                for k in range(staff_dx):
                    q[cfg['staff'] + k, y] = c
        up.alpha_composite(moved)
    up_p = up.load()
    for y in range(C):
        # upper body: rows above the hip bob/crouch; everything shears around the soles
        for x in range(C):
            c = up_p[x, y]
            if c[3] < 128:
                continue
            top = y < cfg['hipcut'] or x >= cfg['staff']  # the staff moves in one piece
            dy = (bob + crouch) if top else crouch
            sx = round(shear * (cfg['foot'] - y)) * -1 + (lean if top else 0)
            put(dp, x + sx, y + dy, c)
            if bob < 0 and not top and y < cfg['hipcut'] - bob:  # close the seam when the chest rises
                put(dp, x + sx + lean, y + crouch + bob, c)
    draw_leg(dp, b, cfg['front'], ff, fl, False, yl)
    if flare:  # brighter glow on the staff tip: recolour its two brightest tones one step up
        g0, g1 = cfg['glow']
        for y in range(C):
            for x in range(C):
                c = dp[x, y]
                if c[3] and x >= cfg['staff'] and c[0] + c[1] + c[2] > 560 and y < 30:
                    dp[x, y] = g0 + (255,)
        if flare > 1:
            for y in range(C):
                for x in range(C):
                    c = dp[x, y]
                    if c[3] and x >= cfg['staff'] and y < 30 and c[:3] == g0:
                        for nx, ny in ((x, y - 1), (x - 1, y), (x + 1, y)):
                            if 0 <= nx < C and 0 <= ny < C and dp[nx, ny][3] == 0:
                                dp[nx, ny] = g1 + (255,)
    return out


def lying(img, step):
    """death: step 1 = half fall (strong shear back), step 2 = flat (exact 90-degree turn)."""
    if step == 1:
        out = Image.new('RGBA', (C, C), (0, 0, 0, 0)); dp = out.load(); sp = img.load()
        for y in range(C):
            for x in range(C):
                c = sp[x, y]
                if c[3] >= 128:
                    put(dp, x - round(0.55 * (61 - y)), 61 - round((61 - y) * 0.72), c)
        return out
    r = img.rotate(90, expand=False)  # head to the left (falls backward)
    bb = r.getbbox()
    out = Image.new('RGBA', (C, C), (0, 0, 0, 0))
    out.alpha_composite(r.crop(bb), (max(0, 32 - (bb[2] - bb[0]) // 2), 61 - (bb[3] - bb[1]) + 1))
    return out


def sheet(name):
    b = Base(CFG[name]); F = [None] * 30
    stand = ((0, 0), (0, 0))
    F[0] = frame(b, stand); F[1] = frame(b, stand, flare=0)
    F[2] = frame(b, stand, bob=1); F[3] = frame(b, stand, bob=1, flare=1)
    # 2026-12-21 user: "캐릭터 모션이 부자연스러움" -> 6-frame run with a long stride, knee lift, forward lean and a
    # two-pixel bob; casts swing the staff back-up, then thrust it forward-down; jumps tuck the legs.
    run = [((-8, 0), (8, 1)), ((-5, 2), (4, 0)), ((0, 5), (-2, 0)),
           ((8, 1), (-8, 0)), ((4, 0), (-5, 2)), ((-2, 0), (0, 5))]
    for i, lg in enumerate(run):
        F[4 + i] = frame(b, lg, bob=(0, -1, -2, 0, -1, -2)[i], lean=2, shear=-0.05)
    F[10] = frame(b, ((-3, 4), (4, 6)), bob=-2, shear=-0.03)          # rise: knees tucked
    F[11] = frame(b, ((-4, 1), (3, 2)), bob=0, shear=0.03)            # fall: legs reach down
    F[25] = frame(b, ((-1, 0), (2, 0)), staff_dx=-3, staff_dy=-3, lean=-1)            # windup: staff back and up
    F[12] = frame(b, ((-3, 0), (3, 0)), staff_dx=3, staff_dy=-1, flare=1, lean=2, shear=-0.04)   # release
    F[13] = frame(b, ((-4, 0), (4, 0)), staff_dx=4, staff_dy=1, flare=2, lean=3, shear=-0.06)    # follow-through
    F[14] = frame(b, ((-2, 0), (2, 0)), staff_dx=2, flare=1, lean=1)                  # settle
    F[15] = frame(b, ((-3, 0), (4, 0)), shear=0.14, bob=1)            # hurt
    F[16] = frame(b, ((0, 4), (0, 0)), bob=0)                         # climb (30-frame sheets)
    F[17] = frame(b, ((0, 0), (0, 4)), bob=1)
    F[18] = frame(b, ((-9, 0), (7, 3)), shear=-0.16, crouch=3, lean=2)   # dash / roll
    F[19] = frame(b, ((-4, 0), (4, 0)), staff_dx=2, staff_dy=-5, flare=2, bob=-2)  # ult: staff raised high
    F[20] = frame(b, ((-3, 0), (3, 0)), crouch=4)                     # launch (crouch)
    F[21] = frame(b, ((-1, 6), (3, 7)), bob=-2)                       # apex
    F[22] = frame(b, ((-5, 0), (4, 1)), bob=1)                        # fall2
    F[23] = frame(b, ((-4, 0), (4, 0)), crouch=3)                     # land
    F[24] = frame(b, stand, lean=-2)                                  # turn
    F[26] = frame(b, ((-1, 0), (2, 0)), shear=0.07)                   # hurt2
    F[27] = frame(b, ((-2, 0), (4, 0)), shear=0.18, crouch=2)
    F[28] = lying(F[0], 1)
    F[29] = lying(F[0], 2)
    out = Image.new('RGBA', (C * 30, C), (0, 0, 0, 0))
    for i, f in enumerate(F):
        out.alpha_composite(f, (i * C, 0))
    return out


if __name__ == '__main__':
    for n in CFG:
        p = os.path.join(ROOT, 'assets', 'game', n + '.png')
        sheet(n).save(p)
        print('wrote', p)
