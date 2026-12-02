from pathlib import Path
import json,zipfile,hashlib
P=Path(__file__).resolve().parents[1];dest=P/'out/老爸荣光之旅-Remotion工程.zip'
allow=[P/'package.json',P/'pnpm-lock.yaml',P/'README.md',P/'REPORT.md',P/'BRIEF.md',P/'CREDITS.md',P/'cues.json',P/'QC.json',P/'voice-manifest.json',P/'out/narration.srt',P/'out/narration.txt',P/'out/final-contact.jpg',P/'out/boundary-contact.jpg',P/'out/final-probe.json',P/'out/seek.json']
for folder in ['src','scripts','references']:
    allow.extend(p for p in (P/folder).rglob('*') if p.is_file() and '__pycache__' not in str(p))
for p in (P/'public').rglob('*'):
    if p.is_file() and p.name not in ['music-24k.wav','narration-24k.wav']:allow.append(p)
with zipfile.ZipFile(dest,'w',zipfile.ZIP_DEFLATED,compresslevel=5) as z:
    for p in sorted(set(allow)):
        if p.exists():z.write(p,Path('老爸荣光之旅-Remotion工程')/p.relative_to(P))
with zipfile.ZipFile(dest) as z:assert z.testzip() is None;count=len(z.infolist())
manifest={}
for p in [P/'out/dad-glory.mp4',P/'out/dad-glory-music-only.mp4',dest]:
    manifest[p.name]={'bytes':p.stat().st_size,'sha256':hashlib.sha256(p.read_bytes()).hexdigest()}
(P/'out/DELIVERY.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2))
print('PACKAGE PASS',count,'files',dest.stat().st_size,flush=True)
