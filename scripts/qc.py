from pathlib import Path
import subprocess,json,re,hashlib
import numpy as np
from PIL import Image,ImageDraw,ImageFont
P=Path(__file__).resolve().parents[1];V=P/'out/dad-glory.mp4'
def run(a):return subprocess.run(a,capture_output=True,text=True,check=True)
def probe(p):return json.loads(run(['ffprobe','-v','quiet','-show_format','-show_streams','-of','json',str(p)]).stdout)
pr=probe(V);(P/'out/final-probe.json').write_text(json.dumps(pr,ensure_ascii=False,indent=2))
v=next(s for s in pr['streams'] if s['codec_type']=='video');a=next(s for s in pr['streams'] if s['codec_type']=='audio')
assert (v['width'],v['height'],v['r_frame_rate'],v['nb_frames'])==(1080,1920,'30/1','2880'),v
assert abs(float(v['duration'])-96)<.001
assert a['codec_name']=='aac' and a['sample_rate']=='48000' and a['channels']==2
r=run(['ffmpeg','-hide_banner','-nostats','-i',str(V),'-af','loudnorm=I=-15:TP=-1.5:LRA=9:print_format=json','-f','null','-'])
loud=json.loads(re.search(r'\{\s*"input_i".*?\}',r.stderr,re.S).group());assert -16.0<=float(loud['input_i'])<=-14.0,loud
assert float(loud['input_tp'])<=-1.0,loud
# Black-frame check allows deliberate chapter typography changes but never a black/empty video.
r=run(['ffmpeg','-hide_banner','-nostats','-i',str(V),'-vf','scale=180:320,blackdetect=d=0.1:pix_th=0.025:pic_th=0.98','-an','-f','null','-'])
black=re.findall(r'black_start:[^\n]+',r.stderr);assert not black,black
# Explicit final-file visual contact sheet, not upstream still screenshots.
ts=[4.5,14.4,26.6,29.5,33,36.7,46.6,58,67,79,88,94.5]
dest=P/'out/final-frames';dest.mkdir(exist_ok=True)
thumbs=[];lum=[]
for t in ts:
    name=dest/f'{t:05.1f}.png';subprocess.run(['ffmpeg','-loglevel','error','-y','-ss',str(t),'-i',str(V),'-frames:v','1',str(name)],check=True)
    im=Image.open(name).convert('RGB');ar=np.array(im.resize((54,96)));lum.append({'second':t,'meanLuma':round(float((ar@np.array([.2126,.7152,.0722])).mean()),2)})
    im.thumbnail((270,480));thumbs.append(im)
contact=Image.new('RGB',(1080,1536),(22,26,30));draw=ImageDraw.Draw(contact)
for i,(im,t) in enumerate(zip(thumbs,ts)):
    x=i%4*270;y=i//4*512;contact.paste(im,(x,y));draw.text((x+8,y+488),f'{t:.1f}s',fill=(220,214,200))
contact.save(P/'out/final-contact.jpg',quality=94)
# Check AAC and concat output has monotonic frame timestamps and exact frame count.
frames=run(['ffprobe','-v','quiet','-select_streams','v:0','-show_entries','frame=best_effort_timestamp_time','-of','csv=p=0',str(V)]).stdout
values=[float(x.strip().strip(',')) for x in frames.splitlines() if re.match(r'^\d',x)]
assert len(values)==2880 and all(abs(b-a-1/30)<.000003 for a,b in zip(values,values[1:])),(len(values),values[:3])
seek=json.loads((P/'out/seek.json').read_text());assert seek[0]['sha256']==seek[2]['sha256']
# Inspect chunk boundary strips including the night-to-paper transition.
strips=[]
for t in [11.96,12,23.96,24,35.96,36,47.96,48,59.96,60,71.56,71.7,71.9,72,83.96,84]:
    tmp=dest/f'join-{t}.png';subprocess.run(['ffmpeg','-loglevel','error','-y','-ss',str(t),'-i',str(V),'-frames:v','1','-vf','scale=162:288',str(tmp)],check=True)
    strips.append((t,Image.open(tmp).convert('RGB')))
strip=Image.new('RGB',(8*162,2*316),(22,26,30));draw=ImageDraw.Draw(strip)
for i,(t,im) in enumerate(strips):
    x=i%8*162;y=i//8*316;strip.paste(im,(x,y));draw.text((x+7,y+294),f'{t:.2f}s',fill='white')
strip.save(P/'out/boundary-contact.jpg',quality=93)
qc={'status':'technical-pass; visual-review-required','duration':96,'frames':2880,'size':[1080,1920],'fps':30,'videoCodec':v['codec_name'],'audioCodec':a['codec_name'],'audioRate':48000,'loudnessLUFS':float(loud['input_i']),'truePeakDBTP':float(loud['input_tp']),'loudnessRangeLU':float(loud['input_lra']),'blackSegments':black,'monotonicFramePTS':True,'randomSeekMatch':True,'brightnessSamples':lum,'bytes':V.stat().st_size,'sha256':hashlib.sha256(V.read_bytes()).hexdigest(),'renderEnvironment':'User phone / Kali Linux aarch64 / Chromium / Remotion4.0.539','limitations':['No original camera footage or portrait; all landscapes illustrative','Narration is generic synthetic voice, not son/father recording','Source facts transcribed from family-provided archive, not fully reverified against original URLs','Audio measured and narration text checked; no claim of human audition']}
(P/'QC.json').write_text(json.dumps(qc,ensure_ascii=False,indent=2));print(json.dumps(qc,ensure_ascii=False,indent=2),flush=True)
