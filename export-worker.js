import './wav.js';
const MODELS={
 ur:{repo:'payam1394/traxlate-mms-tts-urd',dtype:'q8',revision:'943eb58',fallback:{repo:'obaidasiaone/mms-tts-urd-onnx',dtype:'fp32',revision:'b5e4568'}},
 en:{repo:'Xenova/mms-tts-eng',dtype:'q8',revision:'d2243e1'}
};
let running=false,credits=0,release=null;
self.onmessage=async({data})=>{
 if(data?.type==='credit'){credits++;if(release){release();release=null}return}
 if(running||data?.type!=='generate')return;
 running=true;const {parts,speed,stream=false}=data;credits=stream?8:Infinity;let totalBytes=0,engines=new Map();
 try{
  const {pipeline,env}=await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1');
  env.allowLocalModels=false;env.useBrowserCache=true;
  if(env.backends?.onnx?.wasm)env.backends.onnx.wasm.numThreads=self.crossOriginIsolated?Math.max(1,Math.min(4,navigator.hardwareConcurrency||1)):1;
  // Model loading and speech happen in this worker, not on the UI thread.
  for(let i=0;i<parts.length;i++){
   if(stream){while(credits<=0)await new Promise(r=>release=r);credits--}
   const {lang,text}=parts[i];const model=MODELS[lang];if(!model)throw Error('Unsupported language');
   async function loadModel(config){
    self.postMessage({type:'loading',lang});
    return pipeline('text-to-speech',config.repo,{dtype:config.dtype,revision:config.revision,device:'wasm',progress_callback:p=>{
     if(p.status==='progress')self.postMessage({type:'model-progress',lang,percent:Math.round(p.progress||0),file:p.file||''});
    }});
   }
   if(!engines.has(lang)){
    try{engines.set(lang,await loadModel(model))}
    catch(e){if(!model.fallback)throw e;self.postMessage({type:'fallback',lang});engines.set(lang,await loadModel(model.fallback));model.fallbackUsed=true}
   }
   self.postMessage({type:'part',index:i,total:parts.length});
   let out;
   try{out=await engines.get(lang)(text)}
   catch(e){if(!model.fallback||model.fallbackUsed)throw e;try{await engines.get(lang).dispose()}catch{}self.postMessage({type:'fallback',lang});engines.set(lang,await loadModel(model.fallback));model.fallbackUsed=true;out=await engines.get(lang)(text)}
   const audio=StudioWav.pcm(out.audio,out.sampling_rate,speed);
   // Add a short natural break between separately synthesized phrases.
   const final=(parts[i].completed||0)>=parts[i].paragraph;const silence=new ArrayBuffer(Math.round(StudioWav.rate*(final?.13:.04))*2);
   totalBytes+=audio.byteLength+silence.byteLength;
   if(!stream&&totalBytes>StudioWav.maxBytes)throw Error('Audio exceeds size limit; split the report.');
   self.postMessage({type:'audio',audio,silence,index:i+1,total:parts.length},[audio,silence]);
  }
  self.postMessage({type:'done',totalBytes});
 }catch(e){self.postMessage({type:'error',reason:String(e?.message||e).slice(0,220)})}
 finally{for(const engine of engines.values())try{await engine.dispose()}catch{}running=false}
};
