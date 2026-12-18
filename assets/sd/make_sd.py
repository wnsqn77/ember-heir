"""SD (super-deformed) pixel heroes for 잿불의 계승자 — drawn pixel by pixel in code (original art, CC0).

Rules: assets/sd/STYLE_GUIDE.md. Output: assets/sd/*.png (transparent, exact pixel size, <= 24 colours).
Game code is not touched; developers wire the sheets in later.

usage: python3 assets/sd/make_sd.py            -> drafts + final sheets + previews
"""
import json, math, os
from PIL import Image

OUT = os.path.dirname(os.path.abspath(__file__))
CW, CH = 64, 48            # cell
FOOT = 45                  # lowest row of the feet
CX = 28                    # body centre x (room in front for the staff swing)
INK = '#0d0a14'


def rgb(h):
    return (int(h[1:3], 16), int(h[3:5], 16), int(h[5:7], 16), 255)


# ---------------------------------------------------------------- shapes (pixel sets)
def ellipse(cx, cy, rx, ry):
    s = set()
    for y in range(int(cy - ry) - 1, int(cy + ry) + 2):
        for x in range(int(cx - rx) - 1, int(cx + rx) + 2):
            if ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= 1:
                s.add((x, y))
    return s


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


def line(x0, y0, x1, y1, w=2):
    s = set(); n = int(max(abs(x1 - x0), abs(y1 - y0)) * 2) + 1
    for i in range(n + 1):
        t = i / n; x = x0 + (x1 - x0) * t; y = y0 + (y1 - y0) * t
        for dx in range(w):
            for dy in range(w):
                s.add((int(round(x - w / 2 + dx + .01)), int(round(y - w / 2 + dy + .01))))
    return s


# ---------------------------------------------------------------- canvas with 3-step shading
class Frame:
    def __init__(s):
        s.layers = []   # (mask, ramp)
        s.over = {}     # final pixel overrides (eyes, highlights)
        s.fx = []       # effect pixels drawn after the outline, no outline

    def part(s, mask, ramp, flat=False):
        s.layers.append((set(mask), ramp, flat))

    def render(s):
        px = {}
        for mask, ramp, flat in s.layers:
            dark, mid, light = (ramp + [ramp[-1]] * 3)[:3]
            for (x, y) in mask:
                if flat:
                    c = mid
                elif (x - 1, y) not in mask or (x, y - 1) not in mask:
                    c = light                                    # light from upper left
                elif (x + 1, y) not in mask or (x, y + 1) not in mask or (x + 1, y + 1) not in mask:
                    c = dark
                else:
                    c = mid
                px[(x, y)] = c
        for p, c in s.over.items():
            if p in px:
                px[p] = c
        img = Image.new('RGBA', (CW, CH))
        for (x, y), c in px.items():
            if 0 <= x < CW and 0 <= y < CH:
                img.putpixel((x, y), rgb(c))
        # 1px dark outline around the silhouette (4-neighbour)
        out = [(x, y) for y in range(CH) for x in range(CW) if img.getpixel((x, y))[3] == 0 and any(
            0 <= x + dx < CW and 0 <= y + dy < CH and img.getpixel((x + dx, y + dy))[3]
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))]
        for p in out:
            img.putpixel(p, rgb(INK))
        for (x, y), c in s.fx:
            if 0 <= x < CW and 0 <= y < CH:
                img.putpixel((x, y), rgb(c))
        return img


# ---------------------------------------------------------------- characters
LIAN = dict(
    hair=['#1e1830', '#342a48', '#4e4264'], skin=['#bf9058', '#e6c48e', '#e6c48e'],
    cloth=['#8e2230', '#c63a34', '#ef6a3a'], hat=['#5a1424', '#8e2230', '#c63a34'],
    scarf=['#ef6a3a', '#ffa630', '#ffe070'], band=['#ffa630', '#ffe070', '#ffe070'],
    wood=['#4a2e22', '#6e4630', '#94663e'], boot=['#2a1a18', '#4a2e22', '#6e4630'],
    eye=INK, shine='#fffaf0', blush='#ef6a3a', mouth='#8e2230',
    orb=['#ef6a3a', '#ffa630', '#ffe070', '#fffaf0'],
)
KAEL = dict(
    hair=['#9a90aa', '#d4cede', '#fffaf0'], skin=['#bf9058', '#e6c48e', '#e6c48e'],
    cloth=['#1e3458', '#2e5284', '#4a7eb6'], trim=['#4a7eb6', '#82b6e2', '#c4e8ff'],
    wood=['#1e3458', '#4a7eb6', '#82b6e2'], boot=['#1e1830', '#1e3458', '#2e5284'],
    eye='#1e3458', shine='#fffaf0', blush='#ef6a3a', mouth='#8e2230',
    orb=['#4a7eb6', '#82b6e2', '#c4e8ff', '#fffaf0'],
)

# draft styles for Lian (task 1)
STYLES = {
    'A': dict(head=(8, 7), hat='tall', scarf=6, robe=(5, 7, 10), legs=4, label='A 높은 모자'),
    'B': dict(head=(9, 8), hat='floppy', scarf=9, robe=(5, 7, 9), legs=3, label='B 큰 머리·처진 모자'),
    'C': dict(head=(7, 6), hat='straight', scarf=5, robe=(4, 6, 11), legs=5, label='C 날씬 2.5등신'),
}


def flame(f, x, y, size, ramp, phase=0):
    """teardrop flame, base at (x, y), pointing up; 4 colours outer -> core. Drawn as fx (no outline)."""
    r = 2.2 * size; h = 5 * size
    sway = (-1, 0, 1, 0)[phase % 4] * 0.6 * size
    layers = []
    for k, c in enumerate(ramp):
        sc = 1 - k * 0.24
        m = ellipse(x, y - r * sc * 0.6, r * sc, r * sc) | poly([(x - r * sc * 0.9, y - r * sc), (x + r * sc * 0.9, y - r * sc), (x + sway, y - h * sc)])
        layers.append((m, c))
    for m, c in layers:
        for p in m:
            f.fx.append((p, c))


def draw(ch, st, pose, is_kael=False):
    f = Frame()
    b = pose.get('bob', 0)
    lean = pose.get('lean', 0)
    hrx, hry = st['head']
    rt, rb, rl = st['robe']                        # robe top half-width, bottom half-width, length
    legs = st['legs']
    body_bottom = FOOT - legs + 1 + b
    robe_top = body_bottom - rl
    hx, hy = CX - 1 + lean, robe_top - hry + 2     # head centre
    # ---- scarf / coat tails behind
    ph = pose.get('wave', 0)
    if not is_kael:
        L = st['scarf'] + pose.get('scarf_len', 0); up = pose.get('scarf_up', 0)
        y0 = robe_top + 1
        for k, dy in enumerate((0, 2)):
            pts = [(hx - 4, y0 + dy), (hx - 4, y0 + dy + 2)]
            tail = [(hx - 4 - L * (i / 3), y0 + dy + 1 + math.sin(ph + i * 1.3 + k) * 1.4 - up * i / 3) for i in range(1, 4)]
            m = set()
            prev = (hx - 4, y0 + dy + 1)
            for j, t in enumerate(tail):
                m |= line(prev[0], prev[1], t[0], t[1], 2 if j == 0 else 1); prev = t
            m |= {(int(t[0]) - 1, int(t[1])), (int(t[0]) - 1, int(t[1]) + 1)}   # tail tip
            f.part(m, ch['scarf'])
    else:  # long coat tail flaring behind
        fl = pose.get('coat_flare', 0)
        f.part(poly([(CX - rt, robe_top + 3), (CX - rb - 2 - fl, FOOT - 1 + b * 0), (CX - rb + 3, FOOT - 1)]), ch['cloth'])
    # ---- staff (behind body when held back)
    ang = math.radians(pose.get('staff', 8))
    hand = (CX + rt + 5 + lean + pose.get('hand_dx', 0), robe_top + 5 + pose.get('hand_dy', 0))
    d = (math.sin(ang), -math.cos(ang))
    top = (hand[0] + d[0] * 20, hand[1] + d[1] * 20); bot = (hand[0] - d[0] * 9, hand[1] - d[1] * 9)
    staff_mask = line(bot[0], bot[1], top[0], top[1], 2)
    # ---- legs + boots
    for i, (dx, dy) in enumerate(pose.get('legs', [(-2, 0), (2, 0)])):
        lx = CX - 1 + dx + (0 if i == 0 else 0)
        m = rect(lx, body_bottom - 1 + dy, 3, legs + 1)
        f.part({p for p in m if p[1] < FOOT - 1 + dy}, ch['boot'] if is_kael else ['#2a1a18', '#342a48', '#4e4264'])
        f.part(rect(lx - (1 if dx < 0 else 0), FOOT - 1 + dy, 4, 2), ch['boot'])
    # ---- body
    if is_kael:
        robe = poly([(CX - rt, robe_top), (CX + rt + 1, robe_top), (CX + rb, body_bottom + 2), (CX - rb, body_bottom + 2)])
    else:
        robe = poly([(CX - rt, robe_top), (CX + rt + 1, robe_top), (CX + rb, body_bottom), (CX - rb, body_bottom)])
    f.part(robe, ch['cloth'])
    if is_kael:  # coat opening + trim down the front
        f.part(rect(CX + rt - 1, robe_top + 2, 2, rl + 1), ch['trim'], flat=True)
        f.part(rect(CX - rb, body_bottom + 1, rb * 2, 1), ch['trim'], flat=True)
    # back arm (behind body = drawn before? keep simple: small sleeve on the back side)
    f.part(ellipse(CX - rt - 0.5 + lean * 0.5, robe_top + 4 + pose.get('back_dy', 0), 2, 3), ch['cloth'])
    # ---- high collar (Kael): rises behind the head
    if is_kael:
        f.part(poly([(hx - hrx - 1, robe_top + 2), (hx - hrx - 2, hy + 1), (hx - hrx + 3, hy + 3), (hx + 2, robe_top + 1)]), ch['trim'])
    # ---- head, hair
    head = ellipse(hx, hy, hrx, hry)
    hair_top = hy - 2
    hair = {p for p in head if p[1] < hair_top or (p[0] < hx - 3 and p[1] < hy + 2)}
    for x in range(hx - hrx, hx - 3, 2):   # ragged ends of the back hair
        hair.add((x, hy + 2)); hair.add((x, hy + 3))
    # fringe: jagged edge over the forehead
    for x in range(hx - 2, hx + hrx):
        if (x - hx) % 3 != 2:
            hair.add((x, hair_top))
    if is_kael:   # long white hair falling behind, to the shoulders, moving with the wind
        hw = pose.get('wave', 0)
        hair |= poly([(hx - hrx + 1, hy - 3), (hx - 1, hy - 4), (hx - 2, hy + hry + 3), (hx - hrx - 2 - math.sin(hw) * 1.2, hy + hry + 4), (hx - hrx - 2, hy + 2)])
        hair |= poly([(hx - hrx - 1, hy - 4), (hx + 3, hy - hry - 1), (hx + hrx, hy - 3), (hx - 1, hy - 1)])
        hair.add((hx + 1, hy - hry - 1)); hair.add((hx + 2, hy - hry - 2))      # a single raised strand
    face = head - hair
    f.part(face, ch['skin'])
    f.part(hair, ch['hair'])
    # face details (3/4 side view, both eyes)
    ey = hy - 1 + pose.get('eye_dy', 0)
    blink = pose.get('blink', False)
    for ex in (hx + 1, hx + 5):
        if blink:
            f.over[(ex, ey + 2)] = ch['eye']; f.over[(ex + 1, ey + 2)] = ch['eye']
        else:
            for yy in range(3):
                for xx in range(2):
                    f.over[(ex + xx, ey + yy)] = ch['eye']
            f.over[(ex, ey)] = ch['shine']                      # 1px highlight, upper left
    f.over[(hx + 7, ey + 3)] = ch['blush']; f.over[(hx, ey + 3)] = ch['blush']
    f.over[(hx + 4, ey + 4)] = ch['mouth'] if not pose.get('shout') else INK
    if pose.get('shout'):
        f.over[(hx + 4, ey + 5)] = ch['mouth']
    # ---- hat (Lian)
    if not is_kael:
        lag = pose.get('hat_lag', 0)
        by = hy - hry + 3
        if st['hat'] == 'tall':
            brim = ellipse(hx, by, hrx + 3, 2)
            cone = poly([(hx - 6, by - 1), (hx + 5, by - 1), (hx + 1, by - 9), (hx - 4 + lag, by - 15), (hx - 8 + lag, by - 14), (hx - 4, by - 8)])
            band = {p for p in cone if by - 3 <= p[1] <= by - 2}
        elif st['hat'] == 'floppy':
            brim = ellipse(hx, by, hrx + 4, 2.4)
            cone = poly([(hx - 7, by - 1), (hx + 6, by - 1), (hx + 2, by - 8), (hx - 2 + lag, by - 12), (hx - 9 + lag, by - 10), (hx - 11 + lag, by - 7), (hx - 6 + lag, by - 8), (hx - 5, by - 6)])
            band = {p for p in cone if by - 3 <= p[1] <= by - 2}
        else:
            brim = ellipse(hx, by, hrx + 3, 1.8)
            cone = poly([(hx - 5, by - 1), (hx + 5, by - 1), (hx + 1 + lag * 0.5, by - 15), (hx - 1 + lag * 0.5, by - 15)])
            band = {p for p in cone if by - 3 <= p[1] <= by - 2}
        f.part(cone - band, ch['hat'])
        f.part(band, ch['band'])
        f.part(brim, ch['hat'])
    # ---- scarf wrap at the neck (Lian)
    if not is_kael:
        f.part(ellipse(hx - 0.5, robe_top + 1, 5, 1.8), ch['scarf'])
    # ---- staff in front + hand
    f.part(staff_mask, ch['wood'])
    f.part(ellipse(hand[0] - 1, hand[1], 2.2, 2), ch['cloth'])           # sleeve
    f.part(rect(hand[0] - 0.5, hand[1] - 1, 2, 2), ch['skin'], flat=True)  # hand
    # ---- staff head
    if not is_kael:
        flame(f, top[0], top[1] + 1, pose.get('flame', 1.0), ch['orb'][::1], pose.get('fphase', 0))
    else:
        s = pose.get('flame', 1.0)
        cr = poly([(top[0], top[1] - 5 * s), (top[0] + 2.4 * s, top[1]), (top[0], top[1] + 2), (top[0] - 2.4 * s, top[1])])
        f.part(cr, ch['orb'][:3])
        f.over[(int(top[0]) - 1, int(top[1] - 2 * s))] = ch['orb'][3]
    # ---- effects
    for e in pose.get('fx', []):
        kind = e[0]
        if kind == 'orb':
            _, x, y, r = e
            for k, c in enumerate(ch['orb']):
                for p in ellipse(x, y, r * (1 - k * 0.25), r * (1 - k * 0.25)):
                    f.fx.append((p, c))
        elif kind == 'spark':
            _, x, y = e
            for p in [(x, y - 2), (x, y + 2), (x - 2, y), (x + 2, y), (x, y)]:
                f.fx.append((p, ch['orb'][2]))
            f.fx.append(((x, y), ch['orb'][3]))
        elif kind == 'arc':
            _, x, y, r = e
            for a in range(-70, 75, 4):
                t = math.radians(a)
                for rr, c in ((r, ch['orb'][1]), (r - 1, ch['orb'][2]), (r - 2, ch['orb'][3])):
                    f.fx.append(((int(round(x + math.cos(t) * rr)), int(round(y + math.sin(t) * rr))), c))
        elif kind == 'shard':
            _, x, y = e
            for p in poly([(x - 4, y), (x + 5, y - 1), (x + 7, y), (x + 5, y + 1)]):
                f.fx.append((p, ch['orb'][1]))
            for p in line(x - 1, y, x + 5, y, 1):
                f.fx.append((p, ch['orb'][3]))
    return f.render()


# ---------------------------------------------------------------- animations
def anims():
    A = {}
    A['idle'] = [dict(bob=0, wave=0, fphase=0), dict(bob=0, wave=1, fphase=1),
                 dict(bob=1, wave=2, fphase=2, hand_dy=1, blink=True), dict(bob=1, wave=3, fphase=3, hand_dy=1)]
    # bouncy run: contact (squash low) -> push -> airborne high
    step = [((-4, 0), (3, -2)), ((-3, -1), (2, -3)), ((-1, -3), (1, -2)),
            ((3, -2), (-4, 0)), ((2, -3), (-3, -1)), ((1, -2), (-1, -3))]
    bobs = [1, -1, -3, 1, -1, -3]
    A['run'] = [dict(bob=bobs[i], lean=1, legs=list(step[i]), wave=i * 1.1, scarf_len=3, hat_lag=2 if bobs[i] < 0 else 1,
                     staff=22, hand_dx=-1, fphase=i, coat_flare=3) for i in range(6)]
    A['jump'] = [dict(bob=-1, legs=[(-2, -3), (2, -2)], staff=-10, hand_dy=-2, scarf_up=-2, hat_lag=3, wave=0, coat_flare=2),
                 dict(bob=-2, legs=[(-2, -3), (2, -4)], staff=0, hand_dy=-3, scarf_up=0, hat_lag=1, wave=1, coat_flare=3),
                 dict(bob=0, legs=[(-3, 0), (2, 0)], staff=15, hand_dy=-1, scarf_up=4, hat_lag=-2, wave=2, coat_flare=4)]
    A['attack'] = [dict(bob=1, lean=-1, staff=-55, hand_dx=-3, hand_dy=-2, back_dy=-1, legs=[(-3, 0), (2, 0)]),
                   dict(bob=0, lean=1, staff=40, hand_dx=1, hand_dy=-1, legs=[(-3, 0), (3, 0)], shout=True),
                   dict(bob=0, lean=2, staff=95, hand_dx=3, hand_dy=1, legs=[(-4, 0), (3, 0)], flame=1.3, shout=True, fx=[('arc', 36, 32, 9)]),
                   dict(bob=1, lean=1, staff=40, hand_dx=1, legs=[(-3, 0), (2, 0)])]
    A['cast'] = [dict(bob=0, staff=0, hand_dy=-4, flame=1.3, fphase=0),
                 dict(bob=-1, staff=-5, hand_dy=-5, flame=1.7, fphase=1, fx=[('spark', 42, 9), ('spark', 30, 6)]),
                 dict(bob=0, lean=1, staff=35, hand_dx=2, hand_dy=-2, flame=1.1, shout=True, fx=[('orb', 50, 24, 4)]),
                 dict(bob=1, staff=12, flame=1.0, fphase=3)]
    return A


def kael_fx(pose):
    """Kael attacks with ice: arcs and orbs use his ramp already; cast throws a shard instead of an orb."""
    p = dict(pose); p['fx'] = [('shard', e[1] - 2, e[2]) if e[0] == 'orb' else e for e in pose.get('fx', [])]
    return p


# ---------------------------------------------------------------- output
def colours(img):
    return {c[:3] for c in img.getdata() if c[3]}


def strip(frames):
    s = Image.new('RGBA', (CW * len(frames), CH))
    for i, fr in enumerate(frames):
        s.paste(fr, (i * CW, 0))
    return s


def preview(img, scale=4, bg=(36, 30, 52, 255)):
    p = Image.new('RGBA', img.size, bg); p.alpha_composite(img)
    return p.resize((img.width * scale, img.height * scale), Image.NEAREST)


def main():
    os.makedirs(os.path.join(OUT, 'drafts'), exist_ok=True)
    os.makedirs(os.path.join(OUT, 'preview'), exist_ok=True)
    A = anims()
    # 1) drafts: idle frame + run frame + cast frame for each style
    rows = []
    for k, st in STYLES.items():
        fr = [draw(LIAN, st, A['idle'][0]), draw(LIAN, st, A['run'][2]), draw(LIAN, st, A['cast'][1])]
        s = strip(fr); s.save(os.path.join(OUT, 'drafts', f'lian_draft_{k}.png')); rows.append(s)
        # silhouette check: black fill
        sil = Image.new('RGBA', s.size)
        for x in range(s.width):
            for y in range(s.height):
                if s.getpixel((x, y))[3]:
                    sil.putpixel((x, y), (13, 10, 20, 255))
        sil.save(os.path.join(OUT, 'drafts', f'lian_draft_{k}_silhouette.png'))
    sheet = Image.new('RGBA', (CW * 3, CH * 3))
    for i, r in enumerate(rows):
        sheet.paste(r, (0, i * CH))
    preview(sheet, 4).save(os.path.join(OUT, 'preview', 'drafts_ABC.png'))
    # 2) final: chosen style
    chosen = STYLES[CHOSEN]
    meta = {'cell': [CW, CH], 'foot_y': FOOT, 'body_x': CX, 'facing': 'right', 'anims': {}}
    pal = set()
    for who, ch, kael in (('lian', LIAN, False), ('kael', KAEL, True)):
        full = []
        for name, poses in A.items():
            frames = [draw(ch, chosen, kael_fx(p) if kael else p, kael) for p in poses]
            s = strip(frames); s.save(os.path.join(OUT, f'{who}_{name}.png')); full.append(s)
            pal |= colours(s)
            meta['anims'].setdefault(name, {'frames': len(poses), 'fps': {'idle': 6, 'run': 12, 'jump': 8, 'attack': 14, 'cast': 10}[name]})
            gif = [preview(f, 4) for f in frames]
            gif[0].save(os.path.join(OUT, 'preview', f'{who}_{name}.gif'), save_all=True, append_images=gif[1:],
                        duration=int(1000 / meta['anims'][name]['fps']), loop=0)
        W = max(s.width for s in full)
        sh = Image.new('RGBA', (W, CH * len(full)))
        for i, s in enumerate(full):
            sh.paste(s, (0, i * CH))
        sh.save(os.path.join(OUT, f'{who}_sheet.png'))
        preview(sh, 3).save(os.path.join(OUT, 'preview', f'{who}_sheet.png'))
    meta['rows'] = list(A.keys())
    meta['colours'] = sorted('#%02x%02x%02x' % c for c in pal)
    json.dump(meta, open(os.path.join(OUT, 'sd_sheets.json'), 'w'), indent=1)
    print('drafts + sheets written; colours used:', len(pal))
    assert len(pal) <= 24, 'palette over 24 colours'


CHOSEN = 'B'

if __name__ == '__main__':
    main()
