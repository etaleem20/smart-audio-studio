(function(root){
const names='صفر ایک دو تین چار پانچ چھ سات آٹھ نو دس گیارہ بارہ تیرہ چودہ پندرہ سولہ سترہ اٹھارہ انیس بیس اکیس بائیس تئیس چوبیس پچیس چھبیس ستائیس اٹھائیس انتیس تیس اکتیس بتیس تینتیس چونتیس پینتیس چھتیس سینتیس اڑتیس انتالیس چالیس اکتالیس بیالیس تینتالیس چوالیس پینتالیس چھیالیس سینتالیس اڑتالیس انچاس پچاس اکیاون باون ترپن چوّن پچپن چھپن ستاون اٹھاون انسٹھ ساٹھ اکسٹھ باسٹھ تریسٹھ چونسٹھ پینسٹھ چھیاسٹھ سڑسٹھ اڑسٹھ انہتر ستر اکہتر بہتر تہتر چوہتر پچھتر چھہتر ستتر اٹھہتر اناسی اسی اکیاسی بیاسی تراسی چوراسی پچاسی چھیاسی ستاسی اٹھاسی نواسی نوے اکانوے بانوے ترانوے چورانوے پچانوے چھیانوے ستانوے اٹھانوے ننانوے'.split(' ');
const digits=s=>s.replace(/[۰-۹٠-٩]/g,c=>String(c.charCodeAt(0)-(c.charCodeAt(0)>=1776?1776:1632)));
function integer(n){n=BigInt(n);if(n<100n)return names[Number(n)];let out=[];for(const [k,label] of [[1000000000000n,'ٹریلین'],[1000000000n,'ارب'],[10000000n,'کروڑ'],[100000n,'لاکھ'],[1000n,'ہزار'],[100n,'سو']])if(n>=k){out.push(integer(n/k)+' '+label);n%=k}if(n)out.push(names[Number(n)]);return out.join(' ')}
function num(s){s=digits(s).replace(/[,،٬]/g,'').replace('٫','.');let [whole,frac]=s.split('.');if(!/^\d+$/.test(whole)||whole.length>30)return s;return integer(whole)+(frac?' اعشاریہ '+[...frac].map(x=>names[+x]??x).join(' '):'')}
const terms={BTC:'بٹ کوائن',ETH:'ایتھریم',AAVE:'آووے',SOL:'سولانا',XRP:'ایکس آر پی',BNB:'بی این بی',RSI:'آر ایس آئی',MACD:'ایم اے سی ڈی',ETF:'ای ٹی ایف',DXY:'ڈی ایکس وائی',USD:'امریکی ڈالر',PKR:'پاکستانی روپے',UTC:'عالمی وقت',GDP:'جی ڈی پی',CPI:'سی پی آئی',AI:'مصنوعی ذہانت',Wallet:'والِٹ',Wallets:'والِٹس',Crypto:'کرِپٹو',Cryptocurrency:'کرِپٹو کرنسی',Bitcoin:'بٹ کوائن',Ethereum:'ایتھریم',Solana:'سولانا',Chainlink:'چین لنک',Binance:'بائنانس',TradingView:'ٹریڈنگ ویو',Blockchain:'بلاک چین',Market:'مارکیٹ',Liquidity:'لیکویڈیٹی',Support:'سپورٹ',Resistance:'ریزسٹنس',Volume:'والیوم',Spot:'اسپاٹ',Futures:'فیوچرز',Funding:'فنڈنگ',Liquidation:'لیکویڈیشن',Stablecoin:'اسٹیبل کوائن',Stablecoins:'اسٹیبل کوائنز',Inflows:'اِن فلو',Outflows:'آؤٹ فلو',Inflow:'اِن فلو',Outflow:'آؤٹ فلو',Long:'لانگ',Short:'شارٹ',Bullish:'تیزی',Bearish:'مندی',Whale:'ویل',Whales:'ویلز',NASDAQ:'نیسڈیک',Forex:'فاریکس',USDT:'یو ایس ڈی ٹی',USDC:'یو ایس ڈی سی'};
function ur(t){t=digits(t);t=t.replace(/والٹ/g,'والِٹ').replace(/کرپٹو/g,'کرِپٹو').replace(/بٹکوائن/g,'بٹ کوائن').replace(/آوے/g,'آووے');for(const [a,b] of Object.entries(terms))t=t.replace(new RegExp('\\b'+a+'\\b',a.length<=3?'g':'gi'),b);t=t.replace(/\b(\d{4})[-/](\d{1,2})[-/](\d{1,2})\b/g,(m,y,mo,d)=>'سال '+num(y)+'، مہینہ '+num(mo)+'، تاریخ '+num(d));t=t.replace(/\b(\d{1,2}):(\d{2})\b/g,(m,h,mi)=>num(h)+' بج کر '+num(mi)+' منٹ');
t=t.replace(/([$€£])\s*(\d[\d,٬]*(?:[.٫]\d+)?)/g,(m,c,n)=>{const unit={'$':'ڈالر','€':'یورو','£':'پاؤنڈ'}[c],parts=n.replace(/[,٬]/g,'').replace('٫','.').split('.');return parts[1]?.length===2?num(parts[0])+' '+unit+' اور '+num(parts[1])+' '+(c==='£'?'پنس':'سینٹ'):num(n)+' '+unit});t=t.replace(/\b(\d[\d,٬]*(?:[.٫]\d+)?)\s*(trillion|billion|million|thousand)\b/gi,(m,n,k)=>num(n)+' '+({trillion:'ٹریلین',billion:'ارب',million:'ملین',thousand:'ہزار'}[k.toLowerCase()]));
t=t.replace(/([+−-]?)(\d[\d,٬]*(?:[.٫]\d+)?)\s*[%٪]/g,(m,sign,n)=>(sign==='-'||sign==='−'?'منفی ':sign==='+'?'مثبت ':'')+num(n)+' فیصد');return t.replace(/([+−-]?)(\d[\d,٬]*(?:[.٫]\d+)?)/g,(m,sign,n)=>(sign==='-'||sign==='−'?'منفی ':sign==='+'?'مثبت ':'')+num(n))}
function language(t){return /[\u0600-\u06ff]/.test(t)?'ur':'en'}
function normalize(t,o={}) {if(o.clean!==false)t=t.replace(/https?:\/\/\S+|www\.\S+/gi,'').replace(/\bREPORT_(?:START|END)\b/g,'').replace(/\p{Extended_Pictographic}|[\uFE0F\u200D]/gu,'').replace(/([*#_~`|])+/g,' ').replace(/^[ \t]*[-—─]{2,}[ \t]*$/gm,'');if(o.numbers!==false)t=t.split('\n').map(x=>(o.lang==='ur'||(o.lang!=='en'&&language(x)==='ur'))?ur(x):x).join('\n');return t.replace(/[ \t]{2,}/g,' ').replace(/\n{3,}/g,'\n\n').trim()}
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
  if(/^[-—─]{2,}$/.test(line)||/^REPORT_(START|END)$/.test(line))continue;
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
function plan(text,mode='auto',limit=300){
 const blocks=paragraphs(text),out=[];
 for(let p=0;p<blocks.length;p++){let text=normalize(blocks[p].text,{lang:mode}),run='',lang='';
 const flush=()=>{if(run)for(const x of packed(run,limit))out.push({text:x,lang,paragraph:p+1,paragraphTotal:blocks.length});run=''};
 for(const word of text.split(/\s+/)){if(!word)continue;const l=mode==='auto'?(/[\u0600-\u06ff]/.test(word)?'ur':/[A-Za-z]/.test(word)?'en':lang||language(text)):mode;if(lang&&l!==lang)flush();lang=l;run+=(run?' ':'')+word}
 flush();
 }
 return out;
}

root.StudioText={normalize,num,integer,chunks,language,paragraphs,packed,plan};if(typeof module!=='undefined')module.exports=root.StudioText;
})(typeof globalThis!=='undefined'?globalThis:this);
