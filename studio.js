'use strict';
const $=id=>document.getElementById(id);
const KEY='sls.foundation.v1',LEGACY='studio.learning.v1',PAGE=20;
const categories=[
 ['finance','معاشیات اور مالیاتی مارکیٹس','تفصیلی'],
 ['crypto','کرپٹو اور منصوبوں کی تحقیق','جامع'],
 ['blockchain','بلاک چین، Web3 اور DeFi','تفصیلی'],
 ['trading','ٹریڈنگ اور مارکیٹ کا تجزیہ','جامع اور عملی'],
 ['onchain','آن چین تحقیق اور مارکیٹ سائیکل','خصوصی توجہ'],
 ['stocks','پاکستانی اسٹاک مارکیٹ اور سرمایہ کاری','تفصیلی'],
 ['ai','مصنوعی ذہانت اور ڈیجیٹل مہارتیں','عملی'],
 ['security','ڈیجیٹل تحفظ','ضروری حد تک'],
 ['programming','بنیادی پروگرامنگ','بنیادی سمجھ'],
 ['news','تازہ معلومات اور خبری ذرائع','معاون مطالعہ'],
 ['listening','سماعت کے لیے منتخب','ذاتی'],
 ['general','کاروباری اور عمومی علم','معاون مطالعہ'],
 ['review','مزید جانچ درکار','عارضی']
];
const langs=[['unknown','غیر متعین'],['en','انگریزی'],['ur','اردو'],['other','دیگر']];
const lessonTitles=['پیسہ، اعتماد اور قدر','قیمت، سپلائی اور مارکیٹ کیپ','فاریکس جوڑے اور اسنیپ شاٹ','پاکستان اسٹاک ایکسچینج','مارکیٹ میں حجم اور لیکویڈیٹی','آن چین ڈیٹا اور Glassnode','اوپن انٹرسٹ اور فنڈنگ ریٹ','Arkham: والٹ اور ٹرانزیکشن','DeFi اور TVL','ٹوکن ان لاک اور فنڈنگ','واقعات اور خبر کی تصدیق','تاریخی ماڈل اور Stock-to-Flow'];
const catLabel=id=>categories.find(v=>v[0]===id)?.[1]||categories.at(-1)[1];
let view='home',pages={library:1,listening:1,extended:1};
function blank(){return {schema:1,items:[],lastImport:null,media:SLSMedia.blank()}}
function readJSON(key,fallback){try{return JSON.parse(localStorage.getItem(key)||'null')??fallback}catch{return fallback}}
function asURL(s){try{const u=new URL(s);return ['http:','https:'].includes(u.protocol)&&!u.username&&!u.password?u:null}catch{return null}}
function key(s){const u=asURL(s);if(!u)return '';const h=u.hostname.toLowerCase().replace(/^www\./,''),p=u.pathname.replace(/\/+$/,'')||'/',q=u.searchParams;
 if(h==='youtu.be'&&p.length>1)return 'youtube.com/watch?v='+p.slice(1);
 if(h==='youtube.com'||h==='m.youtube.com'){
 if(p==='/watch'&&q.get('v'))return 'youtube.com/watch?v='+q.get('v');
 if(p==='/playlist'&&q.get('list'))return 'youtube.com/playlist?list='+q.get('list');
 const m=p.match(/^(\/(?:@[^/]+|(?:channel|c|user)\/[^/]+))(?:\/.*)?$/);if(m)return 'youtube.com'+(m[1].startsWith('/@')?m[1].toLowerCase():m[1]);
 }
 for(const k of [...q.keys()])if(/^utm_/i.test(k)||/^(fbclid|gclid|msclkid)$/i.test(k))q.delete(k);
 return u.protocol+'//'+h+p+(q.toString()?'?'+q.toString():'')+u.hash;
}
function kind(id){if(!id.startsWith('youtube.com/'))return 'web';if(id.includes('/watch?'))return 'video';if(id.includes('/playlist?'))return 'playlist';return /^youtube\.com\/(?:@|channel\/|user\/|c\/)/.test(id)?'channel':'youtube'}
function omit(x){const u=asURL(x.url);if(!u)return true;const h=u.hostname.replace(/^www\./,''),p=u.pathname,t=(x.title||'')+' '+(x.folder||'');
 if(/(?:^|\.)(fountainofcraft\.com|sagardens\.net|galaxyfirms\.com|mail\.google\.com|accounts\.google\.com|account\.apple\.com|remotedesktop\.google\.com|drive\.google\.com|claude\.ai|canva\.com|replit\.com|linkedin\.com|facebook\.com|bitget\.com|kucoin\.com|binance\.com|okx\.com|margex\.com|stakecube\.net|pancakeswap\.finance|exness\.market|phemex\.com|mexc\.com)$/.test(h))return true;
 if(/\b(login|sign in|account security|customer portal|spot - wallet|inbox|sigma optimizer|sigma systems|fountain of craft)\b/i.test(t))return true;
 if(/(?:\/|\b)Exchange(?:\/|\b)/i.test(x.folder||'')&&!/babypips|5ire\.org/i.test(h))return true;
 if(/youtube/.test(h)&&(/^(\(\d+\)\s*)?Binance\s*-\s*YouTube$/i.test(x.title)||/\/(@binance|@binanceofficial)(\/|$)/i.test(p)))return true;
 return false;
}
function classify(x){const title=String(x.title||'').toLowerCase();const t=(x.title+' '+x.folder+' '+asURL(x.url)?.hostname).toLowerCase();
 if(/full episodes|drama series in english|jimmy fallon|story recapped|english listening/.test(title))return 'listening';
 if(/ai automation|artificial intelligence|modern ai|irfan malik|generative ai|youtube automation.*ai/.test(title))return 'ai';
 if(/business basics|business model|accountent|harvard university|stanford graduate|tax notices/.test(title))return 'general';
 if(/glassnode|cryptoquant|coinglass|santiment|bitcoinmagazinepro|mango research|benjamin cowen|arkham|on.chain|fear & greed|etf flow|farside/.test(t))return 'onchain';
 if(/psx|sarmaaya|mufap|ktrade|investkaar|stock market|stock exchange|stock investing/.test(t))return 'stocks';
 if(/solidity|blockchain developer|dapp university|code eater|web3|defillama|bscscan|chainlist|remix\.ethereum|blockchain|proof.of.stake|smart contract/.test(t))return 'blockchain';
 if(/forex|babypips|federalreserve|fedwatch|cmegroup|investopedia|investing\.com|money and|financial markets/.test(t))return 'finance';
 if(/stop loss|trade types|stochastic rsi|crypto trading complete|trading tutorial/.test(t))return 'trading';
 if(/news|cointelegraph|cryptopotato|cryptopolitan|theblock|bloomberg|cnbc|financialjuice|fxstreet|coindesk|yahoo finance|aljazeera|blockworks|investinglive/.test(t))return 'news';
 if(/coinmarket|coingecko|cryptorank|bitcoin|crypto|altcoin|coin bureau|token|ico drops/.test(t))return 'crypto';
 if(/cybersecurity|cissp|password|phishing/.test(t))return 'security';
 if(/javascript|html|freecodecamp|w3schools|wp academy|wpacademy|codewithharry|traversy|programming|programing|npmjs|apna college|learn coding/.test(t))return 'programming';
 if(/artificial intelligence|modern ai|irfan malik|ai automation|generative ai|gemini|perplexity|photoshop|google translate/.test(t))return 'ai';
 if(/full episodes|drama series|jimmy fallon|story recapped|podcast|english listening/.test(t))return 'listening';
 if(/harvard|stanford|business basics|accountent|university|kitaab suno/.test(t))return 'general';
 return 'review';
}
function cleanItem(x){if(!x||typeof x.url!=='string'||!asURL(x.url)||omit(x))return null;const id=key(x.url);if(!id)return null;const title=String(x.title||asURL(x.url).hostname).slice(0,400);return {id,url:x.url,title,folder:String(x.folder||'').slice(0,500),kind:kind(id),category:categories.some(v=>v[0]===x.category)?x.category:classify({...x,title}),language:langs.some(v=>v[0]===x.language)?x.language:'unknown',status:['active','done','archived'].includes(x.status)?x.status:'active',beforeArchive:x.beforeArchive==='done'?'done':'active',extended:!!x.extended,review:['pending','reviewed','unavailable','excluded'].includes(x.review)?x.review:'pending',reviewedAt:typeof x.reviewedAt==='string'?x.reviewedAt.slice(0,40):'',sourceNotes:String(x.sourceNotes||'').slice(0,1500)}};
function validateState(v){if(!v||v.schema!==1||!Array.isArray(v.items))return null;const seen=new Set,items=[];for(const x of v.items){const y=cleanItem(x);if(!y||seen.has(y.id))continue;seen.add(y.id);items.push(y)}const media=SLSMedia.validate(v.media);if(!v.media)for(const i of items)SLSMedia.importLink(media,i);return {schema:1,savedAt:Number(v.savedAt)||0,items,media,lastImport:v.lastImport&&typeof v.lastImport==='object'?{raw:Math.max(0,Number(v.lastImport.raw)||0),unique:Math.max(0,Number(v.lastImport.unique)||0),excluded:Math.max(0,Number(v.lastImport.excluded)||0),added:Math.max(0,Number(v.lastImport.added)||0)}:null}}
let db=validateState(readJSON(KEY,blank()))||blank(),recordStore=null,pendingSave=Promise.resolve(true),localSaved=true;
async function loadRecordStore(){
 try{recordStore=await window.SLSRecordStore?.open();if(recordStore){const stored=validateState(JSON.parse(await recordStore.get()||'null'));if(stored&&(stored.savedAt||0)>(db.savedAt||0))db=stored;}}
 catch{recordStore=null}
 const expired=SLSMedia.expireMetadata(db.media);
 if(expired)save();
 document.querySelector('main').inert=false;renderAll();window.SLSMediaUI?.restore?.();return true
}
function announce(t,bad=false){$('notice').textContent=t;$('notice').classList.toggle('error',bad)}
function save(){
 db.savedAt=Math.max(Date.now(),(db.savedAt||0)+1);let raw;try{raw=JSON.stringify(db)}catch{announce('ریکارڈ محفوظ نہیں ہو سکا۔',true);return false}
 localSaved=false;try{localStorage.setItem(KEY,raw);localSaved=true}catch{}
 const savedLocally=localSaved,store=recordStore;
 if(store){pendingSave=pendingSave.catch(()=>false).then(()=>store.put(raw)).catch(()=>{if(!savedLocally)announce('مقامی ریکارڈ محفوظ نہیں ہو سکا؛ بیک اپ ڈاؤن لوڈ کریں۔',true);return savedLocally})}
 else pendingSave=Promise.resolve(savedLocally);
 if(!localSaved&&!recordStore){announce('مقامی ریکارڈ محفوظ نہیں ہو سکا؛ بیک اپ ڈاؤن لوڈ کریں۔',true);return false}return true
}
async function checkpoint(){if(!save())return false;return !!await pendingSave}

function add(raw){let unique=new Map;for(const x of raw){const id=key(x.url);if(id&&!unique.has(id))unique.set(id,x)}const existing=new Set(db.items.map(x=>x.id));let excluded=0,added=0;for(const x of unique.values()){const y=cleanItem(x);if(!y){excluded++;continue}if(existing.has(y.id))continue;existing.add(y.id);db.items.push(y);SLSMedia.importLink(db.media,y);added++}db.lastImport={raw:raw.length,unique:unique.size,excluded,added};const ok=save();pages={library:1,listening:1,extended:1};renderAll();if(ok)announce('درآمد مکمل: '+added+' نئے لنکس محفوظ ہوئے۔ ذاتی یا الگ منصوبوں کے '+excluded+' منفرد لنکس شامل نہیں کیے گئے۔');}
// The curated starter is optional: the private Site supplies it; the public source tree has no personal bookmark snapshot.
function starterKey(url){const ref=SLSMedia.youtube(url);if(ref)return ref.kind+':'+(ref.kind==='channel'&&ref.type==='handle'?ref.id.toLowerCase():ref.id);const u=asURL(url);if(!u)return '';u.search='';u.hash='';return key(u.href)}
function starterSummary(){
 const dataset=window.SLSBookmarkStarter,valid=dataset&&Array.isArray(dataset.items)&&dataset.items.length;
 $('starterPanel').hidden=!valid;if(!valid)return;
 const existing=new Set(db.items.map(x=>starterKey(x.url)));const remaining=dataset.items.filter(x=>!existing.has(starterKey(x.url))).length;
 $('starterSummary').textContent=dataset.raw+' اصل بک مارکس · '+dataset.unique+' منفرد · '+dataset.selected+' منتخب · '+dataset.held+' مزید تحقیق · '+dataset.excluded+' خارج';
 $('starterState').textContent=remaining?remaining+' نئے شامل کیے جا سکتے ہیں':'تمام منتخب اندراجات موجود ہیں';
 $('importStarter').disabled=!remaining;
}
function importStarter(){
 const dataset=window.SLSBookmarkStarter;if(!dataset||!Array.isArray(dataset.items))return;
 const existing=new Set(db.items.map(x=>starterKey(x.url)));let added=0;
 for(const x of dataset.items){const y=cleanItem(x);if(!y)continue;const k=starterKey(y.url);if(existing.has(k))continue;existing.add(k);db.items.push(y);SLSMedia.importLink(db.media,y);added++}
 db.lastImport={raw:dataset.raw,unique:dataset.unique,excluded:dataset.excluded,added};const ok=save();pages={library:1,listening:1,extended:1};renderAll();if(ok)announce(added+' منتخب نئے اندراجات محفوظ ہوئے۔ موجودہ اسباق، نوٹس، ویڈیو ریکارڈ اور پرانے ذرائع برقرار ہیں۔');
}
function decodeHtml(s){return s.replace(/&(#x[0-9a-f]+|#\d+|amp|quot|apos|lt|gt|nbsp);/gi,(m,k)=>{if(k[0]==='#'){const n=k[1].toLowerCase()==='x'?parseInt(k.slice(2),16):parseInt(k.slice(1),10);try{return String.fromCodePoint(n)}catch{return m}}return ({amp:'&',quot:'"',apos:"'",lt:'<',gt:'>',nbsp:' '})[k.toLowerCase()]||m})}
function parseBookmarks(text){
 // Netscape bookmark exports use H3 folders and nested DL lists. Parse only data tags; no imported markup is executed.
 const token=/<(a|h3)\b((?:[^>"']|"[^"]*"|'[^']*')*)>([\s\S]*?)<\/\1\s*>|<(\/?)dl\b[^>]*>/gi;
 const arr=[],stack=[];let pending='',m;
 function attr(attrs,name){const re=new RegExp('(?:^|\\s)'+name+'\\s*=\\s*(?:"([^"]*)"|\'([^\']*)\'|([^\\s>]+))','i');const a=attrs.match(re);return a?decodeHtml(a[1]??a[2]??a[3]??''):''}
 while((m=token.exec(text))!==null){
  if(m[1]){const title=decodeHtml(m[3].replace(/<[^>]*>/g,'')).trim();if(m[1].toLowerCase()==='h3'){pending=title;continue}
   const url=attr(m[2],'href');if(asURL(url))arr.push({title:title||'بے عنوان لنک',url,folder:stack.filter(Boolean).join(' / '),date:attr(m[2],'add_date')})
  }else if(m[4]==='/'){stack.pop()}else{stack.push(pending);pending=''}
 }return arr
}
function node(tag,text,cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e}
function btn(text,fn){const b=node('button',text,'button');b.type='button';b.addEventListener('click',fn);return b}
function select(options,value,label,onChange){const s=node('select');s.setAttribute('aria-label',label);for(const [k,t] of options){const o=node('option',t);o.value=k;s.append(o)}s.value=value;s.addEventListener('change',()=>onChange(s.value));return s}
function change(item,patch){Object.assign(item,patch);const ref=SLSMedia.youtube(item.url);if(ref){const rec=ref.kind==='video'?db.media.videos[ref.id]:db.media.groups[ref.kind+':'+ref.id];if(rec){if(patch.language&&ref.kind==='video'){rec.language=patch.language;rec.languageManual=true}if(patch.category==='listening')rec.scope='listening';if(patch.status==='archived'&&ref.kind!=='video')rec.state='archived';if(patch.status==='active'&&ref.kind!=='video')rec.state='active';if(patch.status==='done'&&ref.kind==='video')rec.state='done';if(patch.status==='active'&&ref.kind==='video'&&rec.state==='done')rec.state='pending';}}if(save())announce('ذاتی ریکارڈ محفوظ ہو گیا۔');renderAll()}
function cardFor(x){const article=node('article',undefined,'item'),content=node('div');content.append(node('h3',x.title),node('p',asURL(x.url).hostname,'url'));const label={web:'ویب',channel:'چینل',playlist:'پلے لسٹ',video:'ویڈیو',youtube:'یوٹیوب'}[x.kind];content.append(node('span',label+' · '+catLabel(x.category)+(x.status==='done'?' · مکمل':x.status==='archived'?' · آرکائیو':''),'tag'+(x.status==='done'?' badge-done':'')));content.append(node('p','علمی جانچ: '+({pending:'باقی',reviewed:'دستی جانچ شدہ',unavailable:'ناقابل رسائی',excluded:'غیر متعلقہ'}[x.review]||'باقی')+(x.reviewedAt?' · '+x.reviewedAt.slice(0,10):''),'helper'));article.append(content);const a=node('a','اصل لنک کھولیں','button');a.href=x.url;a.target='_blank';a.rel='noopener noreferrer';article.append(a);const row=node('div',undefined,'action-row');row.append(select(categories.map(v=>v.slice(0,2)),x.category,'موضوع بدلیں',v=>change(x,{category:v})));if(x.kind!=='web')row.append(select(langs,x.language,'بولی جانے والی زبان',v=>change(x,{language:v})));if(x.status!=='archived')row.append(btn(x.status==='done'?'نامکمل کریں':'مکمل کریں',()=>change(x,{status:x.status==='done'?'active':'done'})),btn('آرکائیو',()=>change(x,{beforeArchive:x.status,status:'archived'})));else row.append(btn('بحال کریں',()=>change(x,{status:x.beforeArchive||'active'})));row.append(select([['pending','علمی جانچ باقی'],['reviewed','دستی جانچ شدہ'],['unavailable','ناقابل رسائی'],['excluded','غیر متعلقہ']],x.review,'ماخذ کی جانچ',v=>change(x,{review:v,reviewedAt:new Date().toISOString()})),btn('ماخذ کے نوٹس',()=>{const t=prompt('ماخذ کا معیار، رسائی، اجازت یا متعلقہ موضوع کے نوٹس:',x.sourceNotes||'');if(t!==null)change(x,{sourceNotes:t.slice(0,1500)})}));row.append(btn(x.extended?'اضافی سے ہٹائیں':'اضافی مطالعہ',()=>change(x,{extended:!x.extended})));if(x.status==='archived')row.append(btn('مستقل حذف',()=>{if(confirm('یہ ذاتی اندراج مستقل حذف کریں؟')){db.items=db.items.filter(i=>i.id!==x.id);save();renderAll()}}));article.append(row);return article}
function visibleStatus(item,s){return s==='all'||item.status===s||(s==='active'&&item.status==='done')}
function collection(where,arr,countId,captionId,prevId,nextId,prefix){const pageCount=Math.max(1,Math.ceil(arr.length/PAGE));pages[where]=Math.min(pages[where],pageCount);const [start,end]=[(pages[where]-1)*PAGE,pages[where]*PAGE];const target=$(prefix);target.replaceChildren();for(const x of arr.slice(start,end))target.append(cardFor(x));if(!arr.length)target.append(node('p','کوئی متعلقہ ریکارڈ موجود نہیں۔','helper'));$(countId).textContent=arr.length+' اندراجات';$(captionId).textContent=pages[where]+' / '+pageCount;$(prevId).disabled=pages[where]===1;$(nextId).disabled=pages[where]===pageCount;}
function list(){const q=$('search').value.toLowerCase().trim(),c=$('categoryFilter').value,s=$('stateFilter').value;collection('library',db.items.filter(x=>(c==='all'||x.category===c)&&visibleStatus(x,s)&&($('reviewFilter').value==='all'||x.review===$('reviewFilter').value)&&(!q||[x.title,x.url,x.folder,x.sourceNotes].join(' ').toLowerCase().includes(q))),'listCount','pageLabel','prev','next','items')}
function extended(){collection('extended',db.items.filter(x=>x.kind==='web'&&x.extended&&x.status!=='archived'),'extCount','epage','eprev','enext','extItems')}
function home(){const old=readJSON(LEGACY,{}),done=new Set(Array.isArray(old.done)?old.done.filter(x=>Number.isInteger(x)&&x>=0&&x<12):[]);$('metricLinks').textContent=db.items.length;$('metricImport').textContent=db.lastImport?db.lastImport.raw+' درآمدی · '+db.lastImport.unique+' منفرد':'بک مارکس درآمد کریں';$('metricLessons').textContent=done.size+' / 12';$('metricWatched').textContent=SLSMedia.counts(db.media,Object.keys(db.media.videos)).done;$('lessonProgress').value=done.size;$('lessonPercent').textContent=Math.round(done.size/12*100)+'%';const i=lessonTitles.findIndex((t,j)=>!done.has(j));$('nextLesson').textContent=i<0?'ابتدائی نصاب مکمل':lessonTitles[i];$('nextDescription').textContent=i<0?'تمام تعارفی اسباق مکمل ہو گئے۔':('سبق '+(i+1)+' از 12 — موجودہ ابتدائی ماڈیول');}
function renderAll(){home();list();extended();starterSummary();if(window.SLSMediaUI)window.SLSMediaUI.render();window.SLSNotebookUI?.render();window.SLSPracticeUI?.render();$('importSummary').textContent=db.lastImport?'آخری درآمد: '+db.lastImport.raw+' لنکس، '+db.lastImport.unique+' منفرد، '+db.lastImport.excluded+' خارج، '+db.lastImport.added+' نئے محفوظ۔':''}
function navigate(v){if(!['home','study','notebook','practice','academy','library','listening','extended','settings','lesson'].includes(v))return;window.SLSStudyUI?.pauseTimer();view=v;document.querySelectorAll('.view').forEach(e=>e.hidden=e.id!==v);document.querySelectorAll('nav [data-view]').forEach(e=>{if(e.dataset.view===v)e.setAttribute('aria-current','page');else e.removeAttribute('aria-current')});document.title='Smart Learning Studio — '+$(v).querySelector('h1').textContent;history.replaceState(null,'','#'+v);window.scrollTo({top:0,behavior:'instant'});renderAll();if(window.SLSMediaUI)window.SLSMediaUI.view(v)}
const categorySelect=$('categoryFilter');for(const [v,t] of [['all','تمام موضوعات'],...categories.map(x=>x.slice(0,2))]){const o=node('option',t);o.value=v;categorySelect.append(o)}

document.querySelectorAll('[data-view]').forEach(e=>e.addEventListener('click',()=>navigate(e.dataset.view)));
$('today').textContent=new Intl.DateTimeFormat('ur-PK',{dateStyle:'medium',timeZone:'Asia/Karachi'}).format(new Date());
$('importStarter').addEventListener('click',importStarter);
$('urlForm').addEventListener('submit',e=>{e.preventDefault();const raw=$('urlInput').value.split(/\s+/).filter(Boolean).map(url=>({url,title:asURL(url)?.hostname||url,folder:'دستی'}));if(!raw.length||!raw.some(x=>asURL(x.url))){announce('درست ویب لنک شامل کریں۔',true);return}add(raw);$('urlInput').value=''});
$('bookmarkFile').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;try{if(f.size>20*1024*1024)throw Error('فائل بہت بڑی ہے');const raw=parseBookmarks(await f.text());if(!raw.length)throw Error('کوئی درست لنک نہیں ملا');add(raw)}catch(err){announce('درآمد نہیں ہوئی: '+err.message,true)}finally{e.target.value=''}});
$('legacyImport').addEventListener('click',()=>{const old=readJSON(LEGACY,{});const raw=Array.isArray(old.raw)?old.raw:[];if(!raw.length){announce('اس براؤزر میں ابتدائی ماڈیول کا درآمدی ریکارڈ دستیاب نہیں۔',true);return}add(raw)});
for(const id of ['search','categoryFilter','stateFilter','reviewFilter'])$(id).addEventListener(id==='search'?'input':'change',()=>{pages.library=1;list()});;
for(const [prev,next,which,fn] of [['prev','next','library',list],['eprev','enext','extended',extended]]){ $(prev).addEventListener('click',()=>{pages[which]--;fn()});$(next).addEventListener('click',()=>{pages[which]++;fn()});}
// A separate recovery slot protects the pre-import record; the original audio store is untouched.
const ROLLBACK=KEY+'.rollback';
function portableRecord(){
 const d=JSON.parse(JSON.stringify(db)),done=readJSON(LEGACY,{}).done;
 if(Array.isArray(done))for(const l of window.SLSLessons||[])if(Number.isInteger(l.legacyIndex)&&done.includes(l.legacyIndex)){d.media.lessonProgress[l.id]={...(d.media.lessonProgress[l.id]||{}),done:true}}
 return validateState(d)
}
async function storeRecovery(previous){
 const raw=JSON.stringify(previous);try{if(recordStore){await recordStore.put(raw,'rollback');try{localStorage.removeItem(ROLLBACK)}catch{}return true}}catch{return false}
 try{localStorage.setItem(ROLLBACK,raw);return true}catch{return false}
}
async function recovery(){
 try{if(recordStore){const x=await recordStore.get('rollback');if(x)return validateState(JSON.parse(x))}}catch{}
 return validateState(readJSON(ROLLBACK,null))
}
async function applyTransfer(next,mode){
 if(window.SLSMediaUI?.isBusy())throw Error('چینلز کی درآمد پہلے روکیں یا مکمل ہونے دیں۔');
 const clean=validateState(next);if(!clean)throw Error('ریکارڈ درست نہیں');
 const before=JSON.parse(JSON.stringify(db)),candidate=mode==='merge'?validateState(SLSTransfer.merge(portableRecord(),clean)):clean;
 if(!candidate)throw Error('ریکارڈ نہیں مل سکا');
 if(!await storeRecovery(before))throw Error('پرانا ریکارڈ محفوظ کرنے کی جگہ نہیں؛ کوئی تبدیلی نہیں ہوئی۔');
 db=candidate;SLSMedia.expireMetadata(db.media);
 if(!await checkpoint()){db=before;await checkpoint();throw Error('نیا ریکارڈ محفوظ نہ ہو سکا؛ سابقہ ریکارڈ برقرار رکھنے کی کوشش کی گئی۔')}
 renderAll();window.SLSMediaUI?.restore?.();return true
}
window.addEventListener('storage',e=>{if(e.key===LEGACY)home();if(e.key===KEY){const next=validateState(readJSON(KEY,blank()));if(next&&(next.savedAt||0)>(db.savedAt||0)){db=next;renderAll()}}});
window.SLSHost={get db(){return db},save,checkpoint,announce,navigate,renderAll,readJSON,categories,lessonTitles,validateState,portableRecord,applyTransfer,recovery};
navigate(['home','study','notebook','practice','academy','library','listening','extended','settings','lesson'].includes(location.hash.slice(1))?location.hash.slice(1):'home');

document.querySelector('main').inert=true;window.SLSHost.ready=loadRecordStore();
