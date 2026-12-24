(function(){
const pairs={
"بُک مارک محفوظ کریں":"Save bookmark","آخری مقام سے سنیں":"Resume last position","محفوظ بُک مارکس":"Saved bookmarks",
"پچھلا حصہ":"Previous part","دوبارہ سنیں":"Replay part","اگلا حصہ":"Next part",
"گائیڈ":"Guide",
"استعمال کی مختصر گائیڈ":"Quick start guide",
"بند کریں":"Close",
"Smart Audio Studio کتابوں، رپورٹوں، دستاویزات اور تصویروں کو سننے کے لیے بنایا گیا ہے۔":"Smart Audio Studio turns books, reports, documents and images into audio.",
"متن شامل کریں اور سنیں":"Import and listen",
"کلپ بورڈ سے عبارت پیسٹ کریں یا فائل کھولیں۔ PDF، Word، TXT اور تصویری فائلیں معاون ہیں۔":"Paste from the clipboard or open a file. PDF, Word, TXT and images are supported.",
"آواز کی زبان اور پسندیدہ اردو و انگریزی آواز منتخب کریں۔ مخلوط عبارت میں دونوں زبانوں کے الفاظ اپنی آواز میں پڑھے جائیں گے۔":"Choose the language and your preferred Urdu and English voices. Mixed text uses the matching voice for each language.",
"سنیں دبائیں؛ وقفہ سے روکیں یا جاری رکھیں۔ عنوانات میں سے کوئی حصہ منتخب کرکے صرف وہ حصہ بھی سن سکتے ہیں۔":"Press Listen; use Pause to pause or resume. Select a heading to listen to just that section.",
"اسکین شدہ صفحات اور آڈیو":"Scanned pages and audio",
"تصویری صفحات کا OCR خودکار ہے؛ OCR کی زبان منتخب کریں اور حاصل شدہ متن چیک کریں۔ اصل متن تبدیل کیے بغیر تلفظ کی اصلاح اور WAV آڈیو محفوظ کرنے کی سہولت موجود ہے۔ پہلی مرتبہ ماڈلز ڈاؤن لوڈ ہوتے ہیں؛ رفتار ڈیوائس پر منحصر ہے۔":"OCR runs automatically on image pages; choose its language and check the result. Edit pronunciation without changing the original, or export WAV audio. Models download on first use; speed depends on the device.",
"موبائل یا کمپیوٹر پر ایپ کی طرح استعمال کریں":"Use as an app on mobile or desktop",
"Android اور Chrome/Edge ڈیسک ٹاپ: براؤزر کے مینو سے Install app یا Add to Home screen منتخب کریں۔ iPhone/iPad: Safari میں Share پھر Add to Home Screen دبائیں۔ Mac پر Chrome/Edge کا Install اختیار یا Safari میں Add to Dock (معاون ورژن) استعمال کریں۔ یہ ویب ایپ ہے؛ کوئی الگ App Store پیکیج ابھی نہیں۔":"Android and desktop Chrome/Edge: select Install app or Add to Home screen from the browser menu. iPhone/iPad: Safari → Share → Add to Home Screen. On Mac, use Chrome/Edge Install or Safari Add to Dock (supported versions). This is a web app; a separate App Store package is not available yet.",
"فائلیں اور محفوظ متن اسی براؤزر میں رہتے ہیں؛ مختلف ڈیوائسز پر خودکار ہم آہنگی ابھی نہیں ہے۔":"Files and saved text stay in this browser; automatic cross-device sync is not available yet.",
"اردو آواز (دستیاب خواتین / مرد آوازیں بھی)":"Urdu voice (female / male options)",
"عنوانات":"Headings",
"مکمل عبارت سنیں":"Listen to full text",
"منتخب عنوان سنیں":"Listen to selected heading",
"منتخب عنوان":"Selected heading",
"مکمل عبارت":"Full text",
"منتخب عنوان سے اسی حصے کی آواز سنیں۔":"Listen to just the selected heading.",
"کوئی واضح عنوان نہیں ملا؛ پوری عبارت سن سکتے ہیں۔":"No clear headings found; you can listen to the full text.",
"مکمل عبارت منتخب ہے۔":"Full text selected.",
"فہرستِ عنوانات":"Contents",
"عبارت پیسٹ کرنے پر عنوانات یہاں خود ظاہر ہوں گے۔":"Headings will appear here after import.",

'PDF (متن یا اسکین)، Word DOC/DOCX، JPG/PNG اور ٹیکسٹ فائل؛ متن اسی ڈیوائس پر کھلے گا۔':'PDF (text or scanned), Word DOC/DOCX, JPG/PNG and text; processed on this device.',
'اسکین / تصویر کی شناخت (OCR)':'Scan / image recognition (OCR)',
'OCR کی زبان':'OCR language',
'اردو اور انگریزی':'Urdu and English',
'صرف اردو':'Urdu only',
'صرف انگریزی':'English only',
'PDF کے تمام صفحات پر OCR کریں':'Force OCR on every PDF page',
'عام PDF کا اصل متن پہلے پڑھا جائے گا۔ تصویری صفحات کا OCR خودکار ہے۔ پہلی بار OCR انجن ڈاؤن لوڈ ہوگا؛ متن کی درستگی چیک کریں۔':'Normal PDFs use native text first. Image pages are recognized automatically. First use downloads the OCR engine; review accuracy.',
'درآمد روکیں':'Cancel import',
'انگریزی آواز آزمائیں':'Preview English voice',
'پانچ نیورل انگریزی آوازیں؛ پہلی بار ہر ماڈل تقریباً 64 MB ڈاؤن لوڈ ہوگا۔':'Five neural English voices; each first use downloads about 64 MB.',
'پی ڈی ایف (متن والی)، ورڈ DOC/DOCX اور ٹیکسٹ فائل؛ متن اسی ڈیوائس پر کھلے گا۔':'PDF (selectable text), Word DOC/DOCX, and text files; documents are processed on this device.',
'پی ڈی ایف (متن والی)، ورڈ DOCX اور ٹیکسٹ فائل؛ متن اسی ڈیوائس پر کھلے گا۔':'PDF (selectable text), Word DOCX, and text files; documents are processed on this device.',
'منتخب نیورل اردو آواز پہلی مرتبہ تقریباً 64 MB ڈاؤن لوڈ کرتی ہے۔ پرانی اسٹوڈیو آواز تقریباً 500 KB ہے۔':'Selected neural Urdu voice downloads about 64 MB on first use. The legacy studio voice is about 500 KB.',
'Aegis اور Fasih V2 الگ نیورل ماڈلز ہیں؛ پہلی بار ڈاؤن لوڈ میں وقت لگ سکتا ہے۔':'Aegis and Fasih V2 are distinct neural models. First use may take time.',
'لفظی ہائی لائٹ':'Timed word highlight',
'اردو وائس ماڈل تقریباً 500 KB ہے؛ تلفظ کا انجن الگ ڈاؤن لوڈ ہوتا ہے۔':'The Urdu voice model is about 500 KB; the pronunciation engine is downloaded separately.',
'تیز مطالعے کے لیے ڈیوائس کی آواز منتخب کریں۔ اسٹوڈیو آواز کی رفتار ڈیوائس پر منحصر ہے۔':'For fast playback, choose a device voice. Studio voice performance depends on your device.',
'پہلی بار تقریباً 38 MB فی زبان اور اضافی انجن ڈاؤن لوڈ ہوگا۔ متبادل اردو ماڈل 114 MB ہو سکتا ہے۔':'First use downloads about 38 MB per language plus the engine. The fallback Urdu model may be 114 MB.',

'آڈیو تیار ہو رہی ہے۔':'Preparing audio…',

'اسٹوڈیو اردو آواز':'Studio Urdu voice','اسٹوڈیو انگریزی آواز':'Studio English voice','اسٹوڈیو کی ہر زبان میں ایک آواز ہے۔ دیگر آوازیں ڈیوائس سے دستیاب ہوتی ہیں۔ پہلی بار اسٹوڈیو آواز کے لیے وائی فائی بہتر ہے۔':'One Studio voice per language. Other voices depend on your device. Wi-Fi is recommended on first use.','اگلی عبارت تیار ہو رہی ہے۔':'Preparing the next phrase…',

'آڈیو فائل بنائیں (WAV)':'Create audio file (WAV)','پہلی بار اردو ماڈل تقریباً 114 MB، انگریزی 38 MB اور اضافی انجن ڈاؤن لوڈ ہوگا۔ وائی فائی بہتر ہے۔':'First use downloads the Urdu model (about 114 MB), English model (38 MB), as needed, plus the engine. Wi-Fi recommended.','آواز براؤزر میں بنے گی؛ یہ سسٹم کی آواز سے مختلف ہے۔ ذاتی، غیر تجارتی استعمال کے لیے۔':'Generated on your device with a separate voice. Personal, non-commercial use.','آڈیو بنائیں':'Generate audio','منسوخ کریں':'Cancel','آڈیو ڈاؤن لوڈ':'Download audio','آڈیو انجن تیار ہو رہا ہے۔':'Preparing audio engine…','وائس ماڈل لوڈ ہو رہا ہے۔':'Loading voice model…','آڈیو بن رہی ہے۔':'Generating audio…','آڈیو تیار ہے۔':'Audio ready.','آڈیو مکمل نہیں ہو سکی۔':'Audio could not be completed.','آڈیو نہیں بن سکی۔ انٹرنیٹ اور براؤزر کی مطابقت چیک کریں۔':'Could not generate audio. Check internet and browser compatibility.','آڈیو بنانے میں رکاوٹ آئی۔ دوبارہ کوشش کریں۔':'Generation stalled. Try again.','آڈیو بنانا بند کر دیا۔':'Generation canceled.','اس براؤزر میں آڈیو فائل نہیں بن سکتی۔':'Audio export is unavailable in this browser.','یہ رپورٹ بہت لمبی ہے؛ اسے دو حصوں میں محفوظ کریں۔':'This report is too long; export it in two parts.',

'کلپ بورڈ':'Clipboard','تلفظ کی اصلاح':'Edit pronunciation','مزید ترتیبات':'More settings','متن اسی براؤزر میں محفوظ ہوتا ہے۔':'Text is saved in this browser.','آواز رک گئی۔ دوبارہ سنیں دبائیں۔':'Playback stalled. Press Listen to retry.','فائل بہت بڑی ہے۔':'File is too large.','متن محفوظ نہیں ہو سکا۔':'Could not save the text.','یہ فائل معاون نہیں ہے۔':'Unsupported file type.','رپورٹ کھولیں':'Open report','متن شامل کریں':'Add text',

'کسی بھی عبارت کو سنیں':'Listen to any text','کاپی کریں، سنیں، سیکھیں':'Copy. Listen. Learn.','اردو اور انگریزی متن کے لیے ذاتی آڈیو ریڈر':'Your personal audio reader for Urdu and English',
'انسٹال کریں':'Install app','عبارت درآمد کریں':'Import text','▣ کلپ بورڈ سے حاصل کریں':'▣ Import clipboard','فائل کھولیں':'Open file','نمونہ':'Try a sample','صاف کریں':'Clear',
'اصل متن':'Original text','کسی بھی جگہ سے کاپی کردہ عبارت یہاں پیسٹ کریں...':'Paste or import text from anywhere…','0 الفاظ':'0 words','تقریبی دورانیہ: 0 منٹ':'Estimated duration: 0 min',
'ویب لنکس، ایموجی اور فارمیٹنگ کی علامات آواز سے ہٹائیں':'Remove links, emojis and formatting from speech','اردو اعداد کو الفاظ میں بدلیں':'Convert Urdu numbers into words','آواز کے لیے تیار عبارت — دیکھیں یا خود درست کریں':'Speech-ready text — preview or edit','اصلاح شدہ عبارت یہاں نظر آئے گی':'Your processed text will appear here',
'دوبارہ اصلاح کریں':'Refresh text','رپورٹ محفوظ کریں':'Save report','متن ڈاؤن لوڈ':'Download text','آواز کی ترتیبات':'Voice settings','زبان':'Speech language',
'خودکار (اردو / انگریزی)':'Auto (Urdu / English)','اردو':'Urdu','انگریزی':'English','اردو آواز':'Urdu voice','انگریزی آواز':'English voice',
'یہ ابتدائی ورژن آپ کے براؤزر میں دستیاب اصل آوازیں دکھاتا ہے۔ غیر دستیاب اردو آواز کو فرضی طور پر نہیں چلائے گا۔':'Uses the voices available on your device. If Urdu is missing, install a compatible voice; the app will not substitute it silently.',
'رفتار':'Speed','آواز کی پچ':'Pitch','ایپ پر واپس آنے پر کلپ بورڈ وصول کرنے کی کوشش کریں':'Try importing the clipboard when returning to the app','درآمد کے بعد خود پڑھنا شروع کریں':'Start playback after importing',
'مواد درآمد کریں یا نمونہ کھولیں۔':'Import text or open the sample.','▶ سنیں':'▶ Listen','وقفہ':'Pause','جاری رکھیں':'Resume','بند':'Stop',
'ابھی کوئی آڈیو نہیں چل رہی۔':'Nothing playing yet.','محفوظ عبارتیں':'Saved texts','کیٹیگری':'Category','عام عبارت':'General text','سڈنی سیشن':'Sydney session','دنیا کی اہم سرخیاں':'World headlines','جامع خبری رپورٹ':'Daily digest','ٹوکیو سیشن':'Tokyo session','لندن سیشن':'London session','جدید رجحانات':'Trends','انگریزی کا سبق':'English lesson','کاروباری مواقع':'Business opportunities','نیویارک سیشن':'New York session','پاکستان ترقیاتی منصوبے':'Pakistan development','کتاب / تعلیمی مواد':'Book / educational material',
'عبارت اور محفوظ ریکارڈ اسی براؤزر میں رہتے ہیں۔ سسٹم کی آوازوں کی آن لائن یا آف لائن دستیابی انجن پر منحصر ہے۔ WAV/MP3 بنانے اور PDF/DOCX پڑھنے کے لیے الگ انضمام درکار ہے۔':'Your saved text stays in this browser. Voice availability and offline use depend on the engine. WAV/MP3 export and PDF/DOCX import require additional integration.',
'خودکار انتخاب':'Automatic selection','اس زبان کی آواز دستیاب نہیں':'No voice available for this language','مقامی':'local','اس براؤزر میں آڈیو پڑھنے کا انجن نہیں ہے۔':'This browser does not support speech synthesis.','عبارت وصول ہو گئی۔':'Text imported.','کلپ بورڈ خالی ہے۔':'The clipboard is empty.','کلپ بورڈ کی اجازت نہیں ملی۔ اصل متن کے خانے میں دیر تک دبائیں اور Paste کریں، یا Ctrl+V استعمال کریں۔':'Clipboard access was denied. Paste into Original text (Ctrl+V or long press).','فائل نہیں پڑھی جا سکی۔':'Could not read the file.','نئی عبارت درآمد کریں۔':'Import new text.','پڑھنا بند کر دیا۔':'Playback stopped.','آڈیو بند ہے۔':'Playback stopped.','پہلے عبارت درج کریں۔':'Enter some text first.','آواز کا انجن دستیاب نہیں۔':'Speech engine unavailable.','پڑھا جا رہا ہے۔':'Playing…','مکمل عبارت پڑھ لی گئی۔':'Finished reading the full text.','عبارت مکمل۔':'Text complete.','ابھی کوئی عبارت محفوظ نہیں۔':'No saved texts yet.','کھولیں':'Open','حذف':'Delete','یہ محفوظ عبارت حذف کریں؟':'Delete this saved text?','محفوظ کرنے کے لیے عبارت نہیں۔':'No text to save.','عبارت اسی براؤزر میں محفوظ ہو گئی۔':'Text saved in this browser.','مقامی اسٹوریج میں جگہ کم ہے۔':'Local storage is full.',
'رواں کیپشن':'Live captions','تیار':'Ready','عبارت چلنے پر یہاں نظر آئے گی۔':'Your spoken text will appear here.','حصہ وار کیپشن':'Line caption','لفظ بہ لفظ':'Word by word','آڈیو ایکسپورٹ':'Audio export','براؤزر کی آواز چلائی جا سکتی ہے مگر WAV/MP3 میں براہ راست محفوظ نہیں ہوتی۔ عبارت مقامی طور پر محفوظ ہے؛ آڈیو ایکسپورٹ کے لیے الگ وائس انجن درکار ہے۔':'Browser speech can be played but not directly saved as WAV or MP3. Text reports are kept locally; audio export will need a synthesis engine.',
'رنگ تبدیل کریں':'Switch theme','وقفہ جاری ہے':'Paused','پڑھنا مکمل':'Complete'
};
let current='en';try{current=localStorage.getItem('studio.ui')==='ur'?'ur':'en'}catch{}
const rev=Object.fromEntries(Object.entries(pairs).map(([u,e])=>[e,u]));
function tr(s){return current==='en'?(pairs[s]||s):(rev[s]||s)}
const originals=[];const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,{acceptNode(n){return n.parentElement?.closest('script,style,textarea,#uiEn,#uiUr')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT}});
while(walker.nextNode()){const n=walker.currentNode,txt=n.nodeValue.trim();if(pairs[txt]||rev[txt])originals.push([n,txt,n.nodeValue.match(/^\s*/)[0],n.nodeValue.match(/\s*$/)[0]])}
const places=[...document.querySelectorAll('[placeholder]')].map(e=>[e,e.placeholder]);for(const o of document.querySelectorAll('#category option'))o.value=o.textContent.trim();
const tips={"seekPrev":["پچھلے آڈیو حصے سے سنیں۔","Listen from the previous audio part."],"seekRepeat":["موجودہ آڈیو حصہ دوبارہ سنیں۔","Replay the current audio part."],"seekNext":["اگلے آڈیو حصے سے سنیں۔","Listen from the next audio part."],"clipboard":["کلپ بورڈ سے کاپی شدہ عبارت لائیں۔","Import text copied to your clipboard."],"upload":["PDF، Word، TXT یا تصویری فائل کھولیں۔","Open a PDF, Word, TXT or image file."],"clear":["اصل متن اور موجودہ پلے بیک صاف کریں۔","Clear the current text and playback."],"play":["مکمل عبارت پڑھنا شروع کریں۔","Start reading the full text."],"pause":["آواز عارضی طور پر روکیں یا جاری رکھیں۔","Pause or resume audio."],"stop":["موجودہ آڈیو بند کریں۔","Stop the current audio."],"category":["اپنی عبارت کا کوئی عنوان منتخب کریں۔","Choose a detected heading."],"listenCategory":["صرف منتخب عنوان کا حصہ سنیں۔","Listen to the selected section."],"save":["عبارت اسی براؤزر میں محفوظ کریں۔","Save text in this browser."],"download":["اصل عبارت TXT فائل میں محفوظ کریں۔","Download the original text as TXT."],"lang":["اردو اور انگریزی کی خودکار شناخت یا زبان کی ترجیح۔","Automatic Urdu/English detection or language preference."],"voiceUr":["اردو پڑھنے کے لیے آواز۔","Choose the Urdu reading voice."],"voiceEn":["انگریزی پڑھنے کے لیے آواز۔","Choose the English reading voice."],"previewEnglish":["پوری کتاب کے بغیر آواز کا نمونہ سنیں۔","Listen to a short voice sample instead of the full book."],"rate":["پڑھنے کی رفتار تبدیل کریں۔","Change reading speed."],"ocrLang":["اسکین یا تصویر میں متن کی زبان۔","Language used for recognizing scanned text."],"forceOCR":["عام متن کے بجائے ہر PDF صفحے کو تصویری OCR سے پڑھیں۔","Recognize every PDF page as an image instead of using native text."],"wavStart":["عبارت کی WAV آڈیو فائل تیار کریں۔","Generate a WAV audio file from the text."],"guideButton":["استعمال اور انسٹالیشن کی مختصر مدد۔","Quick usage and installation help."],"install":["معاون براؤزر میں ویب ایپ انسٹال کریں۔","Install the web app in a supported browser."],"theme":["روشن یا گہرے رنگ کا انداز تبدیل کریں۔","Switch between light and dark themes."]};
function apply(){for(const [id,labels] of Object.entries(tips)){const e=document.getElementById(id);if(e)e.title=labels[current==='en'?1:0];}document.documentElement.lang=current;document.documentElement.dir=current==='ur'?'rtl':'ltr';for(const [n,s,b,a] of originals){if(n.isConnected)n.nodeValue=b+tr(s)+a}for(const[e,s]of places)e.placeholder=tr(s);document.getElementById('uiEn').setAttribute('aria-pressed',String(current==='en'));document.getElementById('uiUr').setAttribute('aria-pressed',String(current==='ur'));document.getElementById('theme').setAttribute('aria-label',tr('رنگ تبدیل کریں'));try{localStorage.setItem('studio.ui',current)}catch{}}
function set(l){current=l;apply();document.dispatchEvent(new Event('studio-language'))}
document.getElementById('uiEn').onclick=()=>set('en');document.getElementById('uiUr').onclick=()=>set('ur');apply();window.StudioUI={tr,lang:()=>current};
})();
