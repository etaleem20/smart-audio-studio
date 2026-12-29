/* Local IndexedDB snapshot store; old localStorage records remain readable. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.SLSRecordStore=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
function open(indexed=globalThis.indexedDB){
 if(!indexed)return Promise.resolve(null);
 return new Promise(resolve=>{let req;try{req=indexed.open('smart-learning-records',1)}catch{return resolve(null)}req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains('snapshots'))req.result.createObjectStore('snapshots')};req.onerror=()=>resolve(null);req.onblocked=()=>resolve(null);req.onsuccess=()=>{const db=req.result;db.onversionchange=()=>db.close();
 resolve({get(key='current'){return new Promise((yes,no)=>{const t=db.transaction('snapshots','readonly'),r=t.objectStore('snapshots').get(key);r.onsuccess=()=>yes(r.result||null);r.onerror=()=>no(r.error)})},put(value,key='current'){return new Promise((yes,no)=>{const t=db.transaction('snapshots','readwrite');t.objectStore('snapshots').put(value,key);t.oncomplete=()=>yes(true);t.onerror=()=>no(t.error);t.onabort=()=>no(t.error)})}})}})
}
return {open};
});
