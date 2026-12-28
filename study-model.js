/* Daily goals, honest time accounting, spaced review. No external service. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.SLSStudy=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const KINDS=['lesson','review','listening','extra'],DEFAULT={lesson:25,review:10,listening:15,extra:10},INTERVALS=[1,3,7,14,30],ID=/^[a-z0-9-]{1,50}$/;
const clamp=(v,max)=>Math.max(0,Math.min(max,Number.isFinite(Number(v))?Number(v):0)),list=x=>Array.isArray(x)?x:[],unique=x=>[...new Set(x)];
function day(d=new Date()){const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Karachi',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(d);const p=Object.fromEntries(parts.map(x=>[x.type,x.value]));return p.year+'-'+p.month+'-'+p.day}
function validDay(s){return typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s+'T00:00:00Z'))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s}
function shift(s,n){const d=new Date(s+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)}
function amounts(x={},max=86400){return Object.fromEntries(KINDS.map(k=>[k,clamp(x?.[k],max)]))}
function goals(x){return Object.fromEntries(KINDS.map(k=>[k,Number.isFinite(Number(x?.[k]))?Math.round(clamp(x[k],180)):DEFAULT[k]]))}
function blank(){return {goals:{...DEFAULT},days:{},reviews:{}}}
function ids(x){return unique(list(x).filter(v=>typeof v==='string'&&ID.test(v)))}
function valid(raw){const s=blank();if(!raw||typeof raw!=='object')return s;s.goals=goals(raw.goals);for(const [d,v] of Object.entries(raw.days||{})){if(!validDay(d)||!v||typeof v!=='object')continue;s.days[d]={goals:goals(v.goals||s.goals),rest:!!v.rest,lesson:ID.test(v.lesson||'')?v.lesson:'',reviewIds:ids(v.reviewIds).slice(0,3),completed:ids(v.completed),reviewed:ids(v.reviewed),reviewPassed:ids(v.reviewPassed),manual:amounts(v.manual),timer:amounts(v.timer),video:amounts(v.video),attempts:Math.floor(clamp(v.attempts,10000)),correct:Math.floor(clamp(v.correct,Math.floor(clamp(v.attempts,10000))))}}
 for(const [id,r] of Object.entries(raw.reviews||{})){if(!ID.test(id)||!r||typeof r!=='object')continue;s.reviews[id]={due:validDay(r.due)?r.due:'',stage:Math.floor(clamp(r.stage,INTERVALS.length-1)),lastDay:validDay(r.lastDay)?r.lastDay:'',lastResult:['pass','retry'].includes(r.lastResult)?r.lastResult:'',lastPassBase:Math.floor(clamp(r.lastPassBase,INTERVALS.length-1))}}
 return s}
function entry(s,d){if(!validDay(d))throw Error('Invalid date');return s.days[d]||(s.days[d]={goals:{...s.goals},rest:false,lesson:'',reviewIds:[],completed:[],reviewed:[],reviewPassed:[],manual:amounts(),timer:amounts(),video:amounts(),attempts:0,correct:0})}
function due(s,lessons,isDone,d){return lessons.filter((l,i)=>isDone(i)).filter(l=>{const r=s.reviews[l.id];return !r?.due||r.due<=d}).sort((a,b)=>(s.reviews[a.id]?.due||'').localeCompare(s.reviews[b.id]?.due||''))}
function plan(s,lessons,isDone,d){const p=entry(s,d),pending=lessons.find((_,i)=>!isDone(i));if(!p.lesson&&pending&&p.goals.lesson>0)p.lesson=pending.id;const dueIds=due(s,lessons,isDone,d).map(l=>l.id);if(p.goals.review>0){const keep=p.reviewIds.filter(id=>lessons.some(l=>l.id===id));for(const id of dueIds)if(keep.length<3&&!keep.includes(id)&&!p.reviewed.includes(id))keep.push(id);p.reviewIds=keep}return p}
function changeGoals(s,d,next){s.goals=goals(next);entry(s,d).goals={...s.goals};return s.goals}
function attempt(s,d,correct){const p=entry(s,d);p.attempts++;if(correct)p.correct++}
function complete(s,id,d){const p=entry(s,d);if(!p.completed.includes(id))p.completed.push(id);if(!s.reviews[id])s.reviews[id]={due:shift(d,1),stage:0,lastDay:'',lastResult:'',lastPassBase:0}}
function review(s,id,d,correct){const p=entry(s,d);const r=s.reviews[id]||(s.reviews[id]={due:d,stage:0,lastDay:'',lastResult:'',lastPassBase:0});if(!p.reviewed.includes(id))p.reviewed.push(id);
 // Same-day repeated submissions never advance the spacing twice; a successful review stays successful.
 if(r.lastDay===d&&r.lastResult==='pass')return r;
 if(correct){const base=Math.min(INTERVALS.length-1,r.stage+1);r.lastPassBase=r.stage;r.stage=base;r.due=shift(d,INTERVALS[base]);r.lastResult='pass';if(!p.reviewPassed.includes(id))p.reviewPassed.push(id)}else{r.stage=0;r.due=shift(d,1);r.lastResult='retry'}
 r.lastDay=d;return r}
function add(s,d,type,kind,seconds){if(!['manual','timer','video'].includes(type)||!KINDS.includes(kind))return;const p=entry(s,d);p[type][kind]=Math.min(86400,p[type][kind]+clamp(seconds,86400))}
function removeManual(s,d,k,seconds){if(!KINDS.includes(k))return;const p=entry(s,d);p.manual[k]=Math.max(0,p.manual[k]-clamp(seconds,86400))}
function videoKind(v,context){if(v.scope==='listening')return 'listening';if(context==='review'||context==='lesson'||context==='extra')return context;return v.lessons?.length?'lesson':'extra'}
function stats(s,oldVideo={},d){const p=s.days[d],v=amounts(p?.video),t=amounts(p?.timer),m=amounts(p?.manual),sum=o=>KINDS.reduce((n,k)=>n+o[k],0),recordedVideo=clamp(oldVideo[d],86400*4),videoTotal=Math.max(sum(v),recordedVideo);return {date:d,goals:p?.goals||s.goals,rest:!!p?.rest,planned:!!p,manual:sum(m),timer:sum(t),video:videoTotal,oldVideo:Math.max(0,videoTotal-sum(v)),byKind:Object.fromEntries(KINDS.map(k=>[k,v[k]+m[k]+t[k]])),total:videoTotal+sum(m)+sum(t),newLessons:p?.completed.length||0,reviews:p?.reviewed.length||0,reviewPassed:p?.reviewPassed.length||0,attempts:p?.attempts||0,correct:p?.correct||0}}
function history(s,oldVideo,d,days=7){const keys=days===0?unique([...Object.keys(s.days),...Object.keys(oldVideo)]).filter(k=>validDay(k)&&k<=d).sort().reverse():Array.from({length:days},(_,i)=>shift(d,-i));return keys.map(k=>stats(s,oldVideo,k))}
function aggregate(rows){return rows.reduce((a,r)=>{for(const k of ['total','video','timer','manual','oldVideo','newLessons','reviews','reviewPassed','attempts','correct'])a[k]+=r[k];if(r.total>0||r.newLessons||r.reviews||r.attempts)a.activeDays++;return a},{total:0,video:0,timer:0,manual:0,oldVideo:0,newLessons:0,reviews:0,reviewPassed:0,attempts:0,correct:0,activeDays:0})}
return {KINDS,DEFAULT,INTERVALS,blank,valid,day,shift,entry,goals,plan,due,changeGoals,attempt,complete,review,add,removeManual,videoKind,stats,history,aggregate};
});
