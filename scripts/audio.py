from pathlib import Path
import numpy as np,soundfile as sf,json,math,subprocess,re
from scipy.signal import resample_poly,butter,sosfilt
from functools import lru_cache
P=Path(__file__).resolve().parents[1];SR=24000;DUR=96;N=SR*DUR;BEAT=.75;BAR=3
music=np.zeros((N,2),np.float32);voices=np.zeros((N,2),np.float32);pianos=[];events=[]
# Acoustic samples are CC0 VSCO2 CE. Use the nominal fundamental, not the strongest overtone.
for octave in [4,5,6,7]:
    x,sr=sf.read(P/f'public/samples/UR1_C{octave}_f_RR1.wav',dtype='float32',always_2d=True)
    x=x.mean(1);x=resample_poly(x,80,147).astype(np.float32)
    x=sosfilt(butter(2,5800,fs=SR,output='sos'),x).astype(np.float32)
    sm=np.sqrt(np.convolve(x*x,np.ones(50)/50,mode='same'));hit=np.argmax(sm[:int(SR*.18)]);start=np.flatnonzero(sm[:hit+1]>max(sm[hit]*.07,.0003))
    x=x[max(0,int(start[0])-24) if len(start) else 0:];x*=.19/max(np.sqrt(np.mean(x[:int(.35*SR)]**2)),1e-6)
    pianos.append((12*(octave+1),x))
@lru_cache(maxsize=350)
def piano(note,ms):
    root,x=min(pianos,key=lambda s:abs(s[0]-note));rate=2**((note-root)/12);d=ms/1000;L=int((d+.28)*SR)
    pos=np.arange(L,dtype=np.float32)*rate;y=np.interp(pos,np.arange(len(x)),x).astype(np.float32)
    y*=np.minimum(np.arange(L)/(SR*.003),1)*np.clip((d+.28-np.arange(L)/SR)/.28,0,1)**1.5
    return y

def put(y,at,gain,pan=0):
    at=round(at*SR);L=min(len(y),N-at)
    if L<=0:return
    music[at:at+L,0]+=y[:L]*gain*math.cos((pan+1)*math.pi/4)
    music[at:at+L,1]+=y[:L]*gain*math.sin((pan+1)*math.pi/4)

def note(n,at,d,g=.3,pan=0,role='piano'):
    put(piano(n,round(d*1000)),at,g,pan);events.append({'note':n,'at':at,'duration':d,'gain':g,'role':role})
# 32 bars. Dmaj9 / Aadd9 / Bm7 / Gmaj9, with a pre-dominant lift into the honor scene.
chords=[(38,[62,66,69,73]),(45,[61,64,69,71]),(47,[62,66,69,74]),(43,[62,66,69,71]),(38,[62,66,69,76]),(45,[61,64,69,73]),(40,[64,67,71,74]),(45,[61,64,67,71])]*4
motifs=[[(74,0,1.3),(78,2,.6),(81,3,.65)],[(78,0,1.3),(76,2,1.2)],[(74,0,1.3),(73,2,.6),(71,3,.65)],[(69,0,2.5)],[(74,0,.6),(76,1,.6),(78,2,1.2)],[(81,0,1.3),(78,2,1.1)],[(76,0,1.2),(74,2,.6),(73,3,.6)],[(74,0,2.5)]]
for bar in range(32):
    at=bar*BAR;root,chord=chords[bar];energy=.75 if bar<8 else .88 if bar<16 else 1.05 if bar<24 else .66
    # Last cadence returns home, not a hard cut.
    if bar>=30:root,chord=(45,[61,64,69,73]) if bar==30 else (38,[62,66,69,74])
    note(root+12,at,2.8,.25*energy,-.25,'bass')
    pattern=[0,2,1,3] if bar<16 else [0,1,2,3,2,1]
    if bar>=24:pattern=[0,2,1]
    for k,ix in enumerate(pattern):
        off=k*3/len(pattern);note(chord[ix],at+off,1.25,.20*energy,-.28 if k%2==0 else .2,'arpeggio')
    phrase=motifs[bar%8]
    if bar<4:phrase=phrase[:2]
    if 24<=bar<28:phrase=phrase[:1]
    for n,b,d in phrase:
        if bar==31:n=74;b=0;d=3.3
        note(n,at+b*BEAT,d,.31*energy,.11,'theme')
        if bar==31:break
    if 10<=bar<24:
        # Soft, slow harmonic string bed, not an organ wall.
        L=int(3.45*SR);tt=np.arange(L)/SR;env=np.minimum(tt/.7,1)*np.clip((3.45-tt)/.85,0,1)
        for j,n in enumerate(chord[:3]):
            n=n-12;hz=440*2**((n-69)/12);phase=2*np.pi*hz*tt+.007*hz*np.sin(2*np.pi*4.3*tt)/4.3
            y=(np.sin(phase)+.2*np.sin(2*phase+.4)+.07*np.sin(3*phase))*env*.007
            put(y.astype(np.float32),at,.65 if bar<19 else .95,(-.42+j*.42))
# Hero cue at 62s is shared with the visual cue-sheet, not rounded to the nearest bar.
for n in [62,66,69,74,81]:note(n,62.0,3.5,.22,0,'hero')
# Tail: no new notes after 93, preserve natural piano decay through final frame.
# Small room reverb, discrete taps, never cyclic feedback.
dry=music.copy()
for delay,g,swap in [(.071,.075,1),(.113,.065,0),(.179,.045,1),(.281,.035,0),(.431,.025,1)]:
    k=int(delay*SR);music[k:]+=dry[:-k,::-1 if swap else 1]*g
music*=np.minimum(np.arange(N)/(SR*.3),1)[:,None]
fade=np.clip((DUR-np.arange(N)/SR)/2.1,0,1)**1.4;music*=fade[:,None]
manifest=json.loads((P/'voice-manifest.json').read_text());mask=np.zeros(N,np.float32)
for v in manifest:
    x,sr=sf.read(P/'public'/v['file'],dtype='float32');x=resample_poly(x,1,2).astype(np.float32)
    # Normalize each sentence to a stable narration level while keeping dynamics.
    rms=np.sqrt(np.mean(x*x));x*=.11/max(rms,1e-5);x=np.tanh(x*1.05)/1.05
    at=round(v['at']*SR);L=min(len(x),N-at);voices[at:at+L]+=x[:L,None]*.82
    # Explicit fixed-time ducking with 180ms attack / 400ms release.
    a=max(0,at-int(.18*SR));b=min(N,at+L+int(.4*SR));env=np.ones(b-a,np.float32)
    if at>a:env[:at-a]=np.linspace(0,1,at-a)
    end=at+L-a
    if b>at+L:env[end:]=np.linspace(1,0,b-(at+L))
    mask[a:b]=np.maximum(mask[a:b],env)
mix=music*(1-.59*mask[:,None])+voices
sf.write(P/'public/music-24k.wav',music,SR,subtype='PCM_24');sf.write(P/'public/narration-24k.wav',voices,SR,subtype='PCM_24');sf.write(P/'out/premaster.wav',mix,SR,subtype='PCM_24')
(P/'references/music-events.json').write_text(json.dumps(events,indent=2))
cmd=['ffmpeg','-hide_banner','-nostats','-i',str(P/'out/premaster.wav'),'-af','loudnorm=I=-15:TP=-1.5:LRA=9:print_format=json','-f','null','-']
r=subprocess.run(cmd,text=True,capture_output=True,check=True);stats=json.loads(re.search(r'\{\s*"input_i".*?\}',r.stderr,re.S).group())
(P/'out/audio-first-pass.json').write_text(json.dumps(stats,indent=2))
af=f"loudnorm=I=-15:TP=-1.5:LRA=9:measured_I={stats['input_i']}:measured_TP={stats['input_tp']}:measured_LRA={stats['input_lra']}:measured_thresh={stats['input_thresh']}:offset={stats['target_offset']}:linear=true:print_format=json"
subprocess.run(['ffmpeg','-loglevel','error','-y','-i',str(P/'out/premaster.wav'),'-af',af,'-ar','48000','-ac','2',str(P/'public/mix.wav')],check=True)
subprocess.run(['ffmpeg','-loglevel','error','-y','-i',str(P/'public/music-24k.wav'),'-af','loudnorm=I=-17:TP=-1.5:LRA=10','-ar','48000','-ac','2',str(P/'public/music.wav')],check=True)
print('AUDIO PASS',len(events),'events',stats,flush=True)
