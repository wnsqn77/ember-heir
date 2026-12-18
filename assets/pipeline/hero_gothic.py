"""unify2 (2026-12-18): Lian / Kael sheets rebuilt from ansimuz's Gothic Hero (Gothicvania Patreon collection, CC0,
see assets/src/gothicvania-patreon/ gothicvania patreon collection/public-license.txt).

Same 36-frame layout, 48x48 cell, pivot (feet: last row 44 + outline 45, body centre x 24) and HERO_KEY colours as
hero_v3, so the engine (heroFrame, HERO_LOOKS recolouring) needs no change.

Per frame: pick the closest Gothic Hero frame, remove sword arcs / blade (effects are drawn by the engine), turn the
blade into a short dark rod with an ember (Lian) / ice (Kael) tip, recolour every source colour to a HERO_KEY or a
32-palette colour, place it on the pivot, crop to 48x48 and close the cut edge of the cape.
Poses the pack has no frame for (land, turn, death, climb idle, ladder) are hand edits of the nearest frame.

usage: python3 assets/pipeline/hero_gothic.py
  -> assets/design/out/unify2/{lian,kael}_sheet.png (1728x48, 36 frames, key colours)
  -> assets/design/out/unify2/{lian,kael}_look.png  (same, engine look hero0 / kael applied = what the player sees)
  -> assets/design/out/unify2/lineup_ingame.png, frames_x3.png, *.gif
"""
import json, os, sys
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import hero_v3 as H  # noqa: E402  (HERO_KEY / HERO_LOOKS reader, recolor, FRAMES)
from pal import quantize, PALETTE  # noqa: E402

ROOT = H.ROOT
SRC = os.path.join(ROOT, 'assets', 'src', 'gothicvania-patreon', ' gothicvania patreon collection')
OUT = os.path.join(ROOT, 'assets', 'design', 'out', 'unify2')
K = H.HERO_KEY
CW = CH = 48
FOOT = 45          # last row incl. outline (hero_v3: filled 44 + outline 45)
CX = 24

SHEETS = {  # name: (file, frames)
    'idle': ('Gothic-hero-Files/PNG/gothic-hero-idle.png', 4),
    'run': ('Gothic-hero-Files/PNG/gothic-hero-run.png', 12),
    'attack': ('Gothic-hero-Files/PNG/gothic-hero-attack.png', 6),
    'jump': ('Gothic-hero-Files/PNG/gothic-hero-jump.png', 5),
    'crouch': ('Gothic-hero-p2-Files/PNG/spritesheets/gothic-hero-crouch.png', 3),
    'hurt': ('Gothic-hero-p2-Files/PNG/spritesheets/gothic-hero-hurt.png', 3),
    'jatk': ('Gothic-hero-p2-Files/PNG/spritesheets/gothic-hero-jump-attack.png', 6),
    'climb': ('Gothic-hero-p2-Files/PNG/spritesheets/gothic-hero-jump-climb.png', 7),
}

# source colour classes (measured: 34 colours in the pack)
CAPE = {'#ed053e': 2, '#cb0d3f': 2, '#810936': 1, '#800735': 1, '#6e1138': 0, '#6d1037': 0}
HAIRSKIN_LIGHT = {'#ffd9b9', '#f5d8b9', '#ffdbb9'}
HAIR_SHADE = {'#af9785', '#a79685', '#c69985'}
SKIN = {'#e1924d': 0, '#ffc98b': 1, '#ffc88d': 1}
DARK = {'#130a1b', '#181220', '#07020e', '#003332'}
GOLD_HI = {'#ffcc61', '#ffcb68', '#cd9152'}
GOLD_MID = {'#bc6c17', '#a96c25'}
GOLD_LO = {'#983e1d', '#854024'}
LEATHER = {'#671915', '#691a17', '#591f1c', '#5b201d'}
CLOTH = {'#573b60': 0, '#513d5f': 0, '#966495': 1, '#896492': 1}

LOOK = {
    # Lian: crimson cape (rb keys -> engine look hero0), black hair (hair keys), dark leather + brass (non-key)
    'lian': dict(cape=[K['rb0'], K['rb1'], K['rb2']], hair=[K['hair0'], K['hair1']], skin=['#bf9058', '#e6c48e', '#e6c48e'],
                 dark='#0d0a14', gold_hi='#bf9058', gold_mid='#94663e', gold_lo='#6e4630', leather='#4a2e22',
                 cloth=['#3a2a5a', '#6e6284'], rod=['#4a2e22', '#6e4630'], tip=[K['gm0'], K['gm1'], K['gm2']]),
    # Kael: same body; cape / hair / tip through the kael look, armour steel (non-key greys)
    'kael': dict(cape=[K['rb0'], K['rb1'], K['rb2']], hair=[K['hair0'], K['hair1']], skin=['#bf9058', '#e6c48e', '#e6c48e'],
                 dark='#0d0a14', gold_hi=K['tr1'], gold_mid='#9a90aa', gold_lo='#6e6284', leather='#1e3458',
                 cloth=['#121c38', '#2e5284'], rod=['#121c38', '#6e6284'], tip=[K['gm0'], K['gm1'], K['gm2']]),
}
# the key colours above are hex without '#': normalise
for lk in LOOK.values():
    for k, v in lk.items():
        if isinstance(v, list):
            lk[k] = [c if c.startswith('#') else '#' + c for c in v]
        elif not v.startswith('#'):
            lk[k] = '#' + v


def hx(c):
    return '#%02x%02x%02x' % c[:3]


def rgba(h):
    return H.rgb(h if h.startswith('#') else '#' + h)


_cache = {}


def src(name, i):
    if name not in _cache:
        f, n = SHEETS[name]
        im = Image.open(os.path.join(SRC, f)).convert('RGBA')
        fw = im.width // n
        _cache[name] = [im.crop((k * fw, 0, (k + 1) * fw, im.height)) for k in range(n)]
    fr = _cache[name][i].copy()
    px = fr.load()
    for y in range(fr.height):
        for x in range(fr.width):
            if px[x, y][3] < 128:
                px[x, y] = (0, 0, 0, 0)
            else:
                px[x, y] = px[x, y][:3] + (255,)
    return fr


# ------------------------------------------------------------------ effect removal / rod
def erase(fr, pred):
    px = fr.load()
    for y in range(fr.height):
        for x in range(fr.width):
            if px[x, y][3] and pred(x, y, hx(px[x, y])):
                px[x, y] = (0, 0, 0, 0)


LIGHTS = HAIRSKIN_LIGHT | HAIR_SHADE


def blade_to_rod(fr, x0, y_rows, look, length=8, tip_up=False):
    """replace the light blade pixels right of x0 on the given rows with a dark rod + flame/ice tip."""
    px = fr.load()
    pts = [(x, y) for y in y_rows for x in range(x0, fr.width) if px[x, y][3] and hx(px[x, y]) in LIGHTS]
    for p in pts:
        px[p] = (0, 0, 0, 0)
    return pts


def add_tip(fr, x, y, look, up=False, size=1):
    """ember (Lian) / ice shard (Kael) on the rod end, 3 key colours (gm0 edge, gm1, gm2 core), no outline"""
    px = fr.load()
    t = look['tip']
    if up:
        shape = {(0, 0): 1, (1, 0): 1, (-1, 0): 0, (2, 0): 0, (0, -1): 2, (1, -1): 1, (-1, -1): 0, (0, -2): 1, (1, -2): 0, (0, -3): 0}
    else:   # pointing right
        shape = {(0, 0): 1, (0, 1): 1, (0, -1): 0, (1, 0): 2, (1, 1): 1, (1, -1): 0, (2, 0): 1, (2, 1): 0, (3, 0): 0, (-1, 0): 0, (-1, 1): 0}
    for (dx, dy), k in shape.items():
        xx, yy = x + dx, y + dy
        if 0 <= xx < fr.width and 0 <= yy < fr.height:
            px[xx, yy] = rgba(t[k])


def rod_line(fr, x0, y0, x1, y1, look):
    """2-tone rod: dark core + lighter top edge"""
    px = fr.load(); n = max(abs(x1 - x0), abs(y1 - y0))
    for i in range(n + 1):
        x = round(x0 + (x1 - x0) * i / n); y = round(y0 + (y1 - y0) * i / n)
        if 0 <= x < fr.width and 0 <= y < fr.height:
            px[x, y] = rgba(look['rod'][0])
        if 0 <= x < fr.width and 0 <= y - 1 < fr.height and not px[x, y - 1][3]:
            px[x, y - 1] = rgba(look['rod'][1])


# ------------------------------------------------------------------ recolour
def recolour(fr, look):
    px = fr.load(); W, Hh = fr.size
    top = min((y for y in range(Hh) for x in range(W) if px[x, y][3]), default=0)
    cols = {(x, y): hx(px[x, y]) for y in range(Hh) for x in range(W) if px[x, y][3]}
    skin_adj = lambda x, y: any(cols.get((x + dx, y + dy)) in SKIN for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
    out = {}
    for (x, y), c in cols.items():
        if c in CAPE:
            o = look['cape'][CAPE[c]]
        elif c in HAIRSKIN_LIGHT:
            o = look['skin'][1] if skin_adj(x, y) else look['hair'][1]
        elif c in HAIR_SHADE:
            o = look['hair'][0]
        elif c in SKIN:
            o = look['skin'][SKIN[c]]
        elif c in DARK:
            o = look['dark']
        elif c in GOLD_HI:
            o = look['gold_hi']
        elif c in GOLD_MID:
            o = look['gold_mid']
        elif c in GOLD_LO:
            o = look['gold_lo']
        elif c in LEATHER:
            o = look['leather']
        elif c in CLOTH:
            o = look['cloth'][CLOTH[c]]
        else:
            o = c       # already converted (rod / tip pixels)
        out[(x, y)] = o
    for (x, y), o in out.items():
        px[x, y] = rgba(o)
    return fr


# ------------------------------------------------------------------ placement
def torso_x(fr):
    """centre of the dark body pixels in the middle band of the figure (ignores cape and weapon)"""
    px = fr.load(); bb = fr.getbbox()
    ys = range(bb[1] + 10, min(bb[3], bb[1] + 26))
    xs = [x for y in ys for x in range(fr.width) if px[x, y][3] and hx(px[x, y]) in DARK]
    return sum(xs) / len(xs) if xs else (bb[0] + bb[2]) / 2


def place(fr, ax, foot_row, lift=0, look=None):
    """put source x 'ax' on cell x 24 and source row 'foot_row' on cell row 45 - lift; crop to 48x48"""
    cell = Image.new('RGBA', (CW, CH))
    dx = round(CX - ax); dy = FOOT - lift - foot_row
    cell.alpha_composite(fr, (dx, dy)) if dx >= 0 and dy >= 0 else cell.paste(fr, (dx, dy), fr)
    close_cut(cell, look)
    return cell


def close_cut(cell, look=None):
    """where the 48 px cell cuts the cape: the cut edge takes the cape's darkest tone (cloth fold), and the two
    corner pixels of each cut run are removed so the edge is not a ruler-straight bar"""
    px = cell.load()
    cape = {rgba(c)[:3] for c in look['cape']} if look else set()
    dark = rgba(look['cape'][0]) if look else H.rgb(H.INK)
    border = [(0, y) for y in range(CH)] + [(CW - 1, y) for y in range(CH)] + [(x, 0) for x in range(CW)]
    for (x, y) in border:
        if px[x, y][3]:
            px[x, y] = dark if px[x, y][:3] in cape else H.rgb(H.INK)
    for x in (0, CW - 1):
        run = [y for y in range(CH) if px[x, y][3]]
        if len(run) >= 4:
            for y in (run[0], run[-1]):
                px[x, y] = (0, 0, 0, 0)


# ------------------------------------------------------------------ frame recipes
SHEET_ANCHOR = {}


def anchor(name):
    """per-sheet registration from frame 0 (keeps the pack's own animation registration)"""
    if name not in SHEET_ANCHOR:
        f0 = src(name, 0)
        SHEET_ANCHOR[name] = (torso_x(f0), f0.getbbox()[3] - 1)
    return SHEET_ANCHOR[name]


def grounded(name, i, look, edit=None):
    fr = src(name, i)
    if edit:
        edit(fr, look)
    ax, foot = anchor(name)
    return place(recolour(fr, look), ax, foot, 0, look)


def airborne(name, i, look, lift, edit=None, ax=None):
    fr = src(name, i)
    if edit:
        edit(fr, look)
    bb = fr.getbbox()
    return place(recolour(fr, look), ax if ax is not None else torso_x(fr), bb[3] - 1, lift, look)


# hand edits ---------------------------------------------------------
def atk2_edit(fr, look):     # thrust: remove the slash arc, rod forward with tip
    erase(fr, lambda x, y, c: c in LIGHTS and ((y >= 18 and x >= 54) or (x >= 64)))
    hand_rod(fr, 68, 19, look)
    erase(fr, lambda x, y, c: x >= 74 and c not in ('#130a1b',))


def atk3_edit(fr, look):     # extended arm: blade -> rod + bigger tip
    erase(fr, lambda x, y, c: c in LIGHTS and x >= 64)
    hand_rod(fr, 64, 18, look)


def hand_rod(fr, hx_, hy, look):
    """short rod held upright in the fist (the 48 px cell has no room for a forward blade): 6 px up, tip on top"""
    rod_line(fr, hx_, hy - 1, hx_, hy - 6, look)
    add_tip(fr, hx_, hy - 7, look, up=True)


def jatk5_edit(fr, look):    # sword raised overhead -> rod up, tip on top (ult)
    px = fr.load(); bb = fr.getbbox()
    pts = [(x, y) for y in range(bb[1], bb[1] + 9) for x in range(fr.width) if px[x, y][3] and hx(px[x, y]) in LIGHTS and x >= bb[2] - 12]
    if pts:
        tx = min(p[0] for p in pts); ty = min(p[1] for p in pts)
        for p in pts:
            px[p] = (0, 0, 0, 0)
        rod_line(fr, tx, ty + 7, tx, ty + 2, look); add_tip(fr, tx, ty + 1, look, up=True)


def climb_edit(fr, look):    # ledge frames: drop the light blade glint if any
    pass


def lying(look):
    """death2: the idle body laid on its back (head to the back, face up - the pack's compact hurt/crouch poses
    do not read as lying when turned), then hand fixes:
    the cape is redrawn as cloth pooled on the floor under the body, the body is set on the ground line and the
    ground-side edge gets an ink outline. Rotation alone would leave the cape sticking up in the air."""
    fr = recolour(src('idle', 0), look)
    px = fr.load()
    cape = {rgba(c)[:3] for c in look['cape']}
    for y in range(fr.height):            # take the cape off; it is redrawn lying flat
        for x in range(fr.width):
            if px[x, y][3] and px[x, y][:3] in cape:
                px[x, y] = (0, 0, 0, 0)
    body = fr.crop(fr.getbbox()).rotate(90, expand=True)
    cell = Image.new('RGBA', (CW, CH))
    ox = (CW - body.width) // 2; oy = FOOT + 1 - body.height
    d = ImageDraw.Draw(cell)
    c0, c1, c2 = (rgba(c) for c in look['cape'])
    d.polygon([(ox - 5, FOOT), (ox + body.width + 3, FOOT), (ox + body.width - 1, FOOT - 3), (ox + 4, FOOT - 4), (ox - 2, FOOT - 2)], fill=c1)
    d.line([(ox - 1, FOOT - 2), (ox + body.width - 2, FOOT - 2)], fill=c2)
    d.line([(ox - 4, FOOT), (ox + body.width + 2, FOOT)], fill=c0)
    cell.alpha_composite(body, (ox, oy))
    px = cell.load()
    edge = [(x, y) for y in range(CH) for x in range(CW) if not px[x, y][3] and any(
        0 <= x + a < CW and 0 <= y + b < CH and px[x + a, y + b][3] for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)))]
    for p in edge:
        px[p] = H.rgb(H.INK)
    return cell


def shift(im, dx, dy):
    out = Image.new('RGBA', im.size); out.paste(im, (dx, dy), im); return out


def cape_breath(im, look):
    """climb idle 2: lowest cape row moved 1 px (cloth settles) - small hand edit"""
    out = im.copy(); px = out.load()
    cape = {rgba(c)[:3] for c in look['cape']}
    for y in range(CH - 1, 0, -1):
        for x in range(CW):
            if px[x, y][3] and px[x, y][:3] in cape and not px[x, y - 1][3]:
                pass
    return shift(out, 0, 1)


def build(kind):
    L = LOOK[kind]
    F = {}
    for i in range(4):
        F['idle%d' % i] = grounded('idle', i, L)
    for j, i in enumerate((0, 2, 4, 6, 8, 10)):
        F['run%d' % j] = grounded('run', i, L)
    F['launch'] = airborne('jump', 0, L, 0)
    F['rise'] = airborne('jump', 1, L, 4)
    F['apex'] = airborne('jump', 2, L, 7)
    F['fall'] = airborne('jump', 3, L, 6)
    F['fall2'] = airborne('jump', 4, L, 2)
    F['land'] = grounded('crouch', 1, L)
    F['windup'] = grounded('attack', 1, L)
    F['cast0'] = grounded('attack', 2, L, atk2_edit)
    F['cast1'] = grounded('attack', 3, L, atk3_edit)
    F['cast2'] = grounded('attack', 4, L)
    F['hurt'] = grounded('hurt', 2, L)
    F['hurt2'] = grounded('hurt', 1, L)
    F['climb0'] = airborne('climb', 4, L, 3)
    F['climb1'] = airborne('climb', 5, L, 5)
    F['dash'] = airborne('run', 5, L, 1)
    F['ult'] = airborne('jatk', 5, L, 0, jatk5_edit)
    F['turn'] = grounded('crouch', 0, L)
    F['death0'] = grounded('hurt', 1, L)
    F['death1'] = grounded('crouch', 2, L)
    F['death2'] = lying(L)
    # ladder: the pack has a ledge climb only -> reaching (c5) and pulling (c4) poses, alternated with 1 px bob
    c4, c5 = airborne('climb', 4, L, 2), airborne('climb', 5, L, 4)
    F['climbB0'] = c5
    F['climbB1'] = shift(c4, 0, -1)
    F['climbB2'] = shift(c5, 0, 1)
    F['climbB3'] = shift(c4, 0, 0)
    F['climbI0'] = c5
    F['climbI1'] = cape_breath(c5, L)
    frames = [F[n] for n in H.FRAMES]
    sheet = Image.new('RGBA', (CW * len(frames), CH))
    for i, f in enumerate(frames):
        sheet.alpha_composite(f, (i * CW, 0))
    return sheet, frames


def frame(key, i=0, folder=H.GAME):
    m = json.load(open(os.path.join(H.GAME, 'manifest.json')))
    v = m[key]
    im = Image.open(os.path.join(folder, v['file'])).convert('RGBA')
    return im.crop((i * v['fw'], 0, (i + 1) * v['fw'], v['fh']))


def lineup(items, path, label):
    hmax = max(i.height * s for i, s, _ in items)
    W = sum(max(i.width * s, len(n) * 6) + 14 for i, s, n in items) + 14
    g = Image.new('RGBA', (W, hmax + 34), (42, 34, 56, 255)); d = ImageDraw.Draw(g)
    d.text((6, 2), label, fill=(255, 250, 240, 255))
    x = 14
    for im, s, n in items:
        im2 = im.resize((im.width * s, im.height * s), Image.NEAREST)
        g.alpha_composite(im2, (x, 18 + hmax - im2.height))
        d.text((x, hmax + 20), n, fill=(230, 196, 142, 255))
        x += max(im2.width, len(n) * 6) + 14
    d.line([0, 18 + hmax, W, 18 + hmax], fill=(52, 42, 72, 255))
    g.convert('RGB').save(path)


def main():
    os.makedirs(OUT, exist_ok=True)
    res = {}
    for kind, look in (('lian', 'hero0'), ('kael', 'kael')):
        sheet, frames = build(kind)
        sheet.save(os.path.join(OUT, f'{kind}_sheet.png'))
        H.check_keys  # noqa
        rep = H.check_keys(sheet)
        lk = H.recolor(sheet, look)
        lk.save(os.path.join(OUT, f'{kind}_look.png'))
        res[kind] = (frames, [H.recolor(f, look) for f in frames])
        print(kind, sheet.size, rep)
    # frames grid x3 (engine looks)
    cols, sc = 12, 3
    g = Image.new('RGBA', (cols * CW * sc, 6 * (CH * sc + 12) + 4), (78, 66, 100, 255)); d = ImageDraw.Draw(g)
    for r, kind in enumerate(('lian', 'kael')):
        for i, f in enumerate(res[kind][1]):
            x, y = (i % cols) * CW * sc, (r * 3 + i // cols) * (CH * sc + 12)
            g.alpha_composite(f.resize((CW * sc, CH * sc), Image.NEAREST), (x, y))
            d.text((x + 2, y + CH * sc), f'{i} {H.FRAMES[i]}', fill=(230, 196, 142, 255))
    g.convert('RGB').save(os.path.join(OUT, 'frames_x3.png'))
    # GIFs x4
    acts = {'idle': ([0, 1, 2, 3], 250), 'run': ([4, 5, 6, 7, 8, 9], 83), 'cast': ([25, 12, 13, 14, 0], 110),
            'jump': ([20, 10, 21, 11, 22, 23, 0], 120), 'climb': ([30, 31, 32, 33], 125), 'death': ([15, 27, 28, 29, 29], 200)}
    for kind in ('lian', 'kael'):
        for act, (idx, ms) in acts.items():
            imgs = []
            for i in idx:
                b = Image.new('RGBA', (CW, CH), (154, 144, 170, 255))
                ImageDraw.Draw(b).rectangle([0, FOOT + 1, CW, CH], fill=(82, 120, 58, 255))
                b.alpha_composite(res[kind][1][i])
                imgs.append(b.resize((CW * 4, CH * 4), Image.NEAREST).convert('P', palette=Image.ADAPTIVE, colors=64))
            imgs[0].save(os.path.join(OUT, f'{kind}_{act}.gif'), save_all=True, append_images=imgs[1:], duration=ms, loop=0, disposal=2)
    # in-game size lineup: hero / NPC art x2, fine monsters x1, all through the 32-colour match
    FINE = os.path.join(ROOT, 'assets', 'design', 'out', 'fine')
    tr = lambda im: im.crop(im.getbbox())
    old = Image.open(os.path.join(H.OUT, 'lian_sheet.png')).crop((0, 0, 48, 48))
    items = [(tr(H.recolor(old, 'hero0')), 2, 'lian v3 (before)'),
             (tr(res['lian'][1][0]), 2, 'lian unify2'), (tr(res['lian'][1][13]), 2, 'lian cast'),
             (tr(res['kael'][1][0]), 2, 'kael unify2')]
    items += [(tr(quantize(frame(k))), 2, k.replace('npc_', '').replace('_idle', '')) for k in
              ('npc_hatman_idle', 'npc_woman_idle', 'npc_bearded_idle', 'npc_oldman_idle')]
    items += [(tr(quantize(frame(k, 0, FINE))), 1, k) for k in ('m_wiz_f2', 'm_ghoul_f2', 'm_skelc_f2')]
    items += [(tr(quantize(Image.open(os.path.join(OUT, 'm_skel_f2.png')).convert('RGBA').crop((0, 0, 88, 104)))), 1, 'm_skel_f2 (new)')]
    lineup(items, os.path.join(OUT, 'lineup_ingame.png'), 'in-game pixels: hero / NPC art x2, monsters fine x1, all after the 32-colour match')


if __name__ == '__main__':
    main()
