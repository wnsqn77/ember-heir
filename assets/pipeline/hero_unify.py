"""Unify pass (2026-12-18, user: "주인공이 NPC·몬스터와 이질감이 심하다, 싸구려 같다"): the hero_v3 pose model
re-rendered with Gothicvania-like finishing, measured from the CC0 Gothicvania NPCs in assets/game
(principles only, nothing copied):

  1. selective outline - the lit side (top / right) of the silhouette is outlined with a dark colour of the
     touching material (warm brown / deep blue / violet), only the shadow side (left / bottom) stays ink.
     hero_v3 used ink #0d0a14 all round -> sticker look next to NPCs, whose edges are 60-80% dark wine/brown.
  2. form shading - light band on the edges that face the light (right / top, 1 px), shadow band on the
     edges that face away (left / bottom), mid colour inside. hero_v3 split every row into thirds, which
     made vertical stripes on the robe.
  3. no stray single highlight pixels on thin parts (w <= 2 -> 2 tones).
  4. muted accents: the scarf / band keys stay, but the preview / proposed look 'unify' uses one step
     darker scarf (fire ramp 2-4 instead of 3-5) so the hero's brightest block is the staff flame only.

Same 36 frames, same 48x48 cell, same pivot (feet row 44, x 24), same HERO_KEY colours -> no code change.

usage: python3 assets/pipeline/hero_unify.py
  -> assets/design/out/unify/{lian,kael}_sheet.png (1728x48, 36 frames)
  -> assets/design/out/unify/compare_ingame.png, compare_x4.png, monsters_check.png
"""
import json, os, sys
from collections import Counter
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import hero_v3 as H  # noqa: E402
from pal import quantize, PALETTE, hex_rgb  # noqa: E402

ROOT = H.ROOT
OUT = os.path.join(ROOT, 'assets', 'design', 'out', 'unify')
GAME = H.GAME
rgb = H.rgb
KEYS = {hex_rgb(v) for v in H.HERO_KEY.values()}

# outline colour for the lit side, by the material it touches (non-key palette colours only)
WARM = '#4a2e22'; COLD = '#121c38'; VIOL = '#3a2a5a'; INK = H.INK


def edge_col(c):
    r, g, b = hex_rgb(c)
    if b > r + 20:
        return COLD
    if abs(r - b) < 30 and r < 120:
        return VIOL
    return WARM


def part(s, mask, ramp, sep=False, flat=False):
    mask = {p for p in mask if 0 <= p[0] < H.CW and 0 <= p[1] < H.CH}
    if not mask:
        return
    r = list(ramp) + [ramp[-1]] * (3 - len(ramp))
    if sep:
        for (x, y) in list(s.own):
            if (x, y) in mask:
                continue
            if any((x + dx, y + dy) in mask for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                s.px[(x, y)] = s.own[(x, y)][1][0]
    rows = {}
    for x, y in mask:
        rows.setdefault(y, []).append(x)
    for x, y in mask:
        if flat:
            c = r[1]
        else:
            w = max(rows[y]) - min(rows[y]) + 1
            lit = (x + 1, y) not in mask or ((x, y - 1) not in mask and (x - 1, y) in mask)
            dark = (x - 1, y) not in mask or (x, y + 1) not in mask
            if w <= 2:
                k = 2 if (x + 1, y) not in mask and (x, y - 1) not in mask else (0 if (x, y + 1) not in mask and (x - 1, y) not in mask else 1)
            elif lit and not ((x - 1, y) not in mask):
                k = 2
            elif dark and (w >= 4 or (x - 1, y) not in mask):
                k = 0
            else:
                k = 1
            c = r[k]
            if len(ramp) >= 4 and k == 2 and (x, y - 1) not in mask and (x + 1, y) not in mask:
                c = ramp[3]
        s.px[(x, y)] = c
        s.own[(x, y)] = (s.n, r)
    s.n += 1


def render(s):
    img = Image.new('RGBA', (H.CW, H.CH))
    for (x, y), c in s.px.items():
        img.putpixel((x, y), rgb(c))
    px = img.load()
    outs = {}
    for y in range(H.CH):
        for x in range(H.CW):
            if px[x, y][3]:
                continue
            nb = {}
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                xx, yy = x + dx, y + dy
                if 0 <= xx < H.CW and 0 <= yy < H.CH and px[xx, yy][3]:
                    nb[(dx, dy)] = px[xx, yy]
            if not nb:
                continue
            # Gothicvania NPCs: the silhouette edge is the darkest tone of the material, not black.
            # Ink only under the feet (ground contact) and around very dark materials (hair, hat).
            c = max(nb.values(), key=lambda v: sum(v[:3]))[:3]
            if y >= H.F or sum(c) < 150:
                outs[(x, y)] = INK
            else:
                outs[(x, y)] = edge_col('#%02x%02x%02x' % c)
    for p, c in outs.items():
        img.putpixel(p, rgb(c))
    for mask, col in s.fx:
        for (x, y) in mask:
            if 0 <= x < H.CW and 0 <= y < H.CH:
                img.putpixel((x, y), rgb(col))
    return img


# Lian: warm trousers / dark leather boots (NPCs are all warm wine-brown; navy legs split the figure in two)
H.LIAN_K.update(pants=['#4a2e22', '#4a2e22', '#6e4630'], pants_back=['#2a1a18', '#4a2e22', '#4a2e22'] if False else ['#4a2e22', '#4a2e22', '#4a2e22'],
                boot=['#3a2a5a', '#3a2a5a', '#6e6284'], boot_back=['#3a2a5a', '#3a2a5a', '#3a2a5a'])
H.Fig.part = part
H.Fig.render = render

# proposed look for the unify pass (one step quieter scarf, same keys) - [확인필요] adopt in HERO_LOOKS or not
UNIFY_LOOK = dict(H.HERO_LOOKS['hero0'])
UNIFY_LOOK.update(cp0='8e2230', cp1='c63a34', cp2='ef6a3a', band='bf9058', band2='e6c48e')


def recolor_look(im, look):
    if look == 'unify':
        H.HERO_LOOKS['unify'] = UNIFY_LOOK
    return H.recolor(im, look)


def frame(key, i=0, folder=GAME):
    m = json.load(open(os.path.join(GAME, 'manifest.json')))
    v = m[key]
    im = Image.open(os.path.join(folder, v['file'])).convert('RGBA')
    return im.crop((i * v['fw'], 0, (i + 1) * v['fw'], v['fh']))


def strip(items, bg, scale, label):
    hmax = max(i.height * s for i, s, _ in items)
    W = sum(max(i.width * s, len(n) * 6) for i, s, n in items) + 12 * (len(items) + 1)
    g = Image.new('RGBA', (W, hmax + 30), rgb(bg)); d = ImageDraw.Draw(g)
    d.text((6, 2), label, fill=rgb('#fffaf0'))
    x = 12
    for im, s, name in items:
        im2 = im.resize((im.width * s, im.height * s), Image.NEAREST)
        g.alpha_composite(im2, (x, 16 + hmax - im2.height))
        d.text((x, hmax + 18), name, fill=rgb('#e6c48e'))
        x += max(im2.width, len(name) * 6) + 12
    d.line([0, 16 + hmax, W, 16 + hmax], fill=rgb('#342a48'))
    return g.resize((g.width * scale, g.height * scale), Image.NEAREST)


def trim_feet(im):
    bb = im.getbbox(); return im.crop((bb[0], bb[1], bb[2], bb[3]))


def main():
    os.makedirs(OUT, exist_ok=True)
    res = {}
    for kind in ('lian', 'kael'):
        frames = [H.posed(kind, n)[0] for n in H.FRAMES]
        sheet = Image.new('RGBA', (H.CW * len(frames), H.CH))
        for i, f in enumerate(frames):
            sheet.alpha_composite(f, (i * H.CW, 0))
        sheet.save(os.path.join(OUT, f'{kind}_sheet.png'))
        res[kind] = frames
        print(kind, sheet.size, H.check_keys(sheet))
    old = {k: Image.open(os.path.join(H.OUT, f'{k}_sheet.png')).crop((0, 0, 48, 48)) for k in ('lian', 'kael')}
    # in-game scale: hero / NPC art x2, everything through the engine's 32-colour match
    npcs = [(quantize(frame(k)), 2, k.replace('npc_', '').replace('_idle', '')) for k in
            ('npc_hatman_idle', 'npc_woman_idle', 'npc_bearded_idle', 'npc_oldman_idle')]
    mons = [(quantize(frame(k, 0, os.path.join(ROOT, 'assets', 'design', 'out', 'fine'))), 1, k) for k in ('m_wiz_f2', 'm_skel_f25', 'm_ghoul_f2')
            if os.path.exists(os.path.join(ROOT, 'assets', 'design', 'out', 'fine', k + '.png'))]
    heroes = [(trim_feet(recolor_look(old['lian'], 'hero0')), 2, 'lian v3 (before)'),
              (trim_feet(recolor_look(res['lian'][0], 'hero0')), 2, 'lian unify'),
              (trim_feet(recolor_look(res['lian'][0], 'unify')), 2, 'lian unify+look'),
              (trim_feet(recolor_look(old['kael'], 'kael')), 2, 'kael v3 (before)'),
              (trim_feet(recolor_look(res['kael'][0], 'kael')), 2, 'kael unify')]
    a = strip(heroes[:3] + npcs[:2] + heroes[3:] + npcs[2:] + mons, '#2a2238', 1,
              'in-game pixels (hero/NPC x2, fine monsters x1), all through the 32-colour match')
    a.convert('RGB').save(os.path.join(OUT, 'compare_ingame.png'))
    # close-up x4: art pixels 1:1
    b = strip([(trim_feet(recolor_look(old['lian'], 'hero0')), 1, 'v3'), (trim_feet(recolor_look(res['lian'][0], 'unify')), 1, 'unify'),
               (npcs[0][0], 1, 'hatman'), (npcs[1][0], 1, 'woman'),
               (trim_feet(recolor_look(old['kael'], 'kael')), 1, 'v3'), (trim_feet(recolor_look(res['kael'][0], 'kael')), 1, 'unify'),
               (npcs[2][0], 1, 'bearded')], '#2a2238', 5, 'art px x5')
    b.convert('RGB').save(os.path.join(OUT, 'compare_x5.png'))
    # all 36 frames, unify look
    cols = 12; sc = 3
    g = Image.new('RGBA', (cols * 48 * sc, 6 * 48 * sc + 20), rgb('#4e4264'))
    for r, (kind, look) in enumerate((('lian', 'unify'), ('kael', 'kael'))):
        for i, f in enumerate(res[kind]):
            g.alpha_composite(recolor_look(f, look).resize((48 * sc, 48 * sc), Image.NEAREST),
                              ((i % cols) * 48 * sc, 10 + (r * 3 + i // cols) * 48 * sc))
    g.convert('RGB').save(os.path.join(OUT, 'frames_x3.png'))
    return res


if __name__ == '__main__':
    main()
