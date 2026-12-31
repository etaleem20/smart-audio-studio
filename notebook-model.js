(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.SLSNotebook=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const labels={lesson:'سبق',video:'ویڈیو',source:'علمی ماخذ',journal:'روزنامچہ'};
const limits={lesson:10000,video:2000,source:1500,journal:4000};
const normalize=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/[\u064b-\u065f\u0670\u0640]/g,'').replace(/\s+/g,' ').trim();
function safeURL(url){try{const u=new URL(url);return ['https:','http:'].includes(u.protocol)&&!u.username&&!u.password?u.href:''}catch{return ''}}
function collect(db,lessons=[],categories=[]){
 const media=db?.media||{},byLesson=new Map(lessons.map((l,i)=>[l.id,{...l,index:i}])),cat=new Map(categories.map(c=>c.slice(0,2))),rows=[];
 const add=(kind,id,body,info)=>{if(typeof body==='string'&&body.trim())rows.push({key:kind+':'+id,kind,id,body,...info})};
 for(const [id,p] of Object.entries(media.lessonProgress||{})){const l=byLesson.get(id);add('lesson',id,p?.notes,{title:l?.title||id,context:cat.get(l?.category)||'',scope:'education',index:l?.index,updated:Number(p?.updated)||0})}
 for(const [id,v] of Object.entries(media.videos||{})){const related=(v?.lessons||[]).map(x=>byLesson.get(x)?.title).filter(Boolean);add('video',id,v?.note,{title:v?.title||id,context:[v?.channelTitle,...related].filter(Boolean).join(' · '),scope:v?.scope||'education',inactive:!!v?.hidden,updated:Number(v?.updated)||0,url:/^[\w-]{11}$/.test(id)?'https://www.youtube.com/watch?v='+id:''})}
 for(const s of db?.items||[])add('source',s.id,s.sourceNotes,{title:s.title||s.id,context:cat.get(s.category)||'',scope:s.category==='listening'?'listening':'education',inactive:s.status==='archived',updated:0,url:safeURL(s.url)});
 for(const [d,p] of Object.entries(media.study?.days||{})){const l=byLesson.get(p?.lesson);add('journal',d,p?.note,{title:d,context:l?.title||'',scope:'journal',updated:Date.parse(d+'T00:00:00Z')||0})}
 return rows.sort((a,b)=>b.updated-a.updated||a.title.localeCompare(b.title)||a.key.localeCompare(b.key));
}
function filter(rows,{query='',kind='all',scope='all'}={}){const tokens=normalize(query).split(' ').filter(Boolean);return rows.filter(r=>{if(kind!=='all'&&kind!==r.kind||scope!=='all'&&scope!==r.scope)return false;const hay=normalize([r.title,r.body,r.context,labels[r.kind]].join(' '));return tokens.every(t=>hay.includes(t))})}
function record(db,kind,id){if(kind==='lesson')return [db?.media?.lessonProgress?.[id],'notes'];if(kind==='video')return [db?.media?.videos?.[id],'note'];if(kind==='source')return [db?.items?.find(x=>x.id===id),'sourceNotes'];if(kind==='journal')return [db?.media?.study?.days?.[id],'note'];return []}
function readNote(db,kind,id){const [obj,field]=record(db,kind,id);return obj?String(obj[field]||''):null}
function setNote(db,kind,id,value,expected){const [obj,field]=record(db,kind,id);if(!obj||kind==='journal')throw Error('اس نوٹ کو اصل ریکارڈ میں کھولیں۔');if(String(obj[field]||'')!==expected)throw Error('یہ نوٹ بدل چکا ہے۔ اسے دوبارہ کھولیں۔');if(typeof value!=='string'||value.length>limits[kind])throw Error('نوٹ کی مقررہ حد سے زیادہ متن ہے۔');obj[field]=value;if(kind==='lesson'||kind==='video')obj.updated=Date.now();return value}
function exportText(rows){return ['میری علمی نوٹ بک — ذاتی نوٹس',...rows.map(r=>[labels[r.kind]+' — '+r.title,r.context,r.inactive?'غیر فعال / پوشیدہ اندراج':'',r.body].filter(Boolean).join('\n'))].join('\n\n────────────────────\n\n')}
return {labels,limits,normalize,collect,filter,readNote,setNote,exportText,safeURL}
});
