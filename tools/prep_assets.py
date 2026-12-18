"""Copies / packs the Gothicvania (CC0, ansimuz) files the game uses from assets/src into assets/game.
Frame-per-file animations are packed into horizontal strips. Writes assets/game/manifest.json:
{key: {file, fw, fh, n}}. Run: python3 -I tools/prep_assets.py"""
import os, json, glob, re
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SRC = os.path.join(R, 'assets', 'src'); OUT = os.path.join(R, 'assets', 'game')
os.makedirs(OUT, exist_ok=True)
TOWN = 'gothicvania-town/GothicVania-town-files/PNG/'
CH = 'gothicvania-church/gothicvania church files/'
CEM = 'gothicvania-cemetery/gothicvania-cemetery-files/PNG/'
PAT = 'gothicvania-patreon/ gothicvania patreon collection/'
SW = 'gothicvania-swamp/Gothicvania Swamp files/'
man = {}
def nat(f): return [int(t) if t.isdigit() else t for t in re.split(r'(\d+)', f)]
def copy(key, rel, fw=None, n=1):
    im = Image.open(os.path.join(SRC, rel)).convert('RGBA'); im.save(os.path.join(OUT, key + '.png'))
    fw = fw or im.width // n
    man[key] = dict(file=key + '.png', fw=fw, fh=im.height, n=im.width // fw)
def strip(key, pattern):
    fs = sorted(glob.glob(os.path.join(SRC, pattern)), key=nat)
    assert fs, pattern
    ims = [Image.open(f).convert('RGBA') for f in fs]
    fw, fh = ims[0].size
    sh = Image.new('RGBA', (fw * len(ims), fh))
    for i, im in enumerate(ims): sh.alpha_composite(im, (i * fw, 0))
    sh.save(os.path.join(OUT, key + '.png')); man[key] = dict(file=key + '.png', fw=fw, fh=fh, n=len(ims))

# ---- environments
E = TOWN + 'environment/'
copy('town_bg', E + 'layers/background.png'); copy('town_mid', E + 'layers/middleground.png')
copy('town_tiles', E + 'layers/tileset.png')
for p in ['barrel', 'crate', 'crate-stack', 'house-a', 'house-b', 'house-c', 'sign', 'street-lamp', 'wagon', 'well']:
    copy('town_' + p.replace('-', '_'), E + 'props-sliced/' + p + '.png')
for p in ['ground', 'wall', 'wall-b', 'top-wood', 'wood-legs', 'window', 'window-bars']:
    copy('tw_' + p.replace('-', '_'), E + 'layers/sliced-tileset/' + p + '.png')
copy('church_tiles', CH + 'ENVIRONMENT/tileset.png'); copy('church_bg', CH + 'ENVIRONMENT/backgrounds.png')
copy('church_column', CH + 'ENVIRONMENT/column.png')
copy('cem_tiles', CEM + 'Environment/tileset.png'); copy('cem_bg', CEM + 'Environment/background.png')
copy('cem_mountains', CEM + 'Environment/mountains.png'); copy('cem_graveyard', CEM + 'Environment/graveyard.png')
for p in ['bush-large', 'bush-small', 'statue', 'stone-1', 'stone-2', 'stone-3', 'stone-4', 'tree-1', 'tree-2', 'tree-3']:
    copy('cem_' + p.replace('-', '_'), CEM + 'Environment/sliced-objects/' + p + '.png')
copy('cav_tiles', 'caverns/caverns-files/layers/tiles.png'); copy('cav_bg', 'caverns/caverns-files/layers/background.png')
copy('cav_walls', 'caverns/caverns-files/layers/back-walls.png')
F = 'forest-background/parallax_forest_pack/layers/parallax-forest-'
for p in ['back-trees', 'middle-trees', 'front-trees', 'lights']: copy('forest_' + p.split('-')[0], F + p + '.png')
M = 'mountain-dusk/parallax_mountain_pack/layers/parallax-mountain-'
for k, p in [('bg', 'bg'), ('far', 'montain-far'), ('mtn', 'mountains'), ('trees', 'trees'), ('fg', 'foreground-trees')]: copy('mtn_' + k, M + p + '.png')
copy('castle_bg', PAT + 'Gothic-Castle-Files/PNG/layers/gothic-castle-background.png')
copy('castle_tiles', PAT + 'Gothic-Castle-Files/PNG/layers/gothic-castle-tileset.png')
copy('oldc_bg', PAT + 'Old-dark-Castle-tileset-Files/PNG/old-dark-castle-interior-background.png')
copy('oldc_tiles', PAT + 'Old-dark-Castle-tileset-Files/PNG/old-dark-castle-interior-tileset.png')
NT = PAT + 'night-town-background-files/layers/night-town-background-'
for p in ['sky', 'mountains', 'far-buildings', 'town', 'forest']: copy('night_' + p.split('-')[0], NT + p + '.png')
copy('swamp_trees', SW + 'Evironment/trees.png')

# ---- NPCs (town)
S = TOWN + 'spritesheets/'
for who, fw in [('bearded', 40), ('hat-man', 39), ('oldman', 34), ('woman', 37)]:
    for a in ['idle', 'walk']: copy('npc_' + who.replace('-', '') + '_' + a, S + f'{who}-{a}.png', fw)
strip('npc_monk', CH + 'SPRITES/player/sprites/idle*.png')

# ---- enemies
strip('m_skel', CEM + 'Sprites/skeleton/skeleton-*.png')
strip('m_skelc', CEM + 'Sprites/skeleton-clothed/skeleton-clothed-*.png')
strip('m_skelrise', CEM + 'Sprites/skeleton-rise/skeleton-rise-*.png')
strip('m_ghosth', CEM + 'Sprites/ghost-halo/ghost-halo-*.png')
strip('m_gato', CEM + 'Sprites/hell-gato/hell-gato-*.png')
strip('m_ghoul', CH + 'SPRITES/burning-ghoul/sprites/v1/burning-ghoul-*.png')
strip('m_wiz', CH + 'SPRITES/wizard/idle-sprites/wizard-idle-*.png')
strip('m_wizcast', CH + 'SPRITES/wizard/fire-sprites/fire*.png')
strip('m_angel', CH + 'SPRITES/angel/sprites/idle/angel*.png')
strip('m_angelatk', CH + 'SPRITES/angel/sprites/angel-attack/angel-attack-*.png')
strip('m_spider', SW + 'Sprites/Spider/walk/spider*.png')
strip('m_thing', SW + 'Sprites/Thing/walk thing/thing*.png')
strip('m_sghost', SW + 'Sprites/Ghost/Flying/Ghost*.png')
copy('m_wolf', PAT + 'wolf-runing-cycle/sprites/wolf-runing-cycle.png', 56)
copy('m_wolfs', PAT + 'wolf-runing-cycle/sprites/wolf-runing-cycle-skin.png', 56)
copy('m_skull', PAT + 'Fire-Skull-Files/PNG/fire-skull.png', 96)
copy('m_demon', PAT + 'demon-Files/PNG/demon-idle.png', 160)
copy('m_demonatk', PAT + 'demon-Files/PNG/demon-attack.png', 240)
copy('m_beast', PAT + 'Hell-Beast-Files/PNG/without-stroke/hell-beast-idle.png', 55)
copy('m_beastbr', PAT + 'Hell-Beast-Files/PNG/without-stroke/hell-beast-breath.png', 64)
copy('m_night', PAT + 'Nightmare-Files/PNG/nightmare-idle.png', 128)
copy('m_nightrun', PAT + 'Nightmare-Files/PNG/nightmare-galloping.png', 144)
copy('m_ghost', PAT + 'Ghost-Files/PNG/ghost-idle.png', 64)
copy('m_ghostsh', PAT + 'Ghost-Files/PNG/ghost-shriek.png', 64)

# ---- fx
copy('fx_breath', PAT + 'demon-Files/PNG/breath-fire.png', 160)
copy('fx_beastball', PAT + 'Hell-Beast-Files/PNG/fire-ball.png', 19)
strip('fx_fireball', CH + 'SPRITES/fx/fireball/fireball-sprites/fireball*.png')
strip('fx_death', CH + 'SPRITES/fx/enemy-death/enemy-death-sprites/enemy-death*.png')
strip('fx_bomb', 'gothicvania-magic9/Magic Pack 9 files/sprites/FireBomb/Fire-bomb*.png')
strip('fx_spark', 'gothicvania-magic9/Magic Pack 9 files/sprites/spark/spark*.png')
strip('fx_light', 'gothicvania-magic9/Magic Pack 9 files/sprites/Lightning/Lightning*.png')

# ---- design team outputs (fine-pixel sheets, burnt bg): copied as-is
import glob, shutil
FINE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'design', 'out', 'fine')
for line in open(os.path.join(FINE, 'manifest_entries.jsonl')):
    if line.strip():
        for k, v in json.loads(line).items():
            shutil.copy(os.path.join(FINE, v['file']), os.path.join(OUT, v['file'])); man[k] = v

for sub_ in ('fx_v2', 'unify2'):  # 2026-12-18 effect sheets + integer-scale monster sheets
    D_ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'design', 'out', sub_)
    for line in open(os.path.join(D_, 'manifest_entries.jsonl')):
        if line.strip():
            for k, v in json.loads(line).items():
                if k.startswith('hero'): continue
                shutil.copy(os.path.join(D_, v['file']), os.path.join(OUT, v['file'])); man[k] = v
# hero sheets: Gothic Hero (ansimuz, CC0) rebuilt as our 36-frame layout (unify2); hero_v3 was the earlier generated body
HV3 = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'design', 'out', 'unify2')
shutil.copy(os.path.join(HV3, 'lian_sheet.png'), os.path.join(OUT, 'hero.png'))
shutil.copy(os.path.join(HV3, 'kael_sheet.png'), os.path.join(OUT, 'hero_kael.png')); man['hero_kael'] = dict(file='hero_kael.png', fw=48, fh=48, n=36)
hero = os.path.join(OUT, 'hero.png')
if os.path.exists(hero): man['hero'] = dict(file='hero.png', fw=48, fh=48, n=Image.open(hero).width // 48)
json.dump(man, open(os.path.join(OUT, 'manifest.json'), 'w'), indent=0)
print(len(man), 'assets;', sum(os.path.getsize(os.path.join(OUT, v['file'])) for v in man.values()) // 1024, 'KB')
