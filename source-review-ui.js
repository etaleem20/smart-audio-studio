(function(){
'use strict';
const $=id=>document.getElementById(id),panel=$('sourceReviewPanel'),data=window.SLSBookmarkStarter?.items;if(!panel||!data?.length)return;
const rows=window.SLSSourceReview.build(data,window.SLSLessons,window.SLSWebsiteReview,window.SLSTopics);
const states={excerpt:'قابلِ استعمال اقتباس',limited:'عنوان یا محدود معلومات',unavailable:'دستیاب نہیں',title:'یوٹیوب: عنوانی شناخت، مکمل سماعت باقی',pending:'مزید جانچ باقی'};
const roles={personal:'ذاتی انگلش سماعت',reference:'براہ راست نصابی حوالہ',candidate:'عنوان سے ممکنہ متعلقہ سبق',supplement:'مزید مطالعہ یا چینل ذخیرہ'};
const n=(field,value)=>rows.filter(r=>r[field]===value).length;
panel.hidden=false;$('sourceReviewSummary').textContent=rows.length+' منتخب روابط — '+n('status','excerpt')+' مفید اقتباسات، '+n('status','limited')+' محدود ویب معلومات، '+n('status','unavailable')+' ناقابلِ رسائی، '+n('status','title')+' یوٹیوب عنوانی ریکارڈ۔';
$('sourceReviewRoles').textContent=Object.keys(roles).map(k=>roles[k]+': '+n('role',k)).join(' • ');
let page=0;function render(){const q=$('sourceReviewSearch').value.trim().toLowerCase(),s=$('sourceReviewStatus').value,r=$('sourceReviewRole').value;const filtered=rows.filter(x=>(s==='all'||s===x.status)&&(r==='all'||r===x.role)&&(!q||[x.title,x.url,...x.lessons.map(l=>l.title)].join(' ').toLowerCase().includes(q)));const max=Math.max(1,Math.ceil(filtered.length/15));page=Math.min(page,max-1);const box=$('sourceReviewList');box.replaceChildren();for(const x of filtered.slice(page*15,(page+1)*15)){const row=document.createElement('article');row.className='source-review-row';const a=document.createElement('a');a.textContent=x.title;a.dir='auto';if(window.SLSSourceReview.canonical(x.url)){a.href=x.url;a.target='_blank';a.rel='noopener noreferrer'}row.append(a);const p=document.createElement('p');p.className='helper';p.textContent=states[x.status]+' — '+roles[x.role];row.append(p);if(x.lessons.length){const l=document.createElement('p');l.className='helper';l.textContent=x.lessons.map(l=>l.title).join('؛ ');row.append(l)}box.append(row)}$('sourceReviewPage').textContent=filtered.length+' روابط — صفحہ '+(page+1)+' / '+max;$('sourceReviewPrev').disabled=page===0;$('sourceReviewNext').disabled=page>=max-1}
for(const id of ['sourceReviewSearch','sourceReviewStatus','sourceReviewRole'])$(id).addEventListener(id==='sourceReviewSearch'?'input':'change',()=>{page=0;render()});
$('sourceReviewPrev').onclick=()=>{page--;render()};$('sourceReviewNext').onclick=()=>{page++;render()};render();
})();
