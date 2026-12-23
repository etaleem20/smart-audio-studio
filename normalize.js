(function(root){
const names='صفر ایک دو تین چار پانچ چھ سات آٹھ نو دس گیارہ بارہ تیرہ چودہ پندرہ سولہ سترہ اٹھارہ انیس بیس اکیس بائیس تئیس چوبیس پچیس چھبیس ستائیس اٹھائیس انتیس تیس اکتیس بتیس تینتیس چونتیس پینتیس چھتیس سینتیس اڑتیس انتالیس چالیس اکتالیس بیالیس تینتالیس چوالیس پینتالیس چھیالیس سینتالیس اڑتالیس انچاس پچاس اکیاون باون ترپن چوّن پچپن چھپن ستاون اٹھاون انسٹھ ساٹھ اکسٹھ باسٹھ تریسٹھ چونسٹھ پینسٹھ چھیاسٹھ سڑسٹھ اڑسٹھ انہتر ستر اکہتر بہتر تہتر چوہتر پچھتر چھہتر ستتر اٹھہتر اناسی اسی اکیاسی بیاسی تراسی چوراسی پچاسی چھیاسی ستاسی اٹھاسی نواسی نوے اکانوے بانوے ترانوے چورانوے پچانوے چھیانوے ستانوے اٹھانوے ننانوے'.split(' ');
const digits=s=>s.replace(/[۰-۹٠-٩]/g,c=>String(c.charCodeAt(0)-(c.charCodeAt(0)>=1776?1776:1632)));
function integer(n){n=BigInt(n);if(n<100n)return names[Number(n)];let out=[];for(const [k,label] of [[1000000000000n,'ٹریلین'],[1000000000n,'ارب'],[10000000n,'کروڑ'],[100000n,'لاکھ'],[1000n,'ہزار'],[100n,'سو']])if(n>=k){out.push(integer(n/k)+' '+label);n%=k}if(n)out.push(names[Number(n)]);return out.join(' ')}
function num(s){s=digits(s).replace(/[,،٬]/g,'').replace('٫','.');let [whole,frac]=s.split('.');if(!/^\d+$/.test(whole)||whole.length>30)return s;return integer(whole)+(frac?' اعشاریہ '+[...frac].map(x=>names[+x]??x).join(' '):'')}
const terms={Dominance:'ڈومیننس',Sentiment:'سینٹیمنٹ',Technical:'ٹیکنیکل',Fundamental:'فنڈامینٹل',Analysis:'تجزیہ',ResistanceZone:'ریزسٹنس زون',Zone:'زون',Zones:'زونز',Risk:'رِسک',Reward:'ریوارڈ',Rate:'ریٹ',Rates:'ریٹس',Snapshot:'اسنیپ شاٹ',Source:'ذریعہ',CoinGecko:'کوائن گیکو',CoinGlass:'کوائن گلاس',Finnhub:'فن ہب',Tradingview:'ٹریڈنگ ویو',CryptoQuant:'کرپٹو کوانٹ',Net:'خالص',Capital:'سرمایہ',Flow:'فلو',Flows:'فلوز',News:'خبریں',Session:'سیشن',Sydney:'سِڈنی',Tokyo:'ٹوکیو',London:'لندن',NewYork:'نیویارک',Gold:'سونا',Psychological:'نفسیاتی',Pivot:'پیوٹ',Classic:'کلاسک',WalletAddress:'والِٹ ایڈریس',WalletBalance:'والِٹ بیلنس',Price:'قیمت',Marketcap:'مارکیٹ کیپ',Token:'ٹوکن',Tokens:'ٹوکنز',Exchange:'ایکسچینج',Exchanges:'ایکسچینجز',Onchain:'آن چین',Offchain:'آف چین',DeFi:'ڈی فائی',Open:'اوپن',Interest:'اِنٹرسٹ',Fear:'خوف',Greed:'لالچ',Index:'اِنڈیکس',Trading:'ٹریڈنگ',Trend:'رجحان',Bull:'بُل',Bear:'بیئر',Flash:'فلیش',Crash:'کریش',Pump:'پمپ',Dump:'ڈمپ',Fed:'فیڈ',FOMC:'ایف او ایم سی',NFP:'این ایف پی',PPI:'پی پی آئی',TVL:'ٹی وی ایل',LINK:'لِنک',SEC:'ایس ای سی',CEO:'سی ای او',API:'اے پی آئی',PM:'پی ایم',AM:'اے ایم',PKT:'پاکستانی وقت',BTC:'بِٹ کوائن',ETH:'ایتھریم',AAVE:'آووے',SOL:'سولانا',XRP:'ایکس آر پی',BNB:'بی این بی',RSI:'آر ایس آئی',MACD:'ایم اے سی ڈی',ETF:'ای ٹی ایف',DXY:'ڈی ایکس وائی',USD:'امریکی ڈالر',PKR:'پاکستانی روپے',UTC:'عالمی وقت',GDP:'جی ڈی پی',CPI:'سی پی آئی',AI:'مصنوعی ذہانت',Wallet:'والِٹ',Wallets:'والِٹس',Crypto:'کرِپٹو',Cryptocurrency:'کرِپٹو کرنسی',Bitcoin:'بِٹ کوائن',Ethereum:'ایتھریم',Solana:'سولانا',Chainlink:'چین لنک',Binance:'بائنانس',TradingView:'ٹریڈنگ ویو',Blockchain:'بلاک چین',Market:'مارکیٹ',Liquidity:'لیکویڈیٹی',Support:'سپورٹ',Resistance:'ریزسٹنس',Volume:'والیوم',Spot:'اسپاٹ',Futures:'فیوچرز',Funding:'فنڈنگ',Liquidation:'لیکویڈیشن',Stablecoin:'اسٹیبل کوائن',Stablecoins:'اسٹیبل کوائنز',Inflows:'اِن فلو',Outflows:'آؤٹ فلو',Inflow:'اِن فلو',Outflow:'آؤٹ فلو',Long:'لانگ',Short:'شارٹ',Bullish:'تیزی',Bearish:'مندی',Whale:'ویل',Whales:'ویلز',NASDAQ:'نیسڈیک',Forex:'فاریکس',USDT:'یو ایس ڈی ٹی',USDC:'یو ایس ڈی سی'};
// V18: a conservative sentence-scoped pronunciation lexicon.
// Explicit user-supplied vowel marks are retained; ambiguous words are only resolved with cues.
const fixedUrdu={
 'بنیاد':'بُنیاد','ایتھیریم':'ایتھیریم','بٹکوائن':'بِٹ کوائن','بٹ کوائن':'بِٹ کوائن','والٹ':'والِٹ','والٹس':'والِٹس',
 'سڈنی':'سِڈنی','محفوظ':'مَحفُوظ','کرپٹو':'کرِپٹو','مدد':'مَدَد','سود':'سُود','حجم':'حَجْم',
 'معیشت':'مَعیشَت','شرح':'شَرح','اضافہ':'اِضافہ','اقتصادی':'اِقتصادی','استحکام':'اِستِحکام',
 'مستحکم':'مُستَحکَم','مختلف':'مُختلِف','مستقل':'مُستَقِل','مستقبل':'مُستَقبَل',
 'تصدیق':'تَصدِیق','تجزیہ':'تَجزیہ','تجویز':'تَجویز','تجارت':'تِجارت','تاجر':'تاجِر',
 'توجہ':'تَوَجُّہ','منظوری':'مَنظُوری','مسترد':'مُستَرَد','متوقع':'مُتَوَقَّع',
 'اعلان':'اِعلان','اعداد':'اَعداد','اثر':'اَثَر','اثرات':'اَثَرات','مثبت':'مُثبَت','منفی':'مَنفِی',
 'سطح':'سَطح','سابق':'سابِق','نسبت':'نِسبَت','خطرہ':'خَطرہ','خطرات':'خَطرات',
 'حکمت':'حِکمَت','حکومت':'حُکومت','صدر':'صَدْر','قیمت':'قِیمَت','قیمتیں':'قِیمَتیں',
 'معلومات':'مَعلُومات','تفصیل':'تَفصِیل','مقصد':'مَقصَد','عملی':'عَمَلی','عمل':'عَمَل',
 'علم':'عِلم','تعلیم':'تَعلِیم','عبارت':'عِبارَت','تلفظ':'تَلَفُّظ','زیر':'زِیر','زبر':'زَبَر',
 'پیشگوئی':'پِیش گوئی','پیش گوئی':'پِیش گوئی','وفاقی':'وِفاقی','مقامی':'مَقامی',
 'بین الاقوامی':'بَینُ الاَقوامی','مجموعی':'مَجمُوعی','اہمیت':'اَہَمِیَّت','اہم':'اَہَم',
 'نظام':'نِظام','نفاذ':'نَفاذ','مناسب':'مُناسِب','مشکوک':'مَشکُوک','مقرر':'مُقَرَّر',
 'ادارہ':'اِدارَہ','ادارے':'اِدارے','اداروں':'اِداروں','انفرادی':'اِنفِرادی',
 'عالمی':'عالَمی','مالیاتی':'مالِیاتی','منڈیوں':'مَنڈِیوں','منڈی':'مَنڈی'
};
function contextPronunciation(t){
 const boundary='[\\p{L}\\p{M}]';
 const whole=word=>new RegExp('(?<!'+boundary+')'+word+'(?!'+boundary+')','gu');
 // Resolve within sentences instead of allowing words from a neighboring news item to influence the choice.
 const resolve=s=>{
  const pairs=[
   ['بل',/(?:قانون|پارلیمان|اسمبلی|سینیٹ|مسودہ|منظور|منظوری|مسترد|ووٹ|صدر|بِجلی|بجلی|گیس|ادائیگی)/,'بِل',/(?:طاقت|زور|پیچ|رسی|پڑ گیا|پڑ گئے)/,'بَل'],
   ['ملک',/(?:پاکستان|حکومت|ریاست|ملکی|عوام|ملکوں|سرحد|آبادی|معیشت|قومی|دوسرے)/,'مُلک',/(?:ذاتی|ملکیت|جائیداد|مالک)/,'مِلک'],
   ['عام',/(?:لوگ|عوام|طور|خبر|استعمال|آدمی|انتخابات|رائے)/,'عام',null,null],
   ['علم',/(?:پرچم|جھنڈا|عَلَم)/,'عَلَم',null,null]
  ];
  for(const [word,re,yes,other,no] of pairs)s=s.replace(whole(word),(m,offset,all)=>{
   const near=all.slice(Math.max(0,offset-30),offset+m.length+35);
   return re.test(near)?yes:other?.test(near)?no:m
  });
  // Only common, relatively unambiguous constructions. Explicit اِس/اُس are untouched.
  const constructions=[
   ['اس','اِس',/^\s+(?:وقت|طرح|بار|سال|ماہ|ہفتے|دوران|موقع|حوالے)(?:\s|$)/u],
   ['اس','اُس',/^\s+نے(?:\s|$)/u],
   ['اس','اِس',/^\s+کے\s+(?:لیے|لئے|حوالے|مطابق|نتیجے)(?:\s|$)/u],
   ['ان','اِن',/^\s+کی\s+بنیاد(?:\s|$)/u]
  ];
  for(const [word,to,re] of constructions)s=s.replace(whole(word),(m,offset,all)=>re.test(all.slice(offset+m.length))?to:m);
  for(const [word,to] of Object.entries(fixedUrdu))s=s.replace(whole(word),to);
  return s;
 };
 return t.split(/([۔!?؟]+(?:\s+|$))/).map((s,i)=>i%2?s:resolve(s)).join('');
}
function pronunciation(t){return t.replace(/ب[َُِ]?ٹ\s*کوائن/g,'بِٹ کوائن').replace(/وال[َُِ]?ٹ/g,'والِٹ').replace(/س[َُِ]?ڈنی/g,'سِڈنی').replace(/م[َُِ]?حف[َُِ]?وظ/g,'مَحفُوظ').replace(/کر[َُِ]?پٹو/g,'کرِپٹو').replace(/م[َُِ]?د[َُِ]?د/g,'مَدَد');}
const extraTerms={"Market Cap":"مارکیٹ کیپ","Market Capitalization":"مارکیٹ کیپٹلائزیشن","Federal Reserve":"فیڈرل ریزرو","Interest Rate":"اِنٹرسٹ ریٹ","Funding Rate":"فنڈنگ ریٹ","Open Interest":"اوپن اِنٹرسٹ","Stop Loss":"اسٹاپ لاس","Take Profit":"ٹیک پرافٹ","Risk Reward":"رِسک ریوارڈ","Risk Management":"رِسک مینجمنٹ","Market Structure":"مارکیٹ اسٹرکچر","Price Action":"پرائس ایکشن","Support and Resistance":"سپورٹ اور ریزسٹنس","Moving Average":"موونگ ایوریج","Fear and Greed":"فیئر اینڈ گریڈ","New York":"نیویارک","Wall Street":"وال اسٹریٹ","United States":"یونائیٹڈ اسٹیٹس","Central Bank":"سینٹرل بینک","Bank of England":"بینک آف انگلینڈ","Bank of Japan":"بینک آف جاپان","S&P 500":"ایس اینڈ پی پانچ سو","EUR/USD":"یورو ڈالر","GBP/USD":"پاؤنڈ ڈالر","USD/JPY":"ڈالر ین","XAU/USD":"گولڈ ڈالر","Bitcoin Cash":"بِٹ کوائن کیش","Proof of Stake":"پروف آف اسٹیک","Proof of Work":"پروف آف ورک","Artificial Intelligence":"آرٹیفیشل انٹیلیجنس","Machine Learning":"مشین لرننگ","Exchange Traded Fund":"ایکسچینج ٹریڈڈ فنڈ","Consumer Price Index":"کنزیومر پرائس انڈیکس","Gross Domestic Product":"گراس ڈومیسٹک پراڈکٹ","Donald Trump":"ڈونلڈ ٹرمپ","Elon Musk":"ایلون مسک","Jerome Powell":"جیروم پاول","BlackRock":"بلیک راک","MicroStrategy":"مائیکرو اسٹریٹجی","Polygon":"پالی گون","Uniswap":"یونی سواپ","Avalanche":"ایوالانچ","Dogecoin":"ڈوج کوائن","Cardano":"کارڈانو","Tether":"ٹیتھر","Polkadot":"پولکا ڈاٹ","Ripple":"رِپل","Hyperliquid":"ہائپر لیکویڈ","Aptos":"ایپٹوس","Coinbase":"کوائن بیس","Kraken":"کریکن","Reuters":"روئٹرز","Bloomberg":"بلومبرگ","CoinDesk":"کوائن ڈیسک","Cointelegraph":"کوائن ٹیلی گراف","Nasdaq":"نیسڈیک","Dow Jones":"ڈاؤ جونز","Volatility":"وولَیٹیلِٹی","Momentum":"مومینٹم","Breakout":"بریک آؤٹ","Pullback":"پل بیک","Trendline":"ٹرینڈ لائن","Leverage":"لِیوریج","Margin":"مارجِن","Slippage":"سلِپِج","Spread":"اسپریڈ","Inflation":"اِنفلیشن","Recession":"رِسیشن","Yield":"یِیلڈ","Bonds":"بانڈز","Bond":"بانڈ","Stocks":"اسٹاکس","Stock":"اسٹاک","Shares":"شیئرز","Dividend":"ڈِیوِڈنڈ","Earnings":"اَرننگز","Fidelity":"فیڈیلٹی","Institutional":"اِنسٹیٹوشنل","Retail":"ریٹیل","Portfolio":"پورٹ فولیو","Stablecoins":"اسٹیبل کوائنز","Halving":"ہاوِنگ","Staking":"اسٹیکنگ","Mining":"مائننگ","Hashrate":"ہیش ریٹ","Gas fee":"گیس فیس","Smart Contract":"اسمارٹ کانٹریکٹ","Tokenomics":"ٹوکنومکس","Airdrop":"ایئر ڈراپ","Bridge":"برج","Network":"نیٹ ورک","Mainnet":"مین نیٹ","Testnet":"ٹیسٹ نیٹ","Upgrade":"اپ گریڈ","Update":"اپ ڈیٹ","Dashboard":"ڈیش بورڈ","Website":"ویب سائٹ","Software":"سافٹ ویئر","Data":"ڈیٹا","Report":"رپورٹ","Forecast":"فورکاسٹ","Prediction":"پریڈکشن","Trading":"ٹریڈنگ","Broker":"بروکر","Exness":"ایکس نیس","MetaTrader":"میٹا ٹریڈر","MetaTrader 5":"میٹا ٹریڈر پانچ","MT5":"ایم ٹی فائیو","ETHUSD":"ایتھریم ڈالر","BTCUSD":"بِٹ کوائن ڈالر","EURUSD":"یورو ڈالر","GBPUSD":"پاؤنڈ ڈالر","USDJPY":"ڈالر ین","XAUUSD":"گولڈ ڈالر","WTI":"ڈبلیو ٹی آئی","FUD":"ایف یو ڈی","FOMO":"فومو","ATH":"اے ٹی ایچ","ATL":"اے ٹی ایل","OPEC":"اوپیک","OPEC+":"اوپیک پلس","US":"امریکہ","USA":"امریکہ","UK":"برطانیہ","EU":"یورپی یونین","ECB":"ای سی بی","BOJ":"بی او جے","BOE":"بی او ای","IMF":"آئی ایم ایف","WTO":"ڈبلیو ٹی او","WHO":"ڈبلیو ایچ او"};
const termEscape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const extraEntries=Object.entries(extraTerms).sort((a,b)=>b[0].length-a[0].length);
function extraEnglish(t){for(const [a,b] of extraEntries)t=t.replace(new RegExp('(?<![A-Za-z0-9])'+termEscape(a)+'(?![A-Za-z0-9])','gi'),b);return t;}
function ur(t){t=extraEnglish(digits(t));t=t.replace(/والٹ/g,'والِٹ').replace(/کرپٹو/g,'کرِپٹو').replace(/بٹکوائن/g,'بِٹ کوائن').replace(/آوے/g,'آووے');for(const [a,b] of Object.entries(terms))t=t.replace(new RegExp('\\b'+a+'\\b','gi'),b);t=t.replace(/\b(?:market\s+cap|marketcap)\b/gi,'مارکیٹ کیپ').replace(/\b[A-Z]{2,6}\b/g,a=>[...a].map(x=>({A:'اے',B:'بی',C:'سی',D:'ڈی',E:'ای',F:'ایف',G:'جی',H:'ایچ',I:'آئی',J:'جے',K:'کے',L:'ایل',M:'ایم',N:'این',O:'او',P:'پی',Q:'کیو',R:'آر',S:'ایس',T:'ٹی',U:'یو',V:'وی',W:'ڈبلیو',X:'ایکس',Y:'وائی',Z:'زیڈ'})[x]).join(' ')).replace(/(?<![\p{L}\p{M}])مدد(?![\p{L}\p{M}])/gu,'مَدَد').replace(/(?<![\p{L}\p{M}])سود(?![\p{L}\p{M}])/gu,'سُود').replace(/(?<![\p{L}\p{M}])حجم(?![\p{L}\p{M}])/gu,'حَجم').replace(/\b(\d{4})[-/](\d{1,2})[-/](\d{1,2})\b/g,(m,y,mo,d)=>'سال '+num(y)+'، مہینہ '+num(mo)+'، تاریخ '+num(d));t=t.replace(/\b(\d{1,2}):(\d{2})\b/g,(m,h,mi)=>num(h)+' بج کر '+num(mi)+' منٹ');
t=t.replace(/([$€£])\s*(\d[\d,٬]*(?:[.٫]\d+)?)/g,(m,c,n)=>{const unit={'$':'ڈالر','€':'یورو','£':'پاؤنڈ'}[c],parts=n.replace(/[,٬]/g,'').replace('٫','.').split('.');return parts[1]?.length===2?num(parts[0])+' '+unit+' اور '+num(parts[1])+' '+(c==='£'?'پنس':'سینٹ'):num(n)+' '+unit});t=t.replace(/\b(\d[\d,٬]*(?:[.٫]\d+)?)\s*(trillion|billion|million|thousand)\b/gi,(m,n,k)=>num(n)+' '+({trillion:'ٹریلین',billion:'ارب',million:'ملین',thousand:'ہزار'}[k.toLowerCase()]));
t=t.replace(/([+−-]?)(\d[\d,٬]*(?:[.٫]\d+)?)\s*[%٪]/g,(m,sign,n)=>(sign==='-'||sign==='−'?'منفی ':sign==='+'?'مثبت ':'')+num(n)+' فیصد');return contextPronunciation(pronunciation(t.replace(/([+−-]?)(\d[\d,٬]*(?:[.٫]\d+)?)/g,(m,sign,n)=>(sign==='-'||sign==='−'?'منفی ':sign==='+'?'مثبت ':'')+num(n)).replace(/[A-Za-z]+/g,a=>[...a.toUpperCase()].map(x=>({A:'اے',B:'بی',C:'سی',D:'ڈی',E:'ای',F:'ایف',G:'جی',H:'ایچ',I:'آئی',J:'جے',K:'کے',L:'ایل',M:'ایم',N:'این',O:'او',P:'پی',Q:'کیو',R:'آر',S:'ایس',T:'ٹی',U:'یو',V:'وی',W:'ڈبلیو',X:'ایکس',Y:'وائی',Z:'زیڈ'})[x]).join(' '))))}
function language(t){const ur=([...t].filter(c=>/\p{Script=Arabic}/u.test(c)&&/\p{L}/u.test(c))).length,en=(t.match(/[A-Za-z]/g)||[]).length;return ur>0&&ur>=en*.35?'ur':'en'}
function englishSpeech(t){
 return String(t).replace(/[\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF\u00AD]/gu,'')
 .replace(/[۔．｡]+/gu,'.').replace(/[؟]/gu,'?').replace(/[،]/gu,',').replace(/[؛]/gu,';')
 .replace(/[\u0660-\u0669\u06F0-\u06F9]/g,c=>String(c.charCodeAt(0)&15))
 .replace(/[\u066B]/gu,'.').replace(/[\u066C]/gu,',')
 .replace(/["“”«»„‟]/gu,'').replace(/[‘’]/gu,"'")
 .replace(/[•▪◦●◆■□✓]/gu,' ').replace(/(^|\s)[–—−-]+(?=\s|[A-Za-z]|$)/gu,'$1')
 .replace(/([.!?])(?:\s*\1)+/g,'$1').replace(/^[\p{P}\p{S}\s]+$/gu,'')
 .replace(/[ \t]{2,}/g,' ').trim()
}
function normalize(t,o={}) {if(o.clean!==false)t=t.replace(/https?:\/\/\S+|www\.\S+/gi,'').replace(/\bREPORT_(?:START|END)\b/g,'').replace(/(?:^|\s)(?:[a-fA-F0-9]{8,})(?=\s*$)/gm,(m)=>/[a-f]/i.test(m)&&/\d/.test(m)?'':m).replace(/\p{Extended_Pictographic}|[\uFE0F\u200D]/gu,'').replace(/([*#_~`|])+/g,' ').replace(/^[ \t]*[-—─]{2,}[ \t]*$/gm,'');if(o.numbers!==false)t=t.split('\n').map(x=>(o.lang==='ur'||(o.lang!=='en'&&language(x)==='ur'))?ur(x):englishSpeech(x)).join('\n');return t.replace(/[ \t]{2,}/g,' ').replace(/\n{3,}/g,'\n\n').trim()}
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
  const line=line0.trim();if(!line){flush();continue}if(/^[\p{P}\p{S}\s]+$/u.test(line)){flush();continue}
  if(/^[-—─]{2,}$/.test(line)||/^REPORT_(START|END)$/.test(line)||/^(?:https?:\/\/|www\.)\S+$/i.test(line)||(/^[a-f0-9]{8,}$/i.test(line)&&/[a-f]/i.test(line)&&/\d/.test(line)))continue;
  if(heading(line)){flush();heads.push(line.replace(/^#{1,6}\s+/,'').replace(/^\*{1,2}|\*{1,2}$/g,'').replace(/[:：]$/,'')+(language(line)==='ur'?'۔':'.'));continue}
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
   if(lang==='en'&&!/[\p{L}\p{N}]/u.test(item.text))continue;
   group.push(item);
  }
  flush(true);
  if(!list.length&&out.length)out[out.length-1].completed=p+1
 }
 return out
}

root.StudioText={englishSpeech,normalize,num,integer,chunks,language,paragraphs,packed,sentences,plan};if(typeof module!=='undefined')module.exports=root.StudioText;
})(typeof globalThis!=='undefined'?globalThis:this);
