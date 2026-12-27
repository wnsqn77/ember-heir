# REQ-MUS-016, 018, 020 (the ten small voices), 019 (four sounds), 021, 022 -> assets/game/music (2026-12-27). usage: python3 assets/pipeline/last_sounds.py
# Songs and map sounds are copied as they are (src/11zz9c_songs.js holds how loud each is played). Short sounds are made quieter to sit with the ones already in the game: number = dB.
# Not taken: sfx_k_*, the menu and body sounds, m_wolf, m_howl, b_*: the game already has recorded (CC0) sounds for these.
import os, shutil, subprocess
R, G = 'assets/design/raw/gemini/music/', 'assets/game/music/'
AS_IS = ['mus_' + n for n in 'sad title temple battle ending forest citadel final kael childhood white capital morkan shrine'.split()] + ['jg_gameover'] + ['amb_' + n for n in 'plain forest cave forge snow citadel temple town'.split()]
DB = dict(sk_fireball=0, sk_flamewall=-2, sk_scorch=-5, sk_sunfall=0, sk_descent=-1, sk_legion=-2, sk_flameblade=-4, sk_dance=-5, sk_counter=0, sk_release=0, sk_quake=0, sk_volcano=0, sk_updraft=-7, sk_weapon=0,
  m_spider=-6, m_slime=-6, m_ghost=-11, m_skel=-6, m_golem=0, m_rat=-15, m_bat=-12, m_ghoul=-6, miss=-10, debuff=-7, beam=-5, portal=-7)
for n in AS_IS: shutil.copy(R + n + '.ogg', G + n + '.ogg')
for n, d in DB.items():
    s, o = R + 'sfx_' + n + '.ogg', G + 'sfx_' + n + '.ogg'
    if d: subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', s, '-af', f'volume={d}dB', '-c:a', 'libvorbis', '-q:a', '4', '-map_metadata', '-1', o], check=True)
    else: shutil.copy(s, o)
print(len(AS_IS) + len(DB), 'files')
