"""Draws the fire-mage hero sprite sheet (original art, CC0) in a Gothicvania-like style.
Output: assets/game/hero.png  — cells of 48x48, one row, frame order in FRAMES."""
import math, sys, os
from PIL import Image

CW, CH = 48, 48
OUT = os.path.join(os.path.dirname(__file__), '..', 'assets', 'game', 'hero.png')

C = {  # key palette (recoloured per class in game); 'ol' = palette/UI ink, one outline colour for every character
    'ol': (13, 10, 20), 'hat0': (58, 20, 34), 'hat1': (110, 32, 44), 'hat2': (160, 54, 52),
    'band': (216, 160, 64), 'band2': (250, 214, 120),
    'sk0': (170, 108, 82), 'sk1': (232, 184, 144), 'hair0': (60, 28, 30), 'hair1': (104, 44, 36),
    'rb0': (84, 24, 34), 'rb1': (138, 40, 44), 'rb2': (186, 70, 58), 'tr0': (176, 120, 48), 'tr1': (232, 190, 96),
    'cp0': (34, 22, 44), 'cp1': (58, 36, 70), 'cp2': (84, 54, 96),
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
    """p: dict of pose params. Character faces right; feet baseline y=46; centre x=24."""
    s = Cell()
    bob = p.get('bob', 0); cx = 23 + p.get('lean', 0) * 0.5
    hip = 33 + bob; sh = 21 + bob
    lean = p.get('lean', 0)
    # ---- cape (behind everything)
    fl = p.get('cape', 0)
    cape = mask_poly([(cx - 3 + lean, sh), (cx + 2 + lean, sh), (cx - 1, 41 + bob * .5), (cx - 8 - fl, 43 - fl * .4), (cx - 7 - fl * .6, 34)])
    s.shade(cape, 'cp0', 'cp1', 'cp2', -1)
    # ---- hair tail (behind the head): sways on idle, streams back on run/jump
    hs, hl = p.get('hair', 0), p.get('hairlift', 0)
    hx0, hy0 = cx + 1 + lean - 4, sh - 6
    pts = [(hx0, hy0), (hx0 - 2 - hs * .4, hy0 + 3 - hl * .3), (hx0 - 3 - hs * .8, hy0 + 6 - hl * .7), (hx0 - 3 - hs * 1.2, hy0 + 8 - hl)]
    for (a, b) in zip(pts, pts[1:]): s.line(a[0], a[1], b[0], b[1], 'hair0', 2)
    s.line(pts[0][0] + 1, pts[0][1], pts[2][0] + 1, pts[2][1], 'hair1', 1)
    # ---- staff (back hand)
    sx = cx - 6 + lean + p.get('staffdx', 0); stop = 7 + bob + p.get('staffdy', 0)
    if p.get('staff', True):
        s.line(sx, stop + 4, sx - p.get('stafftilt', 0), stop + 34, 'st0', 1)
        s.line(sx + 1, stop + 4, sx + 1 - p.get('stafftilt', 0), stop + 33, 'st1', 1)
        # crook + ember gem
        s.rect(sx - 1, stop + 1, 4, 4, 'st0'); s.rect(sx, stop + 1, 2, 3, 'gm0'); s.put(sx, stop + 1, 'gm1'); s.put(sx + 1, stop + 2, 'gm2')
    # ---- legs
    for side, (fx, fy, kx) in ((0, p['legB']), (1, p['legF'])):
        hx = cx + (-1 if side == 0 else 2) + lean * .3
        knee = (hx + kx, hip + 6 + min(0, fy) * .5)
        foot = (hx + fx, 45 + fy)
        col0, col1 = ('pn0', 'pn0') if side == 0 else ('pn0', 'pn1')
        s.line(hx, hip, knee[0], knee[1], col1, 3)
        s.line(knee[0], knee[1], foot[0], foot[1] - 2, col1, 3)
        bt = 'bt0' if side == 0 else 'bt1'
        s.rect(foot[0] - 1, foot[1] - 3, 3, 3, bt); s.rect(foot[0] + 1, foot[1] - 1, 2, 1, bt)
        s.put(foot[0] - 1, foot[1] - 3, 'bt0')
    # ---- robe (body + skirt)
    flare = p.get('flare', 0)
    robe = mask_poly([(cx - 4 + lean, sh), (cx + 4 + lean, sh), (cx + 5 + lean * .5, hip - 4), (cx + 7 + flare, hip + 6 + bob * .3),
                      (cx - 6 + flare * .4, hip + 7 + bob * .3), (cx - 5 + lean * .5, hip - 4)])
    s.shade(robe, 'rb0', 'rb1', 'rb2')
    # trim: hem + front seam + belt
    hemy = int(hip + 6 + bob * .3)
    for x in range(int(cx - 6 + flare * .4), int(cx + 7 + flare)):
        if (x, hemy) in robe: s.put(x, hemy, 'tr0')
    for y in range(int(sh + 1), hemy):
        x = int(cx + 2 + lean * (1 - (y - sh) / 14) * .6 + (flare * .6 if y > hip else 0))
        if (x, y) in robe: s.put(x, y, 'tr1' if y < hip - 2 else 'tr0')
    s.rect(cx - 4 + lean * .5, hip - 4, 9, 2, 'band'); s.rect(cx - 4 + lean * .5, hip - 3, 9, 1, 'tr0'); s.put(cx + 2 + lean * .5, hip - 4, 'band2')
    # sash knot + tail hanging behind the hip, sways with 'sash'
    sw = p.get('sash', 0); bx0 = cx - 5 + lean * .5
    s.rect(bx0, hip - 4, 2, 2, 'band2'); s.line(bx0, hip - 2, bx0 - 1 - sw * .5, hip + 1, 'band', 1); s.put(bx0 - 1 - sw * .7, hip + 2, 'tr0')
    # collar/shoulder pad
    s.rect(cx - 4 + lean, sh, 9, 2, 'rb2'); s.rect(cx - 4 + lean, sh + 1, 9, 1, 'rb1')
    # ---- back arm (to staff)
    ax, ay = cx - 3 + lean, sh + 2
    s.line(ax, ay, sx + 1, stop + 16 if p.get('staff', True) else ay + 9, 'rb0', 2)
    if p.get('staff', True): s.rect(sx, stop + 15, 3, 2, 'sk0')
    # ---- head
    hx, hy = cx + 1 + lean, sh - 8
    head = mask_poly([(hx - 3, hy), (hx + 4, hy), (hx + 4, hy + 7), (hx - 3, hy + 7)])
    for (x, y) in head: s.put(x, y, 'sk1' if x > hx - 1 else 'sk0')
    # hair at the back + fringe
    s.rect(hx - 4, hy, 3, 8, 'hair0'); s.rect(hx - 3, hy, 6, 2, 'hair1'); s.put(hx - 5, hy + 6, 'hair0'); s.put(hx - 4, hy + 8, 'hair0')
    s.put(hx + 2, hy + 3, 'eye'); s.put(hx + 2, hy + 4, 'eye')
    s.put(hx + 4, hy + 4, 'sk1'); s.put(hx + 1, hy + 6, 'sk0')
    # ---- hat: wide brim + bent cone
    tip = p.get('hattip', 0)
    s.rect(hx - 7, hy - 1, 15, 2, 'hat1'); s.rect(hx - 7, hy, 15, 1, 'hat0'); s.put(hx + 7, hy - 1, 'hat2')
    cone = mask_poly([(hx - 4, hy - 1), (hx + 5, hy - 1), (hx + 2, hy - 7), (hx - 2 - tip, hy - 11), (hx - 6 - tip * 1.5, hy - 10), (hx - 3, hy - 6)])
    s.shade(cone, 'hat0', 'hat1', 'hat2')
    s.rect(hx - 4, hy - 3, 9, 2, 'band'); s.put(hx + 2, hy - 3, 'band2'); s.put(hx + 3, hy - 3, 'band2')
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
    s.rect(hand[0] - 1 + 1, hand[1] - 1, 2, 2, 'sk1'); s.put(hand[0] - 1, hand[1], 'tr1')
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
