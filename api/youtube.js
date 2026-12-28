// Official YouTube Data API: metadata only. Configure both secrets in the hosting environment.
// Do not expose a shared key via an unauthenticated proxy.
const crypto=require('node:crypto');
const eq=(a,b)=>{const x=Buffer.from(a||''),y=Buffer.from(b||'');return x.length===y.length&&crypto.timingSafeEqual(x,y)};
const channel=/^UC[A-Za-z0-9_-]{22}$/, video=/^[A-Za-z0-9_-]{11}$/, playlist=/^[A-Za-z0-9_-]{2,100}$/;
function query(op,q){
  const p=new URLSearchParams();let resource;
  const page=typeof q.page==='string'?q.page:'';
  if(page.length>500||!/^[A-Za-z0-9_\-+=]*$/.test(page))throw Error('Invalid page token');
  if(op==='channel'){
    resource='channels';p.set('part','snippet,contentDetails,statistics');
    const value=String(q.value||'');
    if(q.type==='id'&&channel.test(value))p.set('id',value);
    else if(q.type==='handle'&&/^@[^\s/?#]{1,100}$/u.test(value))p.set('forHandle',value);
    else if(q.type==='username'&&/^[A-Za-z0-9_-]{1,100}$/.test(value))p.set('forUsername',value);
    else throw Error('Use a channel ID, @handle, or legacy username');
  }else if(op==='playlists'){
    if(!channel.test(q.value||''))throw Error('Invalid channel ID');resource='playlists';p.set('part','snippet,contentDetails');p.set('channelId',q.value);p.set('maxResults','50');
  }else if(op==='playlist'){
    if(!playlist.test(q.value||''))throw Error('Invalid playlist ID');resource='playlists';p.set('part','snippet,contentDetails');p.set('id',q.value);
  }else if(op==='items'){
    if(!playlist.test(q.value||''))throw Error('Invalid playlist ID');resource='playlistItems';p.set('part','snippet,contentDetails');p.set('playlistId',q.value);p.set('maxResults','50');
  }else if(op==='videos'){
    const ids=String(q.value||'').split(',');if(!ids.length||ids.length>50||!ids.every(x=>video.test(x)))throw Error('Invalid video IDs');resource='videos';p.set('part','snippet,contentDetails,status');p.set('id',ids.join(','));
  }else throw Error('Unknown operation');
  if(page&&['playlists','items'].includes(op))p.set('pageToken',page);
  return {resource,p};
}
async function handler(req,res){
  res.setHeader('Cache-Control','no-store');
  if(req.method!=='GET')return res.status(405).json({error:'GET only'});
  const key=process.env.YOUTUBE_API_KEY,token=process.env.SLS_ACCESS_TOKEN;
  if(!key||!token)return res.status(503).json({error:'YouTube API is not configured',code:'not_configured'});
  if(!eq(req.headers.authorization,'Bearer '+token))return res.status(401).json({error:'Access token required',code:'unauthorized'});
  let args;try{args=query(req.query.op,req.query)}catch(e){return res.status(400).json({error:e.message,code:'invalid_request'})}
  args.p.set('key',key);
  try{const response=await fetch('https://www.googleapis.com/youtube/v3/'+args.resource+'?'+args.p,{signal:AbortSignal.timeout(12000)});const data=await response.json();
    if(!response.ok){const reason=data.error?.errors?.[0]?.reason||'upstream_error';return res.status(response.status===403||response.status===429?429:502).json({error:reason,code:reason});}
    return res.status(200).json({items:data.items||[],nextPageToken:data.nextPageToken||'',pageInfo:data.pageInfo||{}});
  }catch{return res.status(502).json({error:'YouTube temporarily unavailable',code:'network'})}
}
module.exports=handler;module.exports.query=query;
