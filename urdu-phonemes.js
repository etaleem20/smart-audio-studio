/* Explicit Urdu pronunciation overrides, revision 25. IPA is passed to the existing neural models, not printed to the caption. */
(function(root){
const strip=s=>s.normalize('NFKC').replace(/[\p{M}\p{Cf}]/gu,'');
const lex={
 'تقریبا':'təqɾiːbən','تقریبن':'təqɾiːbən','فورا':'fɔːɾən','فورن':'fɔːɾən','مثلا':'məsələn','مثلن':'məsələn','عموما':'ʊmuːmən','عمومن':'ʊmuːmən','خصوصا':'xʊsuːsən','خصوصن':'xʊsuːsən','یقینا':'jəqiːnən','یقینن':'jəqiːnən','عملا':'əmələn','قطعا':'qət̪ən','اولا':'əʋʋələn','ثانیا':'saːnɪjən',
 'انسٹھ':'ʊnsəʈʰ','اننسٹھ':'ʊnsəʈʰ','اونسٹھ':'ʊnsəʈʰ','اٹھاون':'əʈʰaːʋən',
 'سڑسٹھ':'səɽsəʈʰ','تہتر':'t̪əɦət̪ːəɾ','تیہتر':'t̪əɦət̪ːəɾ','تہتّر':'t̪əɦət̪ːəɾ',
 'پچھتر':'pətʃʰət̪ːəɾ','پچہتر':'pətʃʰət̪ːəɾ','پچتر':'pətʃʰət̪ːəɾ','اناسی':'ʊnaːsiː','انہتر':'ʊnəɦət̪ːəɾ',
 'اعشاریہ':'ɪʃaːɾɪjaː','اعشاریے':'ɪʃaːɾɪjeː','اعشاریاں':'ɪʃaːɾɪjaː̃',
 'ڈالر':'ɖaːləɾ','ڈالرز':'ɖaːləɾz','سڈنی':'sɪɖniː','کرپٹو':'kɾɪpʈoː','ییلڈ':'jiːld','یلڈ':'jiːld',
 'نیویارک':'njuː jɔːɾk','نیسڈیک':'næsdæk','نیسڈک':'næsdæk','نسڈک':'næsdæk'
};
const ending={'ً':'ə','ٍ':'ɪ','ٌ':'ʊ'},marks={'ً':'َ','ٍ':'ِ','ٌ':'ُ'};
const letters={ا:'',ب:'b',ت:'t̪',تھ:'t̪ʰ',ث:'s',ج:'dʒ',چ:'tʃ',چھ:'tʃʰ',ح:'h',خ:'x',د:'d̪',دھ:'d̪ʰ',ر:'ɾ',ز:'z',س:'s',ش:'ʃ',ص:'s',ض:'z',ط:'t̪',ظ:'z',ع:'',غ:'ɣ',ف:'f',ق:'q',ک:'k',کھ:'kʰ',گ:'ɡ',ل:'l',م:'m',ن:'n',ہ:'h',و:'ʋ',ی:'j'};
const wordPattern=/(?:(?=\p{L})\p{Script=Arabic}|\p{M})+/gu;
function tanween(word){const mark=[...word].find(c=>ending[c]);if(!mark)return null;const k=strip(word);const base=mark==='ً'&&k.length>1&&k.endsWith('ا')?k.slice(0,-1):k;return {mark,base,ipa:ending[mark]+'n'}}
function speechText(text){return String(text).replace(wordPattern,word=>{
 const k=strip(word),known={تقریبا:'تقریبَن',تقریبن:'تقریبَن',فورا:'فَورَن',فورن:'فَورَن',مثلا:'مَثَلَن',مثلن:'مَثَلَن',عموما:'عُمُومَن',عمومن:'عُمُومَن',خصوصا:'خُصُوصَن',خصوصن:'خُصُوصَن',یقینا:'یَقِینَن',یقینن:'یَقِینَن'};
 if(known[k])return known[k];const t=tanween(word);if(!t)return word;
 // Replace the written nunation with an audible, explicit noon for a phonemizer that ignores marks.
 let base=word.replace(/[ًٌٍ]/gu,'');if(t.mark==='ً'&&t.base!==k)base=base.replace(/ا[\p{M}]*$/u,'');
 return base.replace(/[َُِْ]$/u,'')+marks[t.mark]+'ن';
 })}
function hasTanween(text){return speechText(text)!==text}
function spoken(word,after=''){
 const k=strip(word),t=tanween(word);if(t&&Object.hasOwn(letters,t.base))return letters[t.base]+t.ipa;
 if(k==='اس'||k==='ان'){if(word.includes('ُ'))return k==='اس'?'ʊs':'ʊn';if(word.includes('ِ'))return k==='اس'?'ɪs':'ɪn';if(word.includes('َ'))return k==='اس'?'əs':'ən';return null}
 if(k==='بہتر'&&(/ّ/.test(word)||/^\s+(?:فیصد|ڈالر|روپے|افراد|پوائنٹس|سال|دن|منٹ|گھنٹے|اعشاریہ|لاکھ|ہزار|کروڑ|ارب)(?![\p{L}\p{M}])/u.test(after)))return 'bəɦət̪ːəɾ';
 const simple={ا:'',ب:'b',ت:'t̪',تھ:'t̪ʰ',ج:'dʒ'};
 for(const [written,phone] of Object.entries(simple)){
  if(k===written){const vowel=word.includes('َ')?'ə':word.includes('ِ')?'ɪ':word.includes('ُ')?'ʊ':null;if(vowel)return phone+vowel}
  if(written!=='ا'){if(k===written+'ا')return phone+'aː';if(k===written+'ی')return phone+'iː';if(k===written+'و'&&word.includes('ُ'))return phone+'uː'}
 }
 if(k==='آ')return 'aː';
 return lex[k]||null;
}
function segments(text){
 const out=[];let end=0;const matches=[...text.matchAll(/(?:(?=\p{L})\p{Script=Arabic}|\p{M})+/gu)];
 for(let i=0;i<matches.length;i++){
  const m=matches[i],next=matches[i+1];let to=m.index+m[0].length,ipa;
  if(next&&/^\s+$/.test(text.slice(to,next.index))&&strip(m[0])==='نیو'&&strip(next[0])==='یارک'){ipa=lex['نیویارک'];to=next.index+next[0].length;i++}
  else ipa=spoken(m[0],text.slice(to));
  const t=!ipa&&tanween(m[0]);if(!ipa&&!t)continue;if(m.index>end)out.push({plain:text.slice(end,m.index)});
  if(ipa)out.push({ipa});else {let base=m[0].replace(/[ًٌٍ]/gu,'');if(t.mark==='ً'&&t.base!==strip(m[0]))base=base.replace(/ا[\p{M}]*$/u,'');out.push({plain:base,tanween:t.ipa})}end=to;
 }
 if(end<text.length)out.push({plain:text.slice(end)});return out;
}
function compose(parts,raw){
 let out=[],n=0;const addSpace=()=>{if(out.length&&out.at(-1)!==' ')out.push(' ')};
 const punct={'۔':'.','،':',','؛':';','؟':'?','…':'…'};
 for(const p of parts){
  if(p.ipa){out.push(...p.ipa.normalize('NFD'));continue}
  const s=p.plain;if(/^\s/.test(s))addSpace();
  if(/[\p{L}\p{N}]/u.test(s)){
   let ph=raw[n++];if(!Array.isArray(ph))throw Error('Missing phoneme output');
   ph=[...ph.join('').normalize('NFD').trim()];if(!/[.۔!?؟,،;؛:]$/.test(s.trim()))while(ph.at(-1)==='.')ph.pop();
   if(p.tanween){while(ph.length&&/[.əɐaɪʊiueoː]/u.test(ph.at(-1)))ph.pop();ph.push(...p.tanween)}out.push(...ph);
  }else for(const c of s.trim())if(/[.۔!?؟,،;؛:…]/u.test(c))out.push(punct[c]||c);
  if(/\s$/.test(s))addSpace();
 }
 while(out.at(-1)===' ')out.pop();return out;
}
function ids(phonemes,map){
 const pad=map['_'],bos=map['^'],eos=map['$'];if(!pad||!bos||!eos)throw Error('Unsupported Piper phoneme map');
 const out=[...bos,...pad],near={'ɾ':'r','ɽ':'r','ɦ':'h','ʋ':'v','æ':'ɛ','ɑ':'a','ɖ':'d','ʈ':'t','ʊ':'u','ɪ':'i','ə':'ɐ','ɔ':'o'};
 for(const p of phonemes){const a=map[p]||map[near[p]];if(a){out.push(...a,...pad);continue}if(/\p{M}/u.test(p)||p==='ˈ'||p==='ˌ')continue;throw Error('Unsupported IPA symbol '+p)}
 return out.concat(eos);
}
root.StudioUrduPhones={spoken,segments,compose,ids,speechText,hasTanween};if(typeof module!=='undefined')module.exports=root.StudioUrduPhones;
})(typeof globalThis!=='undefined'?globalThis:this);