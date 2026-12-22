/* Local audio generation. Urdu: Nano Urdu TTS (UnityAlgo/Zafar205), model CC BY-NC 4.0; sanoTTS runtime MIT; eSpeak NG GPL-3.0-or-later. See upstream source: https://github.com/Zafar205/nano-urdu-tts */
importScripts('./wav.js');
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
async function synthUr(text){
 const {es,n,max}=await loadNano(),parts=[];
 // Newlines are eliminated before phonemization; only genuine sentence marks may add a natural pause.
 const clean=text.normalize('NFKC').replace(/\p{Cf}|ـ/gu,'').replace(/\s+/g,' ').trim();
 for(const sentence of clean.split(/(?<=[۔!?؟.])\s+/).filter(x=>/\p{L}/u.test(x))){
  for(const seq of runs(phones(phonemize(es,sentence)),max)){if(parts.length)parts.push(new Float32Array(960));parts.push(renderNano(n,seq))}
 }
 const length=parts.reduce((a,b)=>a+b.length,0),audio=new Float32Array(length);let pos=0;for(const p of parts){audio.set(p,pos);pos+=p.length}return {audio,sampling_rate:24000};
}
async function loadEnglish(){
 if(english)return english;
 const {pipeline,env}=await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1');
 env.allowLocalModels=false;env.useBrowserCache=true;env.backends.onnx.wasm.numThreads=self.crossOriginIsolated?Math.max(1,Math.min(4,navigator.hardwareConcurrency||1)):1;
 english=await pipeline('text-to-speech','Xenova/mms-tts-eng',{dtype:'q8',revision:'d2243e1',device:'wasm',progress_callback:p=>{if(p.status==='progress')self.postMessage({type:'model-progress',lang:'en',percent:Math.round(p.progress||0)})}});
 return english;
}
self.onmessage=async({data})=>{
 if(data?.type==='credit'){credits++;if(release){release();release=null}return}
 if(running||data?.type!=='generate')return;
 running=true;const {parts,speed,stream=false}=data;credits=stream?10:Infinity;let totalBytes=0;const loaded=new Set();
 try{
 for(let i=0;i<parts.length;i++){
  if(stream){while(credits<=0)await new Promise(r=>release=r);credits--}
  const {lang,text}=parts[i];if(!['ur','en'].includes(lang))throw Error('Unsupported language');
  if(!loaded.has(lang)){const t=performance.now();self.postMessage({type:'loading',lang});if(lang==='ur')await loadNano();else await loadEnglish();loaded.add(lang);self.postMessage({type:'model-ready',lang,ms:performance.now()-t})}
  self.postMessage({type:'part',index:i,total:parts.length,lang});const started=performance.now();
  const out=lang==='ur'?await synthUr(text):await (await loadEnglish())(text);
  const audio=StudioWav.pcm(out.audio,out.sampling_rate,speed);
  const silence=new ArrayBuffer(Math.round(StudioWav.rate*.035)*2);totalBytes+=audio.byteLength+silence.byteLength;
  if(!stream&&totalBytes>StudioWav.maxBytes)throw Error('Audio exceeds size limit; split report.');
  self.postMessage({type:'audio',audio,silence,index:i+1,total:parts.length,ms:performance.now()-started,seconds:audio.byteLength/(2*StudioWav.rate),lang},[audio,silence]);
 }
 self.postMessage({type:'done',totalBytes});
 }catch(e){self.postMessage({type:'error',reason:String(e?.message||e).slice(0,220)})}
 finally{running=false}
};