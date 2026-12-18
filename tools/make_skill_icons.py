"""Builds assets/game/skill_icons.png: one 17x17 art-px cell per skill (drawn at 2x in game = 34 screen px).
Source: '496 pixel art icons for medieval/fantasy RPG' by Henrique Lazarini (7Soul1), CC0, OpenGameArt.
The chosen 34x34 originals live in assets/src/icons_7soul/. Each is halved to the game's 2x art grid
(2x2 block -> its outline colour if the block holds outline pixels, else its most common colour),
then the silhouette edge is snapped to the UI ink so every icon shares one 1px outline.
Usage: python3 tools/make_skill_icons.py [preview.png]"""
import sys, os, json
from collections import Counter
from PIL import Image
SRC = 'assets/src/icons_7soul'
OUT = 'assets/game/skill_icons.png'
INK = (13, 10, 20, 255)
# skill id -> pack icon (chosen for name + effect; see SKILL_UI_LOG.md §2)
MAP = {
    'firebolt': 'S_Fire03', 'mana': 'S_Magic02', 'ignite': 'S_Fire08', 'focus': 'S_Light01',
    'fireball': 'S_Fire01', 'flamewall': 'S_Fire02', 'absorb': 'S_Magic04', 'surge': 'S_Buff08',
    'scorch': 'S_Fire04', 'amp': 'S_Thunder03', 'storm': 'S_Thunder07', 'hotspot': 'S_Axe01',
    'meteor': 'S_Fire05', 'overload': 'S_Thunder02', 'sunfall': 'S_Light02',
    'rekindle': 'S_Holy03', 'purify': 'S_Holy02', 'holyfire': 'S_Holy08', 'feather': 'S_Fire07',
    'grace': 'S_Holy09', 'blessing': 'S_Holy04', 'descent': 'S_Shadow07',
    'flameblade': 'S_Sword01', 'ashguard': 'S_Buff14', 'breath': 'S_Dagger04', 'counter': 'S_Sword06',
    'dance': 'S_Magic08', 'scales': 'S_Sword08', 'release': 'S_Sword16',
    'w_lava': 'S_Thunder06', 'w_volcano': 'S_Earth04', 'w_dragoncut': 'S_Sword10', 'w_backdraft': 'S_Physic01',
    'w_wing': 'S_Holy05', 'w_fangrush': 'S_Dagger02', 'w_ignar': 'S_Light04', 'w_claw': 'S_Dagger03',
    'w_oath': 'S_Sword05', 'w_rush': 'S_Magic10',
    'pot_hp': 'P_Red01', 'pot_mp': 'P_Blue01',   # quick-potion slots share the frame and the pack
    # 4-path tree (summoner B, lava D) — appended so earlier indices stay put
    'spirit': 'S_Buff02', 'pact': 'S_Magic09', 'golem': 'S_Earth02', 'legion': 'S_Buff09', 'bond': 'S_Holy01',
    'spikes': 'S_Earth03', 'ashfall': 'S_Shadow01', 'magma': 'S_Earth01', 'earthheart': 'S_Buff04', 'quake': 'S_Earth07', 'obsidian': 'S_Buff12', 'volcano': 'S_Fire06',
    'icebolt': 'S_Ice03', 'shards': 'S_Ice04', 'frostmind': 'S_Ice02', 'glacier': 'S_Ice05', 'frostarmor': 'S_Ice08', 'shatter': 'S_Ice01', 'permafrost': 'S_Ice07', 'absolutezero': 'S_Ice06',
}
lum = lambda c: c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11
def half(im):
    im = im.convert('RGBA'); p = im.load(); o = Image.new('RGBA', (17, 17), (0, 0, 0, 0)); q = o.load()
    for y in range(17):
        for x in range(17):
            px = [p[x * 2 + i, y * 2 + j] for j in (0, 1) for i in (0, 1)]
            op = [c for c in px if c[3] > 128]
            if len(op) < 2: continue
            dark = [c for c in op if lum(c) < 45]
            q[x, y] = dark[0] if len(dark) >= 2 else Counter(op).most_common(1)[0][0]
    return o
def ink_edge(o):
    q = o.load(); edge = []
    for y in range(17):
        for x in range(17):
            if q[x, y][3] == 0: continue
            if any(not (0 <= x + dx < 17 and 0 <= y + dy < 17) or q[x + dx, y + dy][3] == 0 for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))): edge.append((x, y))
    for x, y in edge:
        if lum(q[x, y]) < 110: q[x, y] = INK   # dark rim pixels become the shared ink; bright rim highlights stay
    return o
def main():
    ids = list(MAP); sheet = Image.new('RGBA', (17 * len(ids), 17), (0, 0, 0, 0))
    for i, k in enumerate(ids):
        sheet.paste(ink_edge(half(Image.open(f'{SRC}/{MAP[k]}.png'))), (i * 17, 0))
    sheet.save(OUT)
    json.dump(ids, open('assets/game/skill_icons.json', 'w'))
    if len(sys.argv) > 1:
        bg = Image.new('RGBA', (sheet.width * 4 + 0, 17 * 4), (30, 24, 48, 255)); big = sheet.resize((sheet.width * 4, 68), Image.NEAREST); bg.paste(big, (0, 0), big); bg.save(sys.argv[1])
    print(len(ids), 'icons ->', OUT)
if __name__ == '__main__': main()
