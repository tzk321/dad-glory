from pathlib import Path
import hashlib,json,re
from fontTools.ttLib import TTFont
P=Path(__file__).resolve().parents[1];manifest=json.loads((P/'references/PIANO-SOURCES.json').read_text())
for v in manifest:
    p=P/'public/samples'/v['name'];assert hashlib.sha256(p.read_bytes()).hexdigest()==v['sha256']
source=(P/'src/Film.tsx').read_text();text=''.join(re.findall(r'>([^<>{}]+)<',source));caps=json.loads((P/'src/captions.json').read_text());text+=''.join(c['text'] for c in caps)
coverage={}
for n in ['sans','serif']:
    f=TTFont(P/f'public/fonts/{n}.otf');missing=sorted(set(c for c in text if '\u4e00'<=c<='\u9fff' and ord(c) not in f.getBestCmap()));assert not missing,missing
    coverage[n]={'chineseCharactersTested':len(set(c for c in text if '\u4e00'<=c<='\u9fff')),'missing':missing}
cs=json.loads((P/'cues.json').read_text());voice=json.loads((P/'voice-manifest.json').read_text());byid={v['id']:v for v in voice}
for s in cs['scenes']:
    v=byid[s['id']];assert v['at']>=s['start'] and v['at']+v['duration']<s['end'],s
assert cs['scenes'][0]['start']==0 and cs['scenes'][-1]['end']==96
for a,b in zip(cs['scenes'],cs['scenes'][1:]):assert a['end']==b['start']
r={'sampleHashes':'match original manifests','fontCoverage':coverage,'voiceSegmentsFitChapters':True,'chaptersContiguous':True,'onScreenFakeQuoteRemoved':('“要不含猪肉的。”' not in source),'classification':'family-provided archive; not independently fully verified'}
(P/'references/source-check.json').write_text(json.dumps(r,ensure_ascii=False,indent=2));print(json.dumps(r,ensure_ascii=False,indent=2))
