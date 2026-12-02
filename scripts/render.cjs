const fs=require('fs'),path=require('path'),crypto=require('crypto'),{execFileSync}=require('child_process');
const {bundle}=require('@remotion/bundler');const {openBrowser,selectComposition,renderStill,renderMedia}=require('@remotion/renderer');
const root=path.resolve(__dirname,'..'),mode=process.argv[2]||'stills';let browser;
const out=path.join(root,'out');fs.mkdirSync(out,{recursive:true});process.env.TMPDIR='/tmp/dad-glory-render';fs.mkdirSync(process.env.TMPDIR,{recursive:true});
const browserExecutable=path.join(root,'scripts/chromium-cpu.sh');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{process.chdir(root);console.log('BUNDLE',new Date().toISOString());const serveUrl=await bundle({entryPoint:path.join(root,'src/index.ts'),outDir:path.join(out,'bundle'),publicDir:path.join(root,'public'),enableCaching:true,onProgress:p=>{if(p===100)console.log('BUNDLE DONE')}});
 browser=await openBrowser('chrome',{browserExecutable,chromiumOptions:{},logLevel:'error'});
 const common={serveUrl,puppeteerInstance:browser,browserExecutable,chromiumOptions:{},timeoutInMilliseconds:180000,logLevel:'error'};
 const composition=await selectComposition({...common,id:'DadGlory'});console.log('COMPOSITION',JSON.stringify(composition));
 if(mode==='stills'){
  fs.mkdirSync(path.join(out,'stills'),{recursive:true});
  for(const frame of [135,432,800,885,990,1100,1400,1740,2010,2370,2640,2835]){const output=path.join(out,'stills',`${String(frame).padStart(4,'0')}.png`);await renderStill({...common,composition,frame,output,imageFormat:'png'});console.log('STILL',frame)}
  const hashes=[];for(const frame of [2010,432,2010]){const output=path.join(out,`seek-${frame}-${hashes.length}.png`);await renderStill({...common,composition,frame,output});hashes.push({frame,sha256:crypto.createHash('sha256').update(fs.readFileSync(output)).digest('hex')});}fs.writeFileSync(path.join(out,'seek.json'),JSON.stringify(hashes,null,2));console.log('SEEK',hashes[0].sha256===hashes[2].sha256);
 }else if(mode==='smoke'){
  await renderMedia({...common,composition,frameRange:[2130,2201],outputLocation:path.join(out,'smoke.mp4'),codec:'h264',muted:true,scale:.5,crf:20,x264Preset:'veryfast',concurrency:2,numberOfGifLoops:null,onProgress:p=>{if(p.renderedFrames%15===0)console.log('SMOKE',p.renderedFrames)}});console.log('SMOKE PASS');
 }else if(mode==='full'){
  const size=360,count=Math.ceil(2880/size);fs.mkdirSync(path.join(out,'chunks'),{recursive:true});
  for(let n=0;n<count;n++){
   const outputLocation=path.join(out,'chunks',`chunk-${String(n).padStart(2,'0')}.mp4`);if(fs.existsSync(outputLocation+'.done')&&fs.existsSync(outputLocation)){console.log('SKIP',n);continue}
   let temp=0;try{temp=Number(fs.readFileSync('/sys/class/thermal/thermal_zone0/temp','utf8'))/1000;}catch{}if(temp>75){console.log('COOLDOWN',temp);await wait(45000)}
   let last=-1,begin=Date.now();const start=n*size,end=Math.min(2879,(n+1)*size-1);console.log('CHUNK START',n,start,end,new Date().toISOString());
   await renderMedia({...common,composition,frameRange:[start,end],outputLocation,codec:'h264',muted:true,imageFormat:'jpeg',jpegQuality:94,crf:19,x264Preset:'veryfast',pixelFormat:'yuv420p',colorSpace:'bt709',concurrency:2,ffmpegOverride:({args})=>args.flatMap(a=>a==='-y'?['-threads','2','-y']:[a]),onProgress:p=>{let step=Math.floor(p.renderedFrames/60);if(step!==last){last=step;console.log('PROGRESS',n,p.renderedFrames,p.encodedFrames,Math.round((Date.now()-begin)/1000)+'s')}}});
   fs.writeFileSync(outputLocation+'.done',String(Date.now()));console.log('CHUNK DONE',n,fs.statSync(outputLocation).size);await wait(2500);
  }
  fs.writeFileSync(path.join(out,'chunks.txt'),Array.from({length:count},(_,n)=>`file 'chunks/chunk-${String(n).padStart(2,'0')}.mp4'`).join('\n'));
  execFileSync('ffmpeg',['-loglevel','error','-y','-f','concat','-safe','0','-i',path.join(out,'chunks.txt'),'-c','copy','-movflags','+faststart',path.join(out,'silent.mp4')]);console.log('FULL PASS');
 }
})().catch(e=>{console.error(e.stack||e);process.exitCode=1}).finally(async()=>{if(browser)await browser.close({silent:true});});
