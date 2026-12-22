/* Buffered local speech. A bounded worker queue produces future phrases while audio plays. */
(function(){
 let job=null;
 const START_SECONDS=0,START_PARTS=1,MAX_START_WAIT=0;
 function stop(){const j=job;job=null;if(!j)return;clearTimeout(j.timer);clearTimeout(j.startTimer);try{j.worker.terminate()}catch{}try{j.source?.stop()}catch{}j.ctx.close().catch(()=>{})}
 function pause(){if(!job)return;job.paused=true;clearTimeout(job.timer);clearTimeout(job.startTimer);job.startTimer=null;job.ctx.suspend().catch(()=>{})}
 function resume(){if(!job)return;const j=job;j.paused=false;j.ctx.resume().catch(()=>abort(j));if(!j.source)pump(j);if(!j.source&&!j.done)watch(j)}
 function abort(j,reason){if(job!==j)return;const h=j.hooks;stop();h.error(reason)}
 function watch(j){clearTimeout(j.timer);if(!j.paused&&!j.source&&!j.done)j.timer=setTimeout(()=>abort(j,'Voice engine stalled for 60 seconds'),60000)}
 const duration=d=>(d.audio.byteLength+d.silence.byteLength)/(2*StudioWav.rate);
 function pump(j){
  if(job!==j||j.paused||j.source)return;
  if(!j.pending.length){
   if(j.done){const h=j.hooks;stop();h.complete()}
   else{j.buffering=true;j.startedAt=0;j.hooks.buffering();watch(j)}
   return
  }
  if(j.buffering&&!j.done&&!j.hasPlayed){
   if(!j.startedAt)j.startedAt=Date.now();
   const seconds=j.pending.reduce((a,b)=>a+duration(b),0);
   const ready=seconds>=START_SECONDS||j.pending.length>=START_PARTS||Date.now()-j.startedAt>=MAX_START_WAIT;
   if(!ready){if(!j.startTimer)j.startTimer=setTimeout(()=>{j.startTimer=null;pump(j)},Math.max(0,MAX_START_WAIT-(Date.now()-j.startedAt)));watch(j);return}
  }
  j.buffering=false;j.hasPlayed=true;clearTimeout(j.startTimer);j.startTimer=null;clearTimeout(j.timer);
  const {audio,silence,index}=j.pending.shift();
  try{
   const raw=new DataView(audio),n=audio.byteLength/2,buf=j.ctx.createBuffer(1,n+silence.byteLength/2,StudioWav.rate),dst=buf.getChannelData(0);
   for(let i=0;i<n;i++)dst[i]=raw.getInt16(i*2,true)/32768;
   const source=j.ctx.createBufferSource();source.buffer=buf;source.connect(j.ctx.destination);j.source=source;
   j.hooks.part(j.plan[index-1].text,index,j.plan.length,j.plan[index-1]);
   source.onended=()=>{if(job!==j||j.source!==source)return;j.source=null;j.hooks.finished?.(index,j.plan[index-1],j.plan[index]);j.worker.postMessage({type:'credit'});pump(j)};
   source.start()
  }catch{abort(j)}
 }
 function start(plan,speed,hooks){
  stop();
  const C=window.AudioContext||window.webkitAudioContext;
  if(!C||!window.Worker||!window.WebAssembly||!plan.length){hooks.error();return}
  let ctx,worker;
  try{
   ctx=new C();ctx.resume().catch(()=>{if(job?.ctx===ctx)abort(job)});
   worker=new Worker('./export-worker.js?v=8');
   const j=job={ctx,worker,plan,hooks,source:null,pending:[],paused:false,done:false,timer:null,startTimer:null,buffering:true,hasPlayed:false,startedAt:0};
   worker.onmessage=({data:d})=>{
    if(job!==j)return;
    if(d.type==='loading'||d.type==='model-progress'||d.type==='model-ready'||d.type==='part'){j.hooks.stage?.(d);if(!j.source)watch(j)}
    else if(d.type==='audio'){j.hooks.metric?.(d);j.pending.push(d);pump(j)}
    else if(d.type==='done'){j.done=true;clearTimeout(j.timer);pump(j)}
    else if(d.type==='error'){console.warn('Studio voice:',d.reason);abort(j,d.reason)}
   };
   worker.onerror=e=>{e.preventDefault();abort(j,e.message||'Worker error')};
   hooks.buffering();watch(j);worker.postMessage({type:'generate',stream:true,parts:plan,speed})
  }catch{try{worker?.terminate()}catch{}try{ctx?.close()}catch{}hooks.error()}
 }
 window.StudioLocal={start,stop,pause,resume};
 window.addEventListener('pagehide',stop);
})();
