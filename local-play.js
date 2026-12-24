/* v9: bounded audio reservoir, continuous Web Audio scheduling, clock-driven captions. */
(function(){
 let job=null,warm=null;
 function stopWarm(){if(warm){try{warm.terminate()}catch{}warm=null}}
 function prewarm(plan,speed,urduVoice,englishVoice){const other=urduVoice==='ur_PK-aegis_female-medium'?'ur_PK-fasih-medium':urduVoice==='ur_PK-fasih-medium'?'ur_PK-aegis_female-medium':null;if(!other)return;try{if(localStorage.getItem('studio.model.v17.'+other)!=='yes')return;const parts=plan.filter(p=>p.lang==='ur').slice(0,plan.length<=8?8:2);if(!parts.length)return;stopWarm();const w=warm=new Worker('./export-worker.js?v=24');w.onmessage=({data:d})=>{if(warm===w&&['done','error'].includes(d.type))stopWarm()};w.onerror=()=>{if(warm===w)stopWarm()};w.postMessage({type:'generate',parts,speed,urduVoice:other,englishVoice,stream:false})}catch{stopWarm()}}

 const FIRST_WAIT=30000,REFILL_WAIT=6000,REFILL_SECONDS=20,MAX_PENDING=48,SCHEDULE_AHEAD=3;
 const duration=d=>(d.audio.byteLength+d.silence.byteLength)/(2*StudioWav.rate);
 function stop(){const j=job;job=null;if(!j)return;clearInterval(j.ticker);try{j.worker.terminate()}catch{}for(const item of j.scheduled)try{item.source.stop()}catch{}j.ctx.close().catch(()=>{})}
 function abort(j,reason){if(job!==j)return;const h=j.hooks;stop();h.error(reason)}
 function pause(){const j=job;if(!j||j.paused)return;j.paused=true;j.pauseAt=performance.now();j.ctx.suspend().catch(()=>abort(j,'Could not pause audio'))}
 function resume(){const j=job;if(!j||!j.paused)return;j.paused=false;if(j.bufferAt!==null)j.bufferAt+=performance.now()-j.pauseAt;j.lastActivity=performance.now();j.ctx.resume().then(()=>tick(j)).catch(()=>abort(j,'Could not resume audio'))}
 function finish(j){
  if(job!==j)return;const h=j.hooks;stop();h.complete()
 }
 function makeSource(j,d){
  const raw=new DataView(d.audio),n=d.audio.byteLength/2,buf=j.ctx.createBuffer(1,n+d.silence.byteLength/2,StudioWav.rate),dst=buf.getChannelData(0);
  for(let i=0;i<n;i++)dst[i]=raw.getInt16(i*2,true)/32768;
  const source=j.ctx.createBufferSource();source.buffer=buf;source.connect(j.ctx.destination);
  const start=Math.max(j.ctx.currentTime+.015,j.nextTime),end=start+buf.duration;
  const item={d,source,start,end,shown:false,lastCue:-1};j.nextTime=end;j.scheduled.push(item);
  source.onended=()=>{if(job===j&&!j.paused)tick(j)};
  source.start(start)
 }
 function tick(j){
  if(job!==j||j.paused||j.ticking)return;j.ticking=true;
  try{
   const now=j.ctx.currentTime,wall=performance.now();
   while(j.scheduled.length&&j.scheduled[0].end<=now+.006){
    const it=j.scheduled.shift(),index=it.d.index;
    if(!it.shown)j.hooks.part(j.plan[index-1].text,index,j.plan.length,j.plan[index-1]);
    j.hooks.finished?.(index,j.plan[index-1],j.plan[index]);if(!j.done)j.worker.postMessage({type:'credit'});
   }
   if(!j.pending.length&&!j.scheduled.length&&j.done){finish(j);return}
   if(!j.scheduled.length&&j.bufferAt===null){j.bufferAt=wall;j.nextTime=now}
   if(!j.scheduled.length&&j.bufferAt!==null){
    const seconds=j.pending.reduce((a,b)=>a+duration(b),0),elapsed=wall-j.bufferAt,wait=j.english?(j.hasPlayed?18000:30000):(j.hasPlayed?REFILL_WAIT:FIRST_WAIT);
    // English-only: acquire a real audio reserve, instead of waiting after every paragraph.
    const completeParagraphs=j.pending.filter(d=>{const p=j.plan[d.index-1];return p?.completed===p?.paragraph}).length;
    const englishReady=j.hasPlayed?seconds>=15:seconds>=25||completeParagraphs>=2;
    const ready=j.pending.length>0&&(j.done||(!j.hasPlayed&&(j.short||j.immediate||j.pending[0].cached))||elapsed>=wait||j.pending.length>=MAX_PENDING||(j.english?englishReady:(j.hasPlayed&&seconds>=REFILL_SECONDS)));
    if(!ready){
     if(wall-j.lastActivity>(j.neural||j.english?180000:60000)&&!j.pending.length){abort(j,'Voice engine stalled for 60 seconds');return}
     if(wall-j.lastStatus>=250){j.lastStatus=wall;j.hooks.buffering({seconds,remaining:Math.max(0,Math.ceil((wait-elapsed)/1000)),initial:!j.hasPlayed,hasAudio:j.pending.length>0})}
     return
    }
    j.bufferAt=null;j.hasPlayed=true
   }
   while(j.pending.length&&j.scheduled.length<SCHEDULE_AHEAD)makeSource(j,j.pending.shift());
   const it=j.scheduled[0];if(!it||now<it.start)return;
   if(!it.shown){it.shown=true;j.hooks.part(j.plan[it.d.index-1].text,it.d.index,j.plan.length,j.plan[it.d.index-1])}
   const t=Math.max(0,now-it.start),cues=it.d.cues||[];
   let i=it.lastCue;while(i+1<cues.length&&cues[i+1].at<=t)i++;
   if(i!==it.lastCue&&i>=0){it.lastCue=i;j.hooks.word?.(cues[i].index)}
  }catch(e){abort(j,String(e?.message||e))}finally{j.ticking=false}
 }
 function start(plan,speed,hooks,urduVoice='studio-local',englishVoice='en_IN-spicor-medium',options={}){
  stop();stopWarm();const C=window.AudioContext||window.webkitAudioContext;if(!C||!window.Worker||!window.WebAssembly||!plan.length){hooks.error('Audio is unsupported');return}
  let ctx,worker;try{
   ctx=new C();worker=new Worker('./export-worker.js?v=24');
   const j=job={ctx,worker,plan,hooks,neural:urduVoice.startsWith('ur_PK-')||plan.some(p=>p.lang==='en'),english:plan.every(p=>p.lang==='en'),short:plan.length<=3&&plan.reduce((n,p)=>n+p.text.length,0)<=450,immediate:!!options.immediate,scheduled:[],pending:[],paused:false,done:false,bufferAt:null,hasPlayed:false,lastActivity:performance.now(),lastStatus:0,ticker:null,nextTime:0,ticking:false};
   ctx.resume().catch(()=>abort(j,'Audio context could not start'));
   worker.onmessage=({data:d})=>{
    if(job!==j)return;j.lastActivity=performance.now();
    if(['loading','model-progress','model-ready','part'].includes(d.type))j.hooks.stage?.(d);
    else if(d.type==='audio'){if(!j.hasPlayed&&!j.pending.length&&!j.scheduled.length)j.bufferAt=performance.now();j.hooks.metric?.(d);j.pending.push(d);tick(j)}
    else if(d.type==='done'){j.done=true;prewarm(plan,speed,urduVoice,englishVoice);tick(j)}
    else if(d.type==='error')abort(j,d.reason);
   };
   worker.onerror=e=>{e.preventDefault();abort(j,e.message||'Worker error')};
   hooks.buffering({seconds:0,remaining:30,initial:true,hasAudio:false});j.ticker=setInterval(()=>tick(j),40);
   worker.postMessage({type:'generate',stream:true,parts:plan,speed,urduVoice,englishVoice,credits:MAX_PENDING})
  }catch(e){try{worker?.terminate()}catch{}try{ctx?.close()}catch{}hooks.error(String(e?.message||e))}
 }
 window.StudioLocal={start,stop,pause,resume};window.addEventListener('pagehide',()=>{stop();stopWarm()});
})();