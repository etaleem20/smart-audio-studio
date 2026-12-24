(function(){
 const $=id=>document.getElementById(id),tr=StudioUI.tr,T=StudioText;
 let neural=false,worker=null,parts=[],bytes=0,result=null,objectURL=null,lastMessage='',lastArgs=[],timeout=null;
 function msg(key,...args){lastMessage=key;lastArgs=args;$('wavStatus').textContent=[tr(key),...args].join(' ')}
 function resetTimer(){clearTimeout(timeout);timeout=setTimeout(()=>failed('آڈیو بنانے میں رکاوٹ آئی۔ دوبارہ کوشش کریں۔'),neural?180000:60000)}
 function cleanup(){clearTimeout(timeout);if(worker){worker.terminate();worker=null}$('wavStart').disabled=false;$('wavCancel').hidden=true;parts=[];bytes=0}
 function failed(key){cleanup();msg(key)}
 function disposeResult(){if(objectURL)URL.revokeObjectURL(objectURL);objectURL=null;result=null;$('wavDownload').hidden=true;$('wavPreview').hidden=true;$('wavPreview').removeAttribute('src');$('wavPreview').load()}
 function stagedText(text,mode){return T.plan(text,mode,300)}
 window.StudioPlan=stagedText;
 $('wavStart').onclick=()=>{
  if(worker)return;
  const text=$('normalized').value.trim();if(!text){msg('پہلے عبارت درج کریں۔');return}
  if(!window.Worker||!window.WebAssembly){msg('اس براؤزر میں آڈیو فائل نہیں بن سکتی۔');return}
  const plan=typeof reportPlan==='function'?reportPlan(text,$('lang').value,300):stagedText(text,$('lang').value);
  if(!plan.length){msg('پہلے عبارت درج کریں۔');return}
  if(plan.length>1600){msg('یہ رپورٹ بہت لمبی ہے؛ اسے دو حصوں میں محفوظ کریں۔');return}
  const urduVoice=$('voiceUr').value;neural=urduVoice.startsWith('ur_PK-')||plan.some(p=>p.lang==='en');
  disposeResult();$('wavProgress').value=0;$('wavStart').disabled=true;$('wavCancel').hidden=false;parts=[];bytes=0;
  msg('آڈیو انجن تیار ہو رہا ہے۔');
  try{worker=new Worker('./export-worker.js?v=23');resetTimer();
   const instance=worker;
   instance.onmessage=({data:d})=>{
    if(worker!==instance)return;resetTimer();
    if(d.type==='loading'){msg('وائس ماڈل لوڈ ہو رہا ہے۔',d.lang==='ur'?tr('اردو'):tr('انگریزی'))}
    else if(d.type==='model-progress'){msg('وائس ماڈل لوڈ ہو رہا ہے۔',d.lang==='ur'?tr('اردو'):tr('انگریزی'),d.percent+'%')}
    else if(d.type==='part'){msg('آڈیو بن رہی ہے۔',(d.index+1)+' / '+d.total)}
    else if(d.type==='audio'){parts.push(d.audio,d.silence);bytes+=d.audio.byteLength+d.silence.byteLength;$('wavProgress').value=d.index/d.total*100}
    else if(d.type==='done'){
     if(!bytes||bytes!==d.totalBytes){failed('آڈیو مکمل نہیں ہو سکی۔');return}
     try{result=new Blob([StudioWav.header(bytes),...parts],{type:'audio/wav'});objectURL=URL.createObjectURL(result);$('wavPreview').src=objectURL;$('wavPreview').hidden=false;$('wavDownload').hidden=false;msg('آڈیو تیار ہے۔',(result.size/1048576).toFixed(1)+' MB');$('wavProgress').value=100;cleanup()}catch{failed('آڈیو مکمل نہیں ہو سکی۔')}
    }else if(d.type==='error'){console.warn('Audio export:',d.reason);failed('آڈیو نہیں بن سکی۔ انٹرنیٹ اور براؤزر کی مطابقت چیک کریں۔')}
   };
   instance.onerror=e=>{e.preventDefault();if(worker===instance)failed('آڈیو نہیں بن سکی۔ انٹرنیٹ اور براؤزر کی مطابقت چیک کریں۔')};
   instance.postMessage({type:'generate',parts:plan,speed:Number($('rate').value),urduVoice,englishVoice:$('voiceEn').value});
  }catch{failed('آڈیو نہیں بن سکی۔ انٹرنیٹ اور براؤزر کی مطابقت چیک کریں۔')}
 };
 $('wavCancel').onclick=()=>{cleanup();$('wavProgress').value=0;msg('آڈیو بنانا بند کر دیا۔')};
 $('wavDownload').onclick=()=>{if(!objectURL)return;const a=document.createElement('a');a.href=objectURL;a.download='Smart-Audio-'+new Date().toISOString().slice(0,19).replace(/[:T]/g,'-')+'.wav';a.click()};
 document.addEventListener('studio-language',()=>{if(lastMessage)msg(lastMessage,...lastArgs)});
 window.addEventListener('pagehide',()=>{cleanup();disposeResult()});
})();
