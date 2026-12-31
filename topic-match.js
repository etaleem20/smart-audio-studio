/* Local explainable topic suggestions. No API, no title-based language guessing. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.SLSTopics=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
// Narrow phrases, deliberately excluding ambiguous standalone words (news, index, wallet, gas, trust, research).
const terms={
"fin-pips":"forex pip|pips and pipettes|bid ask spread|forex spread|پپ|فاریکس اسپریڈ",
"fin-gdp":"gross domestic product|real gdp|gdp growth|business cycle|معاشی نمو",
"fin-employment":"nonfarm payroll|non farm payroll|unemployment rate|labor force|بے روزگاری|روزگار رپورٹ",
"fin-bonds":"bond yield|treasury yields|bond price|coupon rate|بانڈ ییلڈ|بانڈ کی قیمت",
"fin-dollar-gold":"dollar index|us dollar index|dxy|gold price|troy ounce|سونے کی قیمت|ڈالر انڈیکس",
"fin-market-report":"market snapshot|financial news report|economic market report|مارکیٹ رپورٹ|روزانہ رپورٹ",
"crypto-token-types":"stablecoin|stablecoins|usdc|usdt|native coin|سٹیبل کوائن|اسٹیبل کوائن",
"crypto-data-quality":"crypto screener|bitscreener|coingecko methodology|coinmarketcap data|market data methodology|کرپٹو اسکرینر",
"crypto-ath":"all time high|ath price|bitcoin dominance|btc dominance|drawdown|ریکوری فیصد|آل ٹائم ہائی",
"crypto-fundraising":"crypto fundraising|seed round|venture capital|private round|funding rounds|فنڈنگ راؤنڈ",
"crypto-token-sale":"initial coin offering|initial exchange offering|ido launch|token sale|ico drops|آئی سی او|ٹوکن سیل",
"crypto-airdrop":"crypto airdrop|airdrop scam|testnet airdrop|points farming|ایئرڈراپ|ٹیسٹ نیٹ",
"chain-gas":"transaction status|gas used|ethereum gas|network fee|ٹرانزیکشن اسٹیٹس|نیٹ ورک فیس",
"chain-layer2":"layer 2|layer two|rollup|blockchain scaling|layer 1|لیئر ٹو|رول اپ",
"chain-bridges":"blockchain bridge|cross chain bridge|wrapped token|interoperability|بلاک چین برج|ریپڈ ٹوکن",
"chain-standards":"erc20|erc 20|nft token|token standard|contract address|بی ٹی سی اسٹیمپس|ٹوکن اسٹینڈرڈ",
"chain-solidity-safety":"solidity compile|remix tutorial|smart contract testing|solidity tutorial|ری مکس|سولیڈیٹی کمپائل",
"chain-amm":"automated market maker|amm liquidity|impermanent loss|price impact|liquidity provider|امپرماننٹ لاس",
"chain-lending":"defi lending|aave liquidation|health factor|collateral ratio|ڈی فائی قرض|ہیلتھ فیکٹر",
"trade-trends":"support resistance|market structure|higher highs|lower lows|trend analysis|سپورٹ ریزسٹنس",
"trade-costs":"order book|execution cost|slippage|trading commission|آرڈر بک|سلپیج",
"trade-expectancy":"risk reward ratio|expectancy|win rate|equity drawdown|رسک ریوارڈ|ون ریٹ",
"trade-ma":"moving average|ema vs sma|simple moving average|rsi stochastic|موونگ ایوریج",
"trade-derivatives":"spot vs futures|leverage margin|margin trading|liquidation price|مارجن لیوریج",
"trade-paper-test":"paper trading|backtest basics|trading journal|look ahead bias|پیپر ٹریڈنگ|بیک ٹیسٹ",
"onchain-activity":"active addresses|transaction count|network activity|منفرد فعال پتے|ٹرانزیکشن کاؤنٹ",
"onchain-sopr":"spent output profit ratio|sopr|realized profit loss|ریئلائزڈ منافع|ایس او پی آر",
"onchain-nupl":"nupl|net unrealized profit loss|supply in profit|supply in loss|غیر حقیقی منافع",
"onchain-lth":"long term holder|short term holder|lth sth|coin age|ہولڈر کوہورٹ",
"onchain-liquidation":"liquidation heatmap|long short ratio|coinglass liquidation|لیکوڈیشن میپ|لانگ شارٹ ریشو",
"onchain-etf-aum":"etf aum|assets under management|etf net flow|فلو اور اے یو ایم",
"onchain-resolution":"data resolution|aggregation window|onchain methodology|moving window|آن چین ڈیٹا ریزولوشن",
"onchain-composite":"cbbi|crypto bitcoin bull run index|composite cycle indicator|سائیکل انڈیکس",
"stocks-index":"kse 100|psx index|stock market benchmark|free float index|کے ایس ای انڈیکس",
"stocks-fund-fees":"mutual fund fees|expense ratio|fund benchmark|mufap nav|فنڈ فیس|میوچل فنڈ اخراجات",
"stocks-statements":"balance sheet|income statement|cash flow statement|بیلنس شیٹ|کیش فلو",
"stocks-valuation":"pe ratio|price earnings ratio|price to book|financial ratios|پی ای ریشو|پی بی ریشو",
"stocks-dividend":"dividend yield|capital gains dividend|bonus shares|rights issue|ڈیویڈنڈ|کیپیٹل گین",
"stocks-portfolio":"asset allocation|portfolio diversification|concentration risk|پورٹ فولیو|اثاثوں کی تقسیم",
"ai-research-tools":"perplexity research|gemini research|ai search citations|اے آئی سرچ|حوالہ جاتی تحقیق",
"ai-agents":"ai agents|agentic ai|ai automation|human approval|ای آئی ایجنٹ|اے آئی آٹومیشن",
"ai-transcript":"video transcript|machine transcription|subtitle translation|ٹرانسکرپٹ|سب ٹائٹل",
"security-permission":"token allowance|wallet signature|token approval|wallet permissions|ٹوکن الاونس|والٹ اجازت",
"security-api":"api key security|browser permission|encrypted backup|ڈیجیٹل رازداری|اے پی آئی کی حفاظت",
"prog-git":"git github tutorial|version control|git commit|گٹ گٹ ہب|ورژن کنٹرول",
"prog-web-data":"fetch api|http request|json data|web api basics|جیسن|ویب اے پی آئی",

'fin-inflation':'consumer price index|core cpi|inflation rate|cpi inflation|افراط زر|قوت خرید',
'fin-vix':'vix index|volatility index|implied volatility|realized volatility|مارکیٹ اتار چڑھاؤ',
'fin-debt':'national debt|budget deficit|debt to gdp|treasury debt|قومی قرض|بجٹ خسارہ',
'crypto-heatmap':'crypto bubbles|market heatmap|crypto heatmap|all time high|کرپٹو ببلز|ہیٹ میپ',
'crypto-halving':'bitcoin halving|block subsidy|halving countdown|btc halving|بٹ کوائن ہالونگ|بٹ کوائن ہالوِنگ',
'crypto-news':'crypto news verification|sponsored article|crypto rumor|news source|خبر افواہ|اصل اعلان',
'chain-dex':'dex screener|dexscreener|liquidity pool|token pair|pair address|ڈی ایکس اسکرینر|لیکویڈیٹی پول',
'chain-fees':'defillama fees|protocol revenue|defi fees|supply side revenue|پروٹوکول فیس|ڈی فائی آمدن',
'onchain-mvrv':'mvrv|realized cap|realized capitalization|market value realized value|ریئلائزڈ کیپ',
'onchain-social':'santiment|social volume|social data|crypto social sentiment|سینٹیمنٹ|سوشل والیوم',
'onchain-weekly':'glassnode research|week onchain|week on chain|on chain report|آن چین رپورٹ|گلاس نوڈ رپورٹ',
'stocks-filings':'psx financial announcements|earnings per share|financial results|مالی اعلانات|فی شیئر منافع',
'ai-vision':'computer vision|machine translation|optical character recognition|ai translation|مشینی ترجمہ|تصویر کی شناخت',
'security-hash':'hash function|sha 256|sha256|encryption hashing|file integrity|ہیش فنکشن|رمز بندی',

'intro-1':'what is money|history of money|beginnings of money|functions of money|money and trust|پیسہ کیا|پیسے کی تاریخ|پیسے کے افعال|پیسہ اور اعتماد',
'fin-assets':'financial markets|financial market|asset class|asset classes|types of markets|capital market|مالیاتی مارکیٹ|مالیاتی منڈی|اثاثوں کی اقسام',
'intro-3':'forex|foreign exchange|currency pair|currency pairs|eur usd|فاریکس|کرنسی جوڑے|फॉरेक्स',
'fin-sessions':'forex session|forex sessions|trading sessions|market hours|london session|new york session|asian session|فاریکس سیشن|مارکیٹ کا وقت|لندن سیشن|ٹوکیو سیشن',
'fin-calendar':'economic calendar|forex factory calendar|consumer price index|producer price index|cpi inflation|ppi inflation|economic data|اقتصادی کیلنڈر|معاشی کیلنڈر|افراط زر',
'fin-rates':'interest rate|interest rates|fomc|fedwatch|federal reserve|central bank rates|rate hike|rate cut|شرح سود|مرکزی بینک',
'intro-2':'market cap|marketcap|market capitalization|market capitalisation|circulating supply|مارکیٹ کیپ|مارکیٹ کیپٹلائزیشن|گردشی سپلائی|मार्केट कैप',
'crypto-fdv':'fdv|fully diluted valuation|circulating supply|total supply|max supply|tokenomics|ٹوکن سپلائی|گردشی سپلائی|کل سپلائی|ٹوکنومکس',
'crypto-sectors':'coingecko|coin gecko|crypto sectors|crypto categories|crypto sector|کرپٹو شعبے|کرپٹو کیٹیگریز',
'crypto-research':'cryptorank|crypto rank|crypto research|token research|crypto fundamental analysis|crypto project research|کرپٹو تحقیق|منصوبے کی تحقیق',
'intro-10':'token unlock|token unlocks|token fundraising|crypto fundraising|crypto funding|token funding|ٹوکن ان لاک|ٹوکن فنڈنگ',
'crypto-vesting':'vesting|vesting schedule|token unlock|token unlocks|token allocation|token distribution|ویسٹنگ|ٹوکن تقسیم|ٹوکن ان لاک',
'intro-11':'coinmarketcal|coin market cal|verify news|news verification|fact checking|fact check|خبر کی تصدیق|خبروں کی تصدیق',
'crypto-events':'coinmarketcal|crypto events|crypto announcement|airdrop|airdrops|crypto event|ایئرڈراپ|کرپٹو واقعات|کرپٹو اعلان',
'chain-structure':'what is blockchain|blockchain technology|blockchain explained|blockchain basics|blockchain introduction|introduction to blockchain|distributed ledger|block hash|blockchain architecture|بلاک چین کیا|بلاک چین کی ساخت|بلاک چین ٹیکنالوجی|ब्लॉकचेन',
'chain-consensus':'proof of stake|proof of work|blockchain consensus|consensus mechanism|types of blockchain|blockchain types|pos vs pow|اتفاق رائے|پروف آف اسٹیک|پروف آف ورک|بلاک چین کی اقسام',
'chain-explorer':'bscscan|bsc scan|block explorer|blockchain explorer|transaction hash|gas fee|gas fees|بلاک ایکسپلورر|گیس فیس',
'chain-network':'chainlist|chain list|chain id|rpc endpoint|evm network|evm chain|چین آئی ڈی|بلاک چین نیٹ ورک',
'chain-contract':'solidity|smart contract|smart contracts|remix ide|ethereum contract|سمارٹ کنٹریکٹ|سمارٹ کانٹریکٹ|سولیڈیٹی',
'intro-9':'defi|defillama|defi llama|total value locked|tvl|decentralized finance|ڈی فائی|ڈیفائی|ڈی سینٹرلائزڈ فنانس',
'trade-ohlc':'candlestick|candlesticks|candle chart|ohlc|timeframe|time frame|support and resistance|کینڈل|کینڈلز|ٹائم فریم|سپورٹ اور ریزسٹنس',
'intro-5':'market liquidity|liquidity in trading|liquidity explained|trading volume|volume trading|market volume|volume indicator|لیکویڈیٹی|ٹریڈنگ حجم|مارکیٹ حجم',
'trade-orders':'market order|limit order|stop order|order types|trade types|stop limit order|مارکیٹ آرڈر|لِمٹ آرڈر|لمٹ آرڈر|سٹاپ آرڈر|اسٹاپ آرڈر',
'trade-risk':'position sizing|position size|risk management|stop loss|risk reward|trading risk|پوزیشن سائز|رسک مینجمنٹ|اسٹاپ لاس|سٹاپ لاس',
'trade-indicator':'stochastic rsi|relative strength index|rsi indicator|technical indicators|momentum indicator|stochastic oscillator|آر ایس آئی|مومنٹم انڈیکیٹر|اسٹوکاسٹک',
'intro-7':'open interest|funding rate|funding rates|perpetual futures|coinglass|coin glass|اوپن انٹرسٹ|فنڈنگ ریٹ',
'trade-algorithm':'algorithmic trading|algo trading|trading algorithm|automated trading|rule based trading|الگورتھمک ٹریڈنگ|الگو ٹریڈنگ|خودکار ٹریڈنگ',
'intro-6':'glassnode|on chain|onchain|active addresses|on chain metrics|آن چین|آنچین',
'onchain-flows':'exchange flow|exchange flows|exchange netflow|netflow|exchange reserve|exchange reserves|cryptoquant|crypto quant|ایکسچینج فلو|نیٹ فلو|ایکسچینج ریزرو',
'onchain-holders':'crypto whale|crypto whales|bitcoin whale|whale tracking|whale wallets|holder cohort|wallet tracking|large holders|active addresses|وہیل ٹریکنگ|بڑے ہولڈرز|بڑے سرمایہ کار',
'intro-8':'arkham|arkham intelligence|wallet transaction|wallet tracker|blockchain transaction|والٹ ٹرانزیکشن|ارکھم',
'onchain-sentiment':'fear and greed|fear greed|fear greed index|market sentiment|crypto sentiment|market cycle|crypto cycle|مارکیٹ سائیکل|خوف اور لالچ|مارکیٹ کے جذبات',
'onchain-etf':'bitcoin etf|btc etf|etf flow|etf flows|spot bitcoin etf|farside investors|بٹ کوائن ای ٹی ایف|ای ٹی ایف فلو',
'intro-12':'stock to flow|s2f|stock to flow model|اسٹاک ٹو فلو',
'intro-4':'pakistan stock exchange|pakistan stock market|psx|kse 100|kse100|پاکستان اسٹاک ایکسچینج|پاکستان اسٹاک مارکیٹ|پاکستانی اسٹاک مارکیٹ',
'stocks-quotes':'psx data portal|psx market data|psx stock prices|stock quote|stock quotes|previous close|پی ایس ایکس ڈیٹا|سابقہ بند',
'stocks-funds':'mutual fund|mutual funds|mufap|net asset value|pakistan etf|pakistani mutual funds|میوچل فنڈ|میوچل فنڈز|خالص اثاثہ جاتی قدر',
'stocks-research':'sarmaaya|stock research|stock fundamental analysis|company financial statements|company financials|اسٹاک تحقیق|کمپنی تحقیق|مالیاتی گوشوارے',
'ai-basics':'artificial intelligence|machine learning|generative ai|what is ai|ai basics|مصنوعی ذہانت|مشین لرننگ|आर्टिफिशियल इंटेलिजेंस',
'ai-prompt':'chatgpt|prompt engineering|ai prompts|chat gpt|چیٹ جی پی ٹی|پرومپٹ انجینئرنگ',
'ai-verify':'ai hallucination|ai hallucinations|ai accuracy|verify ai|fact check ai|ai fact checking|اے آئی تصدیق|مصنوعی ذہانت کی غلطیاں',
'ai-workflow':'digital learning|study notes|note taking|learning with ai|summarize text|text summary|ڈیجیٹل مطالعہ|مطالعے کے نوٹس|خلاصہ بنانا',
'security-accounts':'password security|strong password|password manager|two factor authentication|multi factor authentication|2fa|mfa|cybersecurity basics|پاس ورڈ|دو مرحلہ جاتی',
'security-phishing':'phishing|online scam|crypto scam|online fraud|phishing email| فشنگ|آن لائن فراڈ|آن لائن جعل سازی',
'security-wallet':'wallet security|crypto wallet safety|private key|seed phrase|recovery phrase|hardware wallet|والٹ سیکیورٹی|خفیہ کلید|ریکوری فریز',
'prog-html':'html|css|web development|website development|web page|ویب صفحہ|ایچ ٹی ایم ایل|سی ایس ایس',
'prog-js':'javascript|java script|js tutorial|programming basics|coding basics|جاوا اسکرپٹ|جاوا سکرپٹ|پروگرامنگ کی بنیادی',
'prog-data':'input output|data types|if else|conditional statement|programming logic|basic algorithm|programming condition|ڈیٹا ٹائپ|پروگرامنگ منطق|شرطی جملہ'
};
const norm=s=>String(s||'').normalize('NFKC').toLocaleLowerCase().replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g,'').replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/[ۀة]/g,'ہ').replace(/[^\p{L}\p{N}\p{M}]+/gu,' ').trim();
const patterns=Object.fromEntries(Object.entries(terms).map(([id,s])=>[id,s.split('|').map(t=>[t.trim(),' '+norm(t)+' ']).filter(([,p])=>p.length>2)]));
const langRank=v=>({ur:0,en:1,other:2,unknown:3})[v.language]??3;
const available=v=>v&&!v.hidden&&v.scope==='education'&&v.state!=='unavailable'&&v.state!=='skipped'&&v.available!==false;
function visibility(m){const blocked=new Set,active=new Set;for(const g of Object.values(m.groups))for(const id of g.members)(g.state==='active'?active:blocked).add(id);return v=>!v.hidden&&(!blocked.has(v.id)||active.has(v.id))}
function channels(m){const byId=new Map,byVideo=new Map,byName=new Map;for(const g of Object.values(m.groups)){if(g.state!=='active')continue;byId.set(g.id,g);if(g.kind==='channel'){const name=norm(g.title);if(name){if(!byName.has(name))byName.set(name,g);else if(byName.get(name)?.id!==g.id)byName.set(name,null)}}if(g.kind==='channel')for(const id of g.members){if(!byVideo.has(id))byVideo.set(id,[]);byVideo.get(id).push(g)}}return {byId,byVideo,byName}}
function channelOf(v,index,curated){const groups=index.byVideo.get(v.id)||[],own=groups.find(g=>g.channelId&&g.channelId===v.channelId)||groups[0];const label=v.channelTitle||own?.title||curated?.channel||'',named=label&&index.byName.get(norm(label));return {key:v.channelId||own?.channelId||named?.channelId||own?.id||named?.id||norm(label)||'unknown',name:label||'چینل غیر متعین'}}
function match(v,lessonId,curated,normalized){if(v.dismissedLessons?.includes(lessonId))return null;if(v.lessons?.includes(lessonId))return {kind:'confirmed',score:100,reason:'آپ کی منتخب ویڈیو'};if(curated?.lessons?.includes(lessonId))return {kind:'curated',score:80,reason:curated.note||'منتخب بک مارک امیدوار'};const title=normalized??(' '+norm(v.title)+' '),found=(patterns[lessonId]||[]).filter(([,p])=>title.includes(p));if(!found.length)return null;return {kind:'automatic',score:Math.min(70,found.reduce((n,[,p])=>n+Math.min(24,p.trim().length+5),0)),reason:'عنوان میں: '+found.map(([t])=>t).join('، ')}}
function compare(a,b){return langRank(a.video)-langRank(b.video)||b.score-a.score||Number(b.video.state==='started')-Number(a.video.state==='started')||Number(b.video.favorite)-Number(a.video.favorite)||a.video.title.localeCompare(b.video.title)||a.video.id.localeCompare(b.video.id)}
function lesson(m,id,curated=[]){const c=new Map(curated.map(v=>[v.id,v])),vis=visibility(m),index=channels(m),results=[];for(const v of Object.values(m.videos)){if(!available(v)||!vis(v))continue;const cur=c.get(v.id),hit=match(v,id,cur);if(hit)results.push({...hit,video:v,channel:channelOf(v,index,cur),saved:true})}
 for(const v of curated){if(m.videos[v.id]||!v.lessons.includes(id))continue;const draft={id:v.id,title:v.title,channelTitle:v.channel||'',language:v.language||'unknown',scope:'education',state:'pending',available:true,lessons:[],dismissedLessons:[]};results.push({...match(draft,id,v),video:draft,channel:channelOf(draft,index,v),saved:false})}
 return results.sort(compare)}
function totals(rows){return {videos:rows.length,channels:new Set(rows.filter(r=>r.channel.key!=='unknown').map(r=>r.channel.key)).size,unknown:rows.filter(r=>r.channel.key==='unknown').length,urdu:rows.filter(r=>r.video.language==='ur').length,confirmed:rows.filter(r=>r.kind==='confirmed').length}}
function extras(m,lessons,curated=[]){const vis=visibility(m),ix=channels(m),c=new Map(curated.map(v=>[v.id,v])),out=[],lessonIds=new Set(lessons.map(l=>l.id));for(const v of Object.values(m.videos)){if(v.scope!=='education'||v.hidden||!vis(v)||(v.lessons||[]).some(id=>lessonIds.has(id)))continue;const cur=c.get(v.id),matches=[],normalized=' '+norm(v.title)+' ';for(const l of lessons){const hit=match(v,l.id,cur,normalized);if(hit)matches.push({id:l.id,title:l.title,...hit})}matches.sort((a,b)=>b.score-a.score);out.push({video:v,channel:channelOf(v,ix,cur),matches})}return out}
function daily(rows,day){const eligible=rows.filter(r=>available(r.video)&&['pending','started'].includes(r.video.state));if(!eligible.length)return null;eligible.sort((a,b)=>Number(b.video.later)-Number(a.video.later)||Number(b.video.favorite)-Number(a.video.favorite)||langRank(a.video)-langRank(b.video)||a.video.id.localeCompare(b.video.id));const best=eligible[0].video,top=eligible.filter(r=>r.video.later===best.later&&r.video.favorite===best.favorite&&langRank(r.video)===langRank(best));const seed=Array.from(day).reduce((n,c)=>(Math.imul(n,31)+c.charCodeAt(0))>>>0,0);return top[seed%top.length]}
return {norm,match,lesson,totals,extras,daily,visibility,patterns,langRank};
});
