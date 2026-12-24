const $=id=>document.getElementById(id), T=StudioText, tr=StudioUI.tr; let voices=[], queue=[], current=0, token=0, playing=false, paused=false, lastClipboard='', installEvent, activeUtterance=null, watchdog=null, draftTimer=null, clipboardBusy=false, retryAt=0, retryText='',localPlaying=false,paragraphDone=0,paragraphTotal=0,activePlan=[],localResume=null,seekSession=null,seekDragging=false;
let readingDoc='';const reading=StudioReading.create({getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)});
const synth=window.speechSynthesis, settings=['lang','voiceUr','voiceEn','rate','pitch'];
let lastStatus='',lastError=false;function state(m,error=false){lastStatus=m;lastError=error;$('status').textContent=tr(m);$('status').hidden=!m;$('status').classList.toggle('error',error)}
function pref(){try{saved=Object.fromEntries(settings.map(k=>[k,$(k).value]));localStorage.setItem('studio.settings',JSON.stringify(saved))}catch{}}
let saved={};try{saved=JSON.parse(localStorage.getItem('studio.settings')||'{}')||{};if(typeof saved!=='object')saved={}}catch{}
for(const k of settings){if(saved[k]!==undefined&& !k.startsWith('voice')){if($(k).type==='checkbox')$(k).checked=saved[k];else $(k).value=saved[k]}}
const enVoices=[
 ['en_IN-spicor-medium','Spicor — Indian English • Female','Spicor — انڈین انگلش • خاتون'],
 ['en_GB-northern_english_male-medium','Northern English — UK • Male','Northern English — برطانوی • مرد'],
 ['en_US-joe-medium','Joe — US • Male','Joe — امریکی • مرد'],
 ['en_US-mike-medium','Mike — US • Male','Mike — امریکی • مرد'],
 ['en_GB-cori-medium','Cori — UK • Female','Cori — برطانوی • خاتون']
];
function voiceList(){
 try{voices=synth?.getVoices()||[]}catch{voices=[]}
 for(const [key,lang] of [['voiceUr','ur'],['voiceEn','en']]){
  const el=$(key),prev=el.options.length?el.value:saved[key];el.replaceChildren();
  if(lang==='en'){for(const [id,en,ur] of enVoices)el.add(new Option(StudioUI.lang()==='en'?en:ur,id));el.value=enVoices.some(v=>v[0]===prev)?prev:enVoices[0][0];continue}
  const options=voices.filter(v=>v.lang.toLowerCase().startsWith(lang));
  if(options.length)el.add(new Option(tr('خودکار انتخاب'),''));
  el.add(new Option(tr(lang==='ur'?'اسٹوڈیو اردو آواز':'اسٹوڈیو انگریزی آواز'),'studio-local'));
  if(lang==='ur'){
   el.add(new Option(StudioUI.lang()==='en'?'Aegis — Female (Neural Urdu)':'Aegis — زنانہ (پاکستانی اردو)','ur_PK-aegis_female-medium'));
   el.add(new Option(StudioUI.lang()==='en'?'Fasih V2 — Male (Neural Urdu)':'Fasih V2 — مردانہ (پاکستانی اردو)','ur_PK-fasih-medium'));
  }
  for(const v of options){const name=v.name.toLowerCase();const female=/\b(female|woman|zira|heera|sara|samantha|victoria|zira)\b/i.test(name);const male=/\b(male|man|david|mark|daniel|alex)\b/i.test(name);const gender=female?' • '+(StudioUI.lang()==='en'?'Female (name-based)':'خاتون (نام کی بنیاد پر)'):male?' • '+(StudioUI.lang()==='en'?'Male (name-based)':'مرد (نام کی بنیاد پر)'):'';el.add(new Option(v.name+' ('+v.lang+')'+gender+(v.localService?' • '+tr('مقامی'):''),v.voiceURI));}
  if(options.length&&prev==='studio-local'&&saved[key]===undefined)el.value='';else if([...el.options].some(o=>o.value===prev))el.value=prev;else el.value=options.length?'':'studio-local';
 }
}
voiceList();synth?.addEventListener?.('voiceschanged',voiceList);
function paragraphLabel(done,total){return StudioUI.lang()==='en'?done+' / '+total+' paragraphs read':total+' میں سے '+done+' پیراگراف مکمل'}
function durationText(words){const d=T.estimateDuration(words,$('rate').value),en=StudioUI.lang()==='en';return d.hours?(en?d.hours+' h '+d.remainder+' min ('+d.minutes+' min)':d.hours+' گھنٹے '+d.remainder+' منٹ ('+d.minutes+' منٹ)'):(en?d.minutes+' min':d.minutes+' منٹ')}
function updateStats(){const t=$('source').value,n=t.trim()?t.trim().split(/\s+/).length:0,p=T.paragraphs(t).length;$('count').textContent=StudioUI.lang()==='en'?n+' words · '+p+' paragraphs':n+' الفاظ · '+p+' پیراگراف';$('estimate').textContent=(StudioUI.lang()==='en'?'Estimated duration: ':'تقریبی دورانیہ: ')+durationText(n)}
let manualPronunciation=false;
function update(){manualPronunciation=false;const t=$('source').value;updateStats();$('normalized').value=T.normalize(t,{clean:true,numbers:true,lang:$('lang').value})}
function reportPlan(text,mode,limit){const original=$('source').value;const norm=T.normalize(original,{clean:true,numbers:true,lang:mode});const plan=T.plan(norm.trim()===text.trim()?original:text,mode,limit);if(!$('voiceUr').value.startsWith('ur_PK-'))return plan;
 // One complete sentence per neural Urdu segment; preserve paragraph completion on the last sentence.
 return plan.flatMap(p=>{if(p.lang!=='ur'||p.caption)return [p];const ss=T.sentences(p.text);return ss.map((s,i)=>({...p,text:s.text,completed:i===ss.length-1?p.completed:p.paragraph-1}))});
}
function persistDraft(){try{localStorage.setItem('studio.draft',$('source').value)}catch{}}
function saveDraftSoon(){clearTimeout(draftTimer);draftTimer=setTimeout(persistDraft,250)}

let outlineSections=[],selectedOutline=-1;
function scanOutline(){
 const source=$('source').value.replace(/\r\n?/g,'\n'),lines=source.split('\n'),sections=[];readingDoc=source.trim()?StudioReading.fingerprint($('source').value):'';
 let offset=0;
 for(let i=0;i<lines.length;i++){
  const raw=lines[i],trim=raw.trim(),plain=trim.replace(/^#{1,6}\s*/,'').replace(/^\*{1,2}|\*{1,2}$/g,'').trim();
  if(plain&&T.headingAt(lines,i)){
   sections.push({title:plain,start:offset,lang:T.language(plain)});
  }
  offset+=raw.length+1;
 }
 outlineSections=sections.map((s,i)=>({...s,end:i+1<sections.length?sections[i+1].start:source.length}));
 selectedOutline=-1;
 const select=$('category');select.replaceChildren();select.add(new Option(tr('مکمل عبارت سنیں'),'all'));
 sections.forEach((s,i)=>select.add(new Option((i+1)+'. '+s.title,String(i))));
 select.value='all';updateSectionStats();
 const el=$('outlineList');el.replaceChildren();
 $('outlineHint').textContent=sections.length?(StudioUI.lang()==='en'?sections.length+' headings found. Choose a heading to listen to its section.':sections.length+' عنوانات ملے۔ منتخب عنوان سے اسی حصے کی آواز سنیں۔'):tr('کوئی واضح عنوان نہیں ملا؛ پوری عبارت سن سکتے ہیں۔');
 sections.forEach((s,i)=>{
  const btn=document.createElement('button');btn.type='button';btn.dir=s.lang==='ur'?'rtl':'ltr';
  btn.textContent=(i+1)+'. '+s.title;btn.onclick=()=>{
   selectedOutline=i;$('category').value=String(i);updateSectionStats();
   for(const x of el.children)x.classList.remove('selected');
   btn.classList.add('selected');
   state((StudioUI.lang()==='en'?'Selected section: ':'منتخب حصہ: ')+s.title);
  };el.append(btn);
 });refreshReading();
}
function updateSectionStats(){
 const part=outlineSelectedText();
 const text=part||$('source').value;
 const words=text.trim()?text.trim().split(/\s+/).length:0;
 const paras=T.paragraphs(text).length;
 const label=part?tr('منتخب عنوان'):tr('مکمل عبارت');
 $('sectionStats').textContent=StudioUI.lang()==='en'?label+' · '+words+' words · '+paras+' paragraphs · '+durationText(words):label+' · '+words+' الفاظ · '+paras+' پیراگراف · '+durationText(words);
}
function outlineSelectedText(){
 const chosen=$('category').value;
 const idx=chosen==='all'?-1:Number(chosen);
 if(idx<0||!outlineSections[idx])return null;
 const s=outlineSections[idx];
 return $('source').value.slice(s.start,s.end).trim();
}

function imported(t){stop(false);clearSeek();localResume=null;$('source').value=String(t);update();scanOutline();persistDraft();retryAt=0;retryText='';state('عبارت وصول ہو گئی۔')}
$('source').addEventListener('input',()=>{if(playing)stop(false);clearSeek();retryAt=0;retryText='';localResume=null;update();scanOutline();saveDraftSoon();state('')});
$('normalized').addEventListener('input',()=>{manualPronunciation=true;if(playing)stop(false);clearSeek();retryAt=0;retryText='';localResume=null});
for(const k of settings)$(k).addEventListener('change',()=>{pref();if((k==='voiceUr'||k==='voiceEn')&&playing){if(seekSession?.local)localResume={text:seekSession.text,mode:seekSession.mode,index:seekSession.index};stop(false);}if(k==='lang'){if(playing)stop(false);clearSeek();localResume=null;retryAt=0;retryText='';update()}});
window.addEventListener('pagehide',persistDraft);
function sliders(){$('rateText').textContent=Number($('rate').value).toFixed(2)+'×';$('pitchText').textContent=Number($('pitch').value).toFixed(1)}sliders();$('rate').oninput=()=>{sliders();updateStats();updateSectionStats()};$('pitch').oninput=sliders;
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
let fileAbort=null;
$('upload').onclick=()=>$('file').click();
$('cancelImport').onclick=()=>{fileAbort?.abort();$('cancelImport').disabled=true};
$('file').onchange=async()=>{
 const f=$('file').files[0];if(!f)return;
 const en=StudioUI.lang()==='en',upload=$('upload');upload.disabled=true;
 const controller=new AbortController();fileAbort=controller;const cancel=$('cancelImport');cancel.hidden=false;cancel.disabled=false;
 const msg=(ur,enText)=>state(en?enText:ur);
 msg('فائل سے متن نکالا جا رہا ہے…','Extracting document text…');
 try{
  const result=await window.StudioImport.read(f,p=>{
   if(p.stage==='ocr'||p.stage==='ocr-loading'){
    const label=p.stage==='ocr'?'OCR':'OCR engine';const ur=p.stage==='ocr'?'تصویر سے متن':'OCR انجن تیار ہو رہا ہے';
    msg(ur+' · '+p.page+' / '+p.total+' · '+p.percent+'%',label+' · '+p.page+' / '+p.total+' · '+p.percent+'%');
   }else msg('پی ڈی ایف کے صفحات: '+p.done+' / '+p.total,'PDF pages: '+p.done+' / '+p.total);
  },{ocrLang:$('ocrLang').value,forceOCR:$('forceOCR').checked,signal:controller.signal});
  imported(result.text);
  const pages=result.pages?(en?' · '+result.pages+' pages':' · '+result.pages+' صفحات'):'';
  const skipped=result.emptyPages?.length||0;
  const ocr=result.ocrPages?(en?' · OCR: '+result.ocrPages+' page(s) · confidence '+result.confidence+'%':' · OCR: '+result.ocrPages+' صفحات · اعتماد '+result.confidence+'%'):'';
  const warning=result.ocrPages?(en?' · Review OCR text before listening.':' · سننے سے پہلے OCR متن کی جانچ کریں۔'):'';
  state((en?'Imported: ':'فائل درآمد ہو گئی: ')+f.name+pages+ocr+(skipped?(en?' · '+skipped+' page(s) had no readable text.':' · '+skipped+' صفحات سے متن نہیں ملا۔'):'')+warning);
 }catch(e){
  const errors={
   'cancelled':['فائل کی درآمد روک دی گئی؛ پچھلا متن برقرار ہے۔','Import cancelled; previous text is unchanged.'],
   'ocr-engine':['OCR انجن لوڈ نہیں ہوا؛ انٹرنیٹ چیک کریں۔','OCR engine could not load; check internet and retry.'],
   'ocr-timeout':['OCR میں بہت دیر ہوئی؛ تصویر کا سائز کم کریں یا چھوٹی PDF آزمائیں۔','OCR timed out; try a smaller image or PDF.'],
   'ocr-empty':['تصویر یا اسکین میں پڑھنے کے قابل متن نہیں ملا؛ صاف تصویر یا درست زبان آزمائیں۔','No readable OCR text found. Try a clearer scan or a different OCR language.'],
   'old-word':['یہ پرانی Word فائل قابلِ مطالعہ نہیں؛ Word 97–2003 کی غیر محفوظ فائل یا DOCX آزمائیں۔','This legacy file is unreadable; try an unlocked Word 97–2003 DOC or DOCX.'],
   'word-password':['Word فائل پاس ورڈ سے محفوظ ہے۔','The Word file is password-protected.'],
   'scan':['اس PDF میں قابلِ انتخاب متن نہیں ملا؛ یہ اسکین یا تصویر ہو سکتی ہے۔ OCR درکار ہے۔','No selectable text was found in this PDF. A scanned/image PDF needs OCR.'],
   'password':['PDF پاس ورڈ سے محفوظ ہے؛ پہلے پاس ورڈ والی حفاظت ختم کریں۔','This PDF is password-protected. Please open an unlocked copy.'],
   'too-large':['فائل 50 MB سے بڑی ہے؛ اسے حصوں میں تقسیم کریں۔','File exceeds 50 MB; split it into smaller files.'],
   'too-long':['متن بہت طویل ہے؛ فائل کو حصوں میں تقسیم کریں۔','Document text is too long; split it into smaller files.'],
   'too-many-pages':['PDF میں 1,000 سے زیادہ صفحات ہیں؛ اسے حصوں میں تقسیم کریں۔','PDF exceeds 1,000 pages; split it into smaller files.'],
   'empty':['فائل میں پڑھنے کے لیے متن نہیں ملا۔','No readable text found in the file.'],
   'unsupported':['یہ فائل معاون نہیں ہے۔','Unsupported file type.'],
   'engine':['فائل ریڈر لوڈ نہیں ہوا؛ انٹرنیٹ چیک کرکے دوبارہ آزمائیں۔','Document reader could not load. Check internet and retry.']
  };
  const m=errors[e?.code]||['فائل نہیں پڑھی جا سکی؛ فائل فارمیٹ یا خرابی چیک کریں۔','Could not read the file; check its format or integrity.'];state(en?m[1]:m[0],true);console.warn('Document import:',e?.message||e);
 }finally{upload.disabled=false;cancel.hidden=true;fileAbort=null;$('file').value=''}
};
$('clear').onclick=()=>{clearSeek();localResume=null;stop(false);$('source').value='';update();scanOutline();persistDraft();state('');retryAt=0;retryText=''};$('refresh').onclick=()=>{if(playing)stop(false);clearSeek();localResume=null;update();retryAt=0;retryText=''};
function decideVoice(lang){const chosen=$(lang==='ur'?'voiceUr':'voiceEn').value;if(lang==='en'||chosen==='studio-local'||chosen.startsWith('ur_PK-'))return null;const explicit=voices.find(v=>v.voiceURI===chosen);if(explicit)return explicit;if(lang==='en'){const candidates=voices.filter(v=>v.lang.toLowerCase().startsWith('en'));return candidates.find(v=>v.localService&&v.default)||candidates.find(v=>v.localService&&/^en-(GB|US)/i.test(v.lang))||candidates.find(v=>v.localService)||candidates[0]}return voices.find(v=>v.lang.toLowerCase().startsWith(lang+'-pk'))||voices.find(v=>v.lang.toLowerCase().startsWith(lang))}
function clearSeek(){seekSession=null;seekDragging=false;refreshSeek();refreshReading()}
function seekState(text,mode,index,parts,local){return {text,mode,index,parts,total:parts.length,local,paragraphs:[...new Set(parts.map(p=>p.paragraph))],pendingParagraph:null,readingContext:readingContext(text,mode)}}
function refreshSeek(){const s=seekSession,range=$('seek');range.disabled=!s;range.max=Math.max(0,(s?.paragraphs.length||1)-1);const en=StudioUI.lang()==='en';range.setAttribute('aria-label',en?'Choose paragraph':'پیراگراف منتخب کریں');range.title=en?'Choose a paragraph, then press Listen.':'پیراگراف منتخب کریں، پھر سنیں دبائیں۔';
 const active=s?.pendingParagraph??s?.parts[s.index]?.paragraph;const position=s?Math.max(0,s.paragraphs.indexOf(active)):0;if(!seekDragging)range.value=position;
 const p=s?.paragraphs[Number(range.value)];$('seekPosition').textContent=s?(en?'Paragraph ':'پیراگراف ')+p+' / '+s.parts.at(-1).paragraphTotal+(s.pendingParagraph!==null?(en?' · Press Listen':' · سنیں دبائیں'):''):'';
 $('seekPrev').disabled=!s||s.index===0;$('seekNext').disabled=!s||s.index>=s.total-1;$('seekRepeat').disabled=!s;}
function seekAt(index){const s=seekSession;if(!s)return;seekDragging=false;index=Math.max(0,Math.min(s.total-1,index));play(s.text,index)}
function selectParagraph(){const s=seekSession;if(!s)return;const target=s.paragraphs[Number($('seek').value)];seekDragging=false;if(target===undefined){refreshSeek();return}
 // A slider gesture selects a paragraph only; stop current playback after release, never auto-start.
 s.pendingParagraph=target;s.index=s.parts.findIndex(p=>p.paragraph===target);if(playing||paused)stop(false);localResume=null;retryText='';retryAt=0;controls();state('');
}
$('seek').addEventListener('input',()=>{seekDragging=true;refreshSeek()});$('seek').addEventListener('change',selectParagraph);$('seek').addEventListener('blur',()=>{if(seekDragging){seekDragging=false;refreshSeek()}});$('seekPrev').onclick=()=>seekAt(seekSession.index-1);$('seekRepeat').onclick=()=>seekAt(seekSession.index);$('seekNext').onclick=()=>seekAt(seekSession.index+1);

function readingContext(text,mode){
 if(!readingDoc)return null;const source=$('source').value,opts={clean:true,numbers:true,lang:mode};
 if(T.normalize(source,opts).trim()===text.trim())return {key:readingDoc,scope:'all'};
 const scope=$('category').value,part=outlineSelectedText();if(scope!=='all'&&part&&T.normalize(part,opts).trim()===text.trim())return {key:readingDoc,scope};
 return null; // Temporary preview and manually edited speech text cannot overwrite document progress.
}
function readingPosition(complete=false){const s=seekSession,c=s?.readingContext;if(!c||c.key!==readingDoc)return null;const paragraph=s.pendingParagraph??s.parts[s.index]?.paragraph;if(!paragraph)return null;return {key:c.key,scope:c.scope,paragraph,complete}}
function readingLabel(p){const en=StudioUI.lang()==='en';const title=p.scope==='all'?(en?'Full text':'مکمل عبارت'):(outlineSections[Number(p.scope)]?.title||(en?'Section':'عنوان'));return title+' · '+(en?'Paragraph ':'پیراگراف ')+p.paragraph}
function refreshReading(){
 const en=StudioUI.lang()==='en',d=readingDoc?reading.get(readingDoc):{last:null,marks:[]},list=$('bookmarkList'),previous=list.value;
 $('bookmarkAdd').disabled=!readingPosition();$('readingResume').disabled=!d.last||!!d.last.complete;list.setAttribute('aria-label',en?'Saved bookmarks':'محفوظ بُک مارکس');
 list.replaceChildren(new Option(en?'Saved bookmarks':'محفوظ بُک مارکس',''));for(const m of d.marks)list.add(new Option(readingLabel(m),m.id));
 if(d.marks.some(m=>m.id===previous))list.value=previous;list.disabled=!d.marks.length;$('bookmarkOpen').disabled=!list.value;$('bookmarkRemove').disabled=!list.value;
 $('readingInfo').textContent=d.last?(en?'Last heard: ':'آخری مقام: ')+readingLabel(d.last)+(d.last.complete?(en?' · Completed':' · مکمل'):''):'';
}
function rememberReading(complete=false){const p=readingPosition(complete);if(!p||seekSession.pendingParagraph!==null)return;const old=reading.get(p.key).last;if(old?.paragraph===p.paragraph&&old.scope===p.scope&&!!old.complete===complete)return;reading.last(p.key,{scope:p.scope,paragraph:p.paragraph,complete});refreshReading()}
function openReading(p){
 if(!p||!readingDoc)return;const mode=$('lang').value;const s=p.scope==='all'?null:outlineSections[Number(p.scope)];
 if(p.scope!=='all'&&!s)return;
 if(playing||paused)stop(false);clearSeek();localResume=null;retryAt=0;retryText='';
 $('category').value=p.scope;selectedOutline=p.scope==='all'?-1:Number(p.scope);updateSectionStats();[...$('outlineList').children].forEach((b,i)=>b.classList.toggle('selected',i===selectedOutline));
 manualPronunciation=false;const raw=s?$('source').value.slice(s.start,s.end).trim():$('source').value;const t=T.normalize(raw,{clean:true,numbers:true,lang:mode});$('normalized').value=t;play(t,null,p.paragraph);
}
$('bookmarkAdd').onclick=()=>{const p=readingPosition();if(!p)return;const ok=reading.add(p.key,{scope:p.scope,paragraph:p.paragraph});refreshReading();state(ok?(StudioUI.lang()==='en'?'Bookmark saved.':'بُک مارک محفوظ ہو گیا۔'):(StudioUI.lang()==='en'?'Could not save bookmark.':'بُک مارک محفوظ نہیں ہو سکا۔'),!ok)};
$('readingResume').onclick=()=>{const p=reading.get(readingDoc).last;if(p&&!p.complete)openReading(p)};
$('bookmarkList').onchange=()=>{const chosen=!!$('bookmarkList').value;$('bookmarkOpen').disabled=!chosen;$('bookmarkRemove').disabled=!chosen};
$('bookmarkOpen').onclick=()=>openReading(reading.get(readingDoc).marks.find(m=>m.id===$('bookmarkList').value));
$('bookmarkRemove').onclick=()=>{const id=$('bookmarkList').value;if(!id)return;if(reading.remove(readingDoc,id))refreshReading();else state(StudioUI.lang()==='en'?'Could not remove bookmark.':'بُک مارک حذف نہیں ہو سکا۔',true)};

function controls(){refreshSeek();refreshReading();$('play').disabled=playing&&!paused;$('pause').disabled=!playing;$('stop').disabled=!playing;$('pause').textContent=tr(paused?'جاری رکھیں':'وقفہ')}
const live=$('liveCaption');let captionState='ready',captionWords=[];
function setCaptionMode(m){captionState=m;$('captionMode').textContent=tr(({ready:'تیار',line:'حصہ وار کیپشن',word:'لفظ بہ لفظ',timed:'لفظی ہائی لائٹ',paused:'وقفہ جاری ہے',complete:'پڑھنا مکمل'})[m])}
function resetCaption(){live.className='';live.removeAttribute('lang');live.textContent=tr('عبارت چلنے پر یہاں نظر آئے گی۔');captionWords=[];setCaptionMode('ready')}
function showCaption(text){
 live.className='is-current';live.lang=T.language(text);live.replaceChildren();
 live.dataset.activeSentence='';
 captionWords=[];
 const segments=T.sentences(text);
 if(!segments.length){live.textContent=text;setCaptionMode('line');return}
 if(segments.length===1)live.classList.add('single-sentence');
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
function pieceLabel(){return paragraphLabel(paragraphDone,paragraphTotal)}

function clearWatch(){clearTimeout(watchdog);watchdog=null}
function stop(show=true){$('engineStats').textContent='';token++;clearWatch();window.StudioLocal?.stop();localPlaying=false;paragraphDone=0;paragraphTotal=0;activePlan=[];try{synth?.cancel()}catch{}activeUtterance=null;playing=false;paused=false;controls();$('progress').value=0;$('part').textContent='';resetCaption();if(show){retryAt=0;retryText='';localResume=null;state('پڑھنا بند کر دیا۔')}}
function resumePlayback(){if(!paused)return;if(localPlaying){window.StudioLocal.resume();paused=false;controls();setCaptionMode(live.classList.contains('word-mode')?'timed':'line');return}try{synth.resume();paused=false;controls();setCaptionMode(live.classList.contains('word-mode')?'word':'line');armWatch(token)}catch{fail(token,'آواز رک گئی۔ دوبارہ سنیں دبائیں۔')}}
function fail(id,msg){if(id!==token)return;retryAt=current;clearWatch();token++;try{synth?.cancel()}catch{}activeUtterance=null;playing=false;paused=false;controls();state(msg,true)}
function armWatch(id){clearWatch();if(paused||!playing)return;
 // Timeout is intentionally much longer than a short utterance at the slowest rate.
 const ms=Math.max(45000, (queue[current]?.length||0)*300/Math.max(.65,Number($('rate').value)));
 watchdog=setTimeout(()=>fail(id,'آواز رک گئی۔ دوبارہ سنیں دبائیں۔'),ms)
}
function play(overrideText=null,seekIndex=null,targetParagraph=null){
 if(paused&&seekIndex===null&&targetParagraph===null){resumePlayback();return}
 const t=(overrideText??$('normalized').value).trim();if(!t){state('پہلے عبارت درج کریں۔',true);return}
 const mode=$('lang').value,plan=reportPlan(t,mode,520),chunks=plan.map(p=>p.text);if(!chunks.length){state('پہلے عبارت درج کریں۔',true);return}
 voiceList();const langFor=(x,i)=>plan[i].lang;
 const selected=new Map([...new Set(chunks.map(langFor))].map(l=>[l,decideVoice(l)]));
 const missing=[...selected].filter(([,v])=>!v).map(([l])=>l);
 if(missing.length||!synth||typeof SpeechSynthesisUtterance!=='function'){
  playLocal(t,mode,seekIndex,targetParagraph);return
 }
 const start=targetParagraph!==null?Math.max(0,plan.findIndex(p=>p.paragraph===targetParagraph)):seekIndex===null?(retryText===t?Math.min(retryAt,chunks.length-1):0):Math.min(seekIndex,chunks.length-1);
 stop(false);seekSession=seekState(t,mode,start,plan,false);queue=chunks;activePlan=plan;paragraphTotal=plan.at(-1)?.paragraphTotal||0;paragraphDone=Math.max(0,(plan[start]?.paragraph||1)-1);retryText=t;retryAt=start;current=start;
 const id=++token;playing=true;controls();state('');
 function next(){
 if(id!==token)return;clearWatch();
 if(current>=queue.length){rememberReading(true);activeUtterance=null;playing=false;paused=false;retryAt=0;retryText='';controls();$('progress').value=100;$('part').textContent=tr('مکمل عبارت پڑھ لی گئی۔');setCaptionMode('complete');$('part').textContent=paragraphLabel(paragraphTotal,paragraphTotal);state('');return}
 try{
  const lang=langFor(queue[current],current),v=selected.get(lang),u=new SpeechSynthesisUtterance(lang==='ur'?StudioUrduPhones.speechText(queue[current]):queue[current]);activeUtterance=u;u.voice=v;u.lang=v.lang;u.rate=Number($('rate').value);u.pitch=Number($('pitch').value);
  seekSession.index=current;refreshSeek();$('progress').value=paragraphDone/Math.max(1,paragraphTotal)*100;$('part').textContent=pieceLabel();showCaption(queue[current]);
  u.onstart=()=>{if(id===token){rememberReading();armWatch(id)}};
  u.onboundary=e=>{if(id===token){if(e.name!=='sentence')highlightBoundary(e.charIndex);armWatch(id)}};
  u.onend=()=>{if(id===token&&activeUtterance===u){activeUtterance=null;clearWatch();paragraphDone=Math.max(paragraphDone,activePlan[current]?.completed||0);current++;retryAt=current;next()}};
  u.onerror=e=>{if(id===token)fail(id,(StudioUI.lang()==='en'?'Speech error: ':'آواز کی خرابی: ')+e.error)};
  armWatch(id);synth.speak(u)
 }catch{fail(id,'آواز رک گئی۔ دوبارہ سنیں دبائیں۔')}
 }
 next()
}
// Shorter English generation units improve time-to-first-audio while retaining complete sentences.
function englishBufferPlan(plan){
 if(!plan.every(p=>p.lang==='en'))return plan;
 let first=true;
 return plan.flatMap(p=>{
  const sentences=T.sentences(p.text);if(!sentences.length)return [p];
  const groups=[];let group=[],len=0;
  const flush=()=>{if(group.length)groups.push(group.join(' '));group=[];len=0};
  for(const s of sentences){
   if(group.length&&(group.length>=2||len+s.text.length>260))flush();
   group.push(s.text);len+=s.text.length+1;
   if(first){flush();first=false}
  }flush();
  return groups.map((text,i)=>({...p,text,completed:i===groups.length-1?p.completed:p.paragraph-1}));
 });
}
function playLocal(text,mode,seekIndex=null,targetParagraph=null){
 if(!window.StudioLocal||!window.StudioPlan){state('آواز کا انجن دستیاب نہیں۔',true);return}
 const urduVoice=$('voiceUr').value,englishVoice=$('voiceEn').value,neural=urduVoice.startsWith('ur_PK-');const full=englishBufferPlan(reportPlan(text,mode,520));if(!full.length)return;const start=targetParagraph!==null?Math.max(0,full.findIndex(p=>p.paragraph===targetParagraph)):seekIndex!==null?Math.max(0,Math.min(seekIndex,full.length-1)):localResume?.text===text&&localResume?.mode===mode?Math.min(localResume.index,full.length-1):0;const plan=full.slice(start);
 const langs=[...new Set(plan.map(p=>p.lang))];let first=langs.filter(l=>{try{return localStorage.getItem(l==='en'?'studio.model.v20.'+englishVoice:'studio.model.v8.'+l)!=='yes'}catch{return true}});
 if(neural&&langs.includes('ur')){
  let seen=false;try{seen=localStorage.getItem('studio.model.v17.'+urduVoice)==='yes'}catch{}
  if(!seen&&!confirm(StudioUI.lang()==='en'?'First use of this neural voice downloads about 64 MB plus the engine. Continue?':'اس نئی آواز کی پہلی مرتبہ تقریباً 64 MB ماڈل اور انجن ڈاؤن لوڈ ہوگا۔ جاری رکھیں؟'))return;
 }
 if(first.filter(l=>l!=='ur'||!neural).length){
  first=first.filter(l=>l!=='ur'||!neural);
  const ur=first.includes('ur'),en=first.includes('en');
  const prompt=StudioUI.lang()==='en'?'First use downloads '+(ur?'Urdu (0.5 MB voice + pronunciation engine)':'')+(ur&&en?' + ':'')+(en?'English neural voice (~64 MB)':'')+' plus the engine. Wi-Fi recommended. Continue?':'پہلی بار '+(ur?'اردو (تقریباً 500 KB کا وائس ماڈل اور تلفظ کا انجن)':'')+(ur&&en?' اور ':'')+(en?'انگریزی نیورل آواز (تقریباً 64 MB)':'')+' کے ساتھ وائس انجن ڈاؤن لوڈ ہوگا۔ وائی فائی بہتر ہے۔ جاری رکھیں؟';
  if(!confirm(prompt))return
 }
 stop(false);seekSession=seekState(text,mode,start,full,true);const id=++token;playing=true;localPlaying=true;queue=plan.map(x=>x.text);activePlan=plan;current=0;paragraphTotal=full.at(-1).paragraphTotal;paragraphDone=Math.max(0,plan[0].paragraph-1);localResume={text,mode,index:start};controls();
 window.StudioLocal.start(plan,Number($('rate').value),{
  buffering:d=>{if(id!==token||paused)return;if(!d?.hasAudio){state('آڈیو تیار ہو رہی ہے۔');return}const en=StudioUI.lang()==='en';state(en?'Buffering audio: '+Math.round(d.seconds)+' s ready · '+d.remaining+' s to start':'آڈیو ذخیرہ: '+Math.round(d.seconds)+' سیکنڈ تیار · آغاز تک '+d.remaining+' سیکنڈ')},
  stage:d=>{if(id!==token||paused)return;if(d.type==='loading')state('وائس ماڈل لوڈ ہو رہا ہے۔');if(d.type==='model-progress')state((StudioUI.lang()==='en'?'Voice model: ':'وائس ماڈل: ')+(d.percent||0)+'%');if(d.type==='model-ready'){$('engineStats').textContent=(StudioUI.lang()==='en'?'Engine ready: ':'انجن تیار: ')+(d.ms/1000).toFixed(1)+'s';}if(d.type==='part'&&!live.classList.contains('is-current')&&!lastStatus.startsWith('Buffering')&&!lastStatus.startsWith('آڈیو ذخیرہ'))state('آڈیو تیار ہو رہی ہے۔')},
  metric:d=>{if(id!==token)return;if(d.cached){$('engineStats').textContent=StudioUI.lang()==='en'?'Reusing prepared audio':'پہلے سے تیار آڈیو';return}const speed=d.seconds/Math.max(.001,d.ms/1000);$('engineStats').textContent=(StudioUI.lang()==='en'?'Generation: ':'آڈیو بنانے کی رفتار: ')+speed.toFixed(2)+'× '+(StudioUI.lang()==='en'?'real time':'حقیقی وقت')+' · '+(d.ms/1000).toFixed(1)+'s / '+d.seconds.toFixed(1)+'s';},
  part:(text,index,total,meta)=>{if(id!==token)return;current=index-1;seekSession.index=start+current;refreshSeek();rememberReading();try{localStorage.setItem(meta.lang==='en'?'studio.model.v20.'+englishVoice:meta.lang==='ur'&&neural?'studio.model.v17.'+urduVoice:'studio.model.v8.'+meta.lang,'yes')}catch{}$('progress').value=paragraphDone/paragraphTotal*100;$('part').textContent=pieceLabel();if(!meta.caption||live.textContent!==meta.caption)showCaption(meta.caption||text);if(meta.caption)highlightBoundary(0,true);state('')},
  word:index=>{if(id===token&&!paused&&!activePlan[current]?.caption)highlightBoundary(index,true)},
  finished:(index,meta,next)=>{if(id!==token)return;localResume.index=start+index;paragraphDone=Math.max(paragraphDone,meta.completed||0);$('part').textContent=pieceLabel();$('progress').value=paragraphDone/paragraphTotal*100},
  complete:()=>{if(id!==token)return;rememberReading(true);playing=false;paused=false;localPlaying=false;localResume=null;paragraphDone=paragraphTotal;$('progress').value=100;$('part').textContent=pieceLabel();setCaptionMode('complete');state('');controls()},
  error:reason=>{if(id!==token)return;playing=false;paused=false;localPlaying=false;controls();state('آڈیو نہیں بن سکی۔ انٹرنیٹ اور براؤزر کی مطابقت چیک کریں۔',true);$('engineStats').textContent=reason||''}
 },urduVoice,englishVoice,{immediate:seekIndex!==null||targetParagraph!==null})
}
$('previewEnglish').onclick=()=>{stop(false);playLocal('Welcome to Smart Audio Studio. A good book is a quiet friend, opening a new window on the world. Take your time, enjoy the story, and listen to every word.','en')};
$('category').addEventListener('change',()=>{
 selectedOutline=$('category').value==='all'?-1:Number($('category').value);if(playing)stop(false);clearSeek();retryAt=0;retryText='';localResume=null;updateSectionStats();
 [...$('outlineList').children].forEach((b,i)=>b.classList.toggle('selected',i===selectedOutline));
});
$('listenCategory').onclick=()=>{
 clearSeek();localResume=null;const selected=outlineSelectedText();
 if(!selected){update();play();return}
 stop(false);
 manualPronunciation=false;$('normalized').value=T.normalize(selected,{clean:true,numbers:true,lang:$('lang').value});
 play();
};
$('play').onclick=()=>{if(seekSession?.pendingParagraph!==null&&seekSession?.pendingParagraph!==undefined){const s=seekSession;play(s.text,null,s.pendingParagraph);return}if(!playing&&!paused&&localResume&&seekSession?.local&&localResume.text===seekSession.text){playLocal(seekSession.text,seekSession.mode,seekSession.index);return}if(!playing&&!paused&&!manualPronunciation){update();}play()};$('pause').onclick=()=>{if(!playing)return;if(paused){resumePlayback();return}if(localPlaying){window.StudioLocal.pause();paused=true;controls();setCaptionMode('paused');return}try{synth.pause();paused=true;clearWatch();controls();setCaptionMode('paused')}catch{fail(token,'آواز رک گئی۔ دوبارہ سنیں دبائیں۔')}};$('stop').onclick=()=>stop();
function getHistory(){try{const list=JSON.parse(localStorage.getItem('studio.history')||'[]');return Array.isArray(list)?list.filter(x=>x&&typeof x.text==='string'):[]}catch{return[]}}
function renderHistory(){const list=getHistory(),el=$('history');el.replaceChildren();if(!list.length){const p=document.createElement('p');p.className='muted';p.textContent=tr('ابھی کوئی عبارت محفوظ نہیں۔');el.append(p)}for(const item of list){const row=document.createElement('div');row.className='history-item';const detail=document.createElement('div'),b=document.createElement('b'),small=document.createElement('small');b.textContent=tr(item.category);small.textContent=new Date(item.date).toLocaleString(StudioUI.lang()==='en'?'en-GB':'ur-PK');detail.append(b,small);const open=document.createElement('button');open.className='ghost';open.textContent=tr('کھولیں');open.onclick=()=>{imported(item.text)};const del=document.createElement('button');del.className='danger';del.textContent=tr('حذف');del.onclick=()=>{if(confirm(tr('یہ محفوظ عبارت حذف کریں؟'))){try{localStorage.setItem('studio.history',JSON.stringify(getHistory().filter(x=>x.id!==item.id)));renderHistory()}catch{state('متن محفوظ نہیں ہو سکا۔',true)}}};row.append(detail,open,del);el.append(row)}}
$('save').onclick=()=>{const t=$('source').value.trim();if(!t){state('محفوظ کرنے کے لیے عبارت نہیں۔',true);return}try{let list=getHistory();list.unshift({id:Date.now(),date:new Date().toISOString(),text:t,category:'عام عبارت'});localStorage.setItem('studio.history',JSON.stringify(list));renderHistory();state('عبارت اسی براؤزر میں محفوظ ہو گئی۔')}catch{state('مقامی اسٹوریج میں جگہ کم ہے۔',true)}};
$('download').onclick=()=>{const t=$('source').value.trim();if(!t)return;const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/plain;charset=utf-8'}));a.download='smart-audio-text.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
$('theme').onclick=()=>{document.body.classList.toggle('dark');try{localStorage.setItem('studio.dark',document.body.classList.contains('dark'))}catch{}};try{if(localStorage.getItem('studio.dark')==='true')document.body.classList.add('dark')}catch{}
$('guideButton').onclick=()=>{const d=$('guideDialog');if(d.showModal)d.showModal();else d.setAttribute('open','')};$('closeGuide').onclick=()=>{const d=$('guideDialog');if(d.close)d.close();else d.removeAttribute('open')};
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e;$('install').hidden=false});$('install').onclick=()=>{if(installEvent){installEvent.prompt();$('install').hidden=true;installEvent=null}};
if('serviceWorker'in navigator){navigator.serviceWorker.register('./sw.js').catch(()=>{});navigator.serviceWorker.addEventListener('message',e=>{if(e.data?.type==='shared')imported(e.data.text)});function requestShared(){if(new URLSearchParams(location.search).has('shared'))navigator.serviceWorker.controller?.postMessage({type:'getShared'})}navigator.serviceWorker.ready.then(requestShared).catch(()=>{});navigator.serviceWorker.addEventListener('controllerchange',requestShared)}
try{$('source').value=localStorage.getItem('studio.draft')||''}catch{}renderHistory();update();scanOutline();resetCaption();readClipboard(true);document.addEventListener('studio-language',()=>{voiceList();updateStats();const old=$('category').value;scanOutline();if([... $('category').options].some(o=>o.value===old)){$('category').value=old;selectedOutline=old==='all'?-1:Number(old);updateSectionStats();[...$('outlineList').children].forEach((b,i)=>b.classList.toggle('selected',i===selectedOutline))}renderHistory();controls();state(lastStatus,lastError);if(playing){$('part').textContent=pieceLabel();setCaptionMode(captionState)}else if(captionState==='ready'){resetCaption();$('part').textContent=''}else if(captionState==='complete'){$('part').textContent=paragraphLabel(paragraphTotal,paragraphTotal);setCaptionMode('complete')}});
