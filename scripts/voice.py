import asyncio,json,subprocess
from pathlib import Path
import edge_tts
P=Path(__file__).resolve().parents[1]; cues=json.loads((P/'cues.json').read_text())
async def main():
    manifest=[]
    for s in cues['scenes']:
        dest=P/'public/voice'/f"{s['id']}.mp3"
        if not dest.exists():
            for attempt in range(2):
                try:
                    # Generic narration: not a clone or impersonation of the son.
                    c=edge_tts.Communicate(s['text'],'zh-CN-YunxiNeural',rate='+0%',pitch='-3Hz',proxy='http://127.0.0.1:7890',connect_timeout=12,receive_timeout=35)
                    await asyncio.wait_for(c.save(str(dest)),timeout=55)
                    break
                except Exception as e:
                    print('TTS RETRY',s['id'],type(e).__name__,str(e)[:120],flush=True)
                    dest.unlink(missing_ok=True)
        if dest.exists():
            d=float(subprocess.check_output(['ffprobe','-v','quiet','-show_entries','format=duration','-of','csv=p=0',str(dest)]))
            available=s['end']-s['voiceAt']-.25
            tempo=max(1,d/available)
            if tempo>1.21: print('VOICE TOO FAST',s['id'],d,available,tempo,flush=True)
            target=dest.with_suffix('.wav')
            subprocess.run(['ffmpeg','-loglevel','error','-y','-i',str(dest),'-af',f'atempo={tempo:.6f},highpass=f=85,lowpass=f=12500','-ar','48000','-ac','1',str(target)],check=True)
            manifest.append({'id':s['id'],'file':str(target.relative_to(P/'public')),'at':s['voiceAt'],'duration':d/tempo,'tempo':tempo})
            print('VOICE',s['id'],round(d,2),round(tempo,3),flush=True)
        else:
            raise RuntimeError('TTS unavailable; preserve text+music fallback explicitly')
    (P/'voice-manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2))
    print('VOICE PASS',flush=True)
asyncio.run(main())
