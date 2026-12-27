#!/usr/bin/env python3
"""받은 그림과 소리 검사 (마지막 묶음 REQ-ART-133~169, REQ-MUS-016~022)
  python3 tools/check_gemini.py                 무엇이 왔고 무엇이 남았나 + 온 그림 검사
  python3 tools/check_gemini.py 133 140         그 번호만 (자세히)
  python3 tools/check_gemini.py --sheet a.png 133   한 장에 모아 보기
  python3 tools/check_gemini.py --any 124 125   목록에 없는 옛 번호도 검사 (이름 대조는 안 함)
검사: 빠진 파일 / 바탕이 마젠타인가 / 머리·옆·발이 그림 끝에서 잘렸나 / 몸이 몇 개인가(붙으면 적게 나온다) / 서기·걷기의 키가 같은가 / 아이콘 칸이 비었나.
이펙트처럼 흩어진 그림은 개수를 세지 않는다.
마지막에 제미나이에게 그대로 붙여 넣을 「고침」 글을 만든다. 사람 눈으로 볼 것(누구를 닮았나, 그림체)은 --sheet로 본다."""
import os, re, sys, glob, subprocess, shutil
from PIL import Image
RAW = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'design', 'raw', 'gemini')
MUS = [RAW, os.path.join(RAW, '..', '..', '..', 'audio', 'raw'), os.path.join(RAW, '..', 'music')]

# name: cells in a row ('8x3' = grid, 0 = one picture with nothing left empty, no background to check)
def two(names, a=4, b=4, act='_act'): return {k: v for n in names.split() for k, v in ((n, a), (n + act, b))}
def folk(names, walk=4): return {k: v for n in names.split() for k, v in (('fk_%s_idle' % n, 2), ('fk_%s_walk' % n, walk))}
def one(names, n=4): return {k: n for k in names.split()}
def bg(names): return {k: v for n in names.split() for k, v in ((n + '_back', 0), (n + '_middle', -1), (n + '_front', -1))}  # -1: a layer, touches the edges by design
def por(names): return {'por_' + n: 0 for n in names.split()}
ART = {
    133: {**two('g2_morkan g2_morkan2'), **por('morkan')}, 134: {**one('fk_midwife_idle fk_midwife_walk fk_inspector_idle fk_inspector_walk'), **two('g2_chief'), **por('midwife')},
    135: one('g2_nameeater g2_nameeater_act g2_nameless g2_housewinter'), 136: one('bg_capital bg_springvale bg_firstfire', 0),
    137: one('first_hearth cradle_empty mural_three lamp_ice lamp_fire lamp_both ui_duo', 1), 138: {**one('g2_gravekeeper g2_gravekeeper_act g2_gravekeeper_out grave_hands grave_ash'), 'grave_heap': 3, 'icon_gravebone': 1},
    139: {'ui_skicons_kael': '11x3'}, 140: {**one('fx_k_lance fx_k_lance_hit fx_k_splinter fx_k_icicle fx_k_winterspear fx_k_field fx_k_avalanche fx_k_freeze fx_k_spread'), **one('fx_k_mark fx_k_glacier fx_k_zero', 5)},
    141: {**one('fx_k_glide fx_k_dance fx_k_leap fx_k_step fx_k_mirror fx_k_mirror_break fx_k_thorn fx_k_keep fx_k_keep_wave fx_k_shardfan'), 'fx_k_whiteout': 6, 'fx_k_wall': 5},
    142: one('kael_sk_throw kael_sk_rise kael_sk_glide kael_sk_spin kael_sk_guard kael_sk_kneel'), 143: two('g2_nightfire g2_nightshades g2_whitehand g2_whitekeeper g2_kaelbound'),
    144: two('g2_whitehunter g2_whiteexam g2_whitechief g2_whitesoldier'), 145: two('g2_stonehearth g2_stonegate g2_morkangeneral g2_firestatue'),
    146: one('gm_heartecho gm_heartborn gm_heartborn_atk g2_heartshard_red g2_heartshard_blue'), 147: two('g2_alphawolf g2_fiendking g2_yeti g2_frostifrit g2_shardhardun'),
    148: {**one('pl_m_wolf_atk pl_m_spider_atk pl_m_cinderwisp_atk pl_m_ember_slime_atk'), **two('g3_wraith g3_icewisp g3_frostghost g3_ashbat')},
    149: one('g2_culthound g2_whitehound g2_icepatrol g2_patrolman g2_shieldman g2_ashguard g2_wickwisp g2_firemote g2_lastwinter g2_ashshadow g2_ratboss g2_rabbitboss', 8),
    150: folk('father mother noah singer neighbor snowgirl vkid'), 151: folk('hana bran toby kidtom bathkeeper stoneelder prisoner smithback'), 152: folk('citywoman lampseller citykid lampgranny springkid millelder shepherd peddler'),
    153: por('tom mina bori hans bern orin felix bold'), 154: por('bella iska berk vaylen heila hild barka yuna refugee arten'), 155: por('father mother noah singer hana heart ignar hardun'),
    156: bg('bg_temple bg_harven bg_lair'), 157: bg('bg_archive bg_chaintower bg_roots bg_mirrorhall'), 158: bg('bg_forge bg_hotcave bg_drumcave bg_tomb'), 159: bg('bg_burning bg_whitepass bg_snowplain bg_harvensnow bg_starhall'),
    160: {'pr_gate': 2, 'pr_banner': 4, 'pr_tent': 1, 'pr_minedoor': 1, 'pr_column': 2, 'pr_hollowback': 0, 'pr_hollowwin': 1, 'pr_mirwall': 2}, 161: {'ui_items6': '5x5'}, 162: {'ui_weapons': '8x3', 'ui_goods': '8x2'},
    163: one('title_kael title_rian2 cut_burn cut_oath cut_mask cut_bridge cut_heart cut_home', 0), 164: two('g3_tombwisp g3_swamp g3_fireskull g3_frostfiend g3_frostgolem g3_iceskel g3_ghoul g3_rabbit'),
    165: folk('bram sirin hild refelder reffather refkid defector fvhunter'),
    166: two('g3_hardun g3_ifrit g3_sirin g3_heart g3_ignar g3_nightmare g3_hellcat g3_eraser g3_captain g3_iska g3_berk g3_vaylen g3_tombwarden g3_archwarden g3_wardenchief g3_forgekeeper'),
    167: {**one('g3_mirrorman g3_mirrorman_act'), 'g3_mirrorman_turn': 2, 'g3_mirrorman_daze': 2}, 168: {'kb_stones': 4, 'kb_lamp': 2, 'kb_altar': 2}, 169: {'ui_skicons_wpn': '11x1'}}
SND = {
    16: 'mus_sad mus_title mus_temple mus_battle mus_ending jg_gameover', 17: ' '.join('sfx_k_' + n for n in 'icebolt shards lance icicle winterspear field glacier avalanche zero step leap glide dance whiteout armor mirror mirrorhit wall keep'.split()),
    18: ' '.join('sfx_sk_' + n for n in 'fireball flamewall scorch sunfall descent legion flameblade dance counter release quake volcano updraft weapon'.split()), 19: None,
    20: 'sfx_m_wolf sfx_m_howl sfx_m_spider sfx_m_slime sfx_m_ghost sfx_m_skel sfx_m_golem sfx_m_rat sfx_m_bat sfx_m_ghoul sfx_b_ifrit sfx_b_hardun sfx_b_dragon sfx_b_heart sfx_b_mask sfx_b_statue',
    21: 'mus_forest mus_citadel mus_final mus_kael mus_childhood mus_white mus_capital mus_morkan mus_shrine', 22: 'amb_plain amb_forest amb_cave amb_forge amb_snow amb_citadel amb_temple amb_town'}
LOOSE = re.compile(r'^(fx_|grave_|g2_nightshades|g2_firemote|g2_nameeater|lamp_)')  # made of loose bits: count by eye

def fg(im):  # 255 where something is drawn, small copy (longest side 1000)
    im = im.convert('RGBA'); k = 1000 / max(im.size)
    if k < 1: im = im.resize((round(im.width * k), round(im.height * k)), Image.NEAREST)
    px = im.load(); w, h = im.size; m = [[0] * w for _ in range(h)]
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a > 100 and not (r > 150 and b > 150 and g < 110 and abs(r - b) < 70): m[y][x] = 1
    return m, w, h

def look(path, cells):
    """what is wrong with one picture, in words for the design team"""
    im = Image.open(path); name = clean(path); bad = []
    if cells == 0: return bad
    m, w, h = fg(im); tot = sum(map(sum, m))
    corner = sum(m[y][x] for y in range(0, 6) for x in list(range(6)) + list(range(w - 6, w)))
    if tot > 0.85 * w * h or (corner > 40 and cells != -1): return ['바탕이 마젠타 #FF00FF 한 색이 아니다']
    if tot < 0.004 * w * h: return ['거의 비어 있다']
    if cells == -1: return bad
    cols = [sum(m[y][x] for y in range(h)) for x in range(w)]; rows = [sum(r) for r in m]
    if sum(rows[0:2]) > 6: bad.append('위쪽(머리)이 그림 끝에서 잘렸다')
    if sum(cols[0:2]) + sum(cols[-2:]) > 12: bad.append('옆이 그림 끝에서 잘렸다')
    if isinstance(cells, str):  # icons on a grid: every cell must hold something
        nx, ny = map(int, cells.split('x')); empty = [j * nx + i + 1 for j in range(ny) for i in range(nx) if sum(sum(m[y][int(i * w / nx):int((i + 1) * w / nx)]) for y in range(int(j * h / ny), int((j + 1) * h / ny))) < 0.05 * (w / nx) * (h / ny)]
        if empty and not (name == 'ui_goods' and empty == [16]): bad.append('%s번째 칸이 비었다(가로 %d칸 세로 %d칸)' % (', '.join(map(str, empty)), nx, ny))
        return bad
    # the pictures stand freely on a wide sheet, so bodies are counted (joined pixels), not cells measured
    bs = bodies(m, w, h); n = len(bs)
    if cells > 1 and not LOOSE.match(name) and n != cells: bad.append('몸이 %d개로 보인다(%d개여야 한다. 서로 닿지 않게 띄운다)' % (n, cells))
    if n == cells and re.search(r'(_idle|_walk)$', name):
        hs = [b[3] - b[1] for b in bs]
        if max(hs) > 1.12 * min(hs): bad.append('칸마다 키가 다르다(가장 큰 몸이 가장 작은 몸의 %d%%)' % round(100 * max(hs) / min(hs)))
    return bad

def bodies(m, w, h):
    """boxes of the joined shapes at least a quarter of the largest one"""
    seen = [bytearray(w) for _ in range(h)]; out = []
    for y in range(h):
        for x in range(w):
            if not m[y][x] or seen[y][x]: continue
            st = [(x, y)]; seen[y][x] = 1; k = 0; x0 = x1 = x; y0 = y1 = y
            while st:
                a, b = st.pop(); k += 1; x0 = min(x0, a); x1 = max(x1, a); y0 = min(y0, b); y1 = max(y1, b)
                for c, d in ((a + 1, b), (a - 1, b), (a, b + 1), (a, b - 1), (a + 2, b), (a - 2, b), (a, b + 2), (a, b - 2)):
                    if 0 <= c < w and 0 <= d < h and m[d][c] and not seen[d][c]: seen[d][c] = 1; st.append((c, d))
            out.append((k, x0, y0, x1, y1))
    top = max((o[0] for o in out), default=0)
    return [(x0, y0, x1, y1) for k, x0, y0, x1, y1 in out if k >= 0.25 * top]

def clean(p): return re.sub(r'(_v\d+)$', '', re.sub(r'^REQ-(ART|MUS)-\d+_', '', os.path.splitext(os.path.basename(p))[0]))
def newest(num):  # the last correction of each name wins (…_v2 after …)
    got = {}
    for p in sorted(glob.glob(os.path.join(RAW, 'REQ-ART-%03d_*.png' % num)), key=lambda p: (len(p), p)): got[clean(p)] = p
    return got

def main():
    a = sys.argv[1:]; anyn = '--any' in a; sheet = None
    if '--sheet' in a: i = a.index('--sheet'); sheet = a[i + 1]; del a[i:i + 2]
    nums = [int(x) for x in a if x.isdigit()]; fixes = []; miss = []; done = []; pics = []
    for n in nums or sorted(ART):
        got = newest(n); want = ART.get(n, {})
        if anyn and not want: want = {k: 1 for k in got}
        if not got: miss.append(n); continue
        lost = [k for k in want if k not in got]; odd = [k for k in got if k not in want]; bad = []
        for k, p in got.items():
            b = look(p, want.get(k, 1)); pics.append((n, k, p, b))
            if b: bad.append((k, b))
        print('REQ-ART-%d  %d/%d장%s%s' % (n, len(want) - len(lost), len(want), '  빠짐: ' + ', '.join(lost) if lost else '', '  목록에 없는 이름: ' + ', '.join(odd) if odd else ''))
        for k, b in bad: print('   ! %s: %s' % (k, ' / '.join(b)))
        if lost or bad: fixes.append((n, lost, bad))
        else: done.append(n)
    if not nums or any(n < 100 for n in nums):
        files = {clean(p) for d in MUS for e in ('ogg', 'mp3', 'wav') for p in glob.glob(os.path.join(d, 'REQ-MUS-*.' + e))}
        for n, l in SND.items():
            if nums and n not in nums: continue
            if l is None: l = ' '.join(re.findall(r'sfx_[a-z]+', re.search(r'\nREQ-MUS-019 \|.*?```', open(os.path.join(RAW, '..', '..', '..', '..', 'handoff', 'gemini', 'requests.md'), encoding='utf8').read(), re.S)[0]))
            w = list(dict.fromkeys(l.split())); lost = [k for k in w if k not in files]
            if len(lost) == len(w): miss.append('MUS-%03d' % n)
            else: print('REQ-MUS-%03d  %d/%d개%s' % (n, len(w) - len(lost), len(w), '  빠짐: ' + ', '.join(lost) if lost else ''))
    if miss: print('\n아직 하나도 안 온 번호 %d건: %s' % (len(miss), ', '.join(map(str, miss))))
    if fixes:
        print('\n===== 제미나이에게 붙여 넣을 글 =====\n아래만 다시 그려 주세요. 파일 이름은 그대로 두고 끝에 _v2를 붙입니다. 나머지는 고치지 않습니다.')
        for n, lost, bad in fixes:
            for k, b in bad: print('고침 REQ-ART-%d %s.png: %s' % (n, k, '. '.join(b)))
            if lost: print('빠짐 REQ-ART-%d: %s' % (n, ', '.join(k + '.png' for k in lost)))
    if sheet and pics:
        from PIL import ImageDraw
        W, H = 480, 260; c = 4; o = Image.new('RGB', (W * c, H * -(-len(pics) // c)), '#342a48'); d = ImageDraw.Draw(o)
        for i, (n, k, p, b) in enumerate(pics):
            im = Image.open(p).convert('RGB'); im.thumbnail((W - 8, H - 24)); x, y = i % c * W, i // c * H; o.paste(im, (x + 4, y + 20)); d.text((x + 6, y + 4), '%d %s%s' % (n, k, '  !!' if b else ''), fill='#ffa630' if b else '#fffaf0')
        o.save(sheet); print('모아 보기:', sheet)
if __name__ == '__main__': main()
