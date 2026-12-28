const $=id=>document.getElementById(id), T=StudioText, tr=StudioUI.tr; let voices=[], queue=[], current=0, token=0, playing=false, paused=false, lastClipboard='', installEvent, activeUtterance=null, watchdog=null, draftTimer=null, clipboardBusy=false, retryAt=0, retryText='',localPlaying=false,paragraphDone=0,paragraphTotal=0,activePlan=[],localResume=null;
const synth=window.speechSynthesis, settings=['lang','voiceUr','voiceEn','rate','pitch'];
let navPlan=[],navStarts=[],navIndex=0,navText='',navMode='',navSection=false,navDragging=false;
const navWords=()=>StudioUI.lang()==='en'?{prev:'Previous paragraph',next:'Next paragraph',label:'Paragraph',go:'Go',select:'Choose paragraph',empty:'Import a text to select a paragraph',current:'Paragraph'}:{prev:'پچھلا پیراگراف',next:'اگلا پیراگراف',label:'پیراگراف نمبر',go:'جائیں',select:'پیراگراف منتخب کریں',empty:'پیراگراف منتخب کرنے کے لیے عبارت درج کریں',current:'پیراگراف'};
function navStatus(){
 const w=navWords(),total=navPlan.at(-1)?.paragraphTotal||0,para=navPlan[navStarts[navIndex]]?.paragraph||0,enabled=navStarts.length>0;
 $('paragraphPrev').textContent=w.prev;$('paragraphNext').textContent=w.next;$('paragraphLabel').textContent=w.label;$('paragraphGo').textContent=w.go;
 $('paragraphSeek').setAttribute('aria-label',w.select);$('paragraphJump').setAttribute('aria-label',w.label);
 $('paragraphSeek').max=Math.max(0,navStarts.length-1);$('paragraphSeek').value=navIndex;$('paragraphSeek').disabled=navStarts.length<2;
 $('paragraphPrev').disabled=!enabled||navIndex===0;$('paragraphNext').disabled=!enabled||navIndex>=navStarts.length-1;
 $('paragraphJump').max=Math.max(1,total);if(document.activeElement!==$('paragraphJump'))$('paragraphJump').value=para||'';$('paragraphJump').disabled=!enabled;$('paragraphGo').disabled=!enabled;
 $('paragraphPosition').textContent=enabled?(StudioUI.lang()==='en'?'Paragraph '+para+' of '+total:'پیراگراف '+para+' از '+total):w.empty;
 $('paragraphSeek').setAttribute('aria-valuetext',enabled?$('paragraphPosition').textContent:w.empty);
}
function resetNavigation(){
 navDragging=false; const text=$('normalized').value.trim(),mode=$('lang').value;
 navText=text;navMode=mode;navPlan=text?reportPlan(text,mode,520):[];
 navStarts=navPlan.flatMap((v,i)=>i===0||v.paragraph!==navPlan[i-1].paragraph?[i]:[]);navIndex=0;navStatus();
}
function ensureNavigation(){if(navText!==$('normalized').value.trim()||navMode!==$('lang').value)resetNavigation()}
function syncParagraph(para){
 const n=navStarts.findIndex(i=>navPlan[i].paragraph===para);
 if(n>=0){navIndex=n;if(!navDragging)navStatus()}
}
function seekParagraph(index){
 ensureNavigation();if(!navStarts.length)return;
 index=Math.max(0,Math.min(navStarts.length-1,index));const wasRunning=playing&&!paused;
 stop(false);navIndex=index;const start=navStarts[index],p=navPlan[start].paragraph;
 retryText='';retryAt=0;localResume=null;paragraphTotal=navPlan.at(-1).paragraphTotal;
 $('progress').value=(p-1)/Math.max(1,paragraphTotal)*100;$('part').textContent=pieceLabel();
 const end=navStarts[index+1]??navPlan.length;showCaption(navPlan.slice(start,end).map(v=>v.text).join(' '));navStatus();
 if(wasRunning)play(start);
}
$('paragraphPrev').onclick=()=>seekParagraph(navIndex-1);
$('paragraphNext').onclick=()=>seekParagraph(navIndex+1);
$('paragraphSeek').addEventListener('pointerdown',()=>{navDragging=true});
$('paragraphSeek').addEventListener('pointerup',()=>{navDragging=false});
$('paragraphSeek').addEventListener('pointercancel',()=>{navDragging=false;navStatus()});
$('paragraphSeek').addEventListener('input',()=>{navDragging=true;
 const k=Number($('paragraphSeek').value),p=navPlan[navStarts[k]]?.paragraph;
 if(p){$('paragraphPosition').textContent=StudioUI.lang()==='en'?'Paragraph '+p+' of '+navPlan.at(-1).paragraphTotal:'پیراگراف '+p+' از '+navPlan.at(-1).paragraphTotal;$('paragraphSeek').setAttribute('aria-valuetext',$('paragraphPosition').textContent);$('paragraphJump').value=p}
});
$('paragraphSeek').addEventListener('change',()=>{navDragging=false;seekParagraph(Number($('paragraphSeek').value))});
$('paragraphSeek').addEventListener('blur',()=>{if(navDragging){navDragging=false;navStatus()}});
function jumpParagraph(){const number=Number($('paragraphJump').value);if(!Number.isFinite(number)||number<1||number>(navPlan.at(-1)?.paragraphTotal||0)){navStatus();return}let idx=navStarts.findIndex(i=>navPlan[i].paragraph>=number);seekParagraph(idx<0?navStarts.length-1:idx)}
$('paragraphGo').onclick=jumpParagraph;$('paragraphJump').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();jumpParagraph()}});
let lastStatus='',lastError=false;function state(m,error=false){lastStatus=m;lastError=error;$('status').textContent=tr(m);$('status').hidden=!m;$('status').classList.toggle('error',error)}
function pref(){try{saved=Object.fromEntries(settings.map(k=>[k,$(k).value]));localStorage.setItem('studio.settings',JSON.stringify(saved))}catch{}}
let saved={};try{saved=JSON.parse(localStorage.getItem('studio.settings')||'{}')||{};if(typeof saved!=='object')saved={}}catch{}
for(const k of settings){if(saved[k]!==undefined&& !k.startsWith('voice')){if($(k).type==='checkbox')$(k).checked=saved[k];else $(k).value=saved[k]}}
function voiceList(){
 try{voices=synth?.getVoices()||[]}catch{voices=[]}
 for(const [key,lang] of [['voiceUr','ur'],['voiceEn','en']]){
  const el=$(key),prev=el.options.length?el.value:saved[key];el.replaceChildren();
  const options=voices.filter(v=>v.lang.toLowerCase().startsWith(lang));
  if(options.length)el.add(new Option(tr('خودکار انتخاب'),''));
  el.add(new Option(tr(lang==='ur'?'اسٹوڈیو اردو آواز':'اسٹوڈیو انگریزی آواز'),'studio-local'));
  for(const v of options){const name=v.name.toLowerCase();const female=/\b(female|woman|zira|heera|sara|samantha|victoria|zira)\b/i.test(name);const male=/\b(male|man|david|mark|daniel|alex)\b/i.test(name);const gender=female?' • '+(StudioUI.lang()==='en'?'Female (name-based)':'خاتون (نام کی بنیاد پر)'):male?' • '+(StudioUI.lang()==='en'?'Male (name-based)':'مرد (نام کی بنیاد پر)'):'';el.add(new Option(v.name+' ('+v.lang+')'+gender+(v.localService?' • '+tr('مقامی'):''),v.voiceURI));}
  if(options.length&&prev==='studio-local'&&saved[key]===undefined)el.value='';else if([...el.options].some(o=>o.value===prev))el.value=prev;else el.value=options.length?'':'studio-local';
 }
}
voiceList();synth?.addEventListener?.('voiceschanged',voiceList);
function paragraphLabel(done,total){return StudioUI.lang()==='en'?done+' / '+total+' paragraphs read':total+' میں سے '+done+' پیراگراف مکمل'}
function updateStats(){const t=$('source').value,n=t.trim()?t.trim().split(/\s+/).length:0,p=T.paragraphs(t).length;$('count').textContent=StudioUI.lang()==='en'?n+' words · '+p+' paragraphs':n+' الفاظ · '+p+' پیراگراف';$('estimate').textContent=StudioUI.lang()==='en'?'Estimated duration: '+Math.ceil(n/140)+' min':'تقریبی دورانیہ: '+Math.ceil(n/140)+' منٹ'}
function update(){const t=$('source').value;updateStats();$('normalized').value=T.normalize(t,{clean:true,numbers:true,lang:$('lang').value});navSection=false;resetNavigation()}
function reportPlan(text,mode,limit){const original=navSection?(outlineSelectedText()||$('source').value):$('source').value;const norm=T.normalize(original,{clean:true,numbers:true,lang:mode});return T.plan(norm.trim()===text.trim()?original:text,mode,limit)}
function persistDraft(){try{localStorage.setItem('studio.draft',$('source').value)}catch{}}
function saveDraftSoon(){clearTimeout(draftTimer);draftTimer=setTimeout(persistDraft,250)}

let outlineSections=[],selectedOutline=-1;
function scanOutline(){
 const source=$('source').value.replace(/\r\n?/g,'\n'),lines=source.split('\n'),sections=[];
 let offset=0;
 for(let i=0;i<lines.length;i++){
  const raw=lines[i],trim=raw.trim(),plain=trim.replace(/^#{1,6}\s*/,'').replace(/^\*{1,2}|\*{1,2}$/g,'').trim();
  const words=plain.split(/\s+/).length;
  const prev=lines[i-1]?.trim()||'',next=lines[i+1]?.trim()||'';
  const marked=/^#{1,6}\s+/.test(trim)||/^\*\*[^*]+\*\*$/.test(trim);
  const numbered=/^(?:باب|فصل|سبق|Chapter|Section|Part)\s*[\d۰-۹٠-٩]+\b/i.test(plain);
  const shortHeading=plain.length>=3&&plain.length<=85&&words<=10&&!/[۔.!?؟]$/.test(plain)&&!/^[-•▪]/.test(plain)&&!/^https?:/i.test(plain)&&!/^REPORT_/.test(plain)&&!/^\d{1,2}[:/.-]\d/.test(plain)&&!/^\d[\d,.]*\s*(?:ڈالر|روپے|فیصد)/.test(plain);
  const isolated=(!prev||!next)&&shortHeading;
  if(plain&&(marked||numbered||isolated)){
   sections.push({title:plain,start:offset,lang:T.language(plain)});
  }
  offset+=raw.length+1;
 }
 outlineSections=sections.map((s,i)=>({...s,end:i+1<sections.length?sections[i+1].start:source.length}));
 selectedOutline=-1;
 const select=$('category');select.replaceChildren();select.add(new Option('مکمل عبارت سنیں','all'));
 sections.forEach((s,i)=>select.add(new Option((i+1)+'. '+s.title,String(i))));
 select.value='all';updateSectionStats();
 const el=$('outlineList');el.replaceChildren();
 $('outlineHint').textContent=sections.length?sections.length+' عنوانات ملے۔ منتخب عنوان سے اسی حصے کی آواز سنیں۔':'کوئی واضح عنوان نہیں ملا؛ پوری عبارت سن سکتے ہیں۔';
 sections.forEach((s,i)=>{
  const btn=document.createElement('button');btn.type='button';btn.dir=s.lang==='ur'?'rtl':'ltr';
  btn.textContent=(i+1)+'. '+s.title;btn.onclick=()=>{
   selectedOutline=i;$('category').value=String(i);setNavigationScope();updateSectionStats();
   for(const x of el.children)x.classList.remove('selected');
   btn.classList.add('selected');
   state('منتخب حصہ: '+s.title);
  };el.append(btn);
 });
}
function updateSectionStats(){
 const part=outlineSelectedText();
 const text=part||$('source').value;
 const words=text.trim()?text.trim().split(/\s+/).length:0;
 const paras=T.paragraphs(text).length;
 const label=part?'منتخب عنوان':'مکمل عبارت';
 $('sectionStats').textContent=label+' · '+words+' الفاظ · '+paras+' پیراگراف · تقریباً '+Math.ceil(words/140)+' منٹ';
}
function outlineSelectedText(){
 const chosen=$('category').value;
 const idx=chosen==='all'?-1:Number(chosen);
 if(idx<0||!outlineSections[idx])return null;
 const s=outlineSections[idx];
 return $('source').value.slice(s.start,s.end).trim();
}

function imported(t){stop(false);$('source').value=String(t);update();scanOutline();persistDraft();retryAt=0;retryText='';state('عبارت وصول ہو گئی۔')}
$('source').addEventListener('input',()=>{if(playing)stop(false);retryAt=0;retryText='';localResume=null;update();scanOutline();saveDraftSoon();state('')});
$('normalized').addEventListener('input',()=>{if(playing)stop(false);retryAt=0;retryText='';localResume=null;resetNavigation()});
for(const k of settings)$(k).addEventListener('change',()=>{pref();if(k==='lang'){if(playing)stop(false);retryAt=0;retryText='';localResume=null;setNavigationScope()}});
window.addEventListener('pagehide',persistDraft);
function sliders(){$('rateText').textContent=Number($('rate').value).toFixed(2)+'×';$('pitchText').textContent=Number($('pitch').value).toFixed(1)}sliders();$('rate').oninput=sliders;$('pitch').oninput=sliders;
async function readClipboard(auto=false){
 if(clipboardBusy||auto&&($('source').value.trim()||playing||document.hidden))return;
 clipboardBusy=true;
 try{
  if(!navigator.clipboard?.readText)throw Error();
  if(auto){if(!navigator.permissions?.query)return;let perm=await navigator.permissions.query({name:'clipboard-read'});if(perm.state!=='granted')return}
  const t=await navigator.clipboard.readText();
  if(!t.trim()){if(!auto)state('کلپ بورڈ خالی ہے۔',true);return}
  if(auto&&(t===lastClipboard||$('source').value.trim()))return;
  lastClipboard=t;imported(t)
 }catch{if(!auto)state('کلپ بورڈ کی اجازت نہیں ملی۔ اصل متن کے خانے میں دیر تک دبائیں اور Paste کریں، یا Ctrl+V استعمال کریں۔',true)}
 finally{clipboardBusy=false}
}
$('clipboard').onclick=()=>readClipboard();window.addEventListener('focus',()=>readClipboard(true));document.addEventListener('visibilitychange',()=>{if(!document.hidden)readClipboard(true)});
$('upload').onclick=()=>$('file').click();
$('file').onchange=async()=>{const f=$('file').files[0];if(!f)return;try{
 if(!/\.(txt|md|csv|html?)$/i.test(f.name)&&!/^text\//.test(f.type)){state('یہ فائل معاون نہیں ہے۔',true);return}
 if(f.size>8*1024*1024){state('فائل بہت بڑی ہے۔',true);return}
 let t=await f.text();if(/\.html?$/i.test(f.name)){const doc=new DOMParser().parseFromString(t,'text/html');doc.querySelectorAll('script,style,noscript').forEach(el=>el.remove());t=doc.body.textContent||''}imported(t)
 }catch{state('فائل نہیں پڑھی جا سکی۔',true)}finally{$('file').value=''}};
$('clear').onclick=()=>{stop(false);$('source').value='';update();scanOutline();persistDraft();state('');retryAt=0;retryText=''};$('refresh').onclick=()=>{if(playing)stop(false);update();retryAt=0;retryText=''};
function decideVoice(lang){if($(lang==='ur'?'voiceUr':'voiceEn').value==='studio-local')return null;return voices.find(v=>v.voiceURI===$(lang==='ur'?'voiceUr':'voiceEn').value)||voices.find(v=>v.lang.toLowerCase().startsWith(lang+'-pk'))||voices.find(v=>v.lang.toLowerCase().startsWith(lang))}
function controls(){$('play').disabled=playing&&!paused;$('pause').disabled=!playing;$('stop').disabled=!playing;$('pause').textContent=tr(paused?'جاری رکھیں':'وقفہ')}
const live=$('liveCaption');let captionState='ready',captionWords=[];
function setCaptionMode(m){captionState=m;$('captionMode').textContent=tr(({ready:'تیار',line:'حصہ وار کیپشن',word:'لفظ بہ لفظ',timed:'لفظی ہائی لائٹ',paused:'وقفہ جاری ہے',complete:'پڑھنا مکمل'})[m])}
function resetCaption(){live.className='';live.removeAttribute('lang');live.textContent=tr('عبارت چلنے پر یہاں نظر آئے گی۔');captionWords=[];setCaptionMode('ready')}
function showCaption(text){
 live.className='is-current';live.lang=T.language(text);live.replaceChildren();
 live.dataset.activeSentence='';
 captionWords=[];
 const segments=T.sentences(text);
 if(!segments.length){live.textContent=text;setCaptionMode('line');return}
 let cursor=0;
 for(const s of segments){
  if(s.index>cursor)live.append(document.createTextNode(text.slice(cursor,s.index)));
  const span=document.createElement('span');span.className='caption-sentence';span.textContent=s.text;
  live.append(span);captionWords.push({start:s.index,end:s.end,word:span});
  cursor=s.end;
 }
 if(cursor<text.length)live.append(document.createTextNode(text.slice(cursor)));
 setCaptionMode('line');
}
function highlightBoundary(index,estimated=false){
 if(!Number.isFinite(index))return;
 const hit=captionWords.find(x=>index>=x.start&&index<x.end)||captionWords.at(-1);
 if(!hit)return;
 if(live.dataset.activeSentence===String(hit.start))return;
 live.dataset.activeSentence=String(hit.start);
 live.classList.add('word-mode');setCaptionMode('line');
 for(const x of captionWords)x.word.classList.toggle('active-word',x===hit);
}
function pieceLabel(){const p=navPlan[navStarts[navIndex]]?.paragraph||0;return StudioUI.lang()==='en'?'Playback position: '+p+' / '+(paragraphTotal||navPlan.at(-1)?.paragraphTotal||0):'سماعت کا مقام: '+p+' / '+(paragraphTotal||navPlan.at(-1)?.paragraphTotal||0)}

function clearWatch(){clearTimeout(watchdog);watchdog=null}
function stop(show=true){$('engineStats').textContent='';token++;clearWatch();window.StudioLocal?.stop();localPlaying=false;paragraphDone=0;paragraphTotal=0;activePlan=[];try{synth?.cancel()}catch{}activeUtterance=null;playing=false;paused=false;controls();$('progress').value=0;$('part').textContent='';resetCaption();if(show){retryAt=0;retryText='';localResume=null;state('پڑھنا بند کر دیا۔')}}
function resumePlayback(){if(!paused)return;if(localPlaying){window.StudioLocal.resume();paused=false;controls();setCaptionMode(live.classList.contains('word-mode')?'timed':'line');return}try{synth.resume();paused=false;controls();setCaptionMode(live.classList.contains('word-mode')?'word':'line');armWatch(token)}catch{fail(token,'آواز رک گئی۔ دوبارہ سنیں دبائیں۔')}}
function fail(id,msg){if(id!==token)return;retryAt=current;clearWatch();token++;try{synth?.cancel()}catch{}activeUtterance=null;playing=false;paused=false;controls();state(msg,true)}
function armWatch(id){clearWatch();if(paused||!playing)return;
 // Timeout is intentionally much longer than a short utterance at the slowest rate.
 const ms=Math.max(45000, (queue[current]?.length||0)*300/Math.max(.65,Number($('rate').value)));
 watchdog=setTimeout(()=>fail(id,'آواز رک گئی۔ دوبارہ سنیں دبائیں۔'),ms)
}
function play(explicitStart=null){
 if(paused&&explicitStart===null){resumePlayback();return}
 const t=$('normalized').value.trim();if(!t){state('پہلے عبارت درج کریں۔',true);return}
 ensureNavigation();const mode=$('lang').value,plan=navPlan,chunks=plan.map(p=>p.text);if(!chunks.length){state('پہلے عبارت درج کریں۔',true);return}
 const start=explicitStart!==null?explicitStart:(retryText===t?Math.min(retryAt,chunks.length-1):(localResume?.text===t&&localResume?.mode===mode?Math.min(localResume.index,chunks.length-1):(navStarts[navIndex]||0)));
 voiceList();const langFor=(x,i)=>plan[i].lang;
 const selected=new Map([...new Set(chunks.map(langFor))].map(l=>[l,decideVoice(l)]));
 const missing=[...selected].filter(([,v])=>!v).map(([l])=>l);
 if(missing.length||!synth||typeof SpeechSynthesisUtterance!=='function'){
  playLocal(t,mode,start);return
 }
 stop(false);localResume=null;queue=chunks;activePlan=plan;syncParagraph(plan[start]?.paragraph);paragraphTotal=plan.at(-1)?.paragraphTotal||0;paragraphDone=Math.max(0,(plan[start]?.paragraph||1)-1);retryText=t;retryAt=start;current=start;
 const id=++token;playing=true;controls();state('');
 function next(){
 if(id!==token)return;clearWatch();
 if(current>=queue.length){activeUtterance=null;playing=false;paused=false;retryAt=0;retryText='';syncParagraph(navPlan.at(-1)?.paragraph);controls();$('progress').value=100;$('part').textContent=tr('مکمل عبارت پڑھ لی گئی۔');setCaptionMode('complete');$('part').textContent=StudioUI.lang()==='en'?'Reached end of text':'عبارت کے آخری پیراگراف تک پہنچ گئے۔';state('');return}
 try{
  const lang=langFor(queue[current],current),v=selected.get(lang),u=new SpeechSynthesisUtterance(queue[current]);activeUtterance=u;u.voice=v;u.lang=v.lang;u.rate=Number($('rate').value);u.pitch=Number($('pitch').value);
  syncParagraph(plan[current]?.paragraph);$('progress').value=(plan[current]?.paragraph-1)/Math.max(1,paragraphTotal)*100;$('part').textContent=pieceLabel();showCaption(queue[current]);
  u.onstart=()=>{if(id===token)armWatch(id)};
  u.onboundary=e=>{if(id===token){if(e.name!=='sentence')highlightBoundary(e.charIndex);armWatch(id)}};
  u.onend=()=>{if(id===token&&activeUtterance===u){activeUtterance=null;clearWatch();paragraphDone=Math.max(paragraphDone,activePlan[current]?.completed||0);current++;retryAt=current;next()}};
  u.onerror=e=>{if(id===token)fail(id,(StudioUI.lang()==='en'?'Speech error: ':'آواز کی خرابی: ')+e.error)};
  armWatch(id);synth.speak(u)
 }catch{fail(id,'آواز رک گئی۔ دوبارہ سنیں دبائیں۔')}
 }
 next()
}
function playLocal(text,mode,start){
 if(!window.StudioLocal||!window.StudioPlan){state('آواز کا انجن دستیاب نہیں۔',true);return}
 const full=navPlan;if(!full.length)return;const plan=full.slice(start);
 const langs=[...new Set(plan.map(p=>p.lang))];let first=langs.filter(l=>{try{return localStorage.getItem('studio.model.v8.'+l)!=='yes'}catch{return true}});
 if(first.length){
  const ur=first.includes('ur'),en=first.includes('en');
  const prompt=StudioUI.lang()==='en'?'First use downloads '+(ur?'Urdu (0.5 MB voice + pronunciation engine)':'')+(ur&&en?' + ':'')+(en?'English (~38 MB)':'')+' plus the engine. Wi-Fi recommended. Continue?':'پہلی بار '+(ur?'اردو (تقریباً 500 KB کا وائس ماڈل اور تلفظ کا انجن)':'')+(ur&&en?' اور ':'')+(en?'انگریزی (تقریباً 38 MB)':'')+' کے ساتھ وائس انجن ڈاؤن لوڈ ہوگا۔ وائی فائی بہتر ہے۔ جاری رکھیں؟';
  if(!confirm(prompt))return
 }
 stop(false);retryText='';retryAt=0;syncParagraph(plan[0]?.paragraph);const id=++token;playing=true;localPlaying=true;queue=plan.map(x=>x.text);activePlan=plan;current=0;paragraphTotal=full.at(-1).paragraphTotal;paragraphDone=Math.max(0,plan[0].paragraph-1);localResume={text,mode,index:start};controls();
 window.StudioLocal.start(plan,Number($('rate').value),{
  buffering:d=>{if(id!==token||paused)return;if(!d?.hasAudio){state('آڈیو تیار ہو رہی ہے۔');return}const en=StudioUI.lang()==='en';state(en?'Buffering audio: '+Math.round(d.seconds)+' s ready · '+d.remaining+' s to start':'آڈیو ذخیرہ: '+Math.round(d.seconds)+' سیکنڈ تیار · آغاز تک '+d.remaining+' سیکنڈ')},
  stage:d=>{if(id!==token||paused)return;if(d.type==='loading')state('وائس ماڈل لوڈ ہو رہا ہے۔');if(d.type==='model-progress')state('وائس ماڈل لوڈ ہو رہا ہے۔');if(d.type==='model-ready'){$('engineStats').textContent=(StudioUI.lang()==='en'?'Engine ready: ':'انجن تیار: ')+(d.ms/1000).toFixed(1)+'s';}if(d.type==='part'&&!live.classList.contains('is-current')&&!lastStatus.startsWith('Buffering')&&!lastStatus.startsWith('آڈیو ذخیرہ'))state('آڈیو تیار ہو رہی ہے۔')},
  metric:d=>{if(id!==token)return;const speed=d.seconds/Math.max(.001,d.ms/1000);$('engineStats').textContent=(StudioUI.lang()==='en'?'Generation: ':'آڈیو بنانے کی رفتار: ')+speed.toFixed(2)+'× '+(StudioUI.lang()==='en'?'real time':'حقیقی وقت')+' · '+(d.ms/1000).toFixed(1)+'s / '+d.seconds.toFixed(1)+'s';},
  part:(text,index,total,meta)=>{if(id!==token)return;current=index-1;syncParagraph(meta.paragraph);try{localStorage.setItem('studio.model.v8.'+meta.lang,'yes')}catch{}$('progress').value=(meta.paragraph-1)/paragraphTotal*100;$('part').textContent=pieceLabel();showCaption(text);state('')},
  word:index=>{if(id===token&&!paused)highlightBoundary(index,true)},
  finished:(index,meta,next)=>{if(id!==token)return;localResume.index=start+index;paragraphDone=Math.max(paragraphDone,meta.completed||0);$('part').textContent=pieceLabel();$('progress').value=paragraphDone/paragraphTotal*100},
  complete:()=>{if(id!==token)return;playing=false;paused=false;localPlaying=false;localResume=null;paragraphDone=paragraphTotal;syncParagraph(navPlan.at(-1)?.paragraph);$('progress').value=100;$('part').textContent=StudioUI.lang()==='en'?'Reached end of text':'عبارت کے آخری پیراگراف تک پہنچ گئے۔';setCaptionMode('complete');state('');controls()},
  error:reason=>{if(id!==token)return;playing=false;paused=false;localPlaying=false;controls();state('آڈیو نہیں بن سکی۔ انٹرنیٹ اور براؤزر کی مطابقت چیک کریں۔',true);$('engineStats').textContent=reason||''}
 })
}
function setNavigationScope(){if(playing)stop(false);retryAt=0;retryText='';localResume=null;const selected=outlineSelectedText();navSection=!!selected;$('normalized').value=T.normalize(selected||$('source').value,{clean:true,numbers:true,lang:$('lang').value});resetNavigation();resetCaption()}
$('category').addEventListener('change',()=>{
 selectedOutline=$('category').value==='all'?-1:Number($('category').value);setNavigationScope();updateSectionStats();
 [...$('outlineList').children].forEach((b,i)=>b.classList.toggle('selected',i===selectedOutline));
});
$('listenCategory').onclick=()=>{
 const selected=outlineSelectedText();
 if(playing){stop(false)}
 if(!!selected!==navSection)setNavigationScope();
 play();
};
$('play').onclick=()=>play();$('pause').onclick=()=>{if(!playing)return;if(paused){resumePlayback();return}if(localPlaying){window.StudioLocal.pause();paused=true;controls();setCaptionMode('paused');return}try{synth.pause();paused=true;clearWatch();controls();setCaptionMode('paused')}catch{fail(token,'آواز رک گئی۔ دوبارہ سنیں دبائیں۔')}};$('stop').onclick=()=>stop();
function getHistory(){try{const list=JSON.parse(localStorage.getItem('studio.history')||'[]');return Array.isArray(list)?list.filter(x=>x&&typeof x.text==='string'):[]}catch{return[]}}
function renderHistory(){const list=getHistory(),el=$('history');el.replaceChildren();if(!list.length){const p=document.createElement('p');p.className='muted';p.textContent=tr('ابھی کوئی عبارت محفوظ نہیں۔');el.append(p)}for(const item of list){const row=document.createElement('div');row.className='history-item';const detail=document.createElement('div'),b=document.createElement('b'),small=document.createElement('small');b.textContent=tr(item.category);small.textContent=new Date(item.date).toLocaleString(StudioUI.lang()==='en'?'en-GB':'ur-PK');detail.append(b,small);const open=document.createElement('button');open.className='ghost';open.textContent=tr('کھولیں');open.onclick=()=>{imported(item.text)};const del=document.createElement('button');del.className='danger';del.textContent=tr('حذف');del.onclick=()=>{if(confirm(tr('یہ محفوظ عبارت حذف کریں؟'))){try{localStorage.setItem('studio.history',JSON.stringify(getHistory().filter(x=>x.id!==item.id)));renderHistory()}catch{state('متن محفوظ نہیں ہو سکا۔',true)}}};row.append(detail,open,del);el.append(row)}}
$('save').onclick=()=>{const t=$('source').value.trim();if(!t){state('محفوظ کرنے کے لیے عبارت نہیں۔',true);return}try{let list=getHistory();list.unshift({id:Date.now(),date:new Date().toISOString(),text:t,category:'عام عبارت'});localStorage.setItem('studio.history',JSON.stringify(list));renderHistory();state('عبارت اسی براؤزر میں محفوظ ہو گئی۔')}catch{state('مقامی اسٹوریج میں جگہ کم ہے۔',true)}};
$('download').onclick=()=>{const t=$('source').value.trim();if(!t)return;const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/plain;charset=utf-8'}));a.download='smart-audio-text.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
$('theme').onclick=()=>{document.body.classList.toggle('dark');try{localStorage.setItem('studio.dark',document.body.classList.contains('dark'))}catch{}};try{if(localStorage.getItem('studio.dark')==='true')document.body.classList.add('dark')}catch{}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e;$('install').hidden=false});$('install').onclick=()=>{if(installEvent){installEvent.prompt();$('install').hidden=true;installEvent=null}};
if('serviceWorker'in navigator){navigator.serviceWorker.register('./sw.js').catch(()=>{});navigator.serviceWorker.addEventListener('message',e=>{if(e.data?.type==='shared')imported(e.data.text)});function requestShared(){if(new URLSearchParams(location.search).has('shared'))navigator.serviceWorker.controller?.postMessage({type:'getShared'})}navigator.serviceWorker.ready.then(requestShared).catch(()=>{});navigator.serviceWorker.addEventListener('controllerchange',requestShared)}
try{$('source').value=localStorage.getItem('studio.draft')||''}catch{}renderHistory();update();scanOutline();resetCaption();readClipboard(true);document.addEventListener('studio-language',()=>{navStatus();voiceList();updateStats();renderHistory();controls();state(lastStatus,lastError);if(playing){$('part').textContent=pieceLabel();setCaptionMode(captionState)}else if(captionState==='ready'){resetCaption();$('part').textContent=''}else if(captionState==='complete'){$('part').textContent=StudioUI.lang()==='en'?'Reached end of text':'عبارت کے آخری پیراگراف تک پہنچ گئے۔';setCaptionMode('complete')}});
