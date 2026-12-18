"""REQ-DEV-007 hero v3 drafts: slim (not SD) Lian / Kael idle key poses, drawn pixel by pixel in code.

Original art (made here, CC0-compatible). No reference image is copied: only proportions and
shading principles were measured (see assets/specs/hero_redesign.md section 0).

Rules: assets/ART_GUIDE.md - 32 colours only, outline #0d0a14, light from upper right
(sheets face right), 3-step shading per material, no alpha, no gradients.

Cell 48x48 art px, drawn by the game at x2 (same as the current hero.png / town NPCs).
Feet: last filled row 44, outline row 45 (= 2 px above the cell bottom, same pivot as hero.png).
Body centre x = 24.

usage: python3 assets/pipeline/hero_v3.py
  -> assets/design/out/hero_v3/{lian_A,lian_B,lian_C,kael_A}.png  (48x48, 1 frame each)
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
