/* Local audio generation. Urdu: Nano Urdu TTS (UnityAlgo/Zafar205), model CC BY-NC 4.0; sanoTTS runtime MIT; eSpeak NG GPL-3.0-or-later. See upstream source: https://github.com/Zafar205/nano-urdu-tts */
importScripts('./wav.js','./urdu-phonemes.js?v=25');
const nanoBase='https://cdn.jsdelivr.net/gh/Zafar205/nano-urdu-tts@b9840832c56eec11842997cfd0e91ea0e947bf61/public/wasm/';
const vocab={"a":0,"ai":1,"au":2,"aɪ":3,"aʊ":4,"aː":5,"b":6,"bʰ":7,"bː":8,"c":9,"cʰ":10,"d":11,"dʰ":12,"dː":13,"e":14,"eː":15,"f":16,"h":17,"i":18,"ie":19,"iː":20,"j":21,"ja":22,"ju":23,"k":24,"kh":25,"kʰ":26,"kː":27,"l":28,"m":29,"n":30,"oː":31,"p":32,"ph":33,"pʰ":34,"q":35,"qː":36,"r":37,"s":38,"sx":39,"t":40,"th":41,"tʃ":42,"tʰ":43,"tː":44,"u":45,"uː":46,"w":47,"x":48,"z":49,"|":50,"ã":51,"ð":52,"õ":53,"ĩ":54,"ũ":55,"ɐ":56,"ɔ":57,"ɔː":58,"ɖ":59,"ɖʰ":60,"ə":61,"əl":62,"ɛ":63,"ɛː":64,"ɟ":65,"ɟʰ":66,"ɟː":67,"ɡ":68,"ɡʰ":69,"ɣ":70,"ɪ":71,"ɪː":72,"ɹ":73,"ɾ":74,"ʂ":75,"ʃ":76,"ʈ":77,"ʈʰ":78,"ʊ":79,"ʊː":80,"ʋ":81,"ʌ":82,"ʐ":83,"ʔ":84,"θ":85,"ẽ":86,"ẽː":87};
let nanoReady=null,english=null,running=false,credits=0,release=null;
const near={'ʒ':'z','g':'ɡ','ŋ':'n','ɲ':'n','ɳ':'n','ɭ':'l','v':'ʋ','ɦ':'h','χ':'x','ʁ':'ɣ','ɑ':'aː','ɑː':'aː','æ':'ɛ','ɒ':'ɔ','ɘ':'ə','ɚ':'ər','ɜ':'ə','ɝ':'ər','ɽ':'r','ɻ':'r','ɕ':'ʃ','ʑ':'z','ɸ':'f','β':'b','ɱ':'m','ɫ':'l','ɯ':'u','ɤ':'ə','ɨ':'i','ɵ':'oː','ø':'e','œ':'ɛ'};
for(const v of ['a','e','i','o','u','ɛ','ɔ','ə','ɪ','ʊ','ʌ','ɐ','ã','õ','ĩ','ũ','ẽ']){if(vocab[v]===undefined&&vocab[v+'ː']!==undefined)near[v]=v+'ː';if(vocab[v+'ː']===undefined&&vocab[v]!==undefined)near[v+'ː']=v}
const symbols=[...new Set([...Object.keys(vocab),...Object.keys(near)])].filter(s=>s!=='|').sort((a,b)=>b.length-a.length);
function phones(ipa){
 const clean=ipa.normalize('NFC').replace(/\([a-z-]+\)/gi,' ').replace(/[ˈˌ͜͡\u200c\u200d]/g,'');
 const words=[];
 for(const word of clean.split(/[\s.,:;!?،؛؟۔…“”|]+/)){
  let i=0,arr=[];
  while(i<word.length){
   const s=symbols.find(x=>word.startsWith(x,i));
   if(s){const mapped=near[s]||s;if(vocab[mapped]!==undefined)arr.push(mapped);else if(mapped==='ər')arr.push('ə','r');i+=s.length;continue}
   const ch=word[i++];if(ch==='ː'&&arr.length){arr.push(arr.at(-1));continue}
   if(/[\p{M}\p{P}\p{S}]/u.test(ch))continue;
   throw Error('Unsupported Urdu phoneme: '+ch);
  }
  if(arr.length)words.push(arr);
 }
 if(!words.length)throw Error('No pronounceable Urdu text');
 return words;
}
async function loadNano(){
 if(nanoReady)return nanoReady;
 nanoReady=(async()=>{
  importScripts(nanoBase+'espeak-ur.js',nanoBase+'nano.js');
  const [es,n]=await Promise.all([createEspeak({locateFile:f=>nanoBase+f}),createNano({locateFile:f=>nanoBase+f})]);
  if(es._es_init()!==0||n._nu_init()!==0)throw Error('Nano Urdu initialization failed');
  return {es,n,max:n._nu_max_tokens()};
 })();return nanoReady;
}
function phonemize(es,text){const ptr=es.stringToNewUTF8(text);try{return es.UTF8ToString(es._es_phonemize(ptr))}finally{es._free(ptr)}}
function runs(words,max){
 const out=[];let part=['|'];
 for(let word of words){while(word.length){const room=max-part.length-1;if(room<=0){out.push(part);part=['|'];continue}if(word.length>room&&part.length>1){out.push(part);part=['|'];continue}const slice=word.slice(0,room);part.push(...slice,'|');word=word.slice(slice.length);if(word.length){out.push(part);part=['|']}}}
 if(part.length>1)out.push(part);return out
}
function renderNano(n,seq){
 const p=n._nu_alloc(seq.length*4),seed=n.stringToNewUTF8(seq.join(' '));
 try{new Int32Array(n.HEAPU8.buffer,p,seq.length).set(seq.map(x=>vocab[x]));const status=n._nu_synthesize(p,seq.length,seed);if(status!==0)throw Error('Nano synthesis: '+status);const len=n._nu_pcm_length();if(!len)throw Error('Empty Urdu audio');return new Float32Array(n.HEAPU8.buffer,n._nu_pcm(),len).slice()}
 finally{n._nu_free(p);n._nu_free(seed)}
}
// Explicit Urdu phone overrides: the vowel is specified even when eSpeak ignores an optional diacritic.
const pronunciation={
 'بٹ':['b','ɪ','ʈ'], 'کوائن':['k','ɔ','ɪ','n'], 'کوائنز':['k','ɔ','ɪ','n','z'],
 'والٹ':['ʋ','aː','l','ɪ','ʈ'], 'والٹس':['ʋ','aː','l','ɪ','ʈ','s'],
 'محفوظ':['m','ə','h','f','uː','z'], 'سڈنی':['s','ɪ','ɖ','n','iː'],
 'کرپٹو':['k','r','ɪ','p','ʈ','oː'], 'مدد':['m','ə','d','ə','d'],
 'سود':['s','uː','d'], 'حجم':['h','ə','ɟ','m'],
 'مستحکم':['m','ʊ','s','t','ə','h','k','ɪ','m']
};
const wordKey=s=>s.normalize('NFKC').replace(/[\p{M}\p{P}\p{S}\p{Cf}]/gu,'');
function corrected(m){const ipa=StudioUrduPhones.spoken(m[0].replace(/^[\p{P}\p{S}]+|[\p{P}\p{S}]+$/gu,''));if(ipa){try{return phones(ipa).flat()}catch{}}const key=wordKey(m[0]);return key==='بٹ'&&!m[0].includes('ِ')?undefined:pronunciation[key]}
function weightsFor(text){return [...text.matchAll(/\S+/g)].filter(x=>/[\p{L}\p{N}]/u.test(x[0])).map(x=>({index:x.index,weight:Math.max(1,[...wordKey(x[0])].length)}))}
function cuesFor(weights,seconds,offset=0){const total=weights.reduce((a,b)=>a+b.weight,0)||1;let progress=0;return weights.map(x=>{const cue={index:x.index,at:offset+seconds*progress/total};progress+=x.weight;return cue})}
function sentencePlan(es,sentence){
 const matches=[...sentence.matchAll(/\S+/g)].filter(m=>/\p{L}/u.test(m[0]));
 const clean=StudioUrduPhones.speechText(sentence.normalize('NFKC').replace(/\p{Cf}|ـ/gu,''));
 let group=phones(phonemize(es,clean));
 if(group.length===matches.length){
  group=group.map((p,i)=>corrected(matches[i])||p);
  return {group,weights:matches.map((m,i)=>({index:m.index,weight:Math.max(1,group[i].length)}))}
 }
 // Text/phone counts can differ for abbreviations. Keep normal connected phrases intact, except explicitly corrected words.
 if(matches.some(m=>corrected(m))){
  group=[];let plain=[];
  const flush=()=>{if(plain.length){group.push(...phones(phonemize(es,StudioUrduPhones.speechText(plain.join(' ')))));plain=[]}};
  for(const m of matches){const override=corrected(m);if(override){flush();group.push(override)}else plain.push(m[0])}flush()
 }
 return {group,weights:weightsFor(sentence)}
}
async function synthUr(text){
 const {es,n,max}=await loadNano(),parts=[],cues=[];let length=0;
 for(const match of text.matchAll(/\S[\s\S]*?(?:[۔!?؟.](?=\s|$)|$)/g)){
  const sentence=match[0];if(!/\p{L}/u.test(sentence))continue;
  const {group,weights}=sentencePlan(es,sentence);
  if(parts.length){parts.push(new Float32Array(840));length+=840}
  const begin=length;for(const seq of runs(group,max)){const pcm=renderNano(n,seq);parts.push(pcm);length+=pcm.length}
  cues.push(...cuesFor(weights.map(q=>({...q,index:q.index+match.index})),(length-begin)/24000,begin/24000))
 }
 const audio=new Float32Array(length);let pos=0;for(const p of parts){audio.set(p,pos);pos+=p.length}
 return {audio,sampling_rate:24000,cues};
}
// V17: separate neural Urdu voices, with identical PCM output protocol.
const piperPaths={
 'ur_PK-aegis_female-medium':'ur/ur_PK/aegis_female/medium/ur_PK-aegis_female-medium.onnx',
 'ur_PK-fasih-medium':'ur/ur_PK/fasih/medium/ur_PK-fasih-medium.onnx'
};
const englishPiperPaths={
 'en_GB-northern_english_male-medium':'en/en_GB/northern_english_male/medium/en_GB-northern_english_male-medium.onnx',
 'en_US-joe-medium':'en/en_US/joe/medium/en_US-joe-medium.onnx',
 'en_US-mike-medium':'en/en_US/mike/medium/en_US-mike-medium.onnx',
 'en_GB-cori-medium':'en/en_GB/cori/medium/en_GB-cori-medium.onnx',
 'en_IN-spicor-medium':'en_IN-dataset=spicor-english-base=ljspeech-epochs=1089.onnx'
};
// Same Piper Urdu voice config, phonemizer and ONNX inference; explicit IPA overrides bypass eSpeak's vowel guesses.
const UR_PHONEMIZER='https://cdn.jsdelivr.net/gh/jtsage/piper-tts-web@e617726b29e370c352f6f70541078b86d7ad95924/src/piper.js';
const UR_WASM='https://cdn.jsdelivr.net/npm/@diffusionstudio/piper-wasm@1.0.0/build/piper_phonemize';
async function correctedPiperSession(reader,id){
 const [{createPiperPhonemize},mod,configBlob,modelBlob]=await Promise.all([import(UR_PHONEMIZER),import('https://esm.sh/onnxruntime-web@1.22.0?bundle'),reader.loadVoice(id,true),reader.loadVoice(id)]);
 const ort=mod.default?.InferenceSession?mod.default:mod,config=JSON.parse(await configBlob.text());
 ort.env.wasm.wasmPaths='https://cdn.jsdelivr.net/npm/onnxruntime-web@1.22.0/dist/';ort.env.wasm.numThreads=self.crossOriginIsolated?Math.max(1,Math.min(4,navigator.hardwareConcurrency||1)):1;
 const session=await ort.InferenceSession.create(await modelBlob.arrayBuffer());
 async function phonemizeBatch(texts){
  if(!texts.length)return [];
  const results=[];let error='';
  const es=await createPiperPhonemize({print:line=>{try{const p=JSON.parse(line);if(Array.isArray(p.phoneme_ids))results.push(p)}catch{}},printErr:m=>{error=String(m)},locateFile:url=>url.endsWith('.wasm')?UR_WASM+'.wasm':url.endsWith('.data')?UR_WASM+'.data':url});
  es.callMain(['-l',config.espeak.voice,'--input',JSON.stringify(texts.map(text=>({text:StudioUrduPhones.speechText(text.trim())}))),'--espeak_data','/espeak-ng-data']);
  if(results.length!==texts.length)throw Error('Urdu phonemization incomplete: '+error);return results;
 }
 return {async synth(text){
  const pieces=StudioUrduPhones.segments(text);let phonemeIDs,corrected=true;
  if(!pieces.some(p=>p.ipa||p.tanween)){phonemeIDs=(await phonemizeBatch([text]))[0].phoneme_ids}
  else try{
   const raw=await phonemizeBatch(pieces.filter(p=>p.plain&&/[\p{L}\p{N}]/u.test(p.plain)).map(p=>p.plain));
   const explicit=StudioUrduPhones.compose(pieces,raw.map(p=>p.phonemes));phonemeIDs=StudioUrduPhones.ids(explicit,config.phoneme_id_map);
  }catch(e){corrected=false;self.postMessage({type:'engine-note',message:'Pronunciation fallback: '+String(e?.message||e)});phonemeIDs=(await phonemizeBatch([text]))[0].phoneme_ids}
  const feeds={input:new ort.Tensor('int64',BigInt64Array.from(phonemeIDs,BigInt),[1,phonemeIDs.length]),input_lengths:new ort.Tensor('int64',BigInt64Array.of(BigInt(phonemeIDs.length)),[1]),scales:new ort.Tensor('float32',Float32Array.of(config.inference.noise_scale,config.inference.length_scale,config.inference.noise_w),[3])};
  if(Object.keys(config.speaker_id_map||{}).length)feeds.sid=new ort.Tensor('int64',BigInt64Array.of(0n),[1]);
  const result=await session.run(feeds),pcm=result.output?.data;if(!(pcm instanceof Float32Array)||!pcm.length)throw Error('Empty Urdu neural audio');
  return {audio:pcm,sampling_rate:config.audio.sample_rate,corrected};
 }};
}

const piperSessions=new Map();
async function loadPiper(id){
 if(piperSessions.has(id))return piperSessions.get(id);
 const ur=Object.prototype.hasOwnProperty.call(piperPaths,id),indian=id==='en_IN-spicor-medium';
 if(!ur&&!Object.prototype.hasOwnProperty.call(englishPiperPaths,id))throw Error('Unknown neural voice');
 const tts=await import('https://esm.sh/@jtsage/piper-tts-web@1.2.0?bundle');
 const reader=new tts.CachedFileReader({
  modelHost:'https://huggingface.co/',modelPathPrefix:indian?'navgurukul-ai-labs/text-to-speech-en-IN-piper/resolve/d03619e7f66f245ba8d115782d0d0089dd7a030c':'rhasspy/piper-voices/resolve/main',
  pathMap:ur?piperPaths:englishPiperPaths,cacheFolder:ur?'piper-v17-urdu':'piper-v20-english',
  progress:p=>{if(p.total)self.postMessage({type:'model-progress',lang:ur?'ur':'en',percent:Math.round(p.loaded/p.total*100)})}
 },msg=>self.postMessage({type:'engine-note',message:String(msg)}));
 let session;if(ur){try{session=await correctedPiperSession(reader,id)}catch(e){self.postMessage({type:'engine-note',message:'Explicit Urdu phonemes unavailable: '+String(e?.message||e)})}}const original=()=>tts.TtsSession.create({voiceId:id,fileReader:reader,logger:msg=>self.postMessage({type:'engine-note',message:String(msg)})});if(!session)session=await original();else session.fallback=original;
 piperSessions.set(id,session);return session;
}
async function synthPiper(text,id){
 let session=await loadPiper(id);if(session.synth){try{return await session.synth(text)}catch(e){self.postMessage({type:'engine-note',message:'Urdu neural fallback: '+String(e?.message||e)});session=await session.fallback();piperSessions.set(id,session)}}const blob=await session.predict(Object.prototype.hasOwnProperty.call(piperPaths,id)?StudioUrduPhones.speechText(text):text);
 const view=new DataView(await blob.arrayBuffer());
 if(view.byteLength<44||view.getUint32(0)!==0x52494646||view.getUint32(8)!==0x57415645)throw Error('Invalid Piper WAV');
 let rate=0,channels=0,bits=0,format=0,start=0,size=0;
 for(let pos=12;pos+8<=view.byteLength;){
  const kind=view.getUint32(pos),n=view.getUint32(pos+4,true),p=pos+8;
  if(p+n>view.byteLength)throw Error('Truncated Piper WAV');
  if(kind===0x666d7420&&n>=16){format=view.getUint16(p,true);channels=view.getUint16(p+2,true);rate=view.getUint32(p+4,true);bits=view.getUint16(p+14,true)}
  if(kind===0x64617461){start=p;size=n;break}
  pos=p+n+(n%2);
 }
 if(!start||!size||!rate||channels!==1||bits!==16||format!==1)throw Error('Unsupported Piper WAV format');
 const audio=new Float32Array(Math.floor(size/2));
 for(let i=0;i<audio.length;i++)audio[i]=view.getInt16(start+i*2,true)/32768;
 return {audio,sampling_rate:rate,corrected:!Object.prototype.hasOwnProperty.call(piperPaths,id)};
}
async function loadEnglish(){
 if(english)return english;
 const {pipeline,env}=await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1');
 env.allowLocalModels=false;env.useBrowserCache=true;env.backends.onnx.wasm.numThreads=self.crossOriginIsolated?Math.max(1,Math.min(4,navigator.hardwareConcurrency||1)):1;
 english=await pipeline('text-to-speech','Xenova/mms-tts-eng',{dtype:'q8',revision:'d2243e1',device:'wasm',progress_callback:p=>{if(p.status==='progress')self.postMessage({type:'model-progress',lang:'en',percent:Math.round(p.progress||0)})}});
 return english;
}
// Voice- and rate-specific prepared PCM; bounded local cache, never changes source text.
let cacheDb;
function audioDb(){if(cacheDb)return cacheDb;cacheDb=new Promise(resolve=>{try{const q=indexedDB.open('studio-pcm-v23',1);q.onupgradeneeded=()=>{const s=q.result.createObjectStore('pcm',{keyPath:'key'});s.createIndex('at','at');q.result.createObjectStore('meta',{keyPath:'key'}).createIndex('at','at')};q.onsuccess=()=>resolve(q.result);q.onerror=()=>resolve(null);q.onblocked=()=>resolve(null)}catch{resolve(null)}});return cacheDb}
async function cachedAudio(key){try{const db=await audioDb();if(!db)return null;return await new Promise(resolve=>{const q=db.transaction('pcm','readonly').objectStore('pcm').get(key);q.onsuccess=()=>resolve(q.result||null);q.onerror=()=>resolve(null)})}catch{return null}}
async function storeAudio(key,data){try{const db=await audioDb();if(!db)return;const bytes=data.audio.byteLength+data.silence.byteLength;if(bytes>8*1024*1024)return;await new Promise(resolve=>{const tx=db.transaction(['pcm','meta'],'readwrite'),s=tx.objectStore('pcm'),meta=tx.objectStore('meta'),at=Date.now();s.put({key,at,bytes,...data});meta.put({key,at,bytes});const all=meta.index('at').openCursor();let entries=[],sum=0;all.onsuccess=()=>{const c=all.result;if(c){entries.push([c.primaryKey,c.value.bytes]);sum+=c.value.bytes;c.continue();return}while(entries.length>180||sum>96*1024*1024){const [k,b]=entries.shift();sum-=b;s.delete(k);meta.delete(k)}};tx.oncomplete=tx.onerror=tx.onabort=()=>resolve()})}catch{}}
self.onmessage=async({data})=>{
 if(data?.type==='credit'){credits++;if(release){release();release=null}return}
 if(running||data?.type!=='generate')return;
 running=true;const {parts,speed,stream=false,urduVoice='studio-local',englishVoice='en_IN-spicor-medium'}=data;const neural=Object.prototype.hasOwnProperty.call(piperPaths,urduVoice);credits=stream?Math.min(48,Math.max(1,Number(data.credits)||48)):Infinity;let totalBytes=0;const loaded=new Set();
 try{
 for(let i=0;i<parts.length;i++){
  if(stream){while(credits<=0)await new Promise(r=>release=r);credits--}
  const {lang,text}=parts[i];if(!['ur','en'].includes(lang))throw Error('Unsupported language');
  const tanweenRevision=lang==='ur'&&StudioUrduPhones.hasTanween(text);const hasOverride=lang==='ur'&&StudioUrduPhones.segments(text).some(p=>p.ipa||p.tanween);const key=JSON.stringify([lang,lang==='ur'?urduVoice:englishVoice,text,Number(speed)||1,!!parts[i].joined,parts[i].completed===parts[i].paragraph,...(tanweenRevision?['tanween25']:hasOverride?['ipa24']:[])]);
  const hit=await cachedAudio(key);if(hit){const {audio,silence,seconds,cues}=hit;totalBytes+=audio.byteLength+silence.byteLength;if(!stream&&totalBytes>StudioWav.maxBytes)throw Error('Audio exceeds size limit; split report.');self.postMessage({type:'audio',audio,silence,index:i+1,total:parts.length,ms:0,seconds,cues,lang,cached:true},[audio,silence]);continue}
  if(!loaded.has(lang)){const t=performance.now();self.postMessage({type:'loading',lang});if(lang==='ur'){if(neural)await loadPiper(urduVoice);else await loadNano()}else await loadPiper(englishVoice);loaded.add(lang);self.postMessage({type:'model-ready',lang,ms:performance.now()-t})}
  self.postMessage({type:'part',index:i,total:parts.length,lang});const started=performance.now();
  const out=lang==='ur'?(neural?await synthPiper(text,urduVoice):await synthUr(text)):await synthPiper(text,englishVoice);
  const audio=StudioWav.pcm(out.audio,out.sampling_rate,speed);
  const seconds=audio.byteLength/(2*StudioWav.rate),rawSeconds=out.audio.length/out.sampling_rate;const cues=out.cues?.map(q=>({...q,at:q.at*seconds/Math.max(.001,rawSeconds)}))||cuesFor(weightsFor(text),seconds);const endedParagraph=parts[i].completed===parts[i].paragraph;const gap=parts[i].joined?.035:neural&&lang==='ur'?(endedParagraph?.36:/[؟!?]$/.test(text)?.25:.17):lang==='en'?(endedParagraph?.26:.12):.035;const silence=new ArrayBuffer(Math.round(StudioWav.rate*gap/Math.max(.65,Math.min(1.5,speed||1)))*2);totalBytes+=audio.byteLength+silence.byteLength;
  if(!stream&&totalBytes>StudioWav.maxBytes)throw Error('Audio exceeds size limit; split report.');
  const ms=performance.now()-started;if(!hasOverride||out.corrected!==false)await storeAudio(key,{audio,silence,seconds,cues});self.postMessage({type:'audio',audio,silence,index:i+1,total:parts.length,ms,seconds,cues,lang},[audio,silence]);
 }
 self.postMessage({type:'done',totalBytes});
 }catch(e){self.postMessage({type:'error',reason:String(e?.message||e).slice(0,220)})}
 finally{running=false}
};