"""2026-12-19 user: "일러스트랑 최대한 똑같이 만들어봐" — Rian and Kael drawn after the owner's illustrations.
Rian: big maroon wizard hat (brown strap, gold buckle), black spiky hair, red eyes, long red coat with gold trim
and dark toggles, black trousers, brown boots, twisted dark staff with a curled head and an ember.
Kael: white spiky hair, open white long coat with navy trim, black shirt and belts, black trousers, dark boots,
ice-crystal staff. Same 30-frame order as tools/make_hero.py. Colours are HERO_KEY keys (src/04_sprites.js),
so HERO_LOOKS recolours them per class.
Usage: python3 tools/draw_heroes.py [preview.png]"""
import math, os, sys
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__))
import make_hero as MH
from make_hero import Cell, mask_poly, CW, CH
C = MH.C
C.update({'eye': (30, 20, 30), 'pn0': (36, 28, 40), 'pn1': (60, 46, 60), 'bt0': (40, 26, 26), 'bt1': (78, 50, 40),
          'st0': (78, 46, 30), 'st1': (130, 84, 50), 'in0': (20, 16, 26), 'in1': (44, 36, 56)})
OUTD = os.path.join(os.path.dirname(__file__), '..', 'assets', 'game')

def figure(p, kind):
    s = Cell(); K = kind == 'kael'
    bob = p.get('bob', 0); lean = p.get('lean', 0); cx = 23 + lean * 0.5
    hip = 32 + bob; sh = 20 + bob; cape = p.get('cape', 0); fl = p.get('flare', 0)
    # ---------- staff (held in the back hand)
    sx = cx - 9 + lean + p.get('staffdx', 0); stop = 3 + bob + p.get('staffdy', 0); tl = p.get('stafftilt', 0)
    if p.get('staff', True):
        if K:   # ice crystal staff: pale shaft, crystal head
            s.line(sx, stop + 6, sx - tl, stop + 40, 'st0', 1); s.line(sx + 1, stop + 6, sx + 1 - tl, stop + 39, 'st1', 1)
            head = mask_poly([(sx, stop - 3), (sx + 3, stop + 2), (sx + 1, stop + 7), (sx - 2, stop + 2)]); s.shade(head, 'gm0', 'gm1', 'gm2')
            for d in (-3, 3): s.line(sx + .5, stop + 4, sx + .5 + d, stop + 1, 'gm1', 1); s.put(sx + .5 + d, stop + 1, 'gm2')
        else:   # twisted dark wood, curled head, ember gem
            for i in range(34):
                y = stop + 6 + i; x = sx - tl * i / 34
                s.put(x, y, 'st0'); s.put(x + 1, y, 'st1' if (i // 2) % 2 else 'st0')
                if i % 6 == 2: s.put(x + (1 if (i // 6) % 2 else 0), y, 'gm0')
            s.line(sx + 1, stop + 6, sx + 3, stop + 2, 'st0', 2); s.line(sx + 3, stop + 2, sx + 1, stop - 2, 'st0', 2)
            s.line(sx + 1, stop - 2, sx - 2, stop - 1, 'st1', 1); s.put(sx - 2, stop, 'st0'); s.put(sx - 3, stop + 1, 'st1')
            s.rect(sx - 1, stop + 1, 3, 3, 'gm0'); s.put(sx, stop + 2, 'gm2'); s.put(sx - 1, stop + 1, 'gm1')
            t = p.get('hattip', 0)
            s.put(sx, stop - 1, 'gm1'); s.put(sx - 1 + (t % 2), stop - 3, 'gm0'); s.put(sx + 1, stop - 2, 'gm0')
    # ---------- long coat, back tail (behind legs)
    tail = mask_poly([(cx - 7 + lean * .5, hip - 5), (cx + 1, hip - 5), (cx, hip + 11 + bob * .3), (cx - 11 - cape * .8, hip + 13 - cape * .5), (cx - 9 - cape * .3, hip)])
    s.shade(tail, 'rb0', 'rb0', 'rb1')
    if K:
        for (x, y) in tail:
            if (x, y + 1) not in tail: s.put(x, y, 'tr0')
    # ---------- legs
    for side, (fx, fy, kx) in ((0, p['legB']), (1, p['legF'])):
        hx = cx + (-1 if side == 0 else 2) + lean * .3
        knee = (hx + kx, hip + 6 + min(0, fy) * .5); foot = (hx + fx, 45 + fy)
        pc = 'pn0' if side == 0 else 'pn1'
        s.line(hx, hip, knee[0], knee[1], pc, 4); s.line(knee[0], knee[1], foot[0], foot[1] - 2, pc, 4)
        mx, my = (knee[0] * .4 + foot[0] * .6), (knee[1] * .4 + foot[1] * .6)
        s.line(mx, my, foot[0], foot[1] - 2, 'bt0', 4); s.rect(foot[0] - 2, foot[1] - 2, 7, 2, 'bt0')
        if side == 1: s.line(mx + 1, my, foot[0] + 1, foot[1] - 3, 'bt1', 1); s.put(foot[0] + 3, foot[1] - 2, 'bt1')
        if K: s.put(mx, my + 1, 'tr1')   # silver boot strap
    # ---------- coat front panel (long, to the shins) with gold / navy hem
    front = mask_poly([(cx - 2, hip - 5), (cx + 7 + lean * .5, hip - 5), (cx + 10 + fl, hip + 11 + bob * .3), (cx + fl * .5, hip + 12 + bob * .3)])
    s.shade(front, 'rb0', 'rb1', 'rb2')
    for (x, y) in front:
        if (x, y + 1) not in front or (x, y + 2) not in front: s.put(x, y, 'tr0')
        if not K and (x, y + 3) not in front and (x + y) % 3 == 0: s.put(x, y, 'tr1')   # flame-curl trim
    # ---------- torso
    torso = mask_poly([(cx - 7 + lean, sh), (cx + 6 + lean, sh), (cx + 7 + lean * .5, hip - 3), (cx - 6 + lean * .5, hip - 3)])
    s.shade(torso, 'rb0', 'rb1', 'rb2')
    if K:   # open coat: black shirt down the middle, belts, navy lapels
        for y in range(int(sh + 1), int(hip - 2)):
            fx_ = cx + 1 + lean * (1 - (y - sh) / 12) * .8
            for d in (0, 1, 2): s.put(fx_ + d, y, 'in0' if d else 'in1')
            s.put(fx_ - 1, y, 'tr0'); s.put(fx_ + 3, y, 'tr0')
        s.line(cx - 4 + lean, sh + 3, cx + 5 + lean * .6, hip - 6, 'pn1', 1)   # crossing strap
        s.rect(cx - 5 + lean * .5, hip - 4, 11, 2, 'in1'); s.rect(cx + 1 + lean * .5, hip - 4, 2, 2, 'tr1')
    else:   # closed coat: gold centre line and dark toggles with gold ends
        for y in range(int(sh + 1), int(hip - 2)):
            s.put(cx + 2 + lean * (1 - (y - sh) / 12) * .8, y, 'tr0')
        for k, y in enumerate(range(int(sh + 3), int(hip - 2), 3)):
            x = cx + 2 + lean * (1 - (y - sh) / 12) * .8
            s.rect(x - 2, y, 5, 1, 'rb0'); s.put(x - 2, y, 'tr1'); s.put(x + 2, y, 'tr1')
        s.rect(cx - 5 + lean * .5, hip - 4, 11, 1, 'rb0')
    # ---------- back arm (to the staff)
    bax, bay = cx - 6 + lean, sh + 2
    s.line(bax, bay, sx + 1, stop + 18 if p.get('staff', True) else bay + 9, 'rb0', 4)
    if p.get('staff', True): s.rect(sx, stop + 17, 3, 2, 'sk0')
    # ---------- standing collar
    s.rect(cx - 3 + lean, sh - 2, 8, 3, 'rb1' if not K else 'rb2'); s.rect(cx - 3 + lean, sh - 2, 8, 1, 'tr1' if not K else 'tr0')
    s.put(cx - 4 + lean, sh - 3, 'rb2'); s.put(cx + 5 + lean, sh - 3, 'rb2')
    s.rect(cx + 1 + lean, sh - 1, 2, 2, 'in0')
    # ---------- shoulder caps (broad, like the other characters)
    for side, x0 in ((0, cx - 9 + lean), (1, cx + 3 + lean)):
        cap = mask_poly([(x0, sh + 1), (x0 + 2, sh - 1), (x0 + 5, sh - 1), (x0 + 7, sh + 1), (x0 + 7, sh + 4), (x0, sh + 4)])
        s.shade(cap, 'rb0', 'rb1', 'rb2')
        for (x, y) in cap:
            if (x, y + 1) not in cap: s.put(x, y, 'tr0')
    # ---------- head
    hx, hy = cx + 1 + lean, sh - 10
    head = mask_poly([(hx - 3, hy), (hx + 6, hy), (hx + 6, hy + 7), (hx + 4, hy + 9), (hx - 2, hy + 9), (hx - 3, hy + 7)])
    for (x, y) in head: s.put(x, y, 'sk0' if (x <= hx - 2 or y >= hy + 8) else 'sk1')
    s.rect(hx + 2, hy + 4, 2, 2, 'eye'); s.put(hx + 3, hy + 4, 'gm0' if not K else 'in1')   # eye (Rian: red glint)
    s.put(hx + 5, hy + 4, 'eye'); s.put(hx + 3, hy + 7, 'sk0')
    # spiky hair: crown, bangs over the eyes, side spikes
    hp = p.get('hair', 0)
    s.rect(hx - 4, hy - 1, 10, 3, 'hair0'); s.rect(hx - 3, hy - 2, 8, 1, 'hair1')
    for i, (dx, ln) in enumerate(((-4, 3), (-2, 3), (0, 2), (2, 3), (4, 2))):
        x = hx + dx; s.line(x, hy + 1, x + .5, hy + 1 + ln, 'hair0' if i % 2 else 'hair1', 1)
    s.rect(hx - 5, hy, 3, 7, 'hair0'); s.put(hx - 6, hy + 3 + (hp % 2), 'hair0'); s.put(hx - 6, hy + 6, 'hair0')
    s.put(hx + 6, hy + 1, 'hair0'); s.put(hx + 6, hy + 2, 'hair0')
    s.rect(hx + 2, hy + 4, 2, 2, 'eye'); s.put(hx + 3, hy + 4, 'gm0' if not K else 'in1'); s.put(hx + 5, hy + 4, 'eye')
    if K:   # tall messy white spikes
        for dx, dy in ((-4, -4), (-1, -5), (2, -4), (5, -3), (-6, -2)):
            s.line(hx + dx * .5, hy - 1, hx + dx, hy + dy - (hp % 2) * (dx < 0), 'hair1', 2)
    else:   # hat: wide brim, brown strap + gold buckle, tall cone bending back with a drooping tip
        tip = p.get('hattip', 0)
        brim = mask_poly([(hx - 9, hy - 1), (hx + 10, hy - 1), (hx + 8, hy + 1), (hx - 8, hy + 1)])
        s.shade(brim, 'hat0', 'hat1', 'hat2')
        cone = mask_poly([(hx - 5, hy - 1), (hx + 6, hy - 1), (hx + 4, hy - 5), (hx + 1, hy - 9), (hx - 3 - tip * .5, hy - 11), (hx - 7 - tip, hy - 10), (hx - 3, hy - 7)])
        s.shade(cone, 'hat0', 'hat1', 'hat2')
        s.rect(hx - 5, hy - 3, 11, 2, 'bt1'); s.rect(hx + 1, hy - 3, 2, 2, 'band'); s.put(hx + 1, hy - 3, 'band2')
        s.put(hx - 8 - tip, hy - 9, 'hat1'); s.put(hx - 9 - tip, hy - 8, 'hat0')
    # ---------- front arm + hand (+ fire / ice in the hand)
    arm = p.get('arm', 'down'); fx0, fy0 = cx + 4 + lean, sh + 2
    hand = {'down': (fx0 + 2, fy0 + 9), 'swing': (fx0 + p.get('armdx', 2), fy0 + 8), 'cast': (fx0 + 9, fy0 + 1),
            'raise': (fx0 + 6, fy0 - 6), 'up': (fx0 + 1, fy0 - 9)}.get(arm, (fx0 + 4, fy0 + 7))
    s.line(fx0, fy0, hand[0], hand[1], 'rb1', 4); s.line(fx0 + 1, fy0 - 1, hand[0] + 1, hand[1] - 1, 'rb2', 1); s.line(fx0 - 1, fy0 + 1, hand[0] - 1, hand[1] + 1, 'rb0', 1)
    s.rect(hand[0] - 1, hand[1] - 1, 2, 2, 'tr0' if not K else 'tr1')
    if K: s.put(hand[0] - 2, hand[1] - 2, 'in1')   # dark cuff strap
    s.rect(hand[0], hand[1] - 1, 2, 2, 'sk1')
    if p.get('flame'):
        r = p['flame']; fxx, fyy = hand[0] + 3, hand[1] - 2
        for dy in range(-r - 1, r + 1):
            for dx in range(-r, r + 1):
                d = math.hypot(dx, dy * (1.2 if not K else 1))
                if d <= r: s.put(fxx + dx, fyy + dy, 'gm2' if d < r * .4 else 'gm1' if d < r * .75 else 'gm0')
        if K: s.put(fxx, fyy - r - 2, 'gm1'); s.put(fxx + r + 1, fyy - 1, 'gm2')
        else: s.put(fxx, fyy - r - 2, 'gm0'); s.put(fxx - 1, fyy - r - 3, 'gm0')
    s.outline()
    return s.img()

def build(kind):
    fr = MH.frames(); ims = []
    for n, *rest in fr:
        if rest[0] == 'rot':
            base = figure(dict(bob=3, lean=-2, legB=(-3, 0, -2), legF=(3, 0, 1), cape=2, arm='down', hattip=-1, staff=False), kind)
            ang = rest[1]
            big = Image.new('RGBA', (96, 96), (0, 0, 0, 0)); big.alpha_composite(base, (24, 24))
            im = big.rotate(ang, resample=Image.NEAREST, center=(48, 70)); im = im.crop(im.getbbox())
            im2 = Image.new('RGBA', (CW, CH), (0, 0, 0, 0)); im2.alpha_composite(im, (max(0, min(CW - im.width, 24 - im.width // 2 - (4 if ang == 90 else 0))), CH - 1 - im.height))
            ims.append(im2)
        else: ims.append(figure(rest[0], kind))
    sheet = Image.new('RGBA', (CW * len(ims), CH), (0, 0, 0, 0))
    for i, im in enumerate(ims): sheet.alpha_composite(im, (i * CW, 0))
    return sheet

if __name__ == '__main__':
    for kind, fn in (('rian', 'hero.png'), ('kael', 'hero_kael.png')):
        sh = build(kind); sh.save(os.path.join(OUTD, fn)); print(fn, sh.size)
