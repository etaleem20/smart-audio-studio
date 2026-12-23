/* V19 document import. Files are parsed on the device; only parser components are fetched. */
(function(){
 const MAX_BYTES=50*1024*1024, MAX_CHARS=2000000;
 const PDF_BASE='https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/';
 let pdfPromise,wordPromise,cfbPromise,ocrPromise;
 function failure(code,detail=''){const e=new Error(detail||code);e.code=code;return e;}
 function loadPDF(){
  if(!pdfPromise)pdfPromise=import(PDF_BASE+'legacy/build/pdf.mjs').then(m=>{m.GlobalWorkerOptions.workerSrc=PDF_BASE+'legacy/build/pdf.worker.mjs';return m}).catch(e=>{pdfPromise=null;throw failure('engine',e.message)});
  return pdfPromise;
 }
 function loadWord(){
  if(window.mammoth)return Promise.resolve(window.mammoth);
  if(!wordPromise)wordPromise=new Promise((resolve,reject)=>{
   const script=document.createElement('script');script.src='https://cdn.jsdelivr.net/npm/mammoth@1.13.0/mammoth.browser.min.js';script.async=true;
   script.onload=()=>window.mammoth?resolve(window.mammoth):reject(failure('engine'));
   script.onerror=()=>reject(failure('engine'));document.head.append(script);
  }).catch(e=>{wordPromise=null;throw e});
  return wordPromise;
 }
 function loadCFB(){
  if(window.CFB)return Promise.resolve(window.CFB);
  if(!cfbPromise)cfbPromise=new Promise((resolve,reject)=>{
   const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/cfb@1.2.2/dist/cfb.min.js';s.onload=()=>window.CFB?resolve(window.CFB):reject(failure('engine'));s.onerror=()=>reject(failure('engine'));document.head.append(s);
  }).catch(e=>{cfbPromise=null;throw e});return cfbPromise;
 }
 // MS-DOC Word 97–2003 binary body extraction from the CLX piece table.
 function legacyBody(wordBytes,tableBytes){
  const word=Uint8Array.from(wordBytes),table=Uint8Array.from(tableBytes),w=new DataView(word.buffer),t=new DataView(table.buffer);
  if(word.length<34||w.getUint16(0,true)!==0xa5ec||w.getUint16(2,true)<0xc1)throw failure('old-word');
  const flags=w.getUint16(10,true);if(flags&0x8100)throw failure('word-password');
  let at=32;const csw=w.getUint16(at,true);at+=2+csw*2;
  const cslw=w.getUint16(at,true);at+=2;const ccpText=w.getUint32(at+12,true);at+=cslw*4;
  const pairs=w.getUint16(at,true);at+=2;if(pairs<=33||at+34*8>word.length||ccpText>MAX_CHARS)throw failure('old-word');
  const fc=w.getUint32(at+33*8,true),size=w.getUint32(at+33*8+4,true);if(!size||fc+size>table.length)throw failure('old-word');
  let p=fc;while(p<fc+size&&table[p]===1){if(p+3>fc+size)throw failure('old-word');p+=3+t.getUint16(p+1,true)}
  if(p+5>fc+size||table[p]!==2)throw failure('old-word');const length=t.getUint32(p+1,true),base=p+5;if(length<4||(length-4)%12||base+length>fc+size)throw failure('old-word');
  const count=(length-4)/12,pcd=base+(count+1)*4,lang=w.getUint16(6,true)&0x3ff,decoder=new TextDecoder([1,32,41].includes(lang)?'windows-1256':'windows-1252');
  const lines=[];for(let j=0;j<count;j++){
   const start=t.getUint32(base+j*4,true),end=t.getUint32(base+(j+1)*4,true);if(end<start)throw failure('old-word');if(start>=ccpText)break;
   const chars=Math.min(end,ccpText)-start,fcRaw=t.getUint32(pcd+j*8+2,true),compressed=!!(fcRaw&0x40000000),off=(fcRaw&0x3fffffff)/(compressed?2:1),bytes=chars*(compressed?1:2);
   if(off+bytes>word.length||off%1)throw failure('old-word');
   lines.push((compressed?decoder:new TextDecoder('utf-16le')).decode(word.subarray(off,off+bytes)));
  }
  // Strip field instructions but retain the displayed field result, and preserve paragraphs.
  return lines.join('').replace(/\x13[^\x14\x15]*\x14/g,'').replace(/\x13[^\x15]*\x15/g,'').replace(/\x15/g,'').replace(/\r/g,'\n\n').replace(/[\x07\x0b\x0c]/g,'\n').replace(/[\x00-\x08\x0e-\x1f]/g,'').replace(/\n{3,}/g,'\n\n').trim();
 }
 async function extractLegacy(file){
  const data=new Uint8Array(await file.arrayBuffer());
  if(data[0]===0x50&&data[1]===0x4b){const m=await loadWord();const r=await m.convertToHtml({arrayBuffer:data.buffer},{externalFileAccess:false});return htmlText(r.value)}
  const cfb=await loadCFB();try{
   const container=cfb.read(data,{type:'array'}),word=cfb.find(container,'WordDocument')?.content;
   if(!word||word.length<12)throw failure('old-word');
   const flags=new DataView(Uint8Array.from(word).buffer).getUint16(10,true);if(flags&0x8100)throw failure('word-password');
   const table=cfb.find(container,flags&0x0200?'1Table':'0Table')?.content;if(!table)throw failure('old-word');
   return legacyBody(word,table);
  }catch(e){if(e.code)throw e;throw failure('old-word')}
 }
 function cleanBlock(s){return String(s||'').replace(/\s+/gu,' ').trim()}
 function htmlText(html){
  const doc=new DOMParser().parseFromString(html,'text/html');
  doc.querySelectorAll('script,style,noscript,iframe,object,embed,svg,img,video,audio').forEach(n=>n.remove());
  const blocks=[];
  function emit(text,heading=false){const t=cleanBlock(text);if(t)blocks.push((heading?'## ':'')+t)}
  function walk(el){
   if(el.nodeType===3){emit(el.nodeValue);return}
   if(el.nodeType!==1)return;
   const tag=el.tagName;
   if(/^H[1-6]$/.test(tag)){emit(el.textContent,true);return}
   if(tag==='TR'){emit([...el.cells].map(c=>cleanBlock(c.textContent)).filter(Boolean).join(' — '));return}
   if(['P','LI','BLOCKQUOTE','PRE','DT','DD'].includes(tag)){emit(el.textContent);return}
   if(el.children.length===0){emit(el.textContent);return}
   for(const child of el.childNodes)walk(child);
  }
  walk(doc.body);return blocks.join('\n\n');
 }

 // Some PDFs encode Arabic glyphs in logical order, others in visual order.
 // Correct a reversed line only when common Urdu words provide strong evidence.
 const urduWords=new Set('آج کل پاکستان رپورٹ خبریں خبر اسمبلی میں بل منظور ہوا ہوئی ہوئے ہے ہیں تھا تھی تھے نہیں اور یا کا کی کے کو سے پر تک نے یہ وہ ہم آپ ان اس ایک دو تین چار پانچ لیے لئے بھی اب پھر اگر تو لیکن جبکہ کیونکہ جو کہ کیا کیسے کیوں کہا کرنا کرتے کیا گئی گیا گئے ہوگا ہوگی ہوں ہوگا پڑھ پڑھنا متن اردو انگریزی لفظ جملہ عنوان پیراگراف کتاب تعلیم سکول طلبہ اساتذہ حکومت مارکیٹ قیمت ڈالر روپے فیصد دنیا ملک وقت سال مہینہ دن اہم نئی نیا مکمل معلومات جائزہ تجزیہ بنیاد طریقہ سامنے بعد پہلے ساتھ زیادہ کم بارے افراد تمام مواد فیصلہ'.split(' '));
 const urduScore=s=>s.normalize('NFKC').replace(/[\u064B-\u065F\u0670]/gu,'').split(/[^\p{Script=Arabic}]+/u).reduce((n,w)=>n+(urduWords.has(w)?(w.length>=3?2:1):0),0);
 function repairRTL(s){
  if(!/\p{Script=Arabic}/u.test(s))return s;
  const tokens=s.match(/[\p{Script=Latin}\p{N}]+(?:[.,:/-][\p{Script=Latin}\p{N}]+)*|[\s\S]/gu)||[];
  // Keep Latin words/numbers intact; reverse Arabic graphemes rather than individual combining marks.
  const clusters=[];
  for(const t of tokens){if(/^\p{M}$/u.test(t)&&clusters.length)clusters[clusters.length-1]+=t;else clusters.push(t)}
  const reversed=clusters.reverse().join('');
  const a=urduScore(s),b=urduScore(reversed);
  return b>=3&&b>=a+3?reversed:s;
 }

 function pdfPageText(items){
  const lines=[];let row=[];
  const flush=()=>{
   if(!row.length)return;
   const rtl=row.reduce((n,x)=>n+(x.dir==='rtl'?x.str.length:0),0)>row.reduce((n,x)=>n+(x.dir==='rtl'?0:x.str.length),0);
   // PDF.js supplies bidi-decoded strings; only reorder separate pieces of a single horizontal line.
   const ordered=row.length>1?[...row].sort((a,b)=>rtl?b.x-a.x:a.x-b.x):row;
   let text='';
   for(let i=0;i<ordered.length;i++){
    const it=ordered[i],prev=ordered[i-1];
    const gap=prev?rtl?prev.x-(it.x+it.width):it.x-(prev.x+prev.width):0;
    if(prev&&!/\s$/.test(text)&&!/^\s/.test(it.str)&&gap>Math.max(1,it.height*.12))text+=' ';
    text+=it.str;
   }
   const clean=repairRTL(cleanBlock(text));if(clean)lines.push({text:clean,y:row[0].y,size:Math.max(...row.map(x=>x.height))});
   row=[];
  };
  for(const it of items){
   if(typeof it.str!=='string')continue;
   const y=it.transform?.[5]||0,x=it.transform?.[4]||0,height=Math.max(1,Math.abs(it.height||it.transform?.[3]||10));
   if(row.length&&Math.abs(y-row[0].y)>Math.max(2,height*.45))flush();
   if(it.str)row.push({str:it.str,x,y,height,width:Math.abs(it.width||0),dir:it.dir});
   if(it.hasEOL)flush();
  }flush();
  if(!lines.length)return '';
  const sizes=lines.map(l=>l.size).sort((a,b)=>a-b),median=sizes[Math.floor(sizes.length/2)];
  let out=[],para=[],prev=null;
  const end=()=>{if(para.length)out.push(para.join(' '));para=[]};
  for(const line of lines){
   const gap=prev?Math.abs(prev.y-line.y):0;
   const heading=line.text.length<=110&&line.size>median*1.16&&!/[۔.!?؟]$/.test(line.text);
   if(heading){end();out.push('## '+line.text);prev=line;continue}
   if(prev&&gap>Math.max(prev.size,line.size)*1.65)end();
   para.push(line.text);prev=line;
  }end();return out.join('\n\n');
 }

 const OCR_BASE='https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/';
 function loadOCR(){
  if(window.Tesseract)return Promise.resolve(window.Tesseract);
  if(!ocrPromise)ocrPromise=new Promise((resolve,reject)=>{
   const s=document.createElement('script');s.src=OCR_BASE+'tesseract.min.js';s.onload=()=>window.Tesseract?resolve(window.Tesseract):reject(failure('ocr-engine'));s.onerror=()=>reject(failure('ocr-engine'));document.head.append(s);
  }).catch(e=>{ocrPromise=null;throw e});
  return ocrPromise;
 }
 function checkAbort(signal){if(signal?.aborted)throw failure('cancelled')}
 // Abort a long operation without committing partial text. Late worker initialization is also cleaned up.
 function interruptible(promise,signal,timeout=240000){
  return new Promise((resolve,reject)=>{
   let settled=false;
   const finish=(fn,value)=>{if(settled)return;settled=true;clearTimeout(timer);signal?.removeEventListener('abort',abort);fn(value)};
   const abort=()=>finish(reject,failure('cancelled'));
   const timer=setTimeout(()=>finish(reject,failure('ocr-timeout')),timeout);
   signal?.addEventListener('abort',abort,{once:true});if(signal?.aborted)abort();
   Promise.resolve(promise).then(v=>finish(resolve,v),e=>finish(reject,e));
  })
 }
 function ocrSession(options,progress){
  const signal=options?.signal,langs=options?.ocrLang==='urd'?['urd']:options?.ocrLang==='eng'?['eng']:['urd','eng'];
  let worker=null,closed=false,page=1,total=1;
  return {
   async recognize(image,current=1,count=1){
    checkAbort(signal);page=current;total=count;
    progress?.({stage:'ocr-loading',page,total,percent:0});
    if(!worker){
     const lib=await interruptible(loadOCR(),signal);checkAbort(signal);
     let rejectEngine;
     const engineError=new Promise((_,reject)=>{rejectEngine=reject});
     const creating=lib.createWorker(langs,1,{workerPath:OCR_BASE+'worker.min.js',logger:m=>{
      if(!closed&&!signal?.aborted)progress?.({stage:m.status==='recognizing text'?'ocr':'ocr-loading',page,total,percent:Math.round((m.progress||0)*100)});
     },errorHandler:err=>rejectEngine(failure('ocr-engine',String(err)))});
     creating.then(w=>{if(closed||signal?.aborted)w.terminate().catch(()=>{})}).catch(()=>{});
     worker=await interruptible(Promise.race([creating,engineError]),signal);
     await interruptible(worker.setParameters({tessedit_pageseg_mode:'3',preserve_interword_spaces:'0',user_defined_dpi:'300'}),signal);
    }
    const {data}=await interruptible(worker.recognize(image),signal);
    // Tesseract already returns logical Unicode; do not reverse Urdu letters.
    const text=String(data.text||'').replace(/\r\n?/g,'\n').replace(/[ \t]+\n/g,'\n').split(/\n\s*\n/).map(b=>b.replace(/\n+/g,' ').replace(/[ \t]{2,}/g,' ').trim()).filter(Boolean).join('\n\n');
    return {text,confidence:Math.round(Number(data.confidence)||0)};
   },
   async close(){closed=true;if(worker)try{await worker.terminate()}catch{}}
  }
 }
 async function extractImage(file,progress,options){
  const session=ocrSession(options,progress);let bitmap,canvas;
  try{
   checkAbort(options?.signal);
   if(typeof createImageBitmap==='function'){
    bitmap=await createImageBitmap(file);
    const scale=Math.min(1,3500/Math.max(bitmap.width,bitmap.height),Math.sqrt(10000000/(bitmap.width*bitmap.height)));
    canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));
    const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();bitmap=null;
   }
   const result=await session.recognize(canvas||file);
   if(!result.text)throw failure('ocr-empty');return {text:result.text,ocrPages:1,confidence:result.confidence,lowConfidence:result.confidence<75?1:0};
  }finally{bitmap?.close();if(canvas){canvas.width=0;canvas.height=0}await session.close()}
 }
 async function extractPDF(file,progress,options={}){
  const lib=await loadPDF();let task,doc;const session=ocrSession(options,progress);
  try{
   task=lib.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false,useSystemFonts:true,cMapUrl:PDF_BASE+'cmaps/',cMapPacked:true,standardFontDataUrl:PDF_BASE+'standard_fonts/'});
   doc=await task.promise;
   if(doc.numPages>1000)throw failure('too-many-pages');
   const pages=[],empty=[];let total=0,ocrPages=0,confidenceSum=0,lowConfidence=0;
   for(let i=1;i<=doc.numPages;i++){
    checkAbort(options.signal);const p=await doc.getPage(i);let text='';
    try{
     if(!options.forceOCR){const info=await p.getTextContent();text=pdfPageText(info.items)}
     if(options.forceOCR||!text.trim()){
      const viewport0=p.getViewport({scale:1}),scale=Math.min(300/72,3500/Math.max(viewport0.width,viewport0.height),Math.sqrt(10000000/(viewport0.width*viewport0.height)));
      const viewport=p.getViewport({scale}),canvas=document.createElement('canvas');canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height);
      try{
       const rendering=p.render({canvasContext:canvas.getContext('2d'),viewport,background:'#fff'});
       const cancelRender=()=>rendering.cancel();options.signal?.addEventListener('abort',cancelRender,{once:true});
       try{await rendering.promise}catch(e){checkAbort(options.signal);throw e}finally{options.signal?.removeEventListener('abort',cancelRender)}
       const result=await session.recognize(canvas,i,doc.numPages);text=result.text;ocrPages++;confidenceSum+=result.confidence;if(result.confidence<75)lowConfidence++;
      }finally{canvas.width=0;canvas.height=0}
     }
    }finally{p.cleanup()}
    checkAbort(options.signal);
    if(text){pages.push(text);total+=text.length;}else empty.push(i);
    if(total>MAX_CHARS)throw failure('too-long');progress?.({stage:'pdf',done:i,total:doc.numPages});
   }
   if(!pages.length)throw failure('ocr-empty');
   return {text:pages.join('\n\n'),pages:doc.numPages,emptyPages:empty,ocrPages,confidence:ocrPages?Math.round(confidenceSum/ocrPages):undefined,lowConfidence};
  }catch(e){if(e?.name==='PasswordException')throw failure('password');throw e}
  finally{await session.close();if(task)try{await task.destroy()}catch{}}
 }
 async function read(file,progress,options={}){
  checkAbort(options.signal);
  if(!file)throw failure('unsupported');
  if(file.size>MAX_BYTES)throw failure('too-large');
  const ext=file.name.split('.').pop().toLowerCase();let result;
  if(ext==='pdf')result=await extractPDF(file,progress,options);
  else if(['jpg','jpeg','png','webp','bmp'].includes(ext))result=await extractImage(file,progress,options);
  else if(ext==='docx'){
   const mammoth=await loadWord();
   const converted=await mammoth.convertToHtml({arrayBuffer:await file.arrayBuffer()},{externalFileAccess:false,ignoreEmptyParagraphs:false,convertImage:mammoth.images.imgElement(()=>Promise.resolve({src:''}))});
   result={text:htmlText(converted.value)};
  }else if(ext==='doc')result={text:await extractLegacy(file)};
  else if(['html','htm'].includes(ext))result={text:htmlText(await file.text())};
  else if(['txt','md','csv','tsv','log'].includes(ext)||/^text\//.test(file.type)){
   const data=new Uint8Array(await file.arrayBuffer());
   let encoding='utf-8';if(data[0]===255&&data[1]===254)encoding='utf-16le';if(data[0]===254&&data[1]===255)encoding='utf-16be';
   result={text:new TextDecoder(encoding).decode(data)};
  }else throw failure('unsupported');
  checkAbort(options.signal);result.text=result.text.trim();
  if(!result.text)throw failure('empty');
  if(result.text.length>MAX_CHARS)throw failure('too-long');
  return result;
 }
 window.StudioImport={read,pdfPageText,htmlText,legacyBody};
})();