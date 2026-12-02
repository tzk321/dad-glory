import React,{useEffect,useState} from 'react';
import {AbsoluteFill, delayRender,continueRender,cancelRender,staticFile,useCurrentFrame} from 'remotion';
import cues from '../cues.json';
import captions from './captions.json';
import './style.css';
const W=1080,H=1920,FPS=30;
const C={night:'#0C1820',ivory:'#F3EADD',gold:'#D9BC81',muted:'#A8B7BA',teal:'#163E44',paper:'#EFE5D2',ink:'#243638'};
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
const ease=(p:number)=>{p=clamp(p);return p*p*(3-2*p)};
const rng=(n:number)=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const mix=(a:string,b:string,p:number)=>{const aa=a.match(/\w\w/g)!.map(x=>parseInt(x,16)),bb=b.match(/\w\w/g)!.map(x=>parseInt(x,16));return `rgb(${aa.map((x,i)=>Math.round(x+(bb[i]-x)*p)).join(',')})`};
const serif='"Journey Serif","Noto Serif CJK SC",serif';
const sans='"Journey Sans","Noto Sans CJK SC",sans-serif';
function Txt({children,x=88,y=0,size=50,color=C.ivory,ser=false,spacing=0,opacity=1,weight=400,align='left',width=904,style={}}:any){return <div style={{position:'absolute',left:x,top:y,width,fontFamily:ser?serif:sans,fontSize:size,fontWeight:weight,color,letterSpacing:spacing,lineHeight:1.45,opacity,textAlign:align,whiteSpace:'pre-line',...style}}>{children}</div>}
function Rise({children,f,delay=0}:any){const p=ease((f-delay)/28);return <div style={{opacity:p,transform:`translateY(${(1-p)*26}px)`}}>{children}</div>}
function Draw({d,p=1,color=C.gold,width=3,opacity=1,fill='none',...rest}:any){return <path d={d} pathLength={1} stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={1} strokeDashoffset={1-clamp(p)} opacity={opacity} fill={fill} {...rest}/>}
function Leaf({x,y,angle=0,s=1,opacity=1}:any){return <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${s})`} opacity={opacity}><path d="M0 0 C-36 -37 -30 -85 0 -110 C31 -76 31 -35 0 0" fill="none" stroke={C.gold} strokeWidth="2.3"/><path d="M0 0 L0 -85 M0 -30 L-16 -50 M0 -48 L17 -70" stroke={C.gold} strokeWidth="1.5" fill="none"/></g>}
function Mountains({t=0,top=800,progress=1,bright=false,full=false}:any){const off=Math.sin(t*.10)*8;return <svg viewBox="0 0 1080 1920" style={{position:'absolute',inset:0,width:W,height:H}}>
 <defs><linearGradient id="lakeFade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={bright?'#22545A':'#123A45'}/><stop offset="1" stopColor={C.night}/></linearGradient><radialGradient id="sunHalo"><stop stopColor={C.gold} stopOpacity=".16"/><stop offset="1" stopColor={C.gold} stopOpacity="0"/></radialGradient></defs>
 <g transform={`translate(${off} 0)`}>
 <circle cx="779" cy={top+50} r="210" fill="url(#sunHalo)"/><circle cx="779" cy={top+50} r="69" fill={C.gold} opacity=".07"/>
 <path d={`M-80 ${top+350} Q-35 ${top+150} 70 ${top+218} Q135 ${top-45} 215 ${top+166} Q247 ${top+196} 270 ${top+106} Q337 ${top-75} 416 ${top+185} Q491 ${top+260} 522 ${top+54} Q577 ${top-105} 649 ${top+172} Q703 ${top+232} 735 ${top+114} Q794 ${top-40} 866 ${top+189} Q925 ${top+220} 958 ${top+50} Q1037 ${top-84} 1152 ${top+355} Z`} fill="#1A343D" opacity=".65"/>
 <path d={`M-90 ${top+450} Q-25 ${top+220} 82 ${top+316} Q149 ${top+48} 239 ${top+320} Q317 ${top+410} 363 ${top+231} Q414 ${top+122} 469 ${top+359} Q523 ${top+425} 591 ${top+215} Q669 ${top+42} 753 ${top+359} Q813 ${top+423} 898 ${top+223} Q978 ${top+91} 1150 ${top+450} Z`} fill={bright?'#214C50':'#173F46'}/>
 <path d={`M-80 ${top+484} Q87 ${top+402} 226 ${top+449} Q393 ${top+515} 579 ${top+427} Q769 ${top+357} 1140 ${top+484} L1140 1920 L-80 1920 Z`} fill="url(#lakeFade)"/>
 <Draw d={`M-40 ${top+451} Q160 ${top+414} 322 ${top+467} Q456 ${top+500} 603 ${top+445} Q830 ${top+381} 1120 ${top+470}`} p={progress} width={2.6} opacity={.72}/>
 {Array.from({length:22},(_,i)=>{const y=top+510+i*16,x=rng(i+4)*870-30,len=80+rng(i+18)*260;return <path key={i} d={`M${x+Math.sin(t*.15+i)*12} ${y} q${len*.45} -4 ${len} 0`} stroke={i%4===0?C.gold:'#579099'} strokeWidth={i%4===0?1.5:1} opacity={.08+rng(i+29)*.12} fill="none"/>})}
 <path d={`M-70 1610 Q80 1540 180 1590 Q280 1608 355 1680 L-70 1780 Z`} fill="#0A202B" opacity=".8"/>
 </g>
 </svg>}
function Opening({f,t}:any){const p=ease(f/115);return <>
 <Txt y={260} size={27} spacing={7} color={C.gold}>一份送给爸爸的礼物</Txt>
 <Rise f={f} delay={15}><Txt y={353} size={99} ser spacing={7}>老爸</Txt><Txt y={483} size={99} ser spacing={7}>荣光之旅</Txt></Rise>
 <Rise f={f} delay={62}><Txt y={676} size={39} color={C.gold} spacing={9}>唐荣钢</Txt><Txt y={746} size={28} color={C.muted}>那些值得记住的脚步</Txt></Rise>
 <Mountains t={t} top={960} progress={p}/>
 <svg viewBox="0 0 1080 1920" style={{position:'absolute',inset:0}}><Draw d="M88 897 C291 897 304 904 441 898 C637 888 608 997 709 1030 C802 1061 863 985 817 958 C760 926 705 1030 836 1060 L1090 1060" p={p}/><circle cx={88+Math.min(1,f/80)*353} cy="898" r="4" fill={C.gold} opacity={f<100?1:0}/></svg>
 </>}
function Begin({f,t}:any){return <>
 <Rise f={f}><Txt y={245} size={28} color={C.gold} spacing={4}>故事的起点</Txt><Txt y={343} size={175} ser spacing={-2}>1994</Txt><Txt y={568} size={48} color={C.gold} spacing={7}>七月 · 参加工作</Txt></Rise>
 <Rise f={f} delay={55}><Txt y={715} size={40}>从此，走进检察工作。</Txt></Rise>
 <svg viewBox="0 0 1080 1920" style={{position:'absolute',inset:0}}>
 <Draw d="M88 1040 C264 1040 233 1206 420 1206 S695 1040 966 1120" p={ease((f-20)/120)} width={3}/>
 <circle cx="182" cy="1073" r="9" fill={C.gold}/><circle cx="852" cy="1090" r="9" fill={C.gold} opacity={ease((f-85)/30)}/>
 {Array.from({length:13},(_,i)=><path key={i} d={`M${80+i*75} 1415 v${-(30+rng(i+60)*165)}`} stroke="#46656A" strokeWidth="1" opacity=".2"/>)}
 <Draw d="M65 1420 L142 1300 L208 1382 L290 1250 L374 1390 L450 1345 L526 1420 L610 1290 L666 1345 L731 1215 L840 1373 L907 1300 L1020 1420" p={ease((f-40)/150)} opacity={.25}/>
 </svg>
 <Rise f={f} delay={70}><Txt x={90} y={1142} size={35} color={C.gold} width={300}>桂林 · 兴安</Txt></Rise>
 <Rise f={f} delay={100}><Txt x={664} y={1176} size={35} color={C.gold} width={350}>百色 · 右江</Txt><Txt y={1484} size={28} color={C.muted}>右江区人民检察院</Txt></Rise>
 </>}
const jobs=['侦查监督科书记员','反贪局助理检察员','检察员','反贪局副局长','党组成员 · 副检察长'];
function Career({f}:any){return <>
 <Txt y={245} size={28} color={C.gold} spacing={4}>历任岗位</Txt><Rise f={f}><Txt y={333} size={75} ser>一步一个脚印</Txt></Rise>
 <svg viewBox="0 0 1080 1920" style={{position:'absolute',inset:0}}><Draw d="M127 590 L127 1405 Q127 1470 202 1470 L999 1470" p={ease((f-20)/235)} width={3}/>{jobs.map((_,i)=><g key={i} opacity={ease((f-25-i*39)/24)}><circle cx="127" cy={624+i*174} r={i===4?11:7} fill={i===4?C.gold:C.night} stroke={C.gold} strokeWidth="2"/>{i===4?<circle cx="127" cy={624+i*174} r="23" fill="none" stroke={C.gold} strokeWidth="1" opacity=".3"/>:null}</g>)}</svg>
 {jobs.map((j,i)=><Rise key={j} f={f} delay={25+i*39}><Txt x={189} y={594+i*174} size={i===4?41:39} color={i===4?C.gold:C.ivory} width={790}>{j}</Txt><Txt x={191} y={660+i*174} size={21} color={C.muted} spacing={3}>{['记录 · 从细处开始','学习 · 在案卷之间','办案 · 走到现场','担当 · 反贪条线','履职 · 更多责任'][i]}</Txt></Rise>)}
 </>}
function Field({f,t}:any){const stage=Math.min(2,Math.floor(f/100));const q=f-stage*100;const blocks=[['2019','防控检查','走到现场','联合农业农村部门开展检查'],['2021','仁相村帮扶','走进村里','脱贫感党恩 · 奋进新起点'],['2022','上门听证','来到家门口','把听证会开到群众家门口']];let b=blocks[stage];return <>
 <Txt y={245} size={28} color={C.gold} spacing={4}>脚步，在基层</Txt><Txt y={332} size={74} ser>不是只有案卷</Txt>
 <div style={{opacity:ease(q/15)*(q>88?1-ease((q-88)/12):1)}}><Txt y={574} size={117} color={C.gold} ser>{b[0]}</Txt><Txt y={743} size={55}>{b[2]}</Txt><Txt y={834} size={30} color={C.muted}>{b[3]}</Txt>
 <svg viewBox="0 0 1080 1920" style={{position:'absolute',inset:0}}>
 <Draw d={stage===0?'M85 1390 L266 1390 L266 1162 L382 1087 L498 1162 L498 1390 L605 1390 L605 1231 L733 1231 L733 1390 L997 1390 M320 1390 L320 1253 L430 1253 L430 1390 M382 1087 L382 1032':stage===1?'M85 1400 Q174 1340 282 1392 L282 1218 L407 1110 L532 1218 L532 1392 L672 1392 L672 1270 L774 1190 L876 1270 L876 1392 L998 1392 M330 1392 L330 1280 L415 1280 L415 1392 M191 1350 L191 1200 M191 1260 Q136 1235 151 1180 Q199 1150 214 1209 M915 1340 L915 1220': 'M85 1400 L220 1400 L220 1110 L718 1110 L718 1400 L995 1400 M302 1400 L302 1170 L636 1170 L636 1400 M469 1170 L469 1400 M444 1297 L444 1322 M494 1297 L494 1322 M752 1295 L921 1295 L921 1397 M790 1230 L790 1270 M866 1230 L866 1270'} p={ease((q-5)/70)} width={3}/>
 {stage===2?<g opacity={ease((q-25)/35)}><circle cx="790" cy="1204" r="22" fill="none" stroke={C.gold} strokeWidth="2"/><circle cx="866" cy="1204" r="22" fill="none" stroke={C.gold} strokeWidth="2"/></g>:null}
 </svg></div>
 <div style={{position:'absolute',left:90,top:1508,display:'flex',gap:20}}>{blocks.map((v,i)=><div key={i} style={{width:i===stage?168:82,height:3,background:i===stage?C.gold:'#34505B'}}/>)}</div>
 </>}
function Lake({f,t}:any){return <>
 <Mountains t={t} top={729} progress={ease(f/150)} bright/>
 <Rise f={f}><Txt y={243} size={28} spacing={5} color={C.gold}>一湖碧水，三省相连</Txt><Txt y={337} size={109} ser spacing={10}>万峰湖</Txt></Rise>
 <Rise f={f} delay={55}><Txt y={504} size={36} color={C.muted} spacing={3}>广西　·　贵州　·　云南</Txt></Rise>
 <Rise f={f} delay={105}><Txt y={1330} size={35} color={C.ivory}>最高人民检察院直接立案办理的</Txt><Txt y={1399} size={50} color={C.gold}>第一起公益诉讼案</Txt><Txt y={1497} size={24} color={C.muted}>山湖为示意绘景，非现场影像</Txt></Rise>
 </>}
function Together({f,t}:any){const p=ease(f/180);return <>
 <Mountains t={t} top={588} progress={1} bright/>
 <Txt y={245} size={28} color={C.gold} spacing={5}>万峰湖专案</Txt><Rise f={f}><Txt y={338} size={69} ser>共同守护的碧水</Txt></Rise>
 <svg viewBox="0 0 1080 1920" style={{position:'absolute',inset:0}}><Draw d="M83 1180 Q206 1141 322 1186 Q442 1231 529 1184 C668 1110 870 1150 878 1270 C884 1411 717 1440 699 1346 C689 1291 758 1243 801 1271 C869 1331 694 1474 398 1452 L88 1452" p={p} width={3} opacity={.85}/><circle cx="539" cy="1110" r="5" fill={C.gold} opacity={.7+.2*Math.sin(t)}/></svg>
 <Rise f={f} delay={65}><Txt y={1267} size={56} ser>唐荣钢</Txt><Txt y={1356} size={32} color={C.gold} spacing={4}>万峰湖专案组成员</Txt></Rise>
 <Rise f={f} delay={200}><Txt y={1510} size={30} color={C.muted}>在共同的努力里，有你的名字。</Txt></Rise>
 </>}
function Honor({f,t}:any){const p=ease(f/150),r=283;return <>
 <Txt y={245} size={28} color={C.gold} spacing={6}>值得好好记住的一页</Txt>
 <Rise f={f}><Txt y={338} size={108} ser>2022</Txt></Rise>
 <svg viewBox="0 0 1080 1920" style={{position:'absolute',inset:0}}><defs><radialGradient id="honorGlow"><stop stopColor={C.gold} stopOpacity=".10"/><stop offset="1" stopColor={C.gold} stopOpacity="0"/></radialGradient></defs><circle cx="540" cy="1043" r="430" fill="url(#honorGlow)"/>
 <Draw d="M302 1262 A320 320 0 1 1 780 1262" p={p} width={2.4}/><Draw d="M325 1283 A350 350 0 0 1 238 825" p={ease((f-15)/90)} width={1} opacity={.35}/>
 {[0,1,2,3,4].map(i=><g key={i} opacity={ease((f-40-i*9)/30)}><Leaf x={296-i*10} y={1260-i*60} angle={-43-i*9} s={.57}/><Leaf x={784+i*10} y={1260-i*60} angle={43+i*9} s={.57}/></g>)}
 <path d="M530 717 l10 -22 10 22 -10 22 Z" fill={C.gold} opacity={p}/>
 </svg>
 <Rise f={f} delay={35}><Txt x={170} y={890} width={740} size={36} align="center" color={C.gold} spacing={8}>最高人民检察院</Txt><Txt x={150} y={1001} width={780} size={72} ser align="center" spacing={8}>记功嘉奖</Txt><Txt x={190} y={1144} width={700} size={31} align="center" color={C.muted}>办理万峰湖专案贡献突出</Txt></Rise>
 <Rise f={f} delay={153}><Txt y={1487} size={32} color={C.gold}>这份荣光，来自实实在在的工作。</Txt></Rise>
 </>}
function Care({f}:any){const ink=C.ink;return <>
 <Rise f={f}><Txt y={245} size={28} color="#766345" spacing={5}>荣誉之外，还有温度</Txt><Txt y={339} size={76} ser color={ink}>一份盒饭的小事</Txt><Txt y={492} size={30} color="#59655E">2022年 · 社区抗疫</Txt></Rise>
 <svg viewBox="0 0 1080 1920" style={{position:'absolute',inset:0}}>
 <ellipse cx="540" cy="1300" rx="325" ry="44" fill="#B7A789" opacity=".10"/>
 <Draw d="M226 991 Q226 955 266 955 L814 955 Q854 955 854 991 L854 1222 Q854 1264 814 1264 L266 1264 Q226 1264 226 1222 Z M226 1066 L854 1066 M570 1066 L570 1264 M570 1161 L854 1161" p={ease((f-12)/100)} color="#866B42" width={3.3}/>
 <Draw d="M274 1130 Q350 1090 412 1128 Q466 1168 523 1133 M278 1168 Q351 1126 411 1168 Q475 1200 522 1174 M280 1207 Q362 1166 424 1200 M622 1101 Q658 1080 690 1107 Q734 1140 799 1101 M621 1206 Q652 1170 680 1204 Q716 1238 740 1204 Q770 1174 812 1207" p={ease((f-40)/95)} color="#866B42" width={2.5} opacity={.75}/>
 {[0,1,2].map(i=><Draw key={i} d={`M${425+i*104} 894 q-24 -30 0 -61 q24 -28 0 -61`} p={ease((f-80-i*10)/50)} color="#866B42" width={2} opacity={.35}/>)}</svg>
 <Rise f={f} delay={96}><Txt y={1354} size={43} ser color={ink}>特意安排：不含猪肉</Txt><Txt y={1458} size={32} color="#59655E">把别人的习惯，认真放在心上。</Txt></Rise>
 </>}
function Father({f,t}:any){return <>
 <Rise f={f}><Txt y={245} size={28} color="#766345" spacing={5}>回到家里</Txt><Txt y={355} size={46} color="#59655E">新闻里，是</Txt><Txt y={435} size={94} color={C.ink} ser spacing={7}>唐荣钢</Txt></Rise>
 <Rise f={f} delay={65}><Txt y={697} size={46} color="#59655E">在家里，是</Txt><Txt y={783} size={127} color={C.ink} ser spacing={9}>我爸。</Txt></Rise>
 <svg viewBox="0 0 1080 1920" style={{position:'absolute',inset:0}}><Draw d="M88 1410 L291 1410 L291 1214 L540 1038 L789 1214 L789 1410 L999 1410 M434 1410 L434 1243 L646 1243 L646 1410" p={ease((f-30)/155)} color="#987643" width={3}/><path d="M434 1410 L434 1243 L646 1243 L646 1410 Z" fill="#D6BA7A" opacity={ease((f-120)/50)*.22}/><Draw d="M902 1164 v-48 M878 1140 h48" p={ease((f-120)/50)} color="#987643" width={2}/></svg>
 <Rise f={f} delay={138}><Txt y={1491} size={32} color="#59655E">这声称呼，比什么都亲。</Txt></Rise>
 </>}
function Ending({f}:any){return <>
 <Txt y={264} size={27} color="#766345" spacing={6}>给爸爸的一封短信</Txt>
 <Rise f={f}><Txt y={444} size={94} ser color={C.ink} spacing={5}>爸，辛苦了。</Txt></Rise>
 <Rise f={f} delay={25}><Txt y={691} size={48} color={C.ink}>往后的日子，</Txt><Txt y={777} size={48} color={C.ink}>多为自己开心。</Txt></Rise>
 <svg viewBox="0 0 1080 1920" style={{position:'absolute',inset:0}}><Draw d="M88 1091 C249 1091 324 1083 428 1091 C547 1100 589 1091 686 1091 C790 1091 802 1034 771 1034 C741 1034 748 1091 820 1091 L993 1091" p={ease((f-15)/90)} color="#987643" width={2.5}/></svg>
 <Rise f={f} delay={65}><Txt y={1221} size={36} color="#766345" spacing={3}>儿子 tzk 敬上</Txt><Txt y={1300} size={26} color="#7C8173" spacing={4}>家庭纪念 · 2026</Txt></Rise>
 <Rise f={f} delay={90}><Txt y={1489} size={24} color="#7C8173">不是工作总结，是一份想送给你的心意。</Txt></Rise>
 </>}
const sceneList=[Opening,Begin,Career,Field,Lake,Together,Honor,Care,Father,Ending];
function Fonts(){const [handle]=useState(()=>delayRender('Local CJK fonts'));useEffect(()=>{Promise.all([['Journey Serif','serif'],['Journey Sans','sans']].map(async([name,file])=>{const font=new FontFace(name,`url(${staticFile(`fonts/${file}.otf`)})`);await font.load();document.fonts.add(font);})).then(()=>continueRender(handle)).catch(cancelRender);},[handle]);return null;}
export const Film:React.FC=()=>{const frame=useCurrentFrame(),t=frame/FPS;let index=cues.scenes.findIndex(s=>t>=s.start&&t<s.end);if(index<0)index=9;const s=cues.scenes[index],f=frame-s.start*FPS,dur=(s.end-s.start)*FPS;const warm=ease((t-71.60)/.40);const fg=mix(C.muted,'#71786B',warm);const visible=index===0?1:ease(f/13);const exiting=index===9?1:1-ease((f-dur+12)/12);const Scene=sceneList[index];const caption=(captions as any[]).find(c=>t>=c.start&&t<c.end);
return <AbsoluteFill style={{backgroundColor:mix(C.night,C.paper,warm),fontFamily:sans,overflow:'hidden'}}><Fonts/>
 <svg viewBox="0 0 1080 1920" style={{position:'absolute',inset:0}}><defs><radialGradient id="ambient"><stop stopColor={warm>.5?'#D6B674':'#24515A'} stopOpacity={.20}/><stop offset="1" stopColor={warm>.5?C.paper:C.night} stopOpacity="0"/></radialGradient></defs><ellipse cx={730+Math.sin(t*.09)*100} cy={700+Math.cos(t*.07)*70} rx="650" ry="850" fill="url(#ambient)"/>
 {Array.from({length:48},(_,i)=>{let x=rng(i+201)*1080,y=(rng(i+301)*1920-t*(1+rng(i+100)*2)+1920)%1920;return <circle key={i} cx={x} cy={y} r={.7+rng(i+401)*1.5} fill={warm>.5?'#AE8D51':C.gold} opacity={(.08+rng(i+501)*.12)*(0.7+Math.sin(t*.4+i)*.3)}/>})}
 <path d="M48 174 L48 104 M48 104 L118 104 M962 104 L1032 104 L1032 174 M48 1750 L48 1816 L118 1816 M962 1816 L1032 1816 L1032 1750" stroke={fg} opacity=".22" strokeWidth="1" fill="none"/>
 </svg>
 <Txt y={125} size={22} color={fg} spacing={4}>老爸荣光之旅</Txt><Txt x={790} width={200} align="right" y={125} size={21} color={fg} spacing={3}>{String(index+1).padStart(2,'0')} / 10</Txt>
 <div style={{position:'absolute',inset:0,opacity:visible*exiting}}><Scene f={f} t={t}/></div>
 {caption&&index!==9?<Txt x={75} y={1620} width={930} size={35} color={warm>.5?C.ink:C.ivory} align="center" style={{lineHeight:1.65,fontWeight:400,textShadow:warm>.5?'none':'0 2px 12px #0C1820'}}>{caption.text}</Txt>:null}
 <div style={{position:'absolute',left:88,top:1754,width:904,height:1,background:fg,opacity:.2}}/>
 <Txt y={1779} size={19} color={fg} spacing={1}>{index>=7?'家属资料整理 · 文字与绘景为纪念创作':'据家属提供的人物档案整理 · 家庭纪念'}</Txt>
 <svg viewBox="0 0 1080 1920" style={{position:'absolute',inset:0}}><path d={`M88 1848 L${88+904*(frame/2879)} 1848`} stroke={warm>.5?'#987643':C.gold} strokeWidth="2.2" opacity=".6"/></svg>
 </AbsoluteFill>};
