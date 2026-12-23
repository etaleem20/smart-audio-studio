/* V19 document import. Files are parsed on the device; only parser components are fetched. */
(function(){
 const MAX_BYTES=50*1024*1024, MAX_CHARS=2000000;
 const PDF_BASE='https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/';
 let pdfPromise,wordPromise;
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
 async function extractPDF(file,progress){
  const lib=await loadPDF();let task,doc;
  try{
   task=lib.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false,useSystemFonts:true,cMapUrl:PDF_BASE+'cmaps/',cMapPacked:true,standardFontDataUrl:PDF_BASE+'standard_fonts/'});
   doc=await task.promise;
   if(doc.numPages>1000)throw failure('too-many-pages');
   const pages=[],empty=[];let total=0;
   for(let i=1;i<=doc.numPages;i++){
    const p=await doc.getPage(i);const info=await p.getTextContent();const text=pdfPageText(info.items);p.cleanup();
    if(text){pages.push(text);total+=text.length;}else empty.push(i);
    if(total>MAX_CHARS)throw failure('too-long');progress?.({done:i,total:doc.numPages});
   }
   if(!pages.length)throw failure('scan');
   return {text:pages.join('\n\n'),pages:doc.numPages,emptyPages:empty};
  }catch(e){if(e?.name==='PasswordException')throw failure('password');throw e}
  finally{if(task)try{await task.destroy()}catch{}}
 }
 async function read(file,progress){
  if(!file)throw failure('unsupported');
  if(file.size>MAX_BYTES)throw failure('too-large');
  const ext=file.name.split('.').pop().toLowerCase();let result;
  if(ext==='pdf')result=await extractPDF(file,progress);
  else if(ext==='docx'){
   const mammoth=await loadWord();
   const converted=await mammoth.convertToHtml({arrayBuffer:await file.arrayBuffer()},{externalFileAccess:false,ignoreEmptyParagraphs:false,convertImage:mammoth.images.imgElement(()=>Promise.resolve({src:''}))});
   result={text:htmlText(converted.value)};
  }else if(ext==='doc')throw failure('old-word');
  else if(['html','htm'].includes(ext))result={text:htmlText(await file.text())};
  else if(['txt','md','csv','tsv','log'].includes(ext)||/^text\//.test(file.type)){
   const data=new Uint8Array(await file.arrayBuffer());
   let encoding='utf-8';if(data[0]===255&&data[1]===254)encoding='utf-16le';if(data[0]===254&&data[1]===255)encoding='utf-16be';
   result={text:new TextDecoder(encoding).decode(data)};
  }else throw failure('unsupported');
  result.text=result.text.trim();
  if(!result.text)throw failure('empty');
  if(result.text.length>MAX_CHARS)throw failure('too-long');
  return result;
 }
 window.StudioImport={read,pdfPageText,htmlText};
})();