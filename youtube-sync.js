/* Resumable metadata import. Progress, notes, manual language and archive flags are never reset. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.SLSYoutubeSync=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const uniq=a=>[...new Set(a)];
async function hydrate(M,m,request,ids,scope,force=false){
 const targets=uniq(ids).filter(id=>M.VIDEO.test(id)&&m.videos[id]&&(force||!m.videos[id].metadataAt||Date.now()-m.videos[id].metadataAt>=29*864e5));
 for(let k=0;k<targets.length;k+=50){const batch=targets.slice(k,k+50),r=await request('videos',batch.join(','));M.applyMetadata(m,r.items,scope);const found=new Set(r.items.map(x=>x.id));for(const id of batch)if(!found.has(id)){const v=m.videos[id];v.metadataAt=Date.now();v.available=false;if(!['done','skipped'].includes(v.state))v.state='unavailable';}}
}
async function run({M,m,g,request,checkpoint,stop=()=>false,onProgress=()=>{},refresh=false}){
 if(!g||g.state!=='active')return 'skipped';
 async function save(){g.lastSync=Date.now();if(!await checkpoint())throw Error('محفوظ کاری ناکام؛ پہلے بیک اپ لیں۔');onProgress(g)}
 function halted(){return stop()||g.state!=='active'||m.groups[g.id]!==g}
 if(refresh&&g.fullyLoaded){g.fullyLoaded=false;g.phase=g.kind==='channel'?'uploads':'items';g.nextPage='';g.playlistPage='';g.playlistCursor=0;g.metadataRefresh=true;g.scanMembers=null;g.scanPlaylists=null;g.uploadsLoaded=false;g.playlistsLoaded=false;g.playlistSyncStarted=false;await save()}
 if(g.fullyLoaded)return 'complete';
 async function items(target,playlist){
  const r=await request('items',playlist,'',target.nextPage||'');const ids=[];if(!Array.isArray(target.scanMembers))target.scanMembers=target.nextPage?target.members.slice():[];
  for(const it of r.items){const id=it.contentDetails?.videoId||it.snippet?.resourceId?.videoId;if(!M.VIDEO.test(id))continue;const v=M.attach(m,target,id);ids.push(id);if(v.title===id&&it.snippet?.title){v.title=String(it.snippet.title).slice(0,400);v.apiTitleAt=Date.now()}}
  await hydrate(M,m,request,ids,target.scope,!!g.metadataRefresh);
  const next=r.nextPageToken||'';if(next&&next===target.nextPage)throw Error('YouTube نے وہی صفحہ دوبارہ دیا؛ دوبارہ کوشش کریں۔');
  target.scanMembers=uniq([...target.scanMembers,...ids]);target.nextPage=next;
  if(!next){const current=uniq([...target.scanMembers,...(target.manualMembers||[])]);target.formerMembers=uniq([...(target.formerMembers||[]),...target.members.filter(id=>!current.includes(id))]).filter(id=>!current.includes(id));target.members=current;target.scanMembers=null}
  target.reportedTotal=target.kind==='playlist'&&Number.isFinite(r.pageInfo?.totalResults)?r.pageInfo.totalResults:target.reportedTotal;
  target.lastSync=Date.now();target.membershipAt=Date.now();
  await save();return !next;
 }
 if(g.kind==='playlist'){
  if(!g.channelId||!g.apiMetaAt||(g.metadataRefresh&&!g.nextPage)){const r=await request('playlist',g.lookup);const p=r.items[0];if(!p)throw Error('یہ پلے لسٹ نہیں ملی؛ سابقہ ریکارڈ برقرار ہے۔');if(p){g.originalTitle=g.originalTitle||g.title;g.title=p.snippet?.title||g.title;g.channelId=p.snippet?.channelId||g.channelId;g.reportedTotal=Number(p.contentDetails?.itemCount)||0;g.apiMetaAt=Date.now()}await save()}
  while(!halted()){if(await items(g,g.lookup)){g.fullyLoaded=true;g.phase='complete';g.metadataRefresh=false;g.notice='دستیاب پلے لسٹ مکمل حاصل ہوئی۔';await save();return 'complete'}}
  return 'paused';
 }
 if(!g.channelId||!g.uploads||!g.apiMetaAt||(g.metadataRefresh&&!g.uploadsLoaded&&!g.nextPage)){
  const r=await request('channel',g.channelId||g.lookup,g.channelId?'id':g.lookupType),ch=r.items[0];if(!ch)throw Error('چینل نہیں ملا؛ موجودہ @handle چیک کریں۔');
  g.channelId=ch.id;g.uploads=ch.contentDetails?.relatedPlaylists?.uploads||'';g.originalTitle=g.originalTitle||g.title;g.title=ch.snippet?.title||g.title;g.reportedTotal=Number(ch.statistics?.videoCount)||0;g.apiMetaAt=Date.now();await save();
 }
 if(g.phase==='uploads'){
  if(!g.uploads)throw Error('چینل کی uploads playlist دستیاب نہیں۔');
  while(!halted()){if(await items(g,g.uploads)){g.uploadsLoaded=true;g.phase='playlists';g.playlistPage='';await save();break}}
 }
 if(halted())return 'paused';
 if(g.phase==='playlists'){
  while(!halted()){
   const r=await request('playlists',g.channelId,'',g.playlistPage||'');if(!Array.isArray(g.scanPlaylists))g.scanPlaylists=g.playlistPage?g.playlists.slice():[];
   for(const row of r.items){if(!M.LIST.test(row.id))continue;const p=M.group(m,'playlist',row.id,{title:row.id,url:'https://www.youtube.com/playlist?list='+row.id,scope:g.scope});p.originalTitle=p.originalTitle||(!p.apiMetaAt&&p.title!==row.id?p.title:row.id);p.title=row.snippet?.title||p.title;p.channelId=g.channelId;p.reportedTotal=Number(row.contentDetails?.itemCount)||0;p.apiMetaAt=Date.now();if(!g.playlists.includes(p.id))g.playlists.push(p.id);if(!g.scanPlaylists.includes(p.id))g.scanPlaylists.push(p.id)}
   const next=r.nextPageToken||'';if(next&&next===g.playlistPage)throw Error('YouTube نے وہی صفحہ دوبارہ دیا۔');g.playlistPage=next;g.membershipAt=Date.now();
   if(!next){const current=uniq(g.scanPlaylists);g.formerPlaylists=uniq([...(g.formerPlaylists||[]),...g.playlists.filter(id=>!current.includes(id))]).filter(id=>!current.includes(id));g.playlists=current;g.scanPlaylists=null;g.playlistsLoaded=true;g.phase='memberships';g.playlistCursor=0;g.playlistSyncStarted=false}await save();if(!next)break;
  }
 }
 if(halted())return 'paused';
 if(g.phase==='memberships'){
  while(g.playlistCursor<g.playlists.length&&!halted()){
   const p=m.groups[g.playlists[g.playlistCursor]];
   if(!p||p.state!=='active'){g.playlistCursor++;g.playlistSyncStarted=false;await save();continue}
   if(!g.playlistSyncStarted){if(g.metadataRefresh){p.fullyLoaded=false;p.nextPage='';p.scanMembers=null}g.playlistSyncStarted=true;await save()}
   if(!p.fullyLoaded){if(await items(p,p.lookup)){p.fullyLoaded=true;p.phase='complete';p.notice='دستیاب پلے لسٹ مکمل حاصل ہوئی۔';await save()}}
   if(p.fullyLoaded){g.playlistCursor++;g.playlistSyncStarted=false;await save()}
  }
  if(halted())return 'paused';
  g.phase='complete';
 }
 if(g.phase==='complete'){g.fullyLoaded=true;g.metadataRefresh=false;g.notice='دستیاب چینل uploads اور فعال عوامی پلے لسٹس حاصل ہو گئیں۔';await save();return 'complete'}
 return 'paused';
}
return {hydrate,run};
});
