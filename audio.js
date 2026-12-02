'use strict';
/* 程序化原创音乐 + 音效（Web Audio，无任何外部音频文件 / 无版权素材） */
const AU=(()=>{
const MAJ=[0,2,4,5,7,9,11],MIN=[0,2,3,5,7,8,10];
let ctx=null,master,musBus,sfxBus,noiseBuf=null,cur=null,want=null,keep=null;
let set={mus:true,sfx:true};
try{const s=JSON.parse(localStorage.getItem('hs_set_v1'));if(s)set=Object.assign(set,s)}catch(e){}
const stats={sfx:0,tracks:[]};
const MUS_VOL=.55,SFX_VOL=.85;
function saveSet(){try{localStorage.setItem('hs_set_v1',JSON.stringify(set))}catch(e){}}
function ensure(){
 if(ctx)return true;
 const C=window.AudioContext||window.webkitAudioContext;if(!C)return false;
 try{ctx=new C()}catch(e){return false}
 const comp=ctx.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=4;comp.attack.value=.01;comp.release.value=.25;
 master=ctx.createGain();master.gain.value=.9;master.connect(comp);comp.connect(ctx.destination);
 musBus=ctx.createGain();musBus.gain.value=set.mus?MUS_VOL:0;musBus.connect(master);
 sfxBus=ctx.createGain();sfxBus.gain.value=set.sfx?SFX_VOL:0;sfxBus.connect(master);
 mkNoise();
 try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
 return true}
function mkNoise(){const n=ctx.sampleRate*1.5,b=ctx.createBuffer(1,n,ctx.sampleRate),d=b.getChannelData(0);let r=12345;for(let i=0;i<n;i++){r=(r*1103515245+12345)&0x7fffffff;d[i]=r/0x40000000-1}noiseBuf=b}
function silentEl(){ // iOS 静音键下也能出声：循环播放一段静音的 <audio>
 if(keep)return;try{const sr=8000,n=sr/2,buf=new Uint8Array(44+n),dv=new DataView(buf.buffer);
  const w=(o,s)=>{for(let i=0;i<s.length;i++)buf[o+i]=s.charCodeAt(i)};w(0,'RIFF');dv.setUint32(4,36+n,true);w(8,'WAVEfmt ');dv.setUint32(16,16,true);dv.setUint16(20,1,true);dv.setUint16(22,1,true);dv.setUint32(24,sr,true);dv.setUint32(28,sr,true);dv.setUint16(32,1,true);dv.setUint16(34,8,true);w(36,'data');dv.setUint32(40,n,true);buf.fill(128,44);
  keep=new Audio(URL.createObjectURL(new Blob([buf],{type:'audio/wav'})));keep.loop=true;keep.volume=.01;keep.setAttribute('playsinline','');keep.play().catch(()=>{})}catch(e){}}
function unlock(){
 if(!ensure())return;
 if(ctx.state!=='running'){const p=ctx.resume();if(p&&p.then)p.then(onRun).catch(()=>{})}else onRun();
 try{const b=ctx.createBuffer(1,1,22050),s=ctx.createBufferSource();s.buffer=b;s.connect(ctx.destination);s.start(0)}catch(e){}
 silentEl()}
function onRun(){const h=document.getElementById('tapmus');if(h)h.style.display='none';if(want&&!cur)startTrack(want)}
['touchend','pointerup','click','keydown'].forEach(ev=>document.addEventListener(ev,()=>{if(!ctx||ctx.state!=='running')unlock()},{passive:true}));
document.addEventListener('visibilitychange',()=>{if(!ctx)return;if(document.hidden){ctx.suspend&&ctx.suspend();keep&&keep.pause()}else{ctx.resume&&ctx.resume();keep&&keep.play().catch(()=>{})}});
/* ---------- 乐器 ---------- */
const mid=m=>440*Math.pow(2,(m-69)/12);
function env(g,t,vol,a,d,r){g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(vol,t+a);g.gain.exponentialRampToValueAtTime(0.0001,t+a+d+r)}
function osc(type,f,t,dur,vol,o,dest){o=o||{};const os=ctx.createOscillator(),g=ctx.createGain();os.type=type;os.frequency.setValueAtTime(f,t);if(o.det)os.detune.value=o.det;
 let out=g;if(o.lp){const fl=ctx.createBiquadFilter();fl.type='lowpass';fl.frequency.value=o.lp;fl.Q.value=o.q||.7;g.connect(fl);out=fl}
 os.connect(g);out.connect(dest);env(g,t,vol,o.a||.005,dur,o.r||.08);os.start(t);os.stop(t+(o.a||.005)+dur+(o.r||.08)+.05)}
const V={
 pluck:(f,t,d,v,D)=>{osc('triangle',f,t,Math.min(d,.35),v,{lp:3200,r:.1},D);osc('sine',f*2,t,.12,v*.3,{},D)},
 epiano:(f,t,d,v,D)=>{osc('sine',f,t,d*.9+.25,v,{a:.008,r:.25},D);osc('sine',f*2,t,.25,v*.35,{a:.005,r:.1},D);osc('triangle',f*4,t,.08,v*.12,{},D)},
 bell:(f,t,d,v,D)=>{osc('sine',f,t,d+.5,v,{a:.004,r:.5},D);osc('sine',f*2.01,t,.5,v*.35,{a:.003,r:.3},D);osc('sine',f*3.99,t,.25,v*.12,{a:.003,r:.2},D)},
 square:(f,t,d,v,D)=>{osc('square',f,t,d*.8,v*.5,{lp:1900,a:.01,r:.06},D)},
 saw:(f,t,d,v,D)=>{osc('sawtooth',f,t,d,v*.5,{lp:2600,det:6,a:.012,r:.1},D);osc('sawtooth',f,t,d,v*.4,{lp:2600,det:-6,a:.012,r:.1},D)},
 stab:(f,t,d,v,D)=>{osc('sawtooth',f,t,Math.min(d,.22),v*.5,{lp:1500,a:.004,r:.05},D)},
 power:(f,t,d,v,D)=>{osc('sawtooth',f,t,d*.8,v*.5,{lp:1300,det:5,a:.004,r:.05},D);osc('square',f,t,d*.8,v*.2,{lp:900,a:.004,r:.05},D)},
 bass:(f,t,d,v,D)=>{osc('triangle',f,t,d,v,{a:.01,r:.06},D);osc('sine',f/2,t,d,v*.5,{a:.01,r:.06},D)},
 sbass:(f,t,d,v,D)=>{osc('sawtooth',f,t,d,v*.5,{lp:420,a:.008,r:.05},D);osc('sine',f,t,d,v*.6,{a:.008,r:.05},D)},
 pad:(f,t,d,v,D)=>{osc('sawtooth',f,t,d,v*.35,{lp:900,det:8,a:.5,r:.8},D);osc('sawtooth',f,t,d,v*.35,{lp:900,det:-8,a:.5,r:.8},D);osc('sine',f,t,d,v*.4,{a:.6,r:.8},D)}
};
function noise(t,dur,vol,type,freq,q,dest){const s=ctx.createBufferSource(),g=ctx.createGain(),f=ctx.createBiquadFilter();s.buffer=noiseBuf;f.type=type;f.frequency.value=freq;f.Q.value=q||.7;s.connect(f);f.connect(g);g.connect(dest);env(g,t,vol,.002,dur,.02);s.start(t,Math.random());s.stop(t+dur+.1)}
const DR={
 kick:(t,v,D)=>{const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(42,t+.12);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+.3);o.connect(g);g.connect(D);o.start(t);o.stop(t+.35)},
 snare:(t,v,D)=>{noise(t,.14,v*.8,'highpass',1400,.7,D);osc('triangle',190,t,.08,v*.5,{r:.04},D)},
 rim:(t,v,D)=>{osc('square',1100,t,.015,v*.4,{lp:2500,r:.02},D);noise(t,.05,v*.4,'bandpass',2200,1,D)},
 hat:(t,v,D)=>noise(t,.035,v*.5,'highpass',7500,.7,D),
 open:(t,v,D)=>noise(t,.16,v*.4,'highpass',7000,.7,D),
 crash:(t,v,D)=>noise(t,.7,v*.35,'highpass',5000,.5,D),
 clap:(t,v,D)=>{[0,.012,.026].forEach(x=>noise(t+x,.06,v*.5,'bandpass',1500,1.2,D))}
};
/* ---------- 曲目 ---------- */
const R_POP=[[[0,3],[4,3],[8,2],[10,2],[12,4]],[[0,2],[2,2],[4,4],[8,3],[12,4]],[[0,4],[4,2],[6,2],[8,4],[12,4]],[[2,2],[4,2],[6,2],[8,4],[12,2],[14,2]]];
const R_SPARSE=[[[2,4],[8,3],[12,4]],[[0,6],[8,4],[12,3]],[[4,4],[10,6]],[[0,3],[6,4],[12,4]]];
const R_DRIVE=[[[0,2],[2,2],[4,2],[6,2],[8,4],[12,4]],[[0,4],[4,2],[6,2],[8,2],[10,2],[12,4]],[[0,2],[2,1],[3,1],[4,4],[8,2],[10,2],[12,4]]];
const R_BELL=[[[0,4],[6,4],[12,4]],[[0,8],[8,4],[12,4]],[[4,4],[8,8]],[[0,6],[8,6]]];
const R_STAB=[[[0,2],[6,2],[10,2]],[[0,3],[6,2],[12,3]]];
const E8=[0,2,4,6,8,10,12,14],Q4=[0,4,8,12];
const TRACKS={
 map:{bpm:112,root:60,mode:'maj',chords:[0,4,5,3],seed:11,lo:4,hi:13,start:9,rhy:R_POP,mv:'pluck',mvol:.2,
  drums:{kick:[0,8],snare:[4,12],hat:[2,6,10,14],rim:[]},dv:.5,
  comp:{mode:'arp',steps:E8,tones:[0,1,2,1,0,1,2,1],v:'epiano',vol:.1},pad:.05,bass:[[0,0,3],[6,0,2],[8,1,3],[14,2,2]],bv:'bass',bvol:.28},
 study:{bpm:76,root:60,mode:'maj',sev:1,chords:[1,4,0,5],swing:.14,seed:23,lo:4,hi:11,start:7,rhy:R_SPARSE,mv:'epiano',mvol:.2,
  drums:{kick:[0,10],snare:[],hat:[0,2,4,6,8,10,12,14],rim:[4,12]},dv:.45,
  comp:{mode:'chord',steps:[0,6,10],v:'epiano',vol:.1},pad:.05,bass:[[0,0,6],[10,1,4]],bv:'bass',bvol:.26},
 cafe:{bpm:116,root:65,mode:'maj',chords:[0,5,1,4],swing:.18,seed:37,lo:4,hi:12,start:7,rhy:R_POP,mv:'square',mvol:.17,
  drums:{kick:[0,6,10],snare:[4,12],hat:E8,open:[14]},dv:.5,
  comp:{mode:'chord',steps:[2,6,10,14],v:'pluck',vol:.1,short:1},pad:0,bass:[[0,0,2],[3,0,2],[6,1,2],[8,0,2],[11,1,2],[14,2,2]],bv:'bass',bvol:.3},
 sport:{bpm:134,root:57,mode:'min',chords:[0,5,2,6],seed:41,lo:7,hi:14,start:9,rhy:R_DRIVE,mv:'saw',mvol:.2,
  drums:{kick:Q4,snare:[],clap:[4,12],hat:E8,open:[2,6,10,14]},dv:.55,fill:1,
  comp:{mode:'chord',steps:[0,3,6,8,11,14],v:'stab',vol:.12,short:1},pad:.04,bass:E8.map(s=>[s,s%4==2?2:0,2]),bv:'sbass',bvol:.3},
 party:{bpm:126,root:62,mode:'maj',chords:[5,3,0,4],seed:53,lo:7,hi:14,start:9,rhy:R_DRIVE,mv:'saw',mvol:.21,
  drums:{kick:[0,6,8,10],snare:[4,12],hat:E8,crash:[0]},dv:.55,fill:1,
  comp:{mode:'power',steps:E8,v:'power',vol:.1},pad:0,bass:E8.map(s=>[s,0,2]),bv:'sbass',bvol:.3},
 night:{bpm:62,root:62,mode:'maj',chords:[0,2,3,4],seed:67,lo:4,hi:11,start:7,rhy:R_BELL,mv:'bell',mvol:.2,
  drums:{kick:[],snare:[],hat:[],rim:[]},dv:0,
  comp:{mode:'arp',steps:[0,4,8,12],tones:[0,1,2,1],v:'epiano',vol:.09},pad:.07,bass:[[0,0,16]],bv:'bass',bvol:.2},
 romance:{bpm:70,root:67,mode:'maj',chords:[0,4,5,2,3,0,3,4],seed:79,lo:2,hi:9,start:4,rhy:R_BELL.concat(R_POP.slice(0,2)),mv:'epiano',mvol:.2,
  drums:{kick:[0,8],snare:[],hat:[],rim:[12]},dv:.25,
  comp:{mode:'arp',steps:E8,tones:[0,1,2,1,0,1,2,1],v:'epiano',vol:.09},pad:.07,bass:[[0,0,8],[8,0,6]],bv:'bass',bvol:.24},
 tense:{bpm:100,root:50,mode:'min',chords:[0,5,3,4],seed:83,lo:7,hi:13,start:9,rhy:R_STAB,mv:'bell',mvol:.17,
  drums:{kick:[0,3,8,11],snare:[],hat:[],rim:[12],clap:[]},dv:.5,
  comp:{mode:'chord',steps:[0,6,10],v:'stab',vol:.09,short:1},pad:.05,bass:E8.map(s=>[s,0,2]),bv:'sbass',bvol:.22},
 ending:{bpm:92,root:60,mode:'maj',chords:[0,4,5,2,3,0,3,4],seed:97,lo:7,hi:14,start:9,rhy:R_BELL.concat(R_POP.slice(0,2)),mv:'bell',mvol:.22,
  drums:{kick:[0,8],snare:[4,12],hat:[2,6,10,14],rim:[]},dv:.35,
  comp:{mode:'arp',steps:E8,tones:[0,1,2,3,2,1,0,1],v:'epiano',vol:.09},pad:.08,bass:[[0,0,8],[8,1,6]],bv:'bass',bvol:.26},
 outing:{bpm:98,root:67,mode:'maj',chords:[0,3,4,0,5,3,4,4],swing:.1,seed:131,lo:4,hi:12,start:7,rhy:R_POP,mv:'pluck',mvol:.2,
  drums:{kick:[0,8],snare:[],hat:[4,12],rim:[4,12]},dv:.35,
  comp:{mode:'arp',steps:E8,tones:[0,2,1,2,0,2,1,2],v:'pluck',vol:.1},pad:.05,bass:[[0,0,4],[8,2,4]],bv:'bass',bvol:.24},
 job:{bpm:148,root:64,mode:'maj',chords:[0,3,4,3],seed:151,lo:7,hi:14,start:9,rhy:R_DRIVE,mv:'square',mvol:.16,
  drums:{kick:Q4,snare:[4,12],hat:E8,open:[14]},dv:.5,fill:1,
  comp:{mode:'chord',steps:[2,6,10,14],v:'pluck',vol:.1,short:1},pad:0,bass:E8.map(s=>[s,s%4==2?2:0,2]),bv:'sbass',bvol:.28}
};
function d2m(T,d){const sc=T.mode=='min'?MIN:MAJ;return T.root+sc[((d%7)+7)%7]+12*Math.floor(d/7)}
function genMel(T){
 let r=T.seed;const rnd=()=>{r=(r*16807)%2147483647;return r/2147483647};
 let prev=T.start;const out=[];
 const bar=(bi,final)=>{const cd=T.chords[bi%T.chords.length];const ct=[];[cd,cd+2,cd+4].forEach(d=>[-14,-7,0,7,14].forEach(o=>ct.push(d+o)));
  const rh=T.rhy[Math.floor(rnd()*T.rhy.length)];const notes=[];
  rh.forEach(([st,ln],i)=>{let d;
   if(st%4==0||i==0){const c=ct.filter(x=>x>=T.lo&&x<=T.hi&&Math.abs(x-prev)<=4&&!(x==prev&&notes.length&&notes[notes.length-1][1]==x));d=c.length?c[Math.floor(rnd()*c.length)]:Math.max(T.lo,Math.min(T.hi,prev))}
   else{d=prev+(rnd()<.5?-1:1)*(rnd()<.75?1:2);d=Math.max(T.lo,Math.min(T.hi,d))}
   notes.push([st,d,ln]);prev=d});
  if(final){const last=notes[notes.length-1];const tonic=[0,7,14].map(x=>x).filter(x=>x>=T.lo&&x<=T.hi);let b=tonic[0];tonic.forEach(x=>{if(Math.abs(x-prev)<Math.abs(b-prev))b=x});last[1]=b;last[2]=Math.max(last[2],4)}
  return notes};
 const half=T.chords.length>=8?4:4;
 const A=[];for(let i=0;i<half;i++)A.push(bar(i,false));
 const loopBars=Math.max(8,T.chords.length);
 for(let i=0;i<loopBars;i++){if(i<half)out.push(A[i]);else if(i<loopBars-1)out.push(A[i%half]);else out.push(bar(i,true))}
 T.loop=loopBars;T.mel=out}
Object.values(TRACKS).forEach(genMel);
function playStep(T,s,t,D){
 const sd=60/T.bpm/4;const bar=Math.floor(s/16)%T.loop,st=s%16;
 if(st%2==1&&T.swing)t+=T.swing*sd;
 const cd=T.chords[bar%T.chords.length];
 const ct=[cd,cd+2,cd+4,cd+(T.sev?6:7)];
 const dv=T.dv||0,dr=T.drums;
 if(dv){const fill=T.fill&&bar%4==3&&st>=12;
  if(dr.kick&&dr.kick.includes(st))DR.kick(t,dv*1.1,D);
  if(dr.snare&&dr.snare.includes(st))DR.snare(t,dv,D);
  if(dr.clap&&dr.clap.includes(st))DR.clap(t,dv,D);
  if(dr.rim&&dr.rim.includes(st))DR.rim(t,dv,D);
  if(dr.hat&&dr.hat.includes(st))DR.hat(t,dv*(st%4==0?.9:.6),D);
  if(dr.open&&dr.open.includes(st))DR.open(t,dv,D);
  if(dr.crash&&dr.crash.includes(st)&&bar%4==0)DR.crash(t,dv,D);
  if(fill&&st%2==0)DR.snare(t,dv*.7,D)}
 const bn=T.bass.find(b=>b[0]==st);
 if(bn){const base=d2m(T,cd-7);const m=bn[1]==0?base:bn[1]==1?d2m(T,cd+4-7):base+12;V[T.bv](mid(m),t,bn[2]*sd*.9,T.bvol,D)}
 const c=T.comp;
 if(c&&c.steps.includes(st)){const idx=c.steps.indexOf(st);
  if(c.mode=='arp'){const k=c.tones[idx%c.tones.length];V[c.v](mid(d2m(T,ct[k%4]+(k>=4?7:0))),t,sd*2,c.vol,D)}
  else if(c.mode=='power'){const m=d2m(T,cd-7);V.power(mid(m),t,sd*1.8,c.vol,D);V.power(mid(m+7),t,sd*1.8,c.vol*.7,D)}
  else{[0,1,2].concat(T.sev?[3]:[]).forEach((k,i)=>V[c.v](mid(d2m(T,ct[k])),t+i*.012,c.short?sd*1.4:sd*3,c.vol,D))}}
 if(st==0&&T.pad){const mm=[cd,cd+2,cd+4].map(d=>d2m(T,d-7));mm.forEach(m=>V.pad(mid(m),t,sd*15,T.pad,D))}
 const mn=T.mel[bar];
 if(mn)mn.forEach(([ns,d,ln])=>{if(ns==st)V[T.mv](mid(d2m(T,d)),t,ln*sd*.95,T.mvol,D)})
}
/* ---------- 播放控制 ---------- */
function startTrack(name){
 const T=TRACKS[name];if(!T||!ctx)return;
 stopCur(.9);
 const g=ctx.createGain();g.gain.setValueAtTime(0,ctx.currentTime);g.gain.linearRampToValueAtTime(1,ctx.currentTime+1.3);g.connect(musBus);
 const inst={name,T,g,step:0,next:ctx.currentTime+.1};
 inst.timer=setInterval(()=>sched(inst),40);cur=inst;stats.tracks.push(name)}
function stopCur(fade){if(!cur)return;const o=cur;cur=null;clearInterval(o.timer);try{o.g.gain.cancelScheduledValues(ctx.currentTime);o.g.gain.setValueAtTime(o.g.gain.value,ctx.currentTime);o.g.gain.linearRampToValueAtTime(0,ctx.currentTime+fade)}catch(e){}setTimeout(()=>{try{o.g.disconnect()}catch(e){}},fade*1000+500)}
function sched(i){
 if(!ctx||ctx.state!=='running')return;
 if(i.next<ctx.currentTime-.15)i.next=ctx.currentTime+.05;
 while(i.next<ctx.currentTime+.3){playStep(i.T,i.step,i.next,i.g);i.next+=60/i.T.bpm/4;i.step++}}
function music(name){
 if(want===name&&(cur||!ctx||ctx.state!=='running'))return;
 want=name;
 if(!ctx||ctx.state!=='running')return; // 等待首次点击解锁
 if(cur&&cur.name===name)return;
 startTrack(name)}
/* ---------- 音效 ---------- */
function T0(){return ctx.currentTime+.005}
const SFX={
 click:t=>{osc('triangle',700,t,.03,.16,{r:.03},sfxBus);osc('sine',1050,t+.02,.04,.1,{r:.04},sfxBus)},
 tick:t=>osc('triangle',520,t,.02,.09,{r:.03},sfxBus),
 blip:t=>osc('sine',380+Math.random()*120,t,.012,.035,{r:.02},sfxBus),
 good:t=>{V.bell(1318.5,t,.2,.2,sfxBus);V.bell(1760,t+.1,.3,.2,sfxBus);V.bell(2093,t+.2,.3,.12,sfxBus)},
 great:t=>{[1046.5,1318.5,1568,2093].forEach((f,i)=>V.bell(f,t+i*.08,.3,.18,sfxBus))},
 bad:t=>{const o=ctx.createOscillator(),g=ctx.createGain();o.type='triangle';o.frequency.setValueAtTime(185,t);o.frequency.exponentialRampToValueAtTime(70,t+.28);g.gain.setValueAtTime(.35,t);g.gain.exponentialRampToValueAtTime(.001,t+.34);o.connect(g);g.connect(sfxBus);o.start(t);o.stop(t+.4);osc('sine',98,t+.09,.2,.25,{r:.1},sfxBus)},
 coin:t=>{osc('square',1568,t,.05,.1,{lp:3000,r:.03},sfxBus);osc('square',2093,t+.06,.12,.1,{lp:3500,r:.08},sfxBus)},
 nope:t=>{osc('square',220,t,.05,.1,{lp:900,r:.03},sfxBus);osc('square',180,t+.07,.08,.1,{lp:900,r:.05},sfxBus)},
 win:t=>{[523.25,659.25,783.99,1046.5,783.99,1046.5,1318.5].forEach((f,i)=>V.bell(f,t+i*.11,.25,.2,sfxBus))},
 hit:t=>{osc('sine',880,t,.04,.2,{r:.05},sfxBus);osc('triangle',1320,t,.04,.1,{r:.05},sfxBus)},
 whoosh:t=>noise(t,.18,.15,'bandpass',1800,.8,sfxBus),
 alarm:t=>{for(let i=0;i<4;i++){osc('square',i%2?660:880,t+i*.16,.14,.12,{lp:2500,r:.04},sfxBus)}},
 sparkle:t=>{[1568,2093,2637,3136,2637,3520].forEach((f,i)=>V.bell(f,t+i*.06,.25,.12,sfxBus));noise(t,.5,.05,'highpass',7000,.5,sfxBus)},
 buy:t=>{osc('square',1318.5,t,.05,.09,{lp:3000,r:.03},sfxBus);osc('square',1760,t+.07,.05,.09,{lp:3000,r:.03},sfxBus);V.bell(2637,t+.15,.3,.14,sfxBus)}
};
function sfx(n){if(!set.sfx)return;if(!ctx||ctx.state!=='running')return;const f=SFX[n];if(!f)return;stats.sfx++;try{f(T0())}catch(e){}}
function vib(p){if(set.sfx&&navigator.vibrate)try{navigator.vibrate(p)}catch(e){}}
function setMus(v){set.mus=v;saveSet();if(v&&!ctx)unlock();if(ctx)musBus.gain.setTargetAtTime(v?MUS_VOL:0,ctx.currentTime,.1);if(v)unlock()}
function setSfx(v){set.sfx=v;saveSet();if(v&&!ctx)unlock();if(ctx)sfxBus.gain.setTargetAtTime(v?SFX_VOL:0,ctx.currentTime,.05)}
/* ---------- 离线渲染自检（测试用） ---------- */
async function _render(name,seconds){
 const sr=22050,off=new OfflineAudioContext(1,sr*seconds,sr);const keepCtx=ctx,kn=noiseBuf,kb=sfxBus;
 ctx=off;mkNoise();const g=off.createGain();g.connect(off.destination);const T=TRACKS[name];
 const steps=Math.floor(seconds/(60/T.bpm/4));for(let s=0;s<steps;s++)playStep(T,s,s*60/T.bpm/4,g);
 const buf=await off.startRendering();ctx=keepCtx;noiseBuf=kn;sfxBus=kb;
 const d=buf.getChannelData(0);let pk=0,sum=0,nan=0;for(let i=0;i<d.length;i++){const a=Math.abs(d[i]);if(a!==a)nan++;if(a>pk)pk=a;sum+=d[i]*d[i]}
 return {name,peak:+pk.toFixed(3),rms:+Math.sqrt(sum/d.length).toFixed(4),nan,loopBars:T.loop,loopSec:+(T.loop*16*60/T.bpm/4).toFixed(1)}}
return {music,sfx,vib,unlock,setMus,setSfx,get set(){return set},get running(){return !!ctx&&ctx.state==='running'},get current(){return cur&&cur.name},stats,_render,names:Object.keys(TRACKS)}
})();
