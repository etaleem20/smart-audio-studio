const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),M=require('../media-model.js');
const cwd=path.join(__dirname,'..'),ctx=vm.createContext({window:{}});
for(const file of ['lesson-data.js','curriculum.js','curriculum-extension.js','curriculum-final.js','reference-audit.js'])vm.runInContext(fs.readFileSync(path.join(cwd,file),'utf8'),ctx);
const {SLSLessons:L,SLSCurriculum:C}=ctx.window;
assert.equal(L.length,108);assert.equal(new Set(L.map(x=>x.id)).size,L.length);
assert.equal(Object.keys(C.order).length,9);assert.deepEqual(Array.from(L.map(x=>x.id)),Array.from(Object.values(C.order).flat()));
assert.equal(C.sources.length,110);assert.equal(C.sources.filter(x=>x.origin==='bookmark').length,48);
assert.equal(C.videos.length,10);const A=ctx.window.SLSReferenceAudit;assert.equal(Object.keys(A).length,C.sources.length);for(const x of C.sources)assert.ok(['content','limited','pending'].includes(A[x.id]?.status),x.id);assert.ok(Object.values(A).filter(x=>x.status==='limited').length>0);
for(const l of L){assert.ok(l.body.length>200);assert.ok(l.exercise.length>20);assert.ok(l.choices.length===3);assert.ok(Number.isInteger(l.answer)&&l.answer>=0&&l.answer<l.choices.length);assert.ok(l.refs.length>=1&&l.refs.every(r=>C.sources.some(x=>x.id===r.id&&x.url===r.url)));assert.doesNotThrow(()=>new RegExp(l.terms,'iu'));assert.ok(l.source===l.refs[0].url)}
for(const v of C.videos){assert.ok(M.VIDEO.test(v.id));assert.ok(v.lessons.every(id=>L.some(l=>l.id===id)))}
const baseline=vm.createContext({window:{}});for(const f of ['lesson-data.js','curriculum.js','curriculum-extension.js'])vm.runInContext(fs.readFileSync(path.join(cwd,f),'utf8'),baseline);
const oldLessons=baseline.window.SLSLessons;assert.equal(oldLessons.length,62);assert.equal(ctx.window.SLSFinalLessonIds.length,46);
for(const old of oldLessons)assert.equal(JSON.stringify(L.find(x=>x.id===old.id)),JSON.stringify(old),old.id);
for(const [cat,ids] of Object.entries(baseline.window.SLSCurriculum.order))assert.deepEqual(Array.from(C.order[cat]).filter(id=>ids.includes(id)),Array.from(ids));
assert.equal(Object.values(A).filter(x=>x.status==='content').length,100);assert.equal(Object.values(A).filter(x=>x.status==='limited').length,10);
const map=L.filter(x=>Number.isInteger(x.legacyIndex));assert.equal(map.length,12);for(let i=0;i<12;i++){const l=map.find(x=>x.legacyIndex===i);assert.equal(l.id,'intro-'+(i+1))}
const old={videos:{},groups:{},lessonProgress:{'intro-4':{done:true,notes:'old notes',attempts:1}},daily:{},selected:'intro-4',scope:'education'};const newState=M.validate(old);assert.equal(newState.lessonProgress['intro-4'].notes,'old notes');assert.equal(newState.lessonProgress['intro-4'].done,true);assert.equal(newState.selected,'intro-4');
const html=fs.readFileSync(path.join(cwd,'studio.html'),'utf8');assert.ok(html.includes('curriculum.js'));assert.ok(html.includes('lessonList'));assert.ok(html.includes('homeCategories'));assert.ok(html.includes('sourceCatalog'));
console.log('PASS: 108 unique lessons, 9 ordered categories, 110 sources, 10 candidates, all answers/references/terms, 12 original IDs and saved progress preserved');
