"""Monster and NPC strips (64x64 cells) moved by hand from one PixelLab still each.

Same idea as tools/pl_hero_anim.py: PixelLab's text animation changes the look between
frames, so only the still (assets/design/raw/pl_<name>.png) is used and the motion is made
here with whole-pixel moves (row shifts, shears, row repeats). Nothing is rotated or
smoothed, so the pixel grid stays clean.

usage: python3 tools/pl_mob_anim.py   -> assets/game/pl_<name>.png (+ pl_<name>_atk.png)
"""
import os
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, 'assets', 'design', 'raw')
OUT = os.path.join(ROOT, 'assets', 'game')
C = 64

# kind: walk (legs below `leg` swing), hop (squash), float (bob + hem wave)
# mirror: the still faces left, flip it so every strip faces right
MOBS = {
    'm_spider': dict(kind='hop', leg=40),
    'm_wolf': dict(kind='walk', leg=40, mirror=True),
    'm_wraith': dict(kind='float', leg=40),
    'm_cultist': dict(kind='walk', leg=50, atk='staff', staff=44),
    'm_swamp': dict(kind='walk', leg=46, atk='lunge'),
    'm_miner': dict(kind='walk', leg=46, atk='lunge'),
    # 2026-12-20 Gemini stills (REQ-ART-006), cleaned with pixel_fix.py
    'm_ashwolf': dict(kind='walk', leg=48),
    'm_charbrute': dict(kind='walk', leg=46, atk='lunge'),
    'm_cinderwisp': dict(kind='float', leg=44),
    # 2026-12-21 Gemini stills (REQ-ART-014/015), cleaned with pixel_fix.py
    'm_priest': dict(kind='walk', leg=50, atk='staff', staff=40),
    'm_icewisp': dict(kind='float', leg=44),
    'm_frostfiend': dict(kind='walk', leg=46, atk='lunge'),
    'm_iceskel': dict(kind='walk', leg=46, atk='lunge'),
    'm_frostghost': dict(kind='float', leg=40),
    'm_ghoul': dict(kind='walk', leg=46, atk='lunge'),
    'm_hellcat': dict(kind='walk', leg=50, atk='lunge'),
    # 2026-12-22 Gemini free picks
    'm_ashbat': dict(kind='float', leg=40),
    'm_frostgolem': dict(kind='walk', leg=46, atk='lunge'),
    'm_ember_slime': dict(kind='hop', leg=40),
    'm_cinder_hound': dict(kind='walk', leg=44, atk='lunge'),
    'm_frostcultist': dict(kind='walk', leg=50, atk='staff', staff=40),
    'm_lavacrab': dict(kind='walk', leg=50, atk='lunge'),
    'm_lavacrab_cool': dict(kind='walk', leg=50),
    's_golem': dict(kind='walk', leg=44, atk='lunge'),
    's_spirit2': dict(kind='float', leg=56),
    's_phoenix': dict(kind='flap', leg=34),
    # 2026-12-21 Gemini NPC stills (REQ-ART-023/025)
    'n_reffather': dict(kind='walk', leg=48, npc=True, walk=False),
    'n_refmother': dict(kind='walk', leg=48, npc=True, walk=False),
    'n_refkid': dict(kind='walk', leg=50, npc=True, walk=False),
    'n_fvelder': dict(kind='walk', leg=50, npc=True),
    'n_fvhunter': dict(kind='walk', leg=48, npc=True),
    'n_fvchild': dict(kind='walk', leg=52, npc=True),
    'n_fvsmith': dict(kind='walk', leg=48, npc=True),
    'n_bearded': dict(kind='walk', leg=46, npc=True),
    'n_hatman': dict(kind='walk', leg=46, npc=True),
    'n_oldman': dict(kind='walk', leg=46, npc=True),
    'n_woman': dict(kind='walk', leg=46, npc=True),
    'n_lantern': dict(kind='walk', leg=48, npc=True),
}


def load(name, cfg):
    im = Image.open(os.path.join(RAW, 'pl_%s.png' % name)).convert('RGBA')
    if cfg.get('mirror'):
        im = im.transpose(Image.FLIP_LEFT_RIGHT)
    p = im.load()
    for y in range(im.height):  # alpha 0/255
        for x in range(im.width):
            r, g, b, a = p[x, y]
            p[x, y] = (r, g, b, 255) if a >= 128 else (0, 0, 0, 0)
    bb = im.getbbox()
    out = Image.new('RGBA', (C, C), (0, 0, 0, 0))  # soles on row 62, centred
    out.alpha_composite(im.crop(bb), ((C - (bb[2] - bb[0])) // 2, C - 2 - (bb[3] - bb[1])))
    return out


def move(src, fn):
    """fn(x, y) -> (nx, ny) or None for every opaque pixel."""
    out = Image.new('RGBA', (C, C), (0, 0, 0, 0)); dp = out.load(); sp = src.load()
    for y in range(C):
        for x in range(C):
            c = sp[x, y]
            if c[3] == 0:
                continue
            t = fn(x, y)
            if t and 0 <= t[0] < C and 0 <= t[1] < C:
                dp[t[0], t[1]] = c
    return out


def walk(src, leg, phase, bob):
    """lower part shears one way or the other (legs swing), upper part bobs."""
    k = (-0.22, 0, 0.22, 0)[phase]
    def f(x, y):
        if y >= leg:
            return (x + round(k * (y - leg)), y)
        return (x, y + bob)
    out = move(src, f)
    if bob < 0:  # close the 1px seam at the hip
        sp = src.load(); dp = out.load()
        for x in range(C):
            if sp[x, leg][3] and not dp[x, leg - 1][3]:
                dp[x, leg - 1] = sp[x, leg]
    return out


def hop(src, leg, phase):
    """squash (drop one row in four) and stretch (repeat one row in eight), feet stay down."""
    sq = (0, 1, 0, -1)[phase]
    bb = src.getbbox(); top, bot = bb[1], bb[3]
    rows = list(range(top, bot))
    if sq > 0:
        rows = [r for i, r in enumerate(rows) if i % 4 != 1]
    elif sq < 0:
        rows = [r for i, r in enumerate(rows) for _ in range(2 if i % 8 == 3 else 1)]
    out = Image.new('RGBA', (C, C), (0, 0, 0, 0))
    y0 = bot - len(rows)
    for i, r in enumerate(rows):
        out.paste(src.crop((0, r, C, r + 1)), (0, y0 + i))
    # legs twitch: lower rows shift sideways in turn
    return move(out, lambda x, y: (x + ((1 if (phase + y // 3) % 2 else -1) if y >= leg else 0), y))


def float_(src, leg, phase):
    bob = (0, -1, -2, -1)[phase]
    return move(src, lambda x, y: (x + (round(1.5 * ((y - leg) / 20.0) * (1 if phase < 2 else -1)) if y >= leg else 0), y + bob))


def frames(name, cfg):
    src = load(name, cfg)
    if cfg['kind'] == 'walk':
        fr = [walk(src, cfg['leg'], i, 0 if i % 2 == 0 else -1) for i in range(4)]
    elif cfg['kind'] == 'hop':
        fr = [hop(src, cfg['leg'], i) for i in range(4)]
    elif cfg['kind'] == 'flap':  # wings (rows above `leg`) fold down and back up, body bobs
        fr = [move(src, lambda x, y, k=k, b=b: (x, (y + round(k * (cfg['leg'] - y)) if y < cfg['leg'] else y) + b)) for k, b in ((0, 0), (0.18, 1), (0.36, 2), (0.18, 1))]
    else:
        fr = [float_(src, cfg['leg'], i) for i in range(4)]
    atk = None
    if cfg.get('atk') == 'staff':  # cast: staff side moves up and forward, a breath of lean
        s = cfg['staff']
        atk = [move(src, lambda x, y, d=d: (x + d, y - d) if x >= s else (x + (1 if d > 1 else 0), y)) for d in (0, 1, 2, 3, 3, 2)]
    elif cfg.get('atk') == 'lunge':  # wind back, then lunge forward with a lean
        atk = [move(src, lambda x, y, k=k, dx=dx: (x + dx + round(k * (C - 2 - y)), y)) for k, dx in ((0.06, -1), (0.1, -2), (-0.12, 3), (-0.15, 4), (-0.08, 2), (0, 0))]
    return fr, atk


def strip(fr):
    out = Image.new('RGBA', (C * len(fr), C), (0, 0, 0, 0))
    for i, f in enumerate(fr):
        out.alpha_composite(f, (i * C, 0))
    return out


if __name__ == '__main__':
    for n, cfg in MOBS.items():
        if not os.path.exists(os.path.join(RAW, 'pl_%s.png' % n)):
            print('skip (no still yet)', n); continue
        fr, atk = frames(n, cfg)
        if cfg.get('npc'):  # town folk: a breathing idle and a walk, like the old town sheets
            src = load(n, cfg)
            idle = [src, src, walk(src, cfg['leg'], 1, -1), walk(src, cfg['leg'], 1, -1)]
            strip(idle).save(os.path.join(OUT, 'pl_%s_idle.png' % n))
            if cfg.get('walk', True): strip(fr).save(os.path.join(OUT, 'pl_%s_walk.png' % n))  # walk=False: Gemini drew the walk (assets/pipeline/ref_gemini.py)
            print('wrote pl_%s_idle/_walk.png' % n)
            continue
        strip(fr).save(os.path.join(OUT, 'pl_%s.png' % n)); print('wrote pl_%s.png' % n)
        if atk:
            strip(atk).save(os.path.join(OUT, 'pl_%s_atk.png' % n)); print('wrote pl_%s_atk.png' % n)
