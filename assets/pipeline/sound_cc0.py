# Makes the CC0 sound effects of 2026-12-27 (REQ-MUS-017, 019, 020) from packs unpacked under dl/<opengameart page name>/. usage: python3 sound_cc0.py [name...]
# One line per game file in S: layers (pack, file, gain dB, start, pitch in semitones, filters), length, loudness (A-weighted, loudest 50 ms). Sources and authors: CREDITS.md
import sys, os, glob, subprocess
import numpy as np
SR=44100
def load(f,sr=SR,ss=None,t=None):
    c=['ffmpeg','-v','error','-nostdin']+(['-ss',str(ss)] if ss else [])+(['-t',str(t)] if t else [])+['-i',f,'-ac','1','-ar',str(sr),'-f','f32le','-']
    return np.frombuffer(subprocess.run(c,capture_output=True).stdout,np.float32).astype(np.float64)
def aw(x,sr=SR):
    X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/sr); f2=f*f+1e-9
    A=(12194**2*f2**2)/((f2+20.6**2)*np.sqrt((f2+107.7**2)*(f2+737.9**2))*(f2+12194**2))*1.2589
    return np.fft.irfft(X*A,len(x))
def env(x,ms=5,sr=SR):
    n=int(sr*ms/1000); m=len(x)//n
    return np.sqrt((x[:m*n].reshape(m,n)**2).mean(1)+1e-12) if m else np.array([1e-6])
def db(v): return 20*np.log10(max(v,1e-9))
def trim(x,thr=-40):
    e=env(x); p=e.max(); i=np.where(e>p*10**(thr/20))[0]; n=int(SR*.005)
    return x[max(0,(i[0]-1)*n):(i[-1]+2)*n] if len(i) else x
def meas(x):
    x=trim(x); e=env(x); a=aw(x); ea=env(a,50) if len(a)>2205*1 else np.array([np.sqrt((a**2).mean())]);
    X=np.abs(np.fft.rfft(x*np.hanning(len(x))))**2; f=np.fft.rfftfreq(len(x),1/SR); s=X.sum()+1e-20
    cen=(X*f).sum()/s; flat=np.exp(np.log(X[1:]+1e-14).mean())/(X[1:].mean()+1e-14)
    pk=np.argmax(e)*5; 
    e20=np.where(e>e.max()*0.1)[0][-1]*5
    # tonality: strongest narrow peak share
    k=np.argmax(X); w=max(2,int(20*len(x)/SR)); ton=X[max(0,k-w):k+w].sum()/s
    return dict(dur=len(x)/SR,peak=db(np.abs(x).max()),aw=db(ea.max()),cen=cen,attack=pk,d20=e20,f0=f[k],ton=ton)
def sparkl(x,n=24):
    x=trim(x); m=max(1,len(x)//n); e=[np.sqrt((x[i*m:(i+1)*m]**2).mean()+1e-12) for i in range(n)]; p=max(e)
    return ''.join(' .:-=+*#%@'[int(max(0,min(9,9+3*np.log2(v/p+1e-9)*0.9)))] for v in e)
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'game', 'music', '')
def fnd(p,name):
    r=[f for f in glob.glob(f'dl/{p}/**/{glob.escape(name)}',recursive=True) if '__MACOSX' not in f and not os.path.basename(f).startswith('._')]
    assert r,(p,name); return r[0]
def filt(x,lp=None,hp=None):
    X=np.fft.rfft(np.concatenate([x,np.zeros(2048)])); f=np.fft.rfftfreq(len(x)+2048,1/SR)
    if lp: X/=np.sqrt(1+(f/lp)**6)
    if hp: X*=np.sqrt((f/hp)**4/(1+(f/hp)**4))
    return np.fft.irfft(X,len(x)+2048)
def L(p,name,g=0,at=0,ss=None,d=None,st=0,lp=None,hp=None,rev=0,fi=0.0,fo=None,nt=0):
    return dict(p=p,name=name,g=g,at=at,ss=ss,d=d,st=st,lp=lp,hp=hp,rev=rev,fi=fi,fo=fo,nt=nt)
def layer(o):
    f=fnd(o['p'],o['name']); x=load(f)
    if not o['nt']: x=trim(x,-34)
    if o['ss']: x=x[int(o['ss']*SR):]
    k=2**(o['st']/12)
    if k!=1:
        n=int(len(x)/k); 
        if k>1: x=filt(x,lp=0.45*SR/k)
        x=np.interp(np.arange(n)*k,np.arange(len(x)),x)
    if o['d']: x=x[:int(o['d']*SR)].copy()
    if o['rev']: x=x[::-1].copy()
    if o['lp'] or o['hp']: x=filt(x,o['lp'],o['hp'])
    x=x/ (10**(aw_max(x)/20))*10**(o['g']/20)  # layers are weighed by ear-weighted loudness, 0 = same
    fo=o['fo'] if o['fo'] is not None else 0.02
    a=max(16,int(o['fi']*SR)); x[:a]*=np.linspace(0,1,a)
    b=min(len(x),max(16,int(fo*SR))); x[-b:]*=np.linspace(1,0,b)**1.5
    return x
def aw_max(x):
    a=aw(x); n=2205; 
    if len(a)<n: a=np.concatenate([a,np.zeros(n-len(a))])
    c=np.cumsum(np.concatenate([[0],a*a])); h=220
    i=np.arange(0,len(a)-n+1,h); return 10*np.log10(max(((c[i+n]-c[i])/n).max(),1e-12))
def build(ls,dur,lev,peak=-3.5,lp=None):
    n=int((dur+.05)*SR); y=np.zeros(n)
    for o in ls:
        x=layer(o); i=int(o['at']*SR); e=min(n,i+len(x)); y[i:e]+=x[:e-i]
    if lp: y=filt(y,lp)[:n]
    y=filt(y,hp=80)[:n]
    # nothing in front: start where it first gets heard
    e=env(y,2); i=np.where(e>e.max()*0.03)[0][0]*88; y=y[max(0,i-60):]
    y=y[:int(dur*SR)]
    t=int(min(.35*dur,.35)*SR); y[-t:]*=np.linspace(1,0,t)**2; y[:40]*=np.linspace(0,1,40)
    y*=10**((lev-aw_max(y))/20)
    lim=10**(peak/20)
    for _ in range(4): # soft knee for the loudest dots only, then the loudness again
        a=np.abs(y); 
        if a.max()<=lim: break
        knee=lim*.6; m=a>knee; y[m]=np.sign(y[m])*(knee+(lim-knee)*np.tanh((a[m]-knee)/(lim-knee)))
        g=10**((lev-aw_max(y))/20); y*=min(g,1.15)
    if np.abs(y).max()>lim: y*=lim/np.abs(y).max()
    return y
def write(name,y):
    f=OUT+name+'.ogg'
    subprocess.run(['ffmpeg','-v','error','-y','-nostdin','-f','f32le','-ar','44100','-ac','1','-i','-','-c:a','libvorbis','-q:a','2','-map_metadata','-1','-fflags','+bitexact','-flags:a','+bitexact',f],input=y.astype(np.float32).tobytes(),check=True)
R='rpg-sound-pack'; K='50-rpg-sound-effects'; U='interface-sounds'; B='80-cc0-rpg-sfx'; H='37-hitspunches'; X='75-cc0-breaking-falling-hit-sfx'; T='100-cc0-sfx-2'; O='100-cc0-sfx'; W='swishes-sound-pack'; I='ice-breakingshattering'; KR='atmospheric-interaction-sound-pack'
S={
# ---- 019 menu
'sfx_cur':([L(U,'select_002.ogg',st=-2,lp=1600)],.06,-33),
'sfx_ok':([L(U,'select_006.ogg',st=-2,lp=2400)],.15,-28),
'sfx_cancel':([L(K,'bookClose.ogg',ss=.02,lp=2200)],.15,-28),
'sfx_bad':([L(R,'interface6.wav',st=-1),L(R,'interface6.wav',g=-14,st=11,lp=1500)],.15,-27),
'sfx_talk':([L(U,'pluck_002.ogg',st=-9,lp=1500)],.045,-40),
# ---- got
'sfx_item':([L(K,'handleSmallLeather2.ogg',g=-3,ss=.09,lp=5000),L(KR+'/x_krank_sounds/krank_sounds/space','magnet_start.wav',st=-5,at=.06,lp=4500,fo=.2)],.42,-24),
'sfx_coin':([L(B,'item_coins_01.ogg',lp=7000)],.27,-25),
'sfx_learn':([L('magic-spell-sfx','magical_3.ogg',st=-3,d=.75,lp=4500,fo=.4),L(KR+'/x_krank_sounds/krank_sounds/space','magnet_start.wav',g=-5,st=-10,lp=4000)],.7,-20),
'sfx_chest':([L(K,'metalLatch.ogg',g=-3,lp=4500),L(K,'creak3.ogg',g=-6,at=.1,st=-6,lp=3000),L(O,'door_close_04.ogg',at=.34,lp=2500)],.6,-22),
'sfx_holy':([L('bell-dingschimes','bell_ding3.wav',st=5,lp=5000),L('magic-spell-sfx','magical_1.ogg',g=-7,ss=.3,st=-3,lp=4000,fi=.1)],1.0,-18),
# ---- moving
'sfx_jump':([L(W,'swish-6.wav',st=-3,lp=2500),L(K,'cloth4.ogg',g=-6,ss=.05,d=.15,lp=3000)],.18,-33),
'sfx_foot':([L(K,'footstep07.ogg',d=.1,lp=2200),L('different-steps-on-wood-stone-leaves-gravel-and-mud','gravel.ogg',g=-6,d=.1,lp=4000)],.12,-21),
'sfx_throw':([L(R,'swing.wav',st=-5,lp=3000),L(K,'cloth2.ogg',g=-8,ss=.05,d=.2,lp=3000)],.22,-25),
'sfx_door':([L(K,'doorClose_4.ogg',lp=3500)],.5,-24),
'sfx_warp':([L('teleport-spell','teleport.wav',st=3,ss=.15,lp=4500,fi=.03),L('magic-spell-sfx','magical_2.ogg',g=-8,lp=4000,rev=1,d=.7)],.8,-19),
# ---- fight
'sfx_hit':([L(H,'hit15.mp3.flac',ss=.01,lp=3200)],.2,-20),
'sfx_hurt':([L(H,'hit27.mp3.flac',ss=.06,lp=3500),L(R,'cloth-heavy.wav',g=-5,lp=3000)],.3,-18),
'sfx_die':([L(H,'hit07.mp3.flac',ss=.08,g=0,lp=2500),L('3-dark-magic-spells','fout-02.flac',g=-2,at=.08,st=-6,lp=1200,fi=.03,fo=.6,d=1.1)],1.2,-17),
'sfx_mdie':([L('dull-explosion','explosion_dull.flac',st=-5,lp=1800),L(K,'cloth2.ogg',g=-4,at=.02,lp=2500),L('80-cc0-creature-sfx','breath.ogg',g=-6,at=.05,st=-4,lp=2500)],.4,-22),
'sfx_enc':([L(O,'gong_02.ogg',st=-5,lp=2500,fo=.4),L(H,'hit33.mp3.flac',g=-2,ss=.09,lp=1500)],1.0,-18),
'sfx_wind':([L('short-wind-sound','short wind sound.wav',ss=.35,d=.75,lp=3000,fi=.12,fo=.3),L(T,'sfx100v2_air_02.ogg',g=-8,lp=2200,fi=.15,d=.7,fo=.3)],.72,-19),
'sfx_squish':([L(R,'slime9.wav',lp=3500),L('dull-explosion','explosion_dull.flac',g=-5,lp=1200)],.42,-20),
'sfx_charge':([L('earth-element-magic-spell','Earth Element Magic Spell_0.flac',st=2,d=.7,lp=1600,fo=.12),L(W,'swish-9.wav',g=0,at=.5,st=-8,lp=2500)],.72,-20),
# ---- 017 Kael
'sfx_k_icebolt':([L(T,'sfx100v2_glass_04.ogg',st=-2,lp=5500,g=-2),L(W,'swish-10.wav',st=-2,lp=3000)],.22,-20),
'sfx_k_shards':([L(X,'bfh1_glass_falling_01.ogg',st=-3,lp=6500),L(W,'swish-8.wav',g=-3,lp=3000)],.36,-18),
'sfx_k_lance':([L(W,'swish-9.wav',g=1,st=-7,lp=2500),L(W,'swish-9.wav',g=-2,at=.1,st=-10,lp=2500),L(I,'LedasLuzta.ogg',g=0,at=.05,st=-3,lp=6000)],.5,-17),
'sfx_k_icicle':([L('impact','qubodupImpactStone.flac',g=0,at=.03,lp=2000),L(X,'bfh1_glass_breaking_02.ogg',g=-2,st=-4,lp=6000)],.4,-18),
'sfx_k_winterspear':([L(W,'swish-9.wav',st=-7,lp=2500),L(W,'swish-9.wav',at=.22,st=-8,lp=2500),L(W,'swish-9.wav',at=.44,st=-9,lp=2500),L(I,'LedasLuzta.ogg',g=0,at=.03,st=-3,lp=6000),L(I,'LedasLuzta.ogg',g=0,at=.25,st=-5,lp=6000),L(I,'LedasLuzta33.ogg',g=3,at=.46,st=-3,lp=6000)],1.4,-16),
'sfx_k_field':([L('ice-spells','ice.wav',st=-5,lp=5500),L('walking-on-snow-sound','SnowWalk.ogg',g=-5,st=-6,lp=3000,d=.5)],.62,-19),
'sfx_k_glacier':([L('breaking-rock','rock_break.ogg',st=-4,lp=3000),L(I,'LedasLuzta4.ogg',g=-3,at=.02,st=-4,lp=6000)],.7,-17),
'sfx_k_avalanche':([L('cave-in','cave_in_-_starninjas.ogg',ss=.5,d=1.2,st=-5,lp=1500,fi=.05,fo=.4),L('moving-boulder','boulder_drop.ogg',g=-2,st=-3,lp=2000)],1.2,-17),
'sfx_k_zero':([L('freeze-spell-0','freeze.wav',g=-5,ss=.35,d=.7,st=0,lp=4000,fi=.3,fo=.03),L(I,'LedasLuzta33.ogg',at=.7,st=-3,g=2,lp=6000),L('moving-boulder','boulder_drop.ogg',g=-3,at=.7,st=-4,lp=1500),L('bell-dingschimes','bell_ding3.wav',g=-8,at=.72,st=7,lp=4000)],1.6,-15),
'sfx_k_step':([L(T,'sfx100v2_air_03.ogg',st=-4,lp=3500,g=0),L(X,'bfh1_glass_hit_01.ogg',g=-9,at=.05,lp=5000)],.3,-21),
'sfx_k_leap':([L(T,'sfx100v2_air_02.ogg',st=5,ss=.02,lp=2500,d=.38,fi=.02,fo=.25),L(W,'swish-9.wav',g=-4,st=-5,lp=2500)],.4,-20),
'sfx_k_glide':([L(R,'sword-unsheathe3.wav',st=-5,lp=5000),L(W,'swish-9.wav',g=-4,st=-9,lp=2500)],.5,-18),
'sfx_k_dance':([L(K,'knifeSlice.ogg',ss=.11,st=0,lp=5000),L(W,'swish-11.wav',g=-1,lp=3000),L(X,'bfh1_glass_hit_01.ogg',g=-10,at=.03,lp=6000)],.24,-19),
'sfx_k_whiteout':([L(T,'sfx100v2_air_01.ogg',st=-3,lp=2200,d=1.4,fi=.1,fo=.6),L('short-wind-sound','short wind sound.wav',g=-1,ss=.2,d=1.4,st=2,lp=2500,fi=.1,fo=.5),L(I,'LedasLuzta.ogg',g=-7,st=-2,lp=6000)],1.4,-16),
'sfx_k_armor':([L(R,'chainmail1.wav',st=-3,lp=4500),L(X,'bfh1_glass_falling_04.ogg',g=-4,at=.08,st=-3,lp=6000)],.6,-19),
'sfx_k_mirror':([L(R,'metal-ringing.wav',st=-9,lp=5000,fo=.2),L(X,'bfh1_glass_hit_02.ogg',g=-4,st=-2,lp=6000)],.42,-19),
'sfx_k_mirrorhit':([L(X,'bfh1_glass_breaking_01.ogg',st=-3,lp=6500),L(H,'hit28.mp3.flac',g=-2,ss=.02,lp=2500)],.5,-16),
'sfx_k_wall':([L('moving-boulder','boulder_drop.ogg',g=-3,ss=.03,lp=2500),L(I,'LedasLuzta5.ogg',g=1,ss=.35,at=.04,st=-3,lp=6000)],.7,-17),
'sfx_k_keep':([L('moving-boulder','boulder_drop.ogg',g=-3,ss=.03,lp=2500),L('moving-boulder','boulder_drop.ogg',at=.28,st=-3,g=-2,lp=2500),L(I,'LedasLuzta4.ogg',g=1,at=.04,st=-4,lp=6000),L('bell-dingschimes','bell_ding2.wav',g=-6,at=.3,st=0,lp=3000)],1.3,-15),
# ---- 020 and the roar itself
'sfx_roar':([L('cc0-deep-monster-roar','monster_roar.wav',ss=.35,d=1.0,st=4,lp=2500,fi=.04,fo=.5),L('80-cc0-rpg-sfx','creature_roar_03.ogg',g=-3,st=-3,lp=2500)],1.1,-17),
'sfx_b_ifrit':([L('gorilla-sounds','gorilla_roar.ogg',st=-7,lp=2600,d=1.3,fo=.4),L('cc0-deep-monster-roar','monster_roar.wav',g=-2,ss=.35,d=1.3,st=3,lp=2000,fi=.04,fo=.5),L('catching-fire','flame.ogg',g=-6,st=-4,lp=3000)],1.4,-16),
'sfx_b_hardun':([L('80-cc0-creture-sfx-2','roar_05.ogg',st=-6,lp=2500,fo=.3),L('cc0-deep-monster-roar','monster_roar.wav',g=-3,ss=.35,d=1.3,st=1,lp=2000,fi=.04,fo=.5),L(I,'LedasLuzta33.ogg',g=-2,at=.55,st=-4,lp=6000)],1.4,-16),
'sfx_b_dragon':([L('monster-or-beast-sounds','Beast Growl 2.wav',st=-3,d=1.8,lp=3000,fo=.8),L('cc0-deep-monster-roar','monster_roar.wav',g=0,ss=.35,d=1.8,st=-1,lp=2500,fi=.04,fo=.8)],1.8,-16),
'sfx_b_heart':([L(H,'hit02.mp3.flac',d=.3,lp=1200,fo=.15),L(H,'hit33.mp3.flac',g=-9,ss=.08,d=.2,lp=900,fo=.1),L(H,'hit02.mp3.flac',g=-3,at=.27,st=-2,d=.5,lp=1100,fo=.3)],.85,-21),
'sfx_b_mask':([L('ghost-breath','ghostbreath.flac',ss=.4,d=.85,st=-3,lp=3000,fi=.12,fo=.35)],.85,-19),
'sfx_b_statue':([L('stone-door','stone_door.ogg',ss=.1,d=.6,st=2,lp=2500,fi=.05,fo=.1),L('moving-boulder','boulder_drop.ogg',g=1,at=.4,lp=2500),L('breaking-rock','rock_break.ogg',g=-6,at=.4,st=-4,lp=3000)],.95,-18),
'sfx_m_howl':([L('25-sounds-from-avalanche-minigame','howl.ogg',st=-2,lp=2200),L('25-sounds-from-avalanche-minigame','howl.ogg',g=-9,at=.09,st=-2.3,lp=1200)],1.35,-18),
'sfx_m_wolf':([L('dog-snarl-grunt-grumble','dog-snarl.flac',st=-2,lp=3000)],.6,-19),
}
pick=sys.argv[1:]
for k,(ls,dur,lev,*r) in S.items():
    if pick and k not in pick: continue
    y=build(ls,dur,lev,**(r[0] if r else {})); write(k,y); z=load(OUT+k+'.ogg'); m=meas(z)
    lead=np.where(np.abs(z)>np.abs(z).max()*.05)[0][0]/44.1
    print(f"{k:18s} {len(z)/SR:.2f}s want{lev} A{aw_max(z):.1f} pk{m['peak']:.1f} cen{m['cen']:.0f} at{m['attack']} lead{lead:.0f}ms f0 {m['f0']:.0f} {os.path.getsize(OUT+k+'.ogg')}b |{sparkl(z)}|")
