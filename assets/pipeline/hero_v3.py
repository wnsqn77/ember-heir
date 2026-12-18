"""REQ-DEV-007 hero v3 drafts: slim (not SD) Lian / Kael idle key poses, drawn pixel by pixel in code.

Original art (made here, CC0-compatible). No reference image is copied: only proportions and
shading principles were measured (see assets/specs/hero_redesign.md section 0).

Rules: assets/ART_GUIDE.md - 32 colours only, outline #0d0a14, light from upper right
(sheets face right), 3-step shading per material, no alpha, no gradients.

Cell 48x48 art px, drawn by the game at x2 (same as the current hero.png / town NPCs).
Feet: last filled row 44, outline row 45 (= 2 px above the cell bottom, same pivot as hero.png).
Body centre x = 24.

usage: python3 assets/pipeline/hero_v3.py
  -> assets/design/out/hero_v3/{lian_A,lian_B,lian_C,kael_A}.png  (48x48, 1 frame each, palette colours)
  -> assets/design/out/hero_v3/{lian,kael}_sheet.png (1728x48, 36 frames: 0-29 heroFrame order + 30-33 ladder climb loop (back view) + 34-35 ladder hang, HERO_KEY colours)
  -> assets/specs/hero_anchors.json (attachment points, 30 frames), preview grid + GIFs
  -> assets/design/preview/hero_v3_lineup.png (game scale x2) and hero_v3_lineup_x3.png
Shape helpers (rect/poly/line) follow assets/sd/make_sd.py.
"""
import json, math, os, sys
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
from pal import PALETTE  # noqa: E402

OUT = os.path.join(ROOT, 'assets', 'design', 'out', 'hero_v3')
PRE = os.path.join(ROOT, 'assets', 'design', 'preview')
GAME = os.path.join(ROOT, 'assets', 'game')
FINE = os.path.join(ROOT, 'assets', 'design', 'out', 'fine')
CW = CH = 48
F = 44          # last filled row of the feet
CX = 24         # body centre
INK = '#0d0a14'


def rgb(h):
    return (int(h[1:3], 16), int(h[3:5], 16), int(h[5:7], 16), 255)


# ------------------------------------------------------------------ shapes
def rect(x, y, w, h):
    return {(xx, yy) for xx in range(int(x), int(x + w)) for yy in range(int(y), int(y + h))}


def poly(pts):
    s = set(); ys = [p[1] for p in pts]
    for y in range(int(min(ys)) - 1, int(max(ys)) + 2):
        xs = []
        for i in range(len(pts)):
            (x1, y1), (x2, y2) = pts[i], pts[(i + 1) % len(pts)]
            if (y1 <= y + .5 < y2) or (y2 <= y + .5 < y1):
                xs.append(x1 + (y + .5 - y1) * (x2 - x1) / (y2 - y1))
        xs.sort()
        for i in range(0, len(xs) - 1, 2):
            for x in range(int(math.floor(xs[i] + .5)), int(math.floor(xs[i + 1] + .5))):
                s.add((x, y))
    return s


def line(x0, y0, x1, y1, w=1):
    s = set(); n = int(max(abs(x1 - x0), abs(y1 - y0)) * 2) + 1
    for i in range(n + 1):
        t = i / n; x = x0 + (x1 - x0) * t; y = y0 + (y1 - y0) * t
        for dx in range(w):
            for dy in range(w):
                s.add((int(round(x - (w - 1) / 2 + dx)), int(round(y - (w - 1) / 2 + dy))))
    return s


# ------------------------------------------------------------------ canvas
class Fig:
    """Parts are painted back -> front. Each part: mask + ramp [dark, mid, light(, hi)].
    Shading (light from upper right): per row, the back third is dark, the front third light,
    the top row of a part one step lighter, the bottom row one step darker.
    sep=True: pixels of parts behind that touch this part become their darkest colour (inner line)."""

    def __init__(s):
        s.px = {}      # (x,y) -> colour
        s.own = {}     # (x,y) -> (part index, ramp)
        s.n = 0
        s.fx = []      # drawn after the outline (flames), with their own edge colour

    def part(s, mask, ramp, sep=False, flat=False):
        mask = {p for p in mask if 0 <= p[0] < CW and 0 <= p[1] < CH}
        if not mask:
            return
        r = list(ramp) + [ramp[-1]] * (3 - len(ramp))
        rows = {}
        for x, y in mask:
            rows.setdefault(y, []).append(x)
        ytop, ybot = min(rows), max(rows)
        if sep:
            for (x, y) in list(s.own):
                if (x, y) in mask:
                    continue
                if any((x + dx, y + dy) in mask for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                    s.px[(x, y)] = s.own[(x, y)][1][0]
        for x, y in mask:
            if flat:
                c = r[1]
            else:
                xs = rows[y]; x0, x1 = min(xs), max(xs); w = x1 - x0 + 1
                t = (x - x0) / max(1, w - 1)
                k = 1
                if w >= 3:
                    k = 0 if t < 0.3 else (2 if t > 0.67 else 1)
                elif w == 2:
                    k = 0 if x == x0 else 2
                if y == ytop and k < 2 and ybot - ytop >= 3:
                    k += 1
                if y == ybot and k > 0 and ybot - ytop >= 3:
                    k -= 1
                c = r[k]
                if len(ramp) >= 4 and k == 2 and y == ytop and x == x1:
                    c = ramp[3]
            s.px[(x, y)] = c
            s.own[(x, y)] = (s.n, r)
        s.n += 1

    def dot(s, pts, col):
        for p in pts:
            if p in s.px:
                s.px[p] = col

    def render(s):
        img = Image.new('RGBA', (CW, CH))
        for (x, y), c in s.px.items():
            img.putpixel((x, y), rgb(c))
        out = [(x, y) for y in range(CH) for x in range(CW) if img.getpixel((x, y))[3] == 0 and any(
            0 <= x + dx < CW and 0 <= y + dy < CH and img.getpixel((x + dx, y + dy))[3]
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))]
        for p in out:
            img.putpixel(p, rgb(INK))
        for mask, col in s.fx:
            for (x, y) in mask:
                if 0 <= x < CW and 0 <= y < CH:
                    img.putpixel((x, y), rgb(col))
        return img


# ------------------------------------------------------------------ colours (32-colour palette only)
LIAN = dict(
    hat=['#1e1830', '#342a48', '#4e4264'],        # charcoal-violet felt
    band=['#8e2230', '#c63a34', '#ef6a3a'],
    hair=['#0d0a14', '#1e1830', '#342a48'],                    # black hair (user order)
    skin=['#bf9058', '#e6c48e', '#e6c48e'],
    sleeve=['#5a1424', '#8e2230', '#c63a34'],
    scarf=['#c63a34', '#ef6a3a', '#ffa630', '#ffe070'],       # brightest warm mass
    coat=['#2a1a18', '#5a1424', '#8e2230'],                    # dark wine robe (Gothicvania-like)
    coat_back=['#2a1a18', '#2a1a18', '#5a1424'],
    belt=['#2a1a18', '#4a2e22', '#6e4630'],
    gold=['#94663e', '#ffa630', '#ffe070'],
    pants=['#1e1830', '#342a48', '#4e4264'],
    pants_back=['#0d0a14', '#1e1830', '#342a48'],
    boot=['#2a1a18', '#4a2e22', '#6e4630'],
    boot_back=['#0d0a14', '#2a1a18', '#4a2e22'],
    wood=['#2a1a18', '#4a2e22', '#6e4630', '#94663e'],
    eye=INK,
)
KAEL = dict(
    hair=['#9a90aa', '#d4cede', '#fffaf0'],                    # white hair (user order)
    skin=['#bf9058', '#e6c48e', '#e6c48e'],
    sleeve=['#1e3458', '#2e5284', '#4a7eb6'],
    coat=['#121c38', '#1e3458', '#2e5284', '#4a7eb6'],        # long coat, high collar
    coat_back=['#121c38', '#121c38', '#1e3458'],
    trim=['#2e5284', '#82b6e2', '#c4e8ff'],
    shirt=['#1e1830', '#342a48', '#4e4264'],
    belt=['#1e1830', '#342a48', '#6e6284'],
    pants=['#1e1830', '#342a48', '#4e4264'],
    pants_back=['#0d0a14', '#1e1830', '#342a48'],
    boot=['#1e1830', '#342a48', '#6e6284'],
    boot_back=['#0d0a14', '#1e1830', '#342a48'],
    wood=['#1e1830', '#342a48', '#6e6284', '#9a90aa'],
    eye='#121c38',
)

# proportion drafts (H = head-top..sole in filled art px, head = head height)
STYLES = {
    'A': dict(H=37, head=8, hw=7, sw=8, hat=7, legs=0.47, robe=0.42, label='A 4.6등신 (추천)'),
    'B': dict(H=38, head=7, hw=6, sw=7, hat=6, legs=0.50, robe=0.38, label='B 5.4등신 (날씬)'),
    'C': dict(H=35, head=9, hw=8, sw=10, hat=9, legs=0.43, robe=0.45, label='C 3.9등신 (묵직)'),
}


def flame(fig, x, y, size):
    """teardrop flame, base centre (x, y); outer -> core; edge = darkest fire (selective outline)."""
    ramp = ['#c63a34', '#ef6a3a', '#ffa630', '#ffe070']
    layers = []
    for k, c in enumerate(ramp):
        sc = 1 - k * 0.22
        r = 2.4 * size * sc; h = 6.5 * size * sc
        m = poly([(x - r, y), (x - r, y - r * 0.9), (x - r * 0.3, y - h * 0.75), (x + r * 0.2, y - h),
                  (x + r * 0.7, y - h * 0.55), (x + r, y - r * 0.8), (x + r, y), (x + r * 0.5, y + 0.6), (x - r * 0.5, y + 0.6)])
        layers.append((m, c))
    edge = {(px + dx, py + dy) for (px, py) in layers[0][0] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))} - layers[0][0]
    fig.fx.append((edge, '#5a1424'))
    for m, c in layers:
        fig.fx.append((m, c))


def crystal(fig, x, y, size):
    """ice crystal on the staff head: diamond, ice ramp, edge = darkest ice."""
    h = 5 * size; r = 2 * size
    outer = poly([(x, y - h), (x + r + .5, y - h * 0.45), (x, y + .5), (x - r - .5, y - h * 0.45)])
    inner = poly([(x + .5, y - h + 1.5), (x + r - .5, y - h * 0.45), (x + .5, y - 1)])
    edge = {(px + dx, py + dy) for (px, py) in outer for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))} - outer
    fig.fx.append((edge, '#121c38'))
    fig.fx.append((outer, '#4a7eb6'))
    fig.fx.append((inner, '#82b6e2'))
    fig.fx.append(({(int(x + 1), int(y - h * 0.6)), (int(x + 1), int(y - h * 0.6) + 1)}, '#fffaf0'))


def body_frame(p):
    """common skeleton -> named rows / columns"""
    H, hd = p['H'], p['head']
    top = F - H + 1
    chin = top + hd - 1
    sh = chin + 2
    crotch = F - round(H * p['legs']) + 1
    belt = crotch - 3
    hem = crotch + round((F - crotch) * p['robe'])
    return dict(top=top, chin=chin, sh=sh, crotch=crotch, belt=belt, hem=hem)


def legs(fig, ch, b, sw):
    # back leg (darker) and front leg; boots 3 rows, toe forward
    fig.part(rect(CX - 3, b['crotch'], 3, F - 3 - b['crotch']), ch['pants_back'])
    fig.part(rect(CX - 4, F - 2, 4, 3), ch['boot_back'])
    fig.part(rect(CX, b['crotch'], 3, F - 3 - b['crotch']), ch['pants'], sep=True)
    fig.part(rect(CX, F - 2, 4, 3) | {(CX + 4, F - 1), (CX + 4, F)}, ch['boot'], sep=True)


def head(fig, ch, b, p, kael=False):
    hw, top, chin = p['hw'], b['top'], b['chin']
    x0 = CX - hw // 2; x1 = x0 + hw - 1
    skull = rect(x0, top, hw, chin - top + 1)
    skull -= {(x0, top), (x1, top), (x0, chin), (x1, chin), (x0, chin - 1)}
    skull |= rect(x1 + 1, top + 3, 1, max(1, chin - top - 4))        # nose / profile bump
    face = {q for q in skull if q[0] >= x0 + hw // 2 - 2 and q[1] >= top + 2}
    hair = skull - face
    fig.part(face, ch['skin'])
    if kael:
        # white hair: spiky top, long fringe over the brow, back hair to the collar
        spikes = rect(x0, top - 1, hw + 1, 2) | {(x0 + 1, top - 2), (x0 + 2, top - 2), (x0 + 5, top - 2), (x1 + 1, top + 1),
                  (x0 - 1, top), (x0 - 1, top + 1), (x1 + 1, top + 2), (x0 - 2, top + 3), (x0 - 1, top + 2)}
        fringe = {(x, top + 2) for x in range(x0 + 2, x1 + 2)} | {(x1, top + 3), (x1 + 1, top + 3), (x1 - 2, top + 3)}
        back = rect(x0 - 1, top + 1, 3, chin - top + 2) | {(x0 - 2, chin), (x0 - 2, chin - 2)}
        fig.part(hair | spikes | fringe | back, ch['hair'], sep=True)
    else:
        # black hair: short, fringe tips under the hat brim, nape locks behind the scarf
        fringe = {(x1, top + 2), (x1 - 2, top + 2), (x1 + 1, top + 2)}
        back = rect(x0 - 1, top + 2, 2, chin - top) | {(x0 - 2, chin - 1), (x0, chin + 1)}
        fig.part(hair | fringe | back, ch['hair'], sep=True)
    ey = top + hd_eye(p)
    fig.dot({(x1 - 1, ey), (x1 - 1, ey + 1)}, ch['eye'])
    fig.dot({(x0 + hw // 2 - 1, ey + 1)}, ch['skin'][0])                 # ear shadow
    return x0, x1


def hd_eye(p):
    return p['head'] // 2 + (1 if p['head'] >= 8 else 0)


def lian(p):
    fig = Fig(); ch = LIAN; b = body_frame(p); sw = p['sw']
    sx0 = CX - sw // 2; sx1 = sx0 + sw - 1
    staff_x = sx1 + 3
    # scarf tail behind (flowing back = left)
    y = b['sh']
    tail = poly([(CX - 2, y - 1), (CX - 2, y + 2), (CX - 5, y + 5), (CX - 6, y + 9), (CX - 8, y + 10), (CX - 7.5, y + 6), (CX - 9, y + 5), (CX - 6, y + 1)])
    fig.part(tail, ch['scarf'])
    # back arm (behind the torso)
    fig.part(rect(sx0 - 1, b['sh'] + 1, 2, b['belt'] - b['sh'] + 1), ch['coat_back'])
    legs(fig, ch, b, sw)
    # robe skirt: open at the front, longer at the back
    skirt = poly([(sx0, b['belt'] + 1), (sx1 + 1, b['belt'] + 1), (sx1 + 1, b['hem'] - 2), (CX + 1, b['hem'] - 1),
                  (sx0 - 2, b['hem'] + 1), (sx0 - 1, b['belt'] + 3)])
    fig.part(skirt, ch['coat'], sep=True)
    # torso
    torso = poly([(sx0, b['sh'] + 1), (sx0 + 1, b['sh']), (sx1, b['sh']), (sx1 + 1, b['sh'] + 1), (sx1, b['belt'] + 1), (sx0 + 1, b['belt'] + 1)])
    fig.part(torso, ch['coat'], sep=True)
    fig.part(rect(sx0 + 1, b['belt'], sw - 1, 2), ch['belt'], sep=True)
    fig.part(rect(sx1 - 2, b['belt'], 2, 2), ch['gold'], flat=True)
    # head + hat
    x0, x1 = head(fig, ch, b, p)
    top = b['top']; hh = p['hat']
    crown = poly([(x0 - 0.5, top + 1), (x1 + 1.5, top + 1), (x1, top - hh * 0.5), (CX, top - hh),
                  (x0 - 5, top - hh + 1.5), (x0 - 2, top - hh * 0.55), (x0, top - hh * 0.3)])
    fig.part(crown, ch['hat'], sep=True)
    fig.part(rect(x0, top, x1 - x0 + 2, 1), ch['band'], sep=True)
    fig.part(rect(x0 - 3, top + 1, x1 - x0 + 7, 1) | {(x0 - 4, top + 2), (x1 + 4, top + 2)}, ch['hat'], sep=True)
    # scarf wrap over the neck (front)
    fig.part(rect(CX - 3, b['chin'] + 1, 7, 2) | {(CX + 2, b['chin'] + 3), (CX + 3, b['chin'] + 3), (CX + 3, b['chin'] + 4)}, ch['scarf'], sep=True)
    # staff (front hand), flame on top
    grip = b['sh'] + 6
    s_top = top + 2
    fig.part(rect(staff_x, s_top, 2, F - s_top + 1), ch['wood'], sep=True)
    fig.part({(staff_x - 1, s_top), (staff_x - 1, s_top - 1), (staff_x + 2, s_top), (staff_x + 2, s_top - 1), (staff_x - 1, s_top + 1)}, ch['wood'])
    fig.part(rect(staff_x, s_top + 3, 2, 1), ch['gold'], flat=True)
    # front arm: shoulder -> hand on the staff
    arm = line(sx1 - 1, b['sh'] + 1, staff_x - 1, grip - 1, 2) | rect(sx1 - 1, b['sh'], 2, 2)
    fig.part(arm, ch['sleeve'], sep=True)
    fig.part(rect(staff_x - 1, grip - 1, 2, 2) | {(staff_x + 2, grip - 1)}, ch['skin'], sep=True)
    flame(fig, staff_x + 1, s_top - 2, 0.9 if p['H'] >= 36 else 0.85)
    return fig


def kael(p):
    fig = Fig(); ch = KAEL; b = body_frame(p); sw = p['sw']
    sx0 = CX - sw // 2; sx1 = sx0 + sw - 1
    staff_x = sx1 + 3
    hem = F - 3
    # long coat tail behind, flaring back
    tail = poly([(sx0, b['sh'] + 3), (sx0 - 1, b['belt']), (sx0 - 4, hem), (sx0 - 2, hem + 1), (CX, hem), (CX, b['belt'])])
    fig.part(tail, ch['coat'])
    fig.part(rect(sx0 - 1, b['sh'] + 1, 2, b['belt'] - b['sh'] + 1), ch['coat_back'])
    legs(fig, ch, b, sw)
    # front coat panel (open, shows the dark shirt and legs between)
    front = poly([(sx1 - 1, b['belt'] + 1), (sx1 + 1, b['belt'] + 1), (sx1 + 2, hem - 1), (CX + 1, hem - 1)])
    fig.part(front, ch['coat'], sep=True)
    torso = poly([(sx0, b['sh'] + 1), (sx0 + 1, b['sh']), (sx1, b['sh']), (sx1 + 1, b['sh'] + 1), (sx1, b['belt'] + 1), (sx0 + 1, b['belt'] + 1)])
    fig.part(torso, ch['coat'], sep=True)
    fig.part(rect(sx1 - 2, b['sh'] + 2, 2, b['belt'] - b['sh'] - 1), ch['shirt'], sep=True)       # opening
    fig.part(rect(sx1 - 3, b['sh'] + 2, 1, hem - b['sh'] - 3), ch['trim'], flat=True)              # front trim line
    fig.part(rect(sx0 + 1, b['belt'], sw - 1, 1), ch['belt'], sep=True)
    fig.part(rect(sx0 - 3, hem - 1, CX - sx0 + 3, 1), ch['trim'], flat=True)                       # hem trim (back)
    x0, x1 = head(fig, ch, b, p, kael=True)
    # high raised collar: stands up behind the jaw to ear height
    collar = poly([(sx0 - 1, b['sh'] + 2), (x0 - 2, b['chin'] - 2), (x0 + 1, b['chin'] - 3), (x0 + 3, b['chin'] + 1), (sx1 + 1, b['sh'] + 1), (sx1, b['sh'] + 2)])
    fig.part(collar, ch['trim'], sep=True)
    grip = b['sh'] + 6
    s_top = b['top'] + 1
    fig.part(rect(staff_x, s_top, 2, F - s_top + 1), ch['wood'], sep=True)
    arm = line(sx1 - 1, b['sh'] + 1, staff_x - 1, grip - 1, 2) | rect(sx1 - 1, b['sh'], 2, 2)
    fig.part(arm, ch['sleeve'], sep=True)
    fig.part(rect(sx1 - 1, grip - 2, 2, 1) | {(staff_x - 2, grip - 2)}, ch['trim'], flat=True)     # cuff
    fig.part(rect(staff_x - 1, grip - 1, 2, 2) | {(staff_x + 2, grip - 1)}, ch['skin'], sep=True)
    crystal(fig, staff_x + 1, s_top - 1, 1.3)
    return fig


# ------------------------------------------------------------------ preview helpers
def man():
    m = json.load(open(os.path.join(GAME, 'manifest.json')))
    for ln in open(os.path.join(FINE, 'manifest_entries.jsonl')):
        if ln.strip():
            m.update(json.loads(ln))
    return m


def frame(key, i=0, folder=GAME):
    e = MAN[key]
    im = Image.open(os.path.join(folder, e['file'])).convert('RGBA')
    fr = im.crop((i * e['fw'], 0, (i + 1) * e['fw'], e['fh']))
    return fr.crop(fr.getbbox())


def lineup(items, scale_note):
    """items: (img_cropped, screen_scale, label). Same ground line, game screen pixels."""
    gap = 26
    sprites = [(im.resize((im.width * s, im.height * s), Image.NEAREST), lab) for im, s, lab in items]
    W = sum(s.width for s, _ in sprites) + gap * (len(sprites) + 1)
    W = max(W, 640)
    Hs = max(s.height for s, _ in sprites)
    ground = 40 + Hs
    Himg = ground + 64
    bg = Image.new('RGBA', (W, Himg), rgb('#e6c48e'))
    # plains backdrop: the game's mountain layers at x2
    for name, yoff in (('mtn_bg', 0), ('mtn_far', 0), ('mtn_mtn', 0), ('mtn_trees', 0)):
        L = Image.open(os.path.join(GAME, name + '.png')).convert('RGBA')
        L = L.resize((L.width * 2, L.height * 2), Image.NEAREST)
        y = ground - L.height + 24
        x = 0
        while x < W:
            bg.alpha_composite(L, (x, max(0, y)) if y >= 0 else (x, 0), (0, max(0, -y)) if y < 0 else (0, 0))
            x += L.width
    d = ImageDraw.Draw(bg)
    d.rectangle([0, ground, W, ground + 3], fill=rgb('#8cae52'))
    d.rectangle([0, ground + 4, W, ground + 7], fill=rgb('#52783a'))
    d.rectangle([0, ground + 8, W, Himg], fill=rgb('#4a2e22'))
    x = gap
    for s, lab in sprites:
        bg.alpha_composite(s, (x, ground - s.height))
        d.text((x, ground + 14), lab, fill=rgb('#fffaf0'))
        d.text((x, ground + 26), f'{s.height}px', fill=rgb('#e6c48e'))
        x += s.width + gap
    d.text((8, 6), scale_note, fill=rgb('#0d0a14'))
    return bg


def count_colors(im):
    return len({c for c in im.getdata() if c[3]})


def check_palette(im):
    pal = {rgb(h) for h in PALETTE}
    bad = {c for c in im.getdata() if c[3] and c not in pal}
    alpha = {c[3] for c in im.getdata()} - {0, 255}
    return bad, alpha


# ====================================================================== 30-frame sheets (A ratio)
# Painted in the engine's KEY colours (src/04_sprites.js HERO_KEY) so HERO_LOOKS recolouring keeps
# working; parts without a key use palette colours that match no key.
SRC_SPRITES = os.path.join(ROOT, 'src', '04_sprites.js')


def read_keys():
    import re
    src = open(SRC_SPRITES, encoding='utf-8').read()
    def obj(txt):
        return {k: '#' + v for k, v in re.findall(r"(\w+): '([0-9a-fA-F]{6})'", txt)}
    key = obj(re.search(r'const HERO_KEY = \{([^}]*)\}', src).group(1))
    looks = {}
    body = src[src.index('const HERO_LOOKS'):]
    body = body[:body.index('\n};')]
    for name, txt in re.findall(r'^\s+(\w+): \{([^}]*)\}', body, re.M):
        looks[name] = obj(txt)
    return key, looks


HERO_KEY, HERO_LOOKS = read_keys()
K = HERO_KEY
# non-key colours (checked against every key value in check_keys())
NK = dict(
    skin=['#bf9058', '#e6c48e', '#e6c48e'],
    pants=['#121c38', '#1e3458', '#1e3458'],
    pants_back=['#121c38', '#121c38', '#1e3458'],
    boot=['#4a2e22', '#6e4630', '#94663e'],
    boot_back=['#4a2e22', '#4a2e22', '#6e4630'],
    belt=['#4a2e22', '#6e4630', '#94663e'],
    wood=['#4a2e22', '#6e4630', '#94663e'],
    kael_hair_shadow='#9a90aa',
    kael_wood=['#6e6284', '#9a90aa', '#d4cede'],
)
LIAN_K = dict(
    hat=[K['hat0'], K['hat1'], K['hat2']], band=[K['band'], K['band'], K['band2']],
    hair=[K['hair0'], K['hair0'], K['hair1']],
    coat=[K['rb0'], K['rb1'], K['rb2']], coat_back=[K['rb0'], K['rb0'], K['rb1']], sleeve=[K['rb1'], K['rb2'], K['rb2']],
    scarf=[K['cp0'], K['cp1'], K['cp2']], gold=[K['tr0'], K['tr1'], K['tr1']],
    flame=[K['gm0'], K['gm1'], K['gm2']],
    skin=NK['skin'], pants=NK['pants'], pants_back=NK['pants_back'], boot=NK['boot'], boot_back=NK['boot_back'],
    belt=NK['belt'], wood=NK['wood'], eye=INK,
)
KAEL_K = dict(
    hair=[NK['kael_hair_shadow'], K['hair0'], K['hair1']],
    coat=[K['rb0'], K['rb1'], K['rb2']], coat_back=[K['rb0'], K['rb0'], K['rb1']], sleeve=[K['rb1'], K['rb2'], K['rb2']],
    trim=[K['tr0'], K['tr0'], K['tr1']], collar=[K['cp0'], K['cp1'], K['cp2']],
    shirt=[K['hat0'], K['hat1'], K['hat2']], belt=[K['hat0'], K['hat1'], K['hat2']],
    crystal=[K['gm0'], K['gm1'], K['gm2']], gold=[K['tr0'], K['tr1'], K['tr1']],
    skin=NK['skin'], pants=NK['pants'], pants_back=NK['pants_back'], boot=NK['boot'], boot_back=NK['boot_back'],
    wood=NK['kael_wood'], eye=INK,
)

FRAMES = ['idle0', 'idle1', 'idle2', 'idle3', 'run0', 'run1', 'run2', 'run3', 'run4', 'run5', 'rise', 'fall',
          'cast0', 'cast1', 'cast2', 'hurt', 'climb0', 'climb1', 'dash', 'ult', 'launch', 'apex', 'fall2', 'land',
          'turn', 'windup', 'hurt2', 'death0', 'death1', 'death2',
          'climbB0', 'climbB1', 'climbB2', 'climbB3', 'climbI0', 'climbI1']   # 30-35: back-view ladder (2026-12-18)

# pose keys: ux/dy = upper body shift (right / down), hd = head offset (x, y),
# legs = [back, front] each (foot dx from CX, lift, knee dx, knee dy),
# hand = front hand rel. to the shoulder, st = staff angle (deg, + = top tilts forward),
# up/dn = staff length above/below the hand, fl = flame size (0 = none),
# sc = scarf angle (0 = hangs down, 90 = straight back, 150 = up-back), sw = scarf wave (-1..1), sl = scarf length,
# fla = robe hem flare backwards, bh = back hand rel. to the shoulder (None = hangs), sback = staff carried on the back
D = dict(ux=0, dy=0, hd=(0, 0), legs=[(-2, 0, 0, 0), (1, 0, 0, 0)], hand=(4, 5), st=0, up=None, dn=None, fl=0.9,
         sc=15, sw=0, sl=10, fla=0, bh=None, sback=False, eye='open', tip=0)
POSES = {
    'idle0': dict(),
    'idle1': dict(sw=1, tip=0),
    'idle2': dict(dy=1, sw=0, hand=(4, 5), tip=1),
    'idle3': dict(dy=1, sw=-1, tip=1),
    'run0': dict(ux=1, legs=[(-5, 1, -1, 0), (5, 0, 1, 0)], hand=(5, 3), st=25, sc=70, sw=0, fla=2),
    'run1': dict(ux=1, dy=1, legs=[(-3, 3, -2, 0), (2, 0, 2, 0)], hand=(5, 3), st=25, sc=75, sw=1, fla=2),
    'run2': dict(ux=1, legs=[(1, 4, 3, 0), (-1, 0, 1, 0)], hand=(5, 2), st=25, sc=80, sw=-1, fla=1),
    'run3': dict(ux=1, legs=[(5, 0, 1, 0), (-5, 1, -1, 0)], hand=(5, 3), st=25, sc=70, sw=0, fla=2),
    'run4': dict(ux=1, dy=1, legs=[(2, 0, 2, 0), (-3, 3, -2, 0)], hand=(5, 3), st=25, sc=75, sw=1, fla=2),
    'run5': dict(ux=1, legs=[(-1, 0, 1, 0), (1, 4, 3, 0)], hand=(5, 2), st=25, sc=80, sw=-1, fla=1),
    'rise': dict(legs=[(-3, 2, -1, 0), (2, 5, 3, 0)], hand=(4, -2), st=15, sc=10, sw=1, fla=1),
    'fall': dict(legs=[(-3, 0, -1, 0), (2, 1, 1, 0)], hand=(4, -4), st=10, sc=150, sw=1, fla=3),
    'cast0': dict(ux=1, legs=[(-4, 0, -1, 0), (4, 0, 1, 0)], hand=(6, 1), st=60, up=9, dn=9, fl=1.2, sc=60, fla=1),
    'cast1': dict(ux=1, legs=[(-4, 0, -1, 0), (4, 0, 1, 0)], hand=(5, 1), st=72, up=8, dn=10, fl=1.4, sc=75, sw=1, fla=2),
    'cast2': dict(legs=[(-4, 0, -1, 0), (4, 0, 1, 0)], hand=(6, 3), st=35, fl=1.0, sc=40, sw=-1, fla=1),
    'hurt': dict(ux=-2, dy=1, hd=(-1, 0), legs=[(-4, 0, -1, 0), (2, 1, 1, 0)], hand=(1, 4), st=-25, fl=0.7, sc=30, sw=1, eye='shut'),
    'climb0': dict(legs=[(-2, 3, 1, 0), (1, 0, 0, 0)], hand=(2, -9), bh=(-1, -6), sback=True, sc=5, fl=0.7),
    'climb1': dict(legs=[(-2, 0, 0, 0), (1, 3, 1, 0)], hand=(2, -6), bh=(-1, -9), sback=True, sc=5, sw=1, fl=0.7),
    'dash': dict(ux=3, dy=2, hd=(1, 0), legs=[(-8, 2, -2, 0), (4, 1, 2, 0)], hand=(5, 2), st=78, up=8, dn=10, fl=0.9, sc=95, sl=12, fla=4),
    'ult': dict(legs=[(-5, 0, -1, 0), (5, 0, 1, 0)], hand=(3, -4), st=8, up=4, dn=14, fl=1.3, sc=130, sw=1, fla=2, bh=(-2, -6)),
    'launch': dict(dy=0, legs=[(-1, 0, 0, 0), (1, 0, 0, 0)], hand=(3, -7), st=5, sc=5, fla=0),
    'apex': dict(legs=[(-2, 5, 2, 0), (2, 6, 3, 0)], hand=(5, -1), st=20, sc=90, sw=1, fla=2),
    'fall2': dict(legs=[(-2, 1, -1, 0), (3, 0, 1, 0)], hand=(4, -5), st=10, sc=160, sw=-1, fla=3),
    'land': dict(dy=3, legs=[(-5, 0, -2, 0), (4, 0, 3, 0)], hand=(5, 4), st=15, sc=60, fla=2),
    'turn': dict(ux=-1, hand=(3, 5), st=-10, sc=25, sw=1),
    'windup': dict(ux=-1, legs=[(-4, 0, -1, 0), (3, 0, 1, 0)], hand=(1, 3), st=-62, up=11, dn=11, fl=1.1, sc=40, fla=1),
    'hurt2': dict(ux=-1, dy=1, legs=[(-3, 0, -1, 0), (2, 0, 1, 0)], hand=(2, 5), st=-12, fl=0.8, sc=20, eye='shut'),
    'death0': dict(ux=1, dy=6, hd=(1, 1), legs=[(-7, 0, -3, 3), (4, 0, 4, 0)], hand=(4, 6), st=40, fl=0.6, sc=10, eye='shut'),
    'death1': dict(ux=-1, dy=9, hd=(-1, 1), legs=[(-8, 0, -3, 3), (5, 0, 5, 1)], hand=(5, 7), st=70, up=10, dn=8, fl=0.4, sc=40, eye='shut'),
    'death2': dict(lying=True, fl=0, sc=0, eye='shut', hand=(3, 8), st=0),
    # back view on the ladder (climb_back). lh/rh = left/right hand, absolute art px offset from (CX, top of the idle head);
    # lf/rf = foot lift; ux/dy = body shift; sw = scarf/coat-tail sway; tip = hat tip sway. Hands = rungs (5 px apart).
    # loop B0-B3: left hand + right foot up -> pull (body up 1) -> right hand + left foot up -> pull
    'climbB0': dict(back=True, ux=-1, dy=0, lh=(-6, -3), rh=(6, 7), lf=0, rf=5, sw=-1, tip=-1),
    'climbB1': dict(back=True, ux=0, dy=-1, lh=(-6, 1), rh=(6, 3), lf=1, rf=3, sw=0, tip=0),
    'climbB2': dict(back=True, ux=1, dy=0, lh=(-6, 7), rh=(6, -3), lf=5, rf=0, sw=1, tip=1),
    'climbB3': dict(back=True, ux=0, dy=-1, lh=(-6, 3), rh=(6, 1), lf=3, rf=1, sw=0, tip=0),
    # hanging still: both hands on one rung, one foot a rung higher; I1 = breath out (body sags 1, hands stay)
    'climbI0': dict(back=True, ux=0, dy=0, lh=(-6, 0), rh=(6, 0), lf=0, rf=5, sw=0, tip=0),
    'climbI1': dict(back=True, ux=0, dy=1, lh=(-6, 0), rh=(6, 0), lf=0, rf=5, sw=1, tip=1),
}


def posed(kind, name, p=None):
    """draw one frame; returns (Image 48x48, anchors dict)"""
    p = p or dict(STYLES['A'], H=37 if kind == 'lian' else 38)
    q = dict(D); q.update(POSES[name])
    ch = LIAN_K if kind == 'lian' else KAEL_K
    if q.get('back'):
        return climb_back(kind, q, p, ch)
    fig = Fig(); b = body_frame(p); sw = p['sw']
    ux, dy = q['ux'], q['dy']
    for k in ('top', 'chin', 'sh', 'belt'):
        b[k] += dy
    b['crotch'] += dy
    b['hem'] = min(F - 1, b['hem'] + dy) if kind == 'lian' else min(F - 1, F - 3 + max(0, dy))
    sx0 = CX - sw // 2 + ux; sx1 = sx0 + sw - 1
    hx, hy = q['hd']
    # ---- staff geometry (needed early: carried on the back = drawn first)
    a = math.radians(q['st']); d = (math.sin(a), -math.cos(a))
    shx, shy = sx1 - 1, b['sh'] + 1
    hand = (shx + q['hand'][0], shy + q['hand'][1])
    up = q['up'] if q['up'] is not None else (hand[1] - (b['top'] + 2))
    dn = q['dn'] if q['dn'] is not None else (F - hand[1])
    if q['sback']:
        hand = (sx0 + 2, b['sh'] + 6); a = math.radians(-28); d = (math.sin(a), -math.cos(a)); up, dn = 14, 12
    s_top = (hand[0] + d[0] * up, hand[1] + d[1] * up)
    s_bot = (hand[0] - d[0] * dn, hand[1] - d[1] * dn)
    def staff():
        fig.part(line(s_bot[0], s_bot[1], s_top[0], s_top[1], 2), ch['wood'], sep=True)
        rx, ry = hand[0] + d[0] * (up - 3), hand[1] + d[1] * (up - 3)
        fig.part(line(rx, ry, rx + d[0], ry + d[1], 2), ch['gold'], flat=True)
    # ---- scarf tail / coat tail behind
    sa = math.radians(q['sc']); wv = q['sw']; L = q['sl']
    if kind == 'lian':
        nx, ny = CX - 2 + ux + hx, b['chin'] + 1
        dirv = (-math.sin(sa), math.cos(sa)); perp = (-dirv[1], dirv[0])
        pts_a, pts_b = [], []
        for i in range(5):
            t = i / 4; w = 1.6 - 0.6 * t
            off = math.sin(t * 3.1 + wv * 1.5) * 1.3 * t
            cxp = nx + dirv[0] * L * t + perp[0] * off; cyp = ny + dirv[1] * L * t + perp[1] * off
            pts_a.append((cxp + perp[0] * w, cyp + perp[1] * w)); pts_b.append((cxp - perp[0] * w, cyp - perp[1] * w))
        tip = (nx + dirv[0] * (L + 1.5), ny + dirv[1] * (L + 1.5))
        fig.part(poly(pts_a + [tip] + pts_b[::-1]), ch['scarf'])
    else:
        fl = q['fla']
        tail = poly([(sx0, b['sh'] + 3), (sx0 - 1, b['belt']), (sx0 - 4 - fl, b['hem']), (sx0 - 2 - fl, b['hem'] + 1), (CX + ux, b['hem']), (CX + ux, b['belt'])])
        fig.part(tail, ch['coat'])
    behind = q['sback'] or q['st'] < 0
    gem = (int(round(s_top[0])) + (1 if d[0] >= 0 else 0), int(round(s_top[1])))
    if behind:
        staff()
        if q['fl'] > 0 or q['sback']:
            put_tip(fig, kind, ch, gem, q['fl'] if q['fl'] > 0 else 0.6, as_part=True)
    # ---- back arm
    if q['bh'] is None:
        fig.part(rect(sx0 - 1, b['sh'] + 1, 2, b['belt'] - b['sh'] + 1), ch['coat_back'])
    else:
        bx, by = sx0 + 1 + q['bh'][0], b['sh'] + 1 + q['bh'][1]
        fig.part(line(sx0 + 1, b['sh'] + 1, bx, by, 2), ch['coat_back'])
        fig.part(rect(bx - 1, by - 1, 2, 2), ch['skin'])
    # ---- legs
    feet = []
    for i, (fx, lift, kdx, kdy) in enumerate(q['legs']):
        back = i == 0
        hipx = CX - 2 + ux if back else CX + 1 + ux
        hipy = b['crotch']
        ax, ay = CX + fx, F - lift - 2
        kx = (hipx + ax) / 2 + kdx; ky = (hipy + ay) / 2 + kdy
        m = line(hipx + 1, hipy, kx + 1, ky, 3) | line(kx + 1, ky, ax + 1, ay, 3) | rect(hipx, hipy, 3, 2)
        fig.part(m, ch['pants_back' if back else 'pants'], sep=not back)
        boot = rect(ax, ay, 3, 3) | {(ax + 3, ay + 1), (ax + 3, ay + 2)}
        fig.part(boot, ch['boot_back' if back else 'boot'], sep=not back)
        feet.append((ax + 1, F - lift))
    # ---- robe skirt / coat front
    if kind == 'lian':
        fla = q['fla']
        skirt = poly([(sx0, b['belt'] + 1), (sx1 + 1, b['belt'] + 1), (sx1 + 1, b['hem'] - 2), (CX + 1 + ux, b['hem'] - 1),
                      (sx0 - 2 - fla, b['hem'] + 1), (sx0 - 1, b['belt'] + 3)])
        fig.part(skirt, ch['coat'], sep=True)
    else:
        front = poly([(sx1 - 1, b['belt'] + 1), (sx1 + 1, b['belt'] + 1), (sx1 + 2, b['hem'] - 1), (CX + 1 + ux, b['hem'] - 1)])
        fig.part(front, ch['coat'], sep=True)
    torso = poly([(sx0, b['sh'] + 1), (sx0 + 1, b['sh']), (sx1, b['sh']), (sx1 + 1, b['sh'] + 1), (sx1, b['belt'] + 1), (sx0 + 1, b['belt'] + 1)])
    fig.part(torso, ch['coat'], sep=True)
    if kind == 'lian':
        fig.part(rect(sx0 + 1, b['belt'], sw - 1, 2), ch['belt'], sep=True)
        fig.part(rect(sx1 - 2, b['belt'], 2, 2), ch['gold'], flat=True)
    else:
        fig.part(rect(sx1 - 2, b['sh'] + 2, 2, b['belt'] - b['sh'] - 1), ch['shirt'], sep=True)
        fig.part(rect(sx1 - 3, b['sh'] + 2, 1, b['hem'] - b['sh'] - 3), ch['trim'], flat=True)
        fig.part(rect(sx0 + 1, b['belt'], sw - 1, 1), ch['belt'], sep=True)
        fig.part(rect(sx0 - 3 - q['fla'], b['hem'] - 1, CX + ux - sx0 + 3 + q['fla'], 1), ch['trim'], flat=True)
    # ---- head (+ hat / collar)
    pb = dict(p); bb = dict(b); bb['top'] += hy; bb['chin'] += hy
    hw = p['hw']; x0 = CX - hw // 2 + ux + hx; x1 = x0 + hw - 1; top, chin = bb['top'], bb['chin']
    skull = rect(x0, top, hw, chin - top + 1) - {(x0, top), (x1, top), (x0, chin), (x1, chin), (x0, chin - 1)}
    skull |= rect(x1 + 1, top + 3, 1, max(1, chin - top - 4))
    face = {c for c in skull if c[0] >= x0 + hw // 2 - 2 and c[1] >= top + 2}
    fig.part(face, ch['skin'])
    if kind == 'kael':
        spikes = rect(x0, top - 1, hw + 1, 2) | {(x0 + 1, top - 2), (x0 + 2, top - 2), (x0 + 5, top - 2), (x1 + 1, top + 1),
                                               (x0 - 1, top), (x0 - 1, top + 1), (x1 + 1, top + 2), (x0 - 2, top + 3), (x0 - 1, top + 2)}
        fringe = {(x, top + 2) for x in range(x0 + 2, x1 + 2)} | {(x1, top + 3), (x1 + 1, top + 3), (x1 - 2, top + 3)}
        backh = rect(x0 - 1, top + 1, 3, chin - top + 2) | {(x0 - 2 - (1 if q['sc'] > 60 else 0), chin), (x0 - 2, chin - 2)}
        fig.part((skull - face) | spikes | fringe | backh, ch['hair'], sep=True)
    else:
        fringe = {(x1, top + 2), (x1 - 2, top + 2), (x1 + 1, top + 2)}
        backh = rect(x0 - 1, top + 2, 2, chin - top) | {(x0 - 2, chin - 1), (x0, chin + 1)}
        fig.part((skull - face) | fringe | backh, ch['hair'], sep=True)
    ey = top + hd_eye(p)
    if q['eye'] == 'open':
        fig.dot({(x1 - 1, ey), (x1 - 1, ey + 1)}, ch['eye'])
    else:
        fig.dot({(x1 - 1, ey + 1), (x1 - 2, ey + 1)}, ch['eye'])
    anchors = {}
    if kind == 'lian':
        hh = p['hat']; tdx = q['tip'] - (1 if q['sc'] > 80 else 0)
        crown = poly([(x0 - 0.5, top + 1), (x1 + 1.5, top + 1), (x1, top - hh * 0.5), (CX + ux + hx, top - hh),
                      (x0 - 5 + tdx, top - hh + 1.5 + abs(tdx) * 0.5), (x0 - 2, top - hh * 0.55), (x0, top - hh * 0.3)])
        fig.part(crown, ch['hat'], sep=True)
        fig.part(rect(x0, top, x1 - x0 + 2, 1), ch['band'], sep=True)
        fig.part(rect(x0 - 3, top + 1, x1 - x0 + 7, 1) | {(x0 - 4, top + 2), (x1 + 4, top + 2)}, ch['hat'], sep=True)
        fig.part(rect(CX - 3 + ux, b['chin'] + 1, 7, 2) | {(CX + 2 + ux, b['chin'] + 3), (CX + 3 + ux, b['chin'] + 3), (CX + 3 + ux, b['chin'] + 4)}, ch['scarf'], sep=True)
        anchors['head'] = [x0 + hw // 2, top]
        anchors['hat_tip'] = [int(x0 - 5 + tdx), int(top - hh + 2)]
    else:
        collar = poly([(sx0 - 1, b['sh'] + 2), (x0 - 2, b['chin'] - 2), (x0 + 1, b['chin'] - 3), (x0 + 3, b['chin'] + 1), (sx1 + 1, b['sh'] + 1), (sx1, b['sh'] + 2)])
        fig.part(collar, ch['collar'], sep=True)
        anchors['head'] = [x0 + hw // 2, top]
        anchors['hat_tip'] = [x0 + 2, top - 2]
    # ---- staff in hand + front arm
    if not behind:
        staff()
    arm = line(shx, shy, hand[0], hand[1] - 1, 2) | rect(sx1 - 1, b['sh'], 2, 2)
    fig.part(arm, ch['sleeve'], sep=True)
    if kind == 'kael':
        fig.part(line(hand[0] - 1, hand[1] - 2, hand[0], hand[1] - 2, 1) | {(hand[0] - 2, hand[1] - 2)}, ch['trim'], flat=True)
    fig.part(rect(hand[0] - 1, hand[1] - 1, 2, 2), ch['skin'], sep=True)
    if q['fl'] > 0 and not behind:
        put_tip(fig, kind, ch, gem, q['fl'])
    im = fig.render()
    anchors.update(face=[x1, ey + 1], neck=[CX + ux + hx, b['chin'] + 2], back=[sx0 - 1, b['sh'] + 4],
                   hem=[CX + ux - 2, b['hem']], staff_gem=[gem[0], gem[1] - 2],
                   foot=[int(round(sum(f[0] for f in feet) / 2)), F + 1])
    if q.get('lying'):
        im, anchors = lie_down(kind, p)
    return im, anchors


def climb_back(kind, q, p, ch):
    """ladder frames 30-35: seen from behind (facing the ladder), staff strapped across the back.
    Same pivot as the side frames: lowest foot on row F (44), body centre CX. Hands grip rungs, so their
    rows do not follow the body bob (dy)."""
    fig = Fig(); b = body_frame(p); sw = p['sw']; ux, dy = q['ux'], q['dy']
    top0 = b['top']
    for k in ('top', 'chin', 'sh', 'belt', 'crotch', 'hem'):
        b[k] += dy
    sx0 = CX - sw // 2 + ux; sx1 = sx0 + sw - 1
    hw = p['hw']; x0 = CX - hw // 2 + ux; x1 = x0 + hw - 1; top, chin = b['top'], b['chin']
    kael = kind == 'kael'
    hem = (F - 3 + dy) if kael else b['hem']
    # ---- legs (behind the robe): hip -> boot; a lifted foot shows the boot sole (rung)
    feet = []
    for i, lift in enumerate((q['lf'], q['rf'])):
        hipx = (CX - 3 if i == 0 else CX + 1) + ux
        ax = CX - 4 if i == 0 else CX + 1          # feet stay on the rails' inner side
        ay = F - lift - 2
        m = line(hipx + 1, b['crotch'], ax + 1.5, ay, 3) | rect(hipx, b['crotch'], 3, 2)
        fig.part(m, ch['pants'] if i == 1 else ch['pants_back'], sep=i == 1)
        boot = rect(ax, ay, 4, 3)
        fig.part(boot, ch['boot'] if i == 1 else ch['boot_back'], sep=True)
        if lift:
            fig.dot({(ax + k, ay + 2) for k in range(4)}, ch['boot'][0])      # sole on the rung
        feet.append((ax + 2, F - lift))
    # ---- coat / robe (back): torso + skirt, hem lifts on the side of the raised knee
    ll = min(2, q['lf'] // 2); rl = min(2, q['rf'] // 2)
    if kael:
        body = poly([(sx0, b['sh'] + 1), (sx0 + 1, b['sh']), (sx1, b['sh']), (sx1 + 1, b['sh'] + 1), (sx1 + 1, b['belt'] + 1),
                     (sx1 + 3, hem - rl), (CX + ux + 1, hem), (CX + ux, hem), (sx0 - 3, hem - ll), (sx0, b['belt'] + 1)])
        fig.part(body, ch['coat'], sep=True)
        fig.dot({(CX + ux, y) for y in range(b['belt'] + 3, hem + 1)}, ch['coat'][0])          # back vent
        fig.dot({(x, hem - (ll if x < CX + ux else rl)) for x in range(sx0 - 2, sx1 + 3)}, ch['trim'][1])  # hem trim
        fig.part(rect(sx0 + 1, b['belt'], sw - 1, 1), ch['belt'], sep=True)
    else:
        skirt = poly([(sx0, b['belt'] + 1), (sx1 + 1, b['belt'] + 1), (sx1 + 2, hem - rl), (CX + ux, hem + 1), (sx0 - 2, hem - ll)])
        fig.part(skirt, ch['coat'], sep=True)
        torso = poly([(sx0, b['sh'] + 1), (sx0 + 1, b['sh']), (sx1, b['sh']), (sx1 + 1, b['sh'] + 1), (sx1, b['belt'] + 1), (sx0 + 1, b['belt'] + 1)])
        fig.part(torso, ch['coat'], sep=True)
        fig.part(rect(sx0 + 1, b['belt'], sw - 1, 2), ch['belt'], sep=True)
    # ---- staff strapped across the back (bottom left -> top right) + strap
    sb = (sx0 - 3, b['belt'] + 8); st = (sx1 + 5, top - 1)
    fig.part(line(sb[0], sb[1], st[0], st[1], 2), ch['wood'], sep=True)
    rx, ry = st[0] - 1.5, st[1] + 3
    fig.part(line(rx, ry, rx + 0.5, ry - 1, 2), ch['gold'], flat=True)
    fig.part(line(sx1, b['sh'] + 1, sx0 + 1, b['belt'] - 1, 1), ch['belt'], flat=True)
    gem = (int(st[0]) + 1, int(st[1]))
    put_tip(fig, kind, ch, gem, 0.65, as_part=True)
    # ---- scarf tail (Lian) hanging down the back
    if not kael:
        wv = q['sw']; nx = CX + ux
        tail = set()
        for k in range(9):
            xx = nx - 1 + round(wv * k / 6)
            tail |= {(xx, b['chin'] + 3 + k), (xx + 1, b['chin'] + 3 + k)} if k < 8 else {(xx, b['chin'] + 3 + k)}
        fig.part(tail, ch['scarf'], sep=True)
    # ---- head from behind: hair, ears
    skull = rect(x0, top, hw, chin - top + 1) - {(x0, top), (x1, top), (x0, chin), (x1, chin)}
    fig.part({(x0 - 1, top + 4), (x0 - 1, top + 5), (x1 + 1, top + 4), (x1 + 1, top + 5)}, ch['skin'], flat=True)
    if kael:
        spikes = rect(x0, top - 1, hw, 1) | {(x0 + 1, top - 2), (x0 + 3, top - 2), (x0 + 5, top - 2), (x0 - 1, top + 1), (x1 + 1, top + 1),
                                             (x0 - 1, top + 2), (x1 + 1, top + 2)}
        nape = {(x0 + 1, chin + 1), (x0 + 3, chin + 1), (x0 + 5, chin + 1), (x0 + 2, chin + 2), (x0 + 4, chin + 2)}
        fig.part(skull | spikes | nape, ch['hair'], sep=True)
        collar = poly([(sx0 - 1, b['sh'] + 2), (x0 - 1, chin - 1), (x0 + 1, chin - 2), (x0 + 1, chin), (x1, chin), (x1, chin - 2),
                       (x1 + 2, chin - 1), (sx1 + 2, b['sh'] + 2), (sx1 + 1, b['sh'] + 3), (sx0, b['sh'] + 3)])
        fig.part(collar, ch['collar'], sep=True)
        hat_tip = [x0 + 3, top - 2]
    else:
        nape = {(x0 + 1, chin + 1), (x0 + 3, chin + 1), (x1 - 1, chin + 1)}
        fig.part(skull | nape, ch['hair'], sep=True)
        fig.part(rect(CX - 4 + ux, chin + 1, 9, 2), ch['scarf'], sep=True)                     # scarf wrap
        hh = p['hat']; tp = q['tip']
        crown = poly([(x0 - 0.5, top + 1), (x1 + 1.5, top + 1), (x1 + 0.5, top - hh * 0.45), (CX + ux + 3 + tp, top - hh),
                      (CX + ux + 1 + tp * 0.5, top - hh * 0.8), (x0 + 0.5, top - hh * 0.45)])
        fig.part(crown, ch['hat'], sep=True)
        fig.part(rect(x0, top, hw + 1, 1), ch['band'], sep=True)
        fig.part(rect(x0 - 4, top + 1, hw + 8, 1) | rect(x0 - 2, top + 2, hw + 4, 1), ch['hat'], sep=True)
        hat_tip = [int(CX + ux + 3 + tp), int(top - hh + 1)]
    # ---- arms reaching for the rungs (drawn last: the motion has to read)
    hands = []
    for i, (hx, hy) in enumerate((q['lh'], q['rh'])):
        side = -1 if i == 0 else 1
        shx = sx0 if i == 0 else sx1; shy = b['sh'] + 1
        hx, hy = CX + hx, top0 + hy
        high = hy < shy - 6
        ex = shx + side * (2 if high else 3); ey = (shy + hy) / 2 + (0 if high else 3)   # elbow out to the side
        arm = line(shx, shy, ex, ey, 2) | line(ex, ey, hx, hy + 1, 2)
        fig.part(arm, ch['sleeve'], sep=True)
        fig.part(rect(hx - 1, hy - 1, 2, 2), ch['skin'], sep=True)
        hands.append([hx, hy])
    im = fig.render()
    anchors = dict(head=[x0 + hw // 2, top], hat_tip=hat_tip, face=[x0 + hw // 2, top + 5], neck=[CX + ux, chin + 2],
                   back=[CX + ux, b['sh'] + 5], hem=[CX + ux, hem], staff_gem=[gem[0], gem[1] - 2],
                   foot=[int(round(sum(f[0] for f in feet) / 2)), F + 1], hand_l=hands[0], hand_r=hands[1])
    return im, anchors


def lie_down(kind, p):
    """death2: the idle body rotated 90 deg (head to the back = left), lying on the ground line"""
    im, an = posed(kind, 'hurt2', p)
    bb = im.getbbox()
    body = im.crop(bb).rotate(90, expand=True)        # top -> left
    out = Image.new('RGBA', (CW, CH))
    ox = max(0, (CW - body.width) // 2); oy = F + 2 - body.height
    out.alpha_composite(body, (ox, oy))
    def tr(pt):  # rotate 90 CCW inside the crop, then offset
        x, y = pt[0] - bb[0], pt[1] - bb[1]
        return [ox + y, oy + (bb[2] - bb[0] - 1 - x)]
    an2 = {k: tr(v) for k, v in an.items()}
    an2['foot'] = [ox + body.width - 2, F + 1]
    return out, an2


def put_tip(fig, kind, ch, gem, fl, as_part=False):
    """flame (Lian) / crystal (Kael) on the staff head. as_part: behind the body -> painted as flat parts"""
    tmp = Fig() if as_part else fig
    if kind == 'lian':
        flame_k(tmp, gem[0], gem[1], fl, ch['flame'])
    else:
        crystal_k(tmp, gem[0], gem[1] + 1, 1.0 + 0.3 * (fl - 0.9), ch['crystal'])
    if as_part:
        for m, c in tmp.fx:
            if c != INK:
                fig.part(m, [c, c, c], flat=True)


def flame_k(fig, x, y, size, ramp):
    """key-colour flame: 3 layers (gm0 outer, gm1, gm2 core), no outline (effect)."""
    for k, c in enumerate(ramp):
        sc = 1 - k * 0.3
        r = 2.4 * size * sc; h = 6.5 * size * sc
        m = poly([(x - r, y), (x - r, y - r * 0.9), (x - r * 0.3, y - h * 0.75), (x + r * 0.2, y - h),
                  (x + r * 0.7, y - h * 0.55), (x + r, y - r * 0.8), (x + r, y), (x + r * 0.5, y + 0.6), (x - r * 0.5, y + 0.6)])
        fig.fx.append((m, c))


def crystal_k(fig, x, y, size, ramp):
    h = 5 * size; r = 2 * size
    outer = poly([(x, y - h), (x + r + .5, y - h * 0.45), (x, y + .5), (x - r - .5, y - h * 0.45)])
    inner = poly([(x + .5, y - h + 1.5), (x + r - .5, y - h * 0.45), (x + .5, y - 1)])
    edge = {(px + dx, py + dy) for (px, py) in outer for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))} - outer
    fig.fx.append((edge, INK))
    fig.fx.append((outer, ramp[0]))
    fig.fx.append((inner, ramp[1]))
    fig.fx.append(({(int(x + 1), int(y - h * 0.6)), (int(x + 1), int(y - h * 0.6) + 1)}, ramp[2]))


def recolor(im, look):
    """what the engine does: exact key -> HERO_LOOKS colour, then 32-colour Lab nearest"""
    from pal import quantize
    rep = {rgb(HERO_KEY[k])[:3]: rgb(v)[:3] for k, v in HERO_LOOKS.get(look, {}).items() if k in HERO_KEY}
    out = im.copy(); px = out.load()
    for y in range(out.height):
        for x in range(out.width):
            c = px[x, y]
            if c[3] and c[:3] in rep:
                px[x, y] = rep[c[:3]] + (255,)
    return quantize(out)


def check_keys(sheet):
    """every colour = a key colour, or a palette colour that is not a key value"""
    keys = {rgb(v)[:3] for v in HERO_KEY.values()}
    pal = {rgb(h)[:3] for h in PALETTE}
    used = {c[:3] for c in sheet.getdata() if c[3]}
    nonkey = used - keys
    return dict(colors=len(used), key_colors=len(used & keys), nonkey_colors=sorted('#%02x%02x%02x' % c for c in nonkey),
                nonkey_off_palette=sorted('#%02x%02x%02x' % c for c in nonkey - pal),
                semi_alpha=len({c[3] for c in sheet.getdata()} - {0, 255}))


def build_sheets():
    res = {}
    anchors_all = {}
    for kind in ('lian', 'kael'):
        frames, anchors = [], {}
        for i, name in enumerate(FRAMES):
            im, an = posed(kind, name)
            frames.append(im); an = {k: [int(v[0]), int(v[1])] for k, v in an.items()}
            anchors[name] = dict(index=i, **an)
        sheet = Image.new('RGBA', (CW * len(FRAMES), CH))
        for i, im in enumerate(frames):
            sheet.alpha_composite(im, (i * CW, 0))
        sheet.save(os.path.join(OUT, f'{kind}_sheet.png'))
        res[kind] = (sheet, frames, check_keys(sheet))
        anchors_all[kind] = anchors
        print(kind, res[kind][2])
    return res, anchors_all


def sheet_previews(res):
    import shutil
    # 30-frame grid x3 (looks: hero0 for Lian, kael for Kael), 10 per row, labels
    cols = 10; sc = 3; lab_h = 12
    blocks = []
    for kind, look in (('lian', 'hero0'), ('kael', 'kael')):
        frames = [recolor(f, look) for f in res[kind][1]]
        g = Image.new('RGBA', (cols * CW * sc, -(-len(FRAMES) // cols) * (CH * sc + lab_h) + 16), rgb('#4e4264'))
        dr = ImageDraw.Draw(g)
        dr.text((4, 2), f'{kind}_sheet.png  look={look}  (x{sc}, 48x48 cells, heroFrame order)', fill=rgb('#fffaf0'))
        for i, f in enumerate(frames):
            cx, cy = (i % cols) * CW * sc, 16 + (i // cols) * (CH * sc + lab_h)
            dr.rectangle([cx, cy, cx + CW * sc - 1, cy + CH * sc - 1], outline=rgb('#6e6284'))
            dr.line([cx, cy + (F + 2) * sc, cx + CW * sc - 1, cy + (F + 2) * sc], fill=rgb('#342a48'))
            g.alpha_composite(f.resize((CW * sc, CH * sc), Image.NEAREST), (cx, cy))
            dr.text((cx + 3, cy + CH * sc), f'{i} {FRAMES[i]}', fill=rgb('#e6c48e'))
        blocks.append(g)
    full = Image.new('RGBA', (blocks[0].width, sum(b.height for b in blocks)))
    y = 0
    for b in blocks:
        full.alpha_composite(b, (0, y)); y += b.height
    full.convert('RGB').save(os.path.join(PRE, 'hero_v3_frames_x3.png'))
    # GIFs (x4 on the plains-ish background), engine timings: idle 4 fps, run 12 fps
    acts = {'idle': ([0, 1, 2, 3], 250), 'run': ([4, 5, 6, 7, 8, 9], 83), 'cast': ([25, 12, 13, 14, 0], 110),
            'jump': ([23, 20, 10, 21, 11, 22, 23, 0], 120), 'climb': ([30, 31, 32, 33], 125),
            'climbidle': ([34, 35], 500), 'climb_old': ([16, 17], 167)}
    for kind, look in (('lian', 'hero0'), ('kael', 'kael')):
        frames = [recolor(f, look) for f in res[kind][1]]
        for act, (idx, ms) in acts.items():
            imgs = []
            for i in idx:
                bgi = Image.new('RGBA', (CW, CH), rgb('#9a90aa'))
                if act.startswith('climb'):      # ladder like ladderTile (rails 8 art px apart, rungs every 5)
                    dl = ImageDraw.Draw(bgi)
                    for rx in (CX - 5, CX + 4):
                        dl.rectangle([rx, 0, rx, CH], fill=rgb('#6e4630'))
                    off = (idx.index(i) * 2) % 5 if act == 'climb' else 0
                    for ry in range(off - 5, CH, 5):
                        dl.rectangle([CX - 5, ry, CX + 4, ry], fill=rgb('#94663e'))
                else:
                    ImageDraw.Draw(bgi).rectangle([0, F + 2, CW, CH], fill=rgb('#52783a'))
                bgi.alpha_composite(frames[i])
                imgs.append(bgi.resize((CW * 4, CH * 4), Image.NEAREST).convert('P', palette=Image.ADAPTIVE, colors=64))
            imgs[0].save(os.path.join(PRE, f'hero_v3_{kind}_{act}.gif'), save_all=True, append_images=imgs[1:], duration=ms, loop=0, disposal=2)
    # looks check: Lian sheet idle0 + cast1 in every HERO_LOOKS entry
    looks = [k for k in HERO_LOOKS if not k.startswith('kael')]
    g = Image.new('RGBA', (len(looks) * (CW * 2 + 4) + 4, CH * 2 * 2 + 30), rgb('#4e4264'))
    dr = ImageDraw.Draw(g)
    for j, lk in enumerate(looks):
        for r, fi in enumerate((0, 13)):
            g.alpha_composite(recolor(res['lian'][1][fi], lk).resize((CW * 2, CH * 2), Image.NEAREST), (4 + j * (CW * 2 + 4), 14 + r * CH * 2))
        dr.text((4 + j * (CW * 2 + 4), 2), lk, fill=rgb('#fffaf0'))
    g.convert('RGB').save(os.path.join(PRE, 'hero_v3_looks.png'))


def save_anchors(anchors_all):
    note = ('hero v3 sheets (assets/design/out/hero_v3/lian_sheet.png, kael_sheet.png) 48x48 cells, x right / y down inside '
            'the cell, sprite faces right. Mirror x (47-x) when facing left. Generated by assets/pipeline/hero_v3.py from the pose model.')
    path = os.path.join(ROOT, 'assets', 'specs', 'hero_anchors.json')
    old = json.load(open(path))
    prev = old.get('old_hero_png') or {'note': old.get('note'), 'frames': old.get('frames')}   # keep the hero.png anchors once
    out = {'note': note, 'frames': anchors_all['lian'], 'kael_frames': anchors_all['kael'], 'old_hero_png': prev}
    json.dump(out, open(path, 'w'), ensure_ascii=False, indent=1)


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True); os.makedirs(PRE, exist_ok=True)
    MAN = man()
    made = {}
    for k, p in STYLES.items():
        made['lian_' + k] = (lian(p).render(), p)
    made['kael_A'] = (kael(dict(STYLES['A'], H=38)).render(), dict(STYLES['A'], H=38))
    report = {}
    for name, (im, p) in made.items():
        im.save(os.path.join(OUT, name + '.png'))
        bb = im.getbbox()
        body_top = F - p['H'] + 1
        bad, alpha = check_palette(im)
        report[name] = dict(bbox=bb, total_h=bb[3] - bb[1], body_h=F - body_top + 2, head=p['head'],
                            heads=round((F - body_top + 1) / p['head'], 2), colors=count_colors(im),
                            off_palette=len(bad), semi_alpha=len(alpha))
        print(name, report[name])
    # silhouettes (black) for the readability check
    sil = Image.new('RGBA', (CW * len(made) + 8 * (len(made) + 1), CH + 8), rgb('#9a90aa'))
    for i, (name, (im, p)) in enumerate(made.items()):
        s = Image.new('RGBA', im.size, (0, 0, 0, 0))
        s.paste(Image.new('RGBA', im.size, rgb(INK)), (0, 0), im)
        sil.alpha_composite(s, (8 + i * (CW + 8), 4))
    sil.resize((sil.width * 4, sil.height * 4), Image.NEAREST).save(os.path.join(PRE, 'hero_v3_silhouettes.png'))
    # lineup at game screen scale: hero / NPC art px x2, fine-dot monsters x1
    old = frame('hero', 0)
    items = [(old, 2, 'old hero')]
    for name in ('lian_A', 'lian_B', 'lian_C', 'kael_A'):
        im = made[name][0]; items.append((im.crop(im.getbbox()), 2, name))
    items += [(frame('npc_hatman_idle', 0), 2, 'npc hat'), (frame('npc_woman_idle', 0), 2, 'npc wom')]
    items += [(frame('m_skel_f25', 0, FINE), 1, 'skel f'), (frame('m_ghoul_f2', 0, FINE), 1, 'ghoul f')]
    lu = lineup(items, 'REQ-DEV-007 hero v3 - game screen pixels (hero/NPC art x2, fine monsters x1). 640x480 screen.')
    lu.convert('RGB').save(os.path.join(PRE, 'hero_v3_lineup.png'))
    lu.resize((lu.width * 3, lu.height * 3), Image.NEAREST).convert('RGB').save(os.path.join(PRE, 'hero_v3_lineup_x3.png'))
    # close-up sheet of the drafts (x8)
    cs = Image.new('RGBA', (CW * len(made) + 8 * (len(made) + 1), CH + 8), rgb('#4e4264'))
    for i, (name, (im, p)) in enumerate(made.items()):
        cs.alpha_composite(im, (8 + i * (CW + 8), 4))
    cs.resize((cs.width * 8, cs.height * 8), Image.NEAREST).save(os.path.join(PRE, 'hero_v3_closeup_x8.png'))
    json.dump(report, open(os.path.join(OUT, 'report.json'), 'w'), ensure_ascii=False, indent=1)
    # 30-frame sheets (REQ-DEV-007 step 2: A ratio adopted)
    res, anchors_all = build_sheets()
    sheet_previews(res)
    save_anchors(anchors_all)
    json.dump({k: v[2] for k, v in res.items()}, open(os.path.join(OUT, 'sheet_report.json'), 'w'), indent=1)
