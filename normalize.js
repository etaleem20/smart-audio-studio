(function(root){
const names='صفر ایک دو تین چار پانچ چھ سات آٹھ نو دس گیارہ بارہ تیرہ چودہ پندرہ سولہ سترہ اٹھارہ انیس بیس اکیس بائیس تئیس چوبیس پچیس چھبیس ستائیس اٹھائیس انتیس تیس اکتیس بتیس تینتیس چونتیس پینتیس چھتیس سینتیس اڑتیس انتالیس چالیس اکتالیس بیالیس تینتالیس چوالیس پینتالیس چھیالیس سینتالیس اڑتالیس انچاس پچاس اکیاون باون ترپن چوّن پچپن چھپن ستاون اٹھاون انسٹھ ساٹھ اکسٹھ باسٹھ تریسٹھ چونسٹھ پینسٹھ چھیاسٹھ سڑسٹھ اڑسٹھ انہتر ستر اکہتر بہتر تہتر چوہتر پچھتر چھہتر ستتر اٹھہتر اناسی اسی اکیاسی بیاسی تراسی چوراسی پچاسی چھیاسی ستاسی اٹھاسی نواسی نوے اکانوے بانوے ترانوے چورانوے پچانوے چھیانوے ستانوے اٹھانوے ننانوے'.split(' ');
const digits=s=>s.replace(/[۰-۹٠-٩]/g,c=>String(c.charCodeAt(0)-(c.charCodeAt(0)>=1776?1776:1632)));
function integer(n){n=BigInt(n);if(n<100n)return names[Number(n)];let out=[];for(const [k,label] of [[1000000000000n,'ٹریلین'],[1000000000n,'ارب'],[10000000n,'کروڑ'],[100000n,'لاکھ'],[1000n,'ہزار'],[100n,'سو']])if(n>=k){out.push(integer(n/k)+' '+label);n%=k}if(n)out.push(names[Number(n)]);return out.join(' ')}
function num(s){s=digits(s).replace(/[,،٬]/g,'').replace('٫','.');let [whole,frac]=s.split('.');if(!/^\d+$/.test(whole)||whole.length>30)return s;return integer(whole)+(frac?' اعشاریہ '+[...frac].map(x=>names[+x]??x).join(' '):'')}
const terms={Dominance:'ڈومیننس',Sentiment:'سینٹیمنٹ',Technical:'ٹیکنیکل',Fundamental:'فنڈامینٹل',Analysis:'تجزیہ',ResistanceZone:'ریزسٹنس زون',Zone:'زون',Zones:'زونز',Risk:'رِسک',Reward:'ریوارڈ',Rate:'ریٹ',Rates:'ریٹس',Snapshot:'اسنیپ شاٹ',Source:'ذریعہ',CoinGecko:'کوائن گیکو',CoinGlass:'کوائن گلاس',Finnhub:'فن ہب',Tradingview:'ٹریڈنگ ویو',CryptoQuant:'کرپٹو کوانٹ',Net:'خالص',Capital:'سرمایہ',Flow:'فلو',Flows:'فلوز',News:'خبریں',Session:'سیشن',Sydney:'سِڈنی',Tokyo:'ٹوکیو',London:'لندن',NewYork:'نیویارک',Gold:'سونا',Psychological:'نفسیاتی',Pivot:'پیوٹ',Classic:'کلاسک',WalletAddress:'والِٹ ایڈریس',WalletBalance:'والِٹ بیلنس',Price:'قیمت',Marketcap:'مارکیٹ کیپ',Token:'ٹوکن',Tokens:'ٹوکنز',Exchange:'ایکسچینج',Exchanges:'ایکسچینجز',Onchain:'آن چین',Offchain:'آف چین',DeFi:'ڈی فائی',Open:'اوپن',Interest:'اِنٹرسٹ',Fear:'خوف',Greed:'لالچ',Index:'اِنڈیکس',Trading:'ٹریڈنگ',Trend:'رجحان',Bull:'بُل',Bear:'بیئر',Flash:'فلیش',Crash:'کریش',Pump:'پمپ',Dump:'ڈمپ',Fed:'فیڈ',FOMC:'ایف او ایم سی',NFP:'این ایف پی',PPI:'پی پی آئی',TVL:'ٹی وی ایل',LINK:'لِنک',SEC:'ایس ای سی',CEO:'سی ای او',API:'اے پی آئی',PM:'پی ایم',AM:'اے ایم',PKT:'پاکستانی وقت',BTC:'بِٹ کوائن',ETH:'ایتھریم',AAVE:'آووے',SOL:'سولانا',XRP:'ایکس آر پی',BNB:'بی این بی',RSI:'آر ایس آئی',MACD:'ایم اے سی ڈی',ETF:'ای ٹی ایف',DXY:'ڈی ایکس وائی',USD:'امریکی ڈالر',PKR:'پاکستانی روپے',UTC:'عالمی وقت',GDP:'جی ڈی پی',CPI:'سی پی آئی',AI:'مصنوعی ذہانت',Wallet:'والِٹ',Wallets:'والِٹس',Crypto:'کرِپٹو',Cryptocurrency:'کرِپٹو کرنسی',Bitcoin:'بِٹ کوائن',Ethereum:'ایتھریم',Solana:'سولانا',Chainlink:'چین لنک',Binance:'بائنانس',TradingView:'ٹریڈنگ ویو',Blockchain:'بلاک چین',Market:'مارکیٹ',Liquidity:'لیکویڈیٹی',Support:'سپورٹ',Resistance:'ریزسٹنس',Volume:'والیوم',Spot:'اسپاٹ',Futures:'فیوچرز',Funding:'فنڈنگ',Liquidation:'لیکویڈیشن',Stablecoin:'اسٹیبل کوائن',Stablecoins:'اسٹیبل کوائنز',Inflows:'اِن فلو',Outflows:'آؤٹ فلو',Inflow:'اِن فلو',Outflow:'آؤٹ فلو',Long:'لانگ',Short:'شارٹ',Bullish:'تیزی',Bearish:'مندی',Whale:'ویل',Whales:'ویلز',NASDAQ:'نیسڈیک',Forex:'فاریکس',USDT:'یو ایس ڈی ٹی',USDC:'یو ایس ڈی سی'};
// Context-aware, conservative pronunciation rules. Never alter the original pasted text.
function contextPronunciation(t){
 const boundary='[\\p{L}\\p{M}]';
 const whole=(word)=>new RegExp('(?<!'+boundary+')'+word+'(?!'+boundary+')','gu');
 // Urdu بِل (legislative bill) differs from بَل (force/strength).
 t=t.replace(whole('بل'),(m,offset,all)=>{
   const before=all.slice(Math.max(0,offset-45),offset),after=all.slice(offset+m.length,offset+m.length+55);
   return /(?:منظور|پیش|قانون|پارلیمان|اسمبلی|سینیٹ|مسودہ|قانون سازی|منظوری|مسترد|ووٹ)/.test(before+' '+after)?'بِل':m;
 });
 const fixed={'بنیاد':'بُنیاد','ایتھیریم':'ایتھیریم','بٹکوائن':'بِٹ کوائن','بٹ کوائن':'بِٹ کوائن','والٹ':'والِٹ','سڈنی':'سِڈنی','محفوظ':'مَحفُوظ','کرپٹو':'کرِپٹو'};
 for(const [from,to] of Object.entries(fixed))t=t.replace(whole(from),to);
 return t;
}
function pronunciation(t){return t.replace(/ب[َُِ]?ٹ\s*کوائن/g,'بِٹ کوائن').replace(/وال[َُِ]?ٹ/g,'والِٹ').replace(/س[َُِ]?ڈنی/g,'سِڈنی').replace(/م[َُِ]?حف[َُِ]?وظ/g,'مَحفُوظ').replace(/کر[َُِ]?پٹو/g,'کرِپٹو').replace(/م[َُِ]?د[َُِ]?د/g,'مَدَد');}
function ur(t){t=digits(t);t=t.replace(/والٹ/g,'والِٹ').replace(/کرپٹو/g,'کرِپٹو').replace(/بٹکوائن/g,'بِٹ کوائن').replace(/آوے/g,'آووے');for(const [a,b] of Object.entries(terms))t=t.replace(new RegExp('\\b'+a+'\\b','gi'),b);t=t.replace(/\b(?:market\s+cap|marketcap)\b/gi,'مارکیٹ کیپ').replace(/\b[A-Z]{2,6}\b/g,a=>[...a].map(x=>({A:'اے',B:'بی',C:'سی',D:'ڈی',E:'ای',F:'ایف',G:'جی',H:'ایچ',I:'آئی',J:'جے',K:'کے',L:'ایل',M:'ایم',N:'این',O:'او',P:'پی',Q:'کیو',R:'آر',S:'ایس',T:'ٹی',U:'یو',V:'وی',W:'ڈبلیو',X:'ایکس',Y:'وائی',Z:'زیڈ'})[x]).join(' ')).replace(/(?<![\p{L}\p{M}])مدد(?![\p{L}\p{M}])/gu,'مَدَد').replace(/(?<![\p{L}\p{M}])سود(?![\p{L}\p{M}])/gu,'سُود').replace(/(?<![\p{L}\p{M}])حجم(?![\p{L}\p{M}])/gu,'حَجم').replace(/\b(\d{4})[-/](\d{1,2})[-/](\d{1,2})\b/g,(m,y,mo,d)=>'سال '+num(y)+'، مہینہ '+num(mo)+'، تاریخ '+num(d));t=t.replace(/\b(\d{1,2}):(\d{2})\b/g,(m,h,mi)=>num(h)+' بج کر '+num(mi)+' منٹ');
t=t.replace(/([$€£])\s*(\d[\d,٬]*(?:[.٫]\d+)?)/g,(m,c,n)=>{const unit={'$':'ڈالر','€':'یورو','£':'پاؤنڈ'}[c],parts=n.replace(/[,٬]/g,'').replace('٫','.').split('.');return parts[1]?.length===2?num(parts[0])+' '+unit+' اور '+num(parts[1])+' '+(c==='£'?'پنس':'سینٹ'):num(n)+' '+unit});t=t.replace(/\b(\d[\d,٬]*(?:[.٫]\d+)?)\s*(trillion|billion|million|thousand)\b/gi,(m,n,k)=>num(n)+' '+({trillion:'ٹریلین',billion:'ارب',million:'ملین',thousand:'ہزار'}[k.toLowerCase()]));
t=t.replace(/([+−-]?)(\d[\d,٬]*(?:[.٫]\d+)?)\s*[%٪]/g,(m,sign,n)=>(sign==='-'||sign==='−'?'منفی ':sign==='+'?'مثبت ':'')+num(n)+' فیصد');return contextPronunciation(pronunciation(t.replace(/([+−-]?)(\d[\d,٬]*(?:[.٫]\d+)?)/g,(m,sign,n)=>(sign==='-'||sign==='−'?'منفی ':sign==='+'?'مثبت ':'')+num(n)).replace(/[A-Za-z]+/g,a=>[...a.toUpperCase()].map(x=>({A:'اے',B:'بی',C:'سی',D:'ڈی',E:'ای',F:'ایف',G:'جی',H:'ایچ',I:'آئی',J:'جے',K:'کے',L:'ایل',M:'ایم',N:'این',O:'او',P:'پی',Q:'کیو',R:'آر',S:'ایس',T:'ٹی',U:'یو',V:'وی',W:'ڈبلیو',X:'ایکس',Y:'وائی',Z:'زیڈ'})[x]).join(' '))))}
function language(t){const ur=(t.match(/[\p{Script=Arabic}]/gu)||[]).length,en=(t.match(/[A-Za-z]/g)||[]).length;return ur>0&&ur>=en*.35?'ur':'en'}
function normalize(t,o={}) {if(o.clean!==false)t=t.replace(/https?:\/\/\S+|www\.\S+/gi,'').replace(/\bREPORT_(?:START|END)\b/g,'').replace(/(?:^|\s)(?:[a-fA-F0-9]{8,})(?=\s*$)/gm,(m)=>/[a-f]/i.test(m)&&/\d/.test(m)?'':m).replace(/\p{Extended_Pictographic}|[\uFE0F\u200D]/gu,'').replace(/([*#_~`|])+/g,' ').replace(/^[ \t]*[-—─]{2,}[ \t]*$/gm,'');if(o.numbers!==false)t=t.split('\n').map(x=>(o.lang==='ur'||(o.lang!=='en'&&language(x)==='ur'))?ur(x):x).join('\n');return t.replace(/[ \t]{2,}/g,' ').replace(/\n{3,}/g,'\n\n').trim()}
function chunks(t,limit=220){let a=[];for(let p of t.split(/\n+/)){let words=p.split(/(?<=[۔.!?؟])\s+/);for(const sentence of words){let s='';for(const w of sentence.trim().split(/\s+/)){if(!w)continue;if(s&&s.length+w.length+1>limit){a.push(s);s=''}if(w.length>limit){if(s){a.push(s);s=''}for(let i=0;i<w.length;i+=limit)a.push(w.slice(i,i+limit))}else s+=(s?' ':'')+w}if(s)a.push(s)}}return a}

function paragraphs(text){
 const blocks=[];let body=[],heads=[];
 const flush=()=>{if(!body.length)return;blocks.push({text:[...heads,...body].join(' '),body:body.join(' ')});body=[];heads=[]};
 const heading=line=>{
  const raw=line.trim();if(!raw)return false;
  if(/^#{1,6}\s/.test(raw)||/^\*{1,2}[^*]+\*{1,2}$/.test(raw))return true;
  const words=raw.split(/\s+/).length;
  return words<=8&&raw.length<=85&&!/[۔.!?؟]$/.test(raw)&&!/[0-9۰-۹٠-٩]/.test(raw)&&!/^[-•▪]\s/.test(raw)&&(/[:：]$/.test(raw)||words<=5);
 };
 for(const line0 of String(text||'').replace(/\r\n?/g,'\n').split('\n')){
  const line=line0.trim();if(!line){flush();continue}
  if(/^[-—─]{2,}$/.test(line)||/^REPORT_(START|END)$/.test(line)||/^(?:https?:\/\/|www\.)\S+$/i.test(line)||(/^[a-f0-9]{8,}$/i.test(line)&&/[a-f]/i.test(line)&&/\d/.test(line)))continue;
  if(heading(line)){flush();heads.push(line.replace(/^#{1,6}\s+/,'').replace(/^\*{1,2}|\*{1,2}$/g,'').replace(/[:：]$/,'')+'۔');continue}
  body.push(line);
 }
 flush();
 if(heads.length){const suffix=heads.join(' ');if(blocks.length)blocks[blocks.length-1].text+=' '+suffix;else blocks.push({text:suffix,body:suffix})}
 return blocks;
}
function packed(t,limit=300){
 let out=[],s='';for(const word of t.trim().split(/\s+/)){
 if(!word)continue;
 if(s&&s.length+word.length+1>limit){out.push(s);s=''}
 if(word.length>limit){if(s){out.push(s);s=''}for(let i=0;i<word.length;i+=limit)out.push(word.slice(i,i+limit))}
 else s+=(s?' ':'')+word;
 }if(s)out.push(s);return out
}
// Preserve punctuation and offsets. Never split a sentence to meet a caption character limit.
function sentences(value){
 const text=String(value||''),out=[];let start=0;
 const emit=end=>{let from=start,to=end;while(from<to&&/\s/.test(text[from]))from++;while(to>from&&/\s/.test(text[to-1]))to--;if(to>from)out.push({text:text.slice(from,to),index:from,end:to});start=end};
 for(const m of text.matchAll(/[۔؟!?]+(?:["'”’»\)\]]*)|\.+(?:["'”’»\)\]]*)/g)){
  const end=m.index+m[0].length;
  if(m[0][0]==='.'){
   if(end<text.length&&!/\s/.test(text[end]))continue;
   const left=text.slice(start,m.index);
   if(/(?:\b(?:Mr|Mrs|Ms|Dr|Prof|St|vs|etc|e\.g|i\.e|U\.S|U\.K)|(?:^|\s)[A-Z])$/i.test(left)&&end<text.length)continue;
  }
  emit(end)
 }
 if(start<text.length)emit(text.length);
 return out
}
function plan(text,mode='auto',limit=440){
 const blocks=paragraphs(text),out=[],total=blocks.length,maxChars=Math.max(280,limit);
 for(let p=0;p<total;p++){
  const lang=mode==='auto'?language(blocks[p].text):mode,normalized=normalize(blocks[p].text,{lang}),list=sentences(normalized);
  let group=[];
  const flush=complete=>{if(!group.length)return;out.push({text:group.map(x=>x.text).join(' '),lang,paragraph:p+1,paragraphTotal:total,completed:complete?p+1:p});group=[]};
  for(let i=0;i<list.length;i++){
   const item=list[i],len=group.reduce((a,b)=>a+b.text.length+1,0);
   if(group.length&&(group.length>=3||len+item.text.length>maxChars))flush(false);
   group.push(item);
  }
  flush(true);
  if(!list.length&&out.length)out[out.length-1].completed=p+1
 }
 return out
}

root.StudioText={normalize,num,integer,chunks,language,paragraphs,packed,sentences,plan};if(typeof module!=='undefined')module.exports=root.StudioText;
})(typeof globalThis!=='undefined'?globalThis:this);
