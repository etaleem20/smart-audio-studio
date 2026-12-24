/* Local reading positions and bookmarks, per exact document. No network or account required. */
(function(root){
const KEY='studio.reading.v25';
function fingerprint(text){let a=2166136261,b=5381;for(let i=0;i<text.length;i++){const c=text.charCodeAt(i);a=Math.imul(a^c,16777619);b=Math.imul(b,33)^c}return text.length.toString(36)+'-'+(a>>>0).toString(36)+'-'+(b>>>0).toString(36)}
function create(storage){let docs={};try{const d=JSON.parse(storage.getItem(KEY)||'{}');if(d&&typeof d==='object'&&!Array.isArray(d))docs=d}catch{}
 const valid=p=>p&&Number.isInteger(p.paragraph)&&p.paragraph>0&&typeof p.scope==='string'&&(p.scope==='all'||/^\d+$/.test(p.scope));
 function get(key){const d=docs[key];return {last:valid(d?.last)?d.last:null,marks:Array.isArray(d?.marks)?d.marks.filter(valid):[]}}
 function save(key,next){if(!key)return false;const proposed={...docs,[key]:{...next,updated:Date.now()}};const sorted=Object.entries(proposed).sort((a,b)=>b[1].updated-a[1].updated);const bounded=Object.fromEntries(sorted.slice(0,100));try{storage.setItem(KEY,JSON.stringify(bounded));docs=bounded;return true}catch{return false}}
 function last(key,pos){if(!valid(pos))return false;const d=get(key);if(d.last?.paragraph===pos.paragraph&&d.last.scope===pos.scope&&!!d.last.complete===!!pos.complete)return true;return save(key,{...d,last:pos})}
 function add(key,pos){if(!valid(pos))return false;const d=get(key);if(d.marks.some(m=>m.paragraph===pos.paragraph&&m.scope===pos.scope))return true;return save(key,{...d,marks:[...d.marks,{...pos,id:Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8)}].slice(-100)})}
 function remove(key,id){const d=get(key);return save(key,{...d,marks:d.marks.filter(m=>m.id!==id)})}
 return {get,last,add,remove}
}
root.StudioReading={fingerprint,create};if(typeof module!=='undefined')module.exports=root.StudioReading;
})(typeof globalThis!=='undefined'?globalThis:this);