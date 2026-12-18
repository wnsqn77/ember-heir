"""Draws the fire-mage hero sprite sheet (original art, CC0) in a Gothicvania-like style.
Output: assets/game/hero.png  — cells of 48x48, one row, frame order in FRAMES."""
import math, sys, os
from PIL import Image

CW, CH = 48, 48
OUT = os.path.join(os.path.dirname(__file__), '..', 'assets', 'game', 'hero.png')

C = {  # key palette (recoloured per class in game); 'ol' = palette/UI ink, one outline colour for every character
    'ol': (13, 10, 20), 'hat0': (30, 24, 48), 'hat1': (52, 42, 72), 'hat2': (78, 66, 100),
    'band': (216, 160, 64), 'band2': (250, 214, 120),
    'sk0': (170, 108, 82), 'sk1': (232, 184, 144), 'hair0': (60, 28, 30), 'hair1': (104, 44, 36),
    'rb0': (42, 26, 24), 'rb1': (90, 20, 36), 'rb2': (142, 34, 48), 'tr0': (176, 120, 48), 'tr1': (232, 190, 96),
    'cp0': (128, 28, 40), 'cp1': (198, 58, 52), 'cp2': (239, 106, 58),
    'pn0': (36, 28, 40), 'pn1': (60, 46, 60), 'bt0': (40, 26, 26), 'bt1': (78, 50, 40),
    'st0': (78, 46, 30), 'st1': (130, 84, 50), 'gm0': (240, 120, 40), 'gm1': (255, 220, 120), 'gm2': (255, 255, 220),
    'eye': (30, 20, 30),
}

class Cell:
    def __init__(s): s.px = {}
    def put(s, x, y, c):
        x, y = int(round(x)), int(round(y))
        if 0 <= x < CW and 0 <= y < CH: s.px[(x, y)] = C[c] if isinstance(c, str) else c
    def rect(s, x, y, w, h, c):
        for yy in range(int(y), int(y + h)):
            for xx in range(int(x), int(x + w)): s.put(xx, yy, c)
    def poly(s, pts, c):
        ys = [p[1] for p in pts]; mask = set()
        for y in range(int(min(ys)), int(max(ys)) + 1):
            xs = []
            for i in range(len(pts)):
                (x1, y1), (x2, y2) = pts[i], pts[(i + 1) % len(pts)]
                if (y1 <= y + .5 < y2) or (y2 <= y + .5 < y1):
                    xs.append(x1 + (y + .5 - y1) * (x2 - x1) / (y2 - y1))
            xs.sort()
            for i in range(0, len(xs) - 1, 2):
                for x in range(int(math.floor(xs[i] + .5)), int(math.floor(xs[i + 1] + .5))):
                    mask.add((x, y))
        for p in mask: s.put(p[0], p[1], c)
        return mask
    def line(s, x1, y1, x2, y2, c, t=1):
        n = int(max(abs(x2 - x1), abs(y2 - y1)) * 2) + 1
        for i in range(n + 1):
            x = x1 + (x2 - x1) * i / n; y = y1 + (y2 - y1) * i / n
            for dx in range(t):
                for dy in range(t): s.put(x - t // 2 + dx, y - t // 2 + dy, c)
    def shade(s, mask, dark, mid, light, lightdir=1):
        """mask: set of pixels of one part; light on the front edge, dark on back + bottom."""
        for (x, y) in mask:
            c = mid
            if (x - lightdir, y) not in mask or (x, y + 1) not in mask and (x, y + 2) not in mask: c = dark
            elif (x + lightdir, y) not in mask or (x, y - 1) not in mask: c = light
            s.put(x, y, c)
    def outline(s):
        add = {}
        for (x, y) in list(s.px):
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                q = (x + dx, y + dy)
                if q not in s.px and 0 <= q[0] < CW and 0 <= q[1] < CH: add[q] = C['ol']
        s.px.update(add)
    def img(s):
        im = Image.new('RGBA', (CW, CH), (0, 0, 0, 0))
        for (x, y), c in s.px.items(): im.putpixel((x, y), c + (255,))
        return im

def mask_poly(pts):
    c = Cell(); return c.poly(pts, 'ol')

def figure(p):
    """p: dict of pose params. Character faces right; feet baseline y=46; centre x=23.
    v2 design: dark fitted coat with split tails, long ember scarf that streams behind (the motion read),
    bigger face, short curled hat with a live ember at the tip, staff with a crook gem."""
    s = Cell()
    bob = p.get('bob', 0); lean = p.get('lean', 0); cx = 23 + lean * 0.5
    hip = 33 + bob; sh = 21 + bob
    cape, ph = p.get('cape', 0), p.get('hair', 0)
    # ---- scarf tails (behind everything): long ribbons whose stream/droop follows 'cape', wave phase follows 'hair'
    ax, ay = cx - 1 + lean, sh + 1
    def ribbon(L, off, thick, cols, lift):
        pts = []
        stream = 0.45 + cape * 0.13; droop = max(0.12, 0.95 - cape * 0.1) - lift * 0.08
        for i in range(L):
            w = math.sin(ph * 0.9 + i * 0.55 + off) * (0.4 + cape * 0.09) * min(1, i / 4)
            pts.append((ax - 1 - i * stream, ay + off * 0.8 + i * droop + w))
        for i, (a, b) in enumerate(zip(pts, pts[1:])):
            t = thick if i < L * 0.45 else max(1, thick - 1) if i < L * 0.8 else 1
            s.line(a[0], a[1], b[0], b[1], cols[1], t)
        for a in pts[1:int(L * 0.7)]: s.put(a[0], a[1] - (thick // 2), cols[2])   # lit top edge
        return pts
    L = int(9 + cape * 0.9)
    ribbon(max(5, L - 3), 1.6, 2, ('cp0', 'cp0', 'cp1'), p.get('hairlift', 0))      # under-tail (darker)
    ribbon(L, 0, 3, ('cp0', 'cp1', 'cp2'), p.get('hairlift', 0))                   # main tail
    # ---- staff (back hand), taller than the hat line
    sx = cx - 6 + lean + p.get('staffdx', 0); stop = 5 + bob + p.get('staffdy', 0)
    if p.get('staff', True):
        tl = p.get('stafftilt', 0)
        s.line(sx, stop + 4, sx - tl, stop + 36, 'st0', 1)
        s.line(sx + 1, stop + 4, sx + 1 - tl, stop + 35, 'st1', 1)
        s.rect(sx - 1, stop + 3, 4, 2, 'tr0'); s.put(sx + 2, stop + 3, 'tr1')        # gold collar
        s.line(sx + 2, stop + 2, sx + 3, stop - 1, 'st0', 1); s.put(sx + 2, stop - 2, 'st0')  # hooked crook
        s.rect(sx - 1, stop - 1, 3, 3, 'gm0'); s.put(sx - 1, stop - 1, 'gm2'); s.put(sx, stop, 'gm1')
    # ---- legs (pants + tall boots)
    for side, (fx, fy, kx) in ((0, p['legB']), (1, p['legF'])):
        hx = cx + (-1 if side == 0 else 2) + lean * .3
        knee = (hx + kx, hip + 6 + min(0, fy) * .5)
        foot = (hx + fx, 45 + fy)
        pc = 'pn0' if side == 0 else 'pn1'
        s.line(hx, hip, knee[0], knee[1], pc, 3)
        s.line(knee[0], knee[1], foot[0], foot[1] - 2, pc, 3)
        bt, bh = ('bt0', 'bt0') if side == 0 else ('bt0', 'bt1')
        mx, my = (knee[0] + foot[0]) / 2, (knee[1] + foot[1]) / 2
        s.line(mx, my, foot[0], foot[1] - 2, bt, 3)                                   # boot shaft from mid-shin
        s.rect(foot[0] - 1, foot[1] - 2, 4, 2, bt); s.put(foot[0] + 2, foot[1] - 1, bt)
        if side == 1: s.line(mx + 1, my, foot[0] + 1, foot[1] - 3, bh, 1)
        s.put(mx, my, 'tr0')                                                          # gold boot cuff
    # ---- coat tails: back tail streams with cape, front tail swings with flare
    fl = p.get('flare', 0)
    back = mask_poly([(cx - 4 + lean * .5, hip - 3), (cx + 0, hip - 3), (cx - 1, hip + 6 + bob * .3), (cx - 6 - cape * .45, hip + 8 - cape * .25), (cx - 6 - cape * .2, hip + 2)])
    s.shade(back, 'rb0', 'rb0', 'rb1')
    front = mask_poly([(cx + 0, hip - 3), (cx + 5 + lean * .5, hip - 3), (cx + 6 + fl, hip + 6 + bob * .3), (cx + 1 + fl * .4, hip + 7 + bob * .3)])
    s.shade(front, 'rb0', 'rb1', 'rb2')
    for (x, y) in front:
        if (x, y + 1) not in front: s.put(x, y, 'tr0')                               # gold hem
    # ---- torso: fitted coat, lapel line, belt with buckle
    torso = mask_poly([(cx - 4 + lean, sh), (cx + 4 + lean, sh), (cx + 5 + lean * .5, hip - 2), (cx - 4 + lean * .5, hip - 2)])
    s.shade(torso, 'rb0', 'rb1', 'rb2')
    for y in range(int(sh + 1), int(hip - 3)):
        s.put(cx + 2 + lean * (1 - (y - sh) / 12) * .8, y, 'tr1' if y < sh + 4 else 'tr0')
    s.rect(cx - 4 + lean * .5, hip - 4, 10, 2, 'pn1'); s.rect(cx + 1 + lean * .5, hip - 4, 2, 2, 'band'); s.put(cx + 1 + lean * .5, hip - 4, 'band2')
    # ---- back arm (to staff)
    bax, bay = cx - 3 + lean, sh + 2
    s.line(bax, bay, sx + 1, stop + 17 if p.get('staff', True) else bay + 9, 'rb0', 2)
    if p.get('staff', True): s.rect(sx, stop + 16, 3, 2, 'sk0')
    # ---- scarf wrap around the neck (over the torso)
    s.rect(cx - 4 + lean, sh - 1, 9, 3, 'cp1'); s.rect(cx - 3 + lean, sh - 1, 7, 1, 'cp2'); s.put(cx - 4 + lean, sh + 1, 'cp0'); s.put(cx + 4 + lean, sh + 1, 'cp0')
    # ---- head: 8x8, fringe, side lock, eye with a catch-light
    hx, hy = cx + 1 + lean, sh - 9
    head = mask_poly([(hx - 3, hy), (hx + 5, hy), (hx + 5, hy + 8), (hx - 3, hy + 8)])
    for (x, y) in head: s.put(x, y, 'sk0' if (x <= hx - 2 or y >= hy + 7) else 'sk1')
    s.rect(hx - 4, hy, 4, 8, 'hair0'); s.rect(hx - 3, hy, 8, 2, 'hair1'); s.put(hx + 4, hy + 2, 'hair1'); s.put(hx + 3, hy + 2, 'hair0')
    s.rect(hx - 5, hy + 2, 2, 6, 'hair0'); s.put(hx - 5, hy + 8, 'hair0')
    s.put(hx - 1, hy + 2, 'hair1'); s.rect(hx - 1, hy + 3, 1, 4, 'hair0')                       # side lock framing the face
    s.rect(hx + 2, hy + 3, 2, 3, 'eye'); s.put(hx + 3, hy + 3, 'gm2')                             # eye + catch-light
    s.put(hx + 5, hy + 5, 'sk1'); s.put(hx + 3, hy + 7, 'sk0')
    # ---- hat: short brim, cone curling back, ember at the tip (flickers with 'hattip')
    tip = p.get('hattip', 0)
    s.rect(hx - 6, hy - 1, 13, 2, 'hat1'); s.rect(hx - 6, hy, 13, 1, 'hat0'); s.put(hx + 6, hy - 1, 'hat2'); s.put(hx + 7, hy, 'hat0')
    cone = mask_poly([(hx - 4, hy - 1), (hx + 5, hy - 1), (hx + 2, hy - 6), (hx - 2 - tip * .6, hy - 9), (hx - 6 - tip, hy - 8), (hx - 2, hy - 5)])
    s.shade(cone, 'hat0', 'hat1', 'hat2')
    s.rect(hx - 4, hy - 3, 9, 2, 'band'); s.put(hx + 3, hy - 3, 'band2')
    ex, ey = hx - 7 - tip, hy - 9
    s.put(ex, ey, 'gm0'); s.put(ex, ey - 1, 'gm1' if tip % 2 else 'gm0'); s.put(ex + 1, ey - 1, 'gm1'); s.put(ex, ey - 2 - (tip > 1), 'gm0')
    # ---- front arm
    arm = p.get('arm', 'down')
    fx0, fy0 = cx + 2 + lean, sh + 2
    if arm == 'down': hand = (fx0 + 2, fy0 + 9)
    elif arm == 'swing': hand = (fx0 + p.get('armdx', 2), fy0 + 8)
    elif arm == 'cast': hand = (fx0 + 9, fy0 + 2)
    elif arm == 'raise': hand = (fx0 + 6, fy0 - 6)
    elif arm == 'up': hand = (fx0 + 1, fy0 - 9)
    else: hand = (fx0 + 4, fy0 + 7)
    s.line(fx0, fy0, hand[0], hand[1], 'rb1', 3)
    s.line(fx0 + 1, fy0, hand[0] + 1, hand[1], 'rb2', 1)
    s.rect(hand[0] - 1, hand[1] - 1, 2, 2, 'tr0')                                       # gold cuff
    s.rect(hand[0], hand[1] - 1, 2, 2, 'sk1')
    if p.get('flame'):
        r = p['flame']; fxx, fyy = hand[0] + 3, hand[1] - 1
        for dy in range(-r, r + 1):
            for dx in range(-r, r + 1):
                d = math.hypot(dx, dy * 1.2)
                if d <= r: s.put(fxx + dx, fyy + dy - (1 if dy < 0 else 0), 'gm2' if d < r * .4 else 'gm1' if d < r * .75 else 'gm0')
        s.put(fxx, fyy - r - 1, 'gm0'); s.put(fxx - 1, fyy - r - 2, 'gm0')
    s.outline()
    return s.img()

def frames():
    F = []
    # 0-3 idle (breathing: bob on 2 of 4, hair/sash/cape sway on a slower phase)
    for i in range(4):
        F.append(('idle', dict(bob=[0, 0, 1, 1][i], legB=(-2, 0, -1), legF=(3, 0, 1), cape=[0, 1, 2, 1][i], arm='down', hattip=[0, 0, 1, 1][i], hair=[0, 1, 2, 1][i], sash=[0, 1, 1, 0][i])))
    # 4-9 run
    run = [((-7, -1, -4), (7, 0, 4), 0), ((-4, -3, -5), (5, 0, 3), -1), ((0, -5, -3), (1, 0, 1), -1),
           ((7, 0, 4), (-7, -1, -4), 0), ((5, 0, 3), (-4, -3, -5), -1), ((1, 0, 1), (0, -5, -3), -1)]
    for i, (lb, lf, b) in enumerate(run):
        F.append(('run', dict(bob=b, lean=2, legB=lb, legF=lf, cape=5 + (i % 3), flare=-2, arm='swing', armdx=[5, 3, 0, -2, 0, 3][i], hattip=2, stafftilt=3, hair=4 + (i % 3), hairlift=2 + (i % 2), sash=3 + (i % 2))))
    F.append(('jump', dict(bob=-1, lean=1, legB=(-4, -6, -2), legF=(4, -4, 4), cape=6, flare=1, arm='raise', hattip=3, hair=3, hairlift=-2, sash=2)))   # 10 rise
    F.append(('fall', dict(bob=0, lean=0, legB=(-3, -2, -1), legF=(4, -3, 2), cape=3, flare=2, arm='raise', hattip=-1, staffdy=-2, hair=1, hairlift=4, sash=-1)))  # 11 fall
    for i in range(3):  # 12-14 cast: release, hold, follow-through
        F.append(('cast', dict(bob=0, lean=1 + i, legB=(-5, 0, -2), legF=(5, 0, 2), cape=2 + i, arm='cast', flame=[2, 3, 2][i], hattip=1, hair=2 + i, sash=1 + i)))
    F.append(('hurt', dict(bob=1, lean=-3, legB=(-4, 0, -2), legF=(2, 0, 1), cape=1, arm='raise', hattip=-2, hair=-2, hairlift=3, sash=-2)))  # 15
    for i in range(2):
        F.append(('climb', dict(bob=0, legB=(-1, -3 * i, 0), legF=(2, -3 * (1 - i), 0), cape=0, arm='up', staff=False, hair=i)))
    F.append(('dash', dict(bob=1, lean=4, legB=(-8, 0, -4), legF=(7, -1, 4), cape=9, flare=-3, arm='swing', armdx=-3, hattip=4, stafftilt=5, hair=6, hairlift=3, sash=5)))  # 18
    F.append(('ult', dict(bob=-1, legB=(-4, 0, -1), legF=(4, 0, 1), cape=3, arm='up', flame=3, hattip=1, hair=2, hairlift=2, sash=2)))  # 19
    # ---- added frames (indices stay stable for the ones above)
    F.append(('launch', dict(bob=2, lean=1, legB=(-3, 0, -2), legF=(4, 0, 3), cape=1, flare=1, arm='down', hattip=-1, hair=0, hairlift=-1, sash=0)))  # 20 jump anticipation / landing crouch
    F.append(('apex', dict(bob=-1, lean=0, legB=(-3, -4, -1), legF=(3, -5, 3), cape=4, flare=2, arm='raise', hattip=1, hair=2, hairlift=1, sash=1)))  # 21
    F.append(('fall2', dict(bob=0, lean=0, legB=(-2, -1, -1), legF=(4, -2, 2), cape=5, flare=3, arm='raise', hattip=-2, staffdy=-2, hair=2, hairlift=5, sash=-2)))  # 22
    F.append(('land', dict(bob=3, lean=1, legB=(-5, 0, -3), legF=(5, 0, 3), cape=0, flare=3, arm='down', hattip=-2, hair=-1, hairlift=-2, sash=-1)))  # 23
    F.append(('turn', dict(bob=1, lean=-2, legB=(-1, 0, 0), legF=(2, 0, 1), cape=-2, arm='down', hattip=-1, hair=-3, sash=-2)))  # 24 brake before facing the other way
    F.append(('windup', dict(bob=1, lean=-2, legB=(-5, 0, -2), legF=(4, 0, 2), cape=1, arm='raise', flame=1, hattip=-1, hair=-1, sash=-1)))  # 25 cast anticipation
    F.append(('hurt2', dict(bob=2, lean=-2, legB=(-3, 0, -2), legF=(3, 0, 1), cape=2, arm='down', hattip=-1, hair=-1, hairlift=1, sash=-1)))  # 26 recover
    F.append(('dead0', dict(bob=5, lean=-1, legB=(-5, 0, -4), legF=(3, 0, 4), cape=1, arm='down', hattip=-2, hair=-1, sash=-1)))  # 27 knees give
    F.append(('dead1', 'rot', 26))   # 28 tipping over (rotated hurt2)
    F.append(('dead2', 'rot', 90))   # 29 lying
    return F

def render(fr):
    imgs = []
    for n, *rest in fr:
        if rest[0] == 'rot':
            base = figure(dict(bob=3, lean=-2, legB=(-3, 0, -2), legF=(3, 0, 1), cape=2, arm='down', hattip=-1, staff=False))
            ang = rest[1]
            big = Image.new('RGBA', (96, 96), (0, 0, 0, 0)); big.alpha_composite(base, (24, 24))
            im = big.rotate(ang, resample=Image.NEAREST, center=(48, 70))
            bb = im.getbbox(); im = im.crop(bb)
            im2 = Image.new('RGBA', (CW, CH), (0, 0, 0, 0)); im2.alpha_composite(im, (max(0, min(CW - im.width, 24 - im.width // 2 - (4 if ang == 90 else 0))), CH - 1 - im.height)); im = im2
            imgs.append(im)
        else: imgs.append(figure(rest[0]))
    return imgs

if __name__ == '__main__':
    fr = frames(); ims = render(fr)
    sheet = Image.new('RGBA', (CW * len(fr), CH), (0, 0, 0, 0))
    for i, im in enumerate(ims): sheet.alpha_composite(im, (i * CW, 0))
    os.makedirs(os.path.dirname(OUT), exist_ok=True); sheet.save(OUT)
    names = {}
    for i, (n, *_) in enumerate(fr): names.setdefault(n, []).append(i)
    print({k: (v[0], len(v)) for k, v in names.items()})
    if len(sys.argv) > 1:
        bg = Image.new('RGBA', sheet.size, (60, 70, 90, 255)); bg.alpha_composite(sheet)
        bg.resize((sheet.width * 4, sheet.height * 4), Image.NEAREST).save(sys.argv[1])
