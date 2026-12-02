from pathlib import Path
from fontTools.ttLib import TTCollection
from fontTools import subset
import json,re
P=Path(__file__).resolve().parents[1]
cs=json.loads((P/'cues.json').read_text());manifest=json.loads((P/'voice-manifest.json').read_text());vm={x['id']:x for x in manifest}
cap=[]
for s in cs['scenes']:
    phrases=re.findall(r'[^。！？]+[。！？]?',s['text'])
    out=[]
    for p in phrases:
        if len(p)>25:
            z=re.split(r'(?<=[，、])',p); buf=''
            for v in z:
                if len(buf+v)>23 and buf:out.append(buf);buf=v
                else:buf+=v
            if buf:out.append(buf)
        else:out.append(p)
    weights=[len(re.sub('[，。！？、]','',p))+.8 for p in out];total=sum(weights);v=vm[s['id']];at=s['voiceAt']+.05;dur=v['duration']-.08
    for p,w in zip(out,weights):
        end=at+dur*w/total
        cap.append({'start':round(at,3),'end':round(end,3),'text':p})
        at=end
(P/'src/captions.json').write_text(json.dumps(cap,ensure_ascii=False,indent=2))
text=''.join(f.read_text() for f in (P/'src').glob('*') if f.suffix in ['.tsx','.ts','.json'])+json.dumps(cs,ensure_ascii=False)+'0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ·— →、，。！？“”（） /'
for name,path in [('serif','/usr/share/fonts/opentype/noto/NotoSerifCJK-Regular.ttc'),('sans','/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc')]:
    font=TTCollection(path).fonts[2] # SC order verified below by cmap + family
    for f in TTCollection(path).fonts:
        names=[n.toUnicode() for n in f['name'].names if n.nameID in (1,16)]
        if any('CJK SC' in n for n in names):font=f;break
    chars=set(text);missing=[x for x in chars if ord(x)>127 and ord(x) not in font.getBestCmap() and not x.isspace()]
    print('FONT',name,'missing',missing,flush=True)
    opts=subset.Options();opts.name_IDs=['*'];opts.name_legacy=True
    sub=subset.Subsetter(options=opts);sub.populate(text=text);sub.subset(font);font.save(P/f'public/fonts/{name}.otf')
print('PREPARE PASS',len(cap),flush=True)
