/* Read-only official YouTube Data API client. A restricted browser key lives only in this closure. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.SLSYoutube=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const VIDEO=/^[A-Za-z0-9_-]{11}$/, CHANNEL=/^UC[A-Za-z0-9_-]{22}$/, LIST=/^[A-Za-z0-9_-]{2,100}$/, KEY=/^[A-Za-z0-9_-]{20,200}$/;
const LIMIT=1000,BUDGET='sls.youtube.daily.v1';
function query(op,value,type='',page=''){
 const p=new URLSearchParams();let resource;
 if(typeof page!=='string'||page.length>500||!/^[A-Za-z0-9_\-+=]*$/.test(page))throw Error('درست صفحہ ٹوکن درکار ہے۔');
 if(op==='channel'){resource='channels';p.set('part','snippet,contentDetails,statistics');
 if(type==='id'&&CHANNEL.test(value))p.set('id',value);else if(type==='handle'&&/^@[^\s/?#]{1,100}$/u.test(value))p.set('forHandle',value);else if(type==='username'&&/^[A-Za-z0-9_-]{1,100}$/.test(value))p.set('forUsername',value);else throw Error('موجودہ @handle یا UC چینل ID درکار ہے۔');
 }else if(op==='playlists'){if(!CHANNEL.test(value))throw Error('درست چینل ID درکار ہے۔');resource='playlists';p.set('part','snippet,contentDetails');p.set('channelId',value);p.set('maxResults','50');
 }else if(op==='playlist'){if(!LIST.test(value))throw Error('درست پلے لسٹ ID درکار ہے۔');resource='playlists';p.set('part','snippet,contentDetails');p.set('id',value);
 }else if(op==='items'){if(!LIST.test(value))throw Error('درست پلے لسٹ ID درکار ہے۔');resource='playlistItems';p.set('part','snippet,contentDetails');p.set('playlistId',value);p.set('maxResults','50');
 }else if(op==='videos'){const ids=String(value).split(',');if(ids.length>50||!ids.every(x=>VIDEO.test(x)))throw Error('درست ویڈیو ID درکار ہے۔');resource='videos';p.set('part','snippet,contentDetails,status');p.set('id',ids.join(','));
 }else throw Error('غیر مجاز API عمل۔');
 if(page&&['playlists','items'].includes(op))p.set('pageToken',page);
 return {resource,p};
}
function errorMessage(code,status){
 const messages={quotaExceeded:'Google کی یومیہ API حد ختم ہو گئی۔ اگلے دن جاری کریں۔',dailyLimitExceeded:'Google کی یومیہ API حد ختم ہو گئی۔',rateLimitExceeded:'API عارضی حد پر پہنچ گئی۔ تھوڑی دیر بعد جاری کریں۔',userRateLimitExceeded:'API عارضی حد پر پہنچ گئی۔',keyInvalid:'API key درست نہیں۔',API_KEY_INVALID:'API key درست نہیں۔',API_KEY_HTTP_REFERRER_BLOCKED:'Google Cloud میں اسی سائٹ کا website/referrer restriction چیک کریں۔',API_KEY_SERVICE_BLOCKED:'کلید کو YouTube Data API v3 کی اجازت دیں۔',accessNotConfigured:'Google Cloud میں YouTube Data API v3 فعال کریں۔',SERVICE_DISABLED:'Google Cloud میں YouTube Data API v3 فعال کریں۔',forbidden:'API کلید یا اجازت چیک کریں۔',playlistNotFound:'یہ پلے لسٹ دستیاب نہیں۔',channelNotFound:'یہ چینل دستیاب نہیں۔',not_configured:'سرور کی API کلید ابھی مقرر نہیں۔',unauthorized:'سرور access token درست نہیں۔'};
 return messages[code]||(status===403?'Google نے رسائی کی اجازت نہیں دی؛ API key اور پابندیاں چیک کریں۔':status===404?'یہ ذریعہ دستیاب نہیں۔':'YouTube API عارضی طور پر دستیاب نہیں ('+status+')۔');
}
function create({fetcher=globalThis.fetch,storage=globalThis.localStorage,now=()=>new Date(),limit=LIMIT}={}){
 let browserKey='',serverToken='',memory={day:'',used:0};
 const day=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'}).format(now());
 function usage(){const today=day();let saved;try{saved=JSON.parse(storage?.getItem(BUDGET)||'null')}catch{};const used=Math.max(memory.day===today?memory.used:0,saved?.day===today?Math.max(0,Number(saved.used)||0):0);return {day:today,used,limit,remaining:Math.max(0,limit-used)}}
 function reserve(){const u=usage();if(!u.remaining)throw Error('اس براؤزر کی آج کی '+limit+' درخواستوں کی احتیاطی حد پوری ہو گئی؛ کل جاری کریں۔');memory={day:u.day,used:u.used+1};try{storage?.setItem(BUDGET,JSON.stringify(memory))}catch{}}
 async function request(op,value,type='',page=''){
  const {resource,p}=query(op,value,type,page);if(!browserKey&&!serverToken)throw Error('پہلے مفت YouTube API کی کلید منسلک کریں۔');reserve();
  let url,options;
  if(browserKey){url='https://www.googleapis.com/youtube/v3/'+resource+'?'+p;options={headers:{'x-goog-api-key':browserKey,Accept:'application/json'},credentials:'omit',referrerPolicy:'strict-origin-when-cross-origin',redirect:'error',cache:'no-store'}}
  else {url='/api/youtube?'+new URLSearchParams({op,value,type,page});options={headers:{Authorization:'Bearer '+serverToken},cache:'no-store',redirect:'error'}}
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),20000);
  try{const r=await fetcher(url,{...options,signal:controller.signal});let d;try{d=await r.json()}catch{throw Error('YouTube API کا جواب درست نہیں؛ رسائی کی حیثیت چیک کریں۔')}
   if(!r.ok){const code=d.error?.details?.find(x=>x.reason)?.reason||d.error?.errors?.[0]?.reason||d.code||'';throw Error(errorMessage(code,r.status))}
   if(!Array.isArray(d.items))throw Error('YouTube API کا جواب نامکمل ہے۔');
   return {items:d.items,nextPageToken:typeof d.nextPageToken==='string'?d.nextPageToken:'',pageInfo:d.pageInfo||{}};
  }catch(e){if(e.name==='AbortError'||e.name==='TypeError')throw Error('API سے رابطہ نہیں ہو سکا۔ انٹرنیٹ، Google API اور website restriction چیک کریں۔');throw e}finally{clearTimeout(timer)}
 }
 return {request,usage,mode:()=>browserKey?'browser':serverToken?'server':'none',setBrowserKey:key=>{if(!KEY.test(key))throw Error('API key کا فارمیٹ درست نہیں۔');browserKey=key;serverToken=''},setServerToken:t=>{serverToken=String(t||'').trim();browserKey=''},disconnect:()=>{browserKey='';serverToken=''}};
}
return {query,create,LIMIT};
});
