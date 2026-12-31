(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.SLSSourceReview=api})(globalThis,function(){
'use strict';
function canonical(value){try{const u=new URL(value);if(!['https:','http:'].includes(u.protocol))return '';return u.hostname.replace(/^www\./,'')+u.pathname.replace(/\/$/,'')+u.search}catch{return ''}}
function youtube(value){try{const host=new URL(value).hostname;return host==='youtu.be'||host==='youtube.com'||host.endsWith('.youtube.com')}catch{return false}}
function build(items,lessons,evidence,matcher){const refs=new Map,ev=new Map;for(const [url,status] of Object.entries(evidence||{}))ev.set(canonical(url),status);for(const l of lessons)for(const ref of l.refs||[]){const key=canonical(ref.url);if(!key)continue;if(!refs.has(key))refs.set(key,[]);if(!refs.get(key).includes(l))refs.get(key).push(l)}
return (items||[]).map(item=>{const key=canonical(item.url),direct=refs.get(key)||[],isYT=youtube(item.url),possible=direct.length?[]:lessons.filter(l=>matcher?.match({title:item.title,lessons:[]},l.id));const personal=item.category==='listening';return {...item,status:isYT?'title':ev.get(key)||'pending',role:personal?'personal':direct.length?'reference':possible.length?'candidate':'supplement',lessons:personal?[]:direct.length?direct:possible}})}
return {canonical,youtube,build};
});
