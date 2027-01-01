// MI • Optional, aggregate-only measurements. No form values or visitor IDs.
(() => {
 const root=document.documentElement, key='mi:choice:v3', stamp='mi:activity:v3';
 const host=document.createElement('div'), box=host.attachShadow({mode:'closed'});
 document.body.append(host);
 const ar=()=>root.lang.startsWith('ar');
 let choice='',open=false,stop=()=>{},expiry=0;
 function read(){try{const [val,t]=(localStorage.getItem(key)||(/^no:/.test(localStorage.getItem('mi:choice:v2'))?localStorage.getItem('mi:choice:v2'):'')||(/^no:/.test(localStorage.getItem('mi:choice:v1'))?localStorage.getItem('mi:choice:v1'):'')).split(':');if(+t>Date.now()&&['yes','no'].includes(val)){expiry=+t;return val}}catch{}return ''}
 function draw(){
  const a=ar(),dark=root.dataset.theme==='dark';
  box.innerHTML='<style>:host{display:block;text-align:center;font:15px/1.6 system-ui,sans-serif;color:'+(dark?'#f3f6ff':'#0d1d38')+'}button{font:inherit;color:inherit;cursor:pointer;background:transparent;border:0;padding:12px;text-decoration:underline}aside{position:fixed;z-index:999;bottom:14px;inset-inline-start:14px;width:min(415px,calc(100vw - 28px));max-height:55dvh;overflow:auto;background:'+(dark?'#121f36':'white')+';border:1px solid #8598bd66;border-radius:20px;box-shadow:0 14px 50px #081b3c32;text-align:start;padding:18px;box-sizing:border-box}b{font-size:18px}p{margin:7px 0}summary{cursor:pointer;color:'+(dark?'#98bdff':'#194abb')+'}div{display:flex;gap:10px;margin-top:12px}div button{flex:1;font-weight:600;color:white;background:#2156d9;text-decoration:none;border-radius:11px;padding:11px 4px}button:focus-visible,summary:focus-visible{outline:3px solid #ec724b}button:hover{filter:brightness(1.15)}</style><button id="prefs" aria-expanded="'+open+'">'+(a?'خيارات الخصوصية':'Privacy choices')+'</button>';
  box.getElementById('prefs').onclick=()=>{open=!open;draw();box.querySelector(open?'summary':'button').focus({preventScroll:true})};
  if(!open)return;
  const panel=document.createElement('aside');panel.dir=a?'rtl':'ltr';panel.setAttribute('aria-labelledby','title');
  panel.innerHTML=a?
   '<b id="title">هل تسمح بتحليلات الاستخدام؟</b><p>بموافقتك، نستخدم إحصاءات عن الصفحات التي تزورها وتفاعلك معها لتحسين الموقع والخدمات. لا نسجّل اسمك أو بيانات التواصل أو محتوى رسالتك ضمن التحليلات. يمكنك المتابعة بكل المزايا حتى لو رفضت.</p><details><summary>التفاصيل وتغيير اختيارك</summary><p>يُحسب مسار التصفح داخل التبويب بعد موافقتك، بما فيه مصدر الزيارة ومرحلة التواصل والتوقيت، وتنتهي الجلسة بعد ٣٠ دقيقة خمول. نرسل عبر Cloudflare مجاميع فقط، تشمل فئة المتصفح دون الإصدار، وسرعة كل صفحة وعمق التمرير ومدة تعبئة النموذج وزيارات صفحة الخطأ دون عنوان الرابط، إضافة إلى مناطق النقر التقريبية خارج الحقول وأداء التحميل والتفاعل. لا نسجل الشاشة أو نربط زيارتك برسالتك. يتابع محمد إبراهيم أعداد المشاهدات والنقرات، ووقت النشاط التقريبي، وفئة الشاشة والمصدر واللغة والمظهر والأخطاء ونتيجة الإرسال. نعرض مجاميع آخر ٣٠ يومًا ونزيل الأقدم عند ورود بيانات جديدة. تمر معلومات الاتصال بالشبكة عبر مزوّد الخدمة، ولا نحفظ عنوان الشبكة في جدول الإحصاءات. نحفظ اختيارك محليًا لمدة ١٨٠ يومًا ومع الموافقة نستخدم بيانات جلسة مؤقتة في التبويب. يمكنك إيقاف القياس من خيارات الخصوصية أسفل الصفحة أو التواصل معنا للاستفسار. تبقى الرسائل المرسلة منفصلة.</p></details><div><button>أوافق</button><button>أرفض</button></div>':
   '<b id="title">Allow optional analytics?</b><p>With your permission, we use statistics about page visits and interactions to improve this site and our services. Analytics exclude your name, contact details and message content. You can decline and still use every feature.</p><details><summary>Details and your choices</summary><p>After consent, this tab keeps source category, recent page, timing and contact steps until 30 minutes of inactivity. Only grouped counts and timings go to Cloudflare, including browser family without version, page speed, scroll depth, form completion time and missing page counts without URLs, plus coarse click areas outside forms and performance signals. No screen recording or matching to your message. Mohammad Ibrahim uses Cloudflare to count views, clicks, estimated activity, screen category, source category, language, theme, errors and submission outcomes. We report 30 days of totals and remove older days on the next collection. Network details pass through the provider. The analytics table stores no IP addresses. Your choice is saved locally for 180 days. If allowed, we keep the last activity time in this tab. Withdraw via Privacy choices at the bottom or contact us with questions. Messages are handled separately.</p></details><div><button>Accept</button><button>Decline</button></div>';
  box.append(panel);panel.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{expiry=Date.now()+180*86400000;const val=i?'no':'yes';try{localStorage.setItem('mi:choice:v1','no:'+expiry);localStorage.setItem('mi:choice:v2','no:'+expiry);localStorage.setItem(key,val+':'+expiry)}catch{}apply(val)});
 }
 function apply(v){if(v===choice&&v&&open){open=false;draw();return}stop();stop=()=>{};choice=v;open=!v;draw();if(v==='yes')stop=track();else try{sessionStorage.removeItem(stamp)}catch{}}
 addEventListener('storage',e=>{if(!e.key||e.key===key)apply(read())});
 addEventListener('pageshow',e=>{if(e.persisted)apply(read())});
 new MutationObserver(draw).observe(root,{attributes:true,attributeFilter:['lang','data-theme']});
 function track(){
  const controller=new AbortController(),signal=controller.signal;
  const on=(el,type,fn)=>el.addEventListener(type,fn,{signal,capture:true,passive:true});
  const missing=root.dataset.missing==='yes';
  const agent=globalThis.navigator?.userAgent||'';
  const browser=/Edg(e|A|iOS)?\//i.test(agent)?'Edge':/OPR|OPiOS/.test(agent)?'Opera':/SamsungBrowser/.test(agent)?'Samsung':/Firefox|FxiOS/.test(agent)?'Firefox':/Chrome|CriOS/.test(agent)?'Chrome':/Safari/.test(agent)?'Safari':'Other';
  let depth=0;
  function scrollDepth(){if(visible()&&started&&valid()&&root.scrollHeight>0)depth=Math.max(depth,Math.min(100,Math.round(100*(innerHeight+scrollY)/root.scrollHeight)))}
  const projects=['ramza','nabat','evolvia','servicehub','lancehub'];
  const file=location.pathname.split('/').pop().replace('.html',''), page=projects.includes(file)?file:'home';
  const sections=[...document.querySelectorAll('main>section[id]')],cards=[...document.querySelectorAll('[data-project]')],services=[...document.querySelectorAll('.service-item')].slice(0,4);
  const device=innerWidth<700?'mobile':innerWidth<1050?'tablet':'desktop';
  const now=()=>Date.now(),visible=()=>document.visibilityState==='visible';
  let m=Object.create(null),seen=new Set(),batches=0,started=false,state={},failedAt=0,clock=0,last=0,startedAt=0,elapsed=0,remaining=0,section='',since=0,dirty=0;
  const valid=()=>choice==='yes'&&!signal.aborted&&expiry>now();
  function count(k,v=1){
   if(valid()&&started&&['jsError','resourceError','offline','failure','missingPage'].includes(k)){
    if(!state.fault){state.fault=true;count('fault');save()}
    if(!missing)count(page+'Error')
   }
   if(valid()&&started&&v>0&&Number.isFinite(v))m[k]=Math.min(/Ms$|Milli$/.test(k)?3600000:1800,(m[k]||0)+Math.max(1,Math.round(v)))}
  function once(k){if(!seen.has(k)){count(k);seen.add(k)}}
  function save(){if(!valid()||!started)return;try{sessionStorage.setItem(stamp,JSON.stringify(state))}catch{}}
  function channel(){
   const u=new URLSearchParams(location.search),tag=(u.get('utm_source')||'').toLowerCase();
   if(['instagram','facebook','whatsapp','linkedin','google','bing','github','tiktok','youtube','x','telegram','card','email','other'].includes(tag)){count('tagged');return tag}
   if(u.get('utm_medium')==='qr'){count('tagged');return 'card'}
   let host='';try{host=new URL(document.referrer).hostname}catch{}
   if(!host||host===location.hostname)return 'direct';
   const domains={instagram:'instagram.com',facebook:'facebook.com fb.com',whatsapp:'whatsapp.com wa.me',linkedin:'linkedin.com lnkd.in',google:'google.com google.jo google.co.uk google.de',bing:'bing.com',github:'github.com',tiktok:'tiktok.com',youtube:'youtube.com youtu.be',x:'x.com t.co twitter.com',telegram:'t.me telegram.org'};
   for(const [name,list] of Object.entries(domains))if(list.split(' ').some(h=>host===h||host.endsWith('.'+h)))return name;
   return 'referral'
  }
  function begin(idle=false){
   const t=now();started=true;clock=last=startedAt=since=t;remaining=elapsed=0;seen.clear();section='';failedAt=0;
   let old;try{old=JSON.parse(sessionStorage.getItem(stamp))}catch{}
   const fresh=!old||!['instagram','facebook','whatsapp','linkedin','google','bing','github','tiktok','youtube','x','telegram','card','email','other','direct','referral'].includes(old.src)||!Number.isFinite(old.last)||t-old.last>=1800000||old.last>t||idle;
   if(fresh){state={last:t,first:t,src:channel(),stage:0};count('v3Visit');count('br'+browser);count('visit');count('enter_'+state.src);count('src_'+state.src);if(idle)count('resumeIdle')}
   else{state=old;if(!state.second){state.second=true;count('second_'+state.src)}count('resume');if(page==='home'&&projects.includes(old.page))count('returnHome');if(page!=='home'&&old.page==='home')count('fromHome');if(page!=='home'&&projects.includes(old.page)&&old.page!==page)count('nextProject')}
   if(!missing&&page!=='home'&&!state.caseSeen){state.caseSeen=true;count('case_'+state.src)}
   state.page=missing?'missing':page;state.last=t;save();count('view');if(missing)count('missingPage');else count(page);scrollDepth();count(ar()?'arabic':'english');count(root.dataset.theme==='dark'?'dark':'light')
  }
  function flush(){
   if(!valid()||!started||batches>=32)return;
   if(dirty){count('lost',dirty);dirty=0}
   while(Object.keys(m).length&&batches<32){
    const part={};for(const k of Object.keys(m).slice(0,30)){part[k]=m[k];delete m[k]}
    if(!part.view)part.prior=1;
    batches++;
    fetch('https://mi-events.mi-portfolio-03.workers.dev/v2',{method:'POST',mode:'cors',referrerPolicy:'no-referrer',credentials:'omit',keepalive:true,signal,body:JSON.stringify({d:device,m:part})}).then(r=>{if(!r.ok)dirty++}).catch(()=>{dirty++})
   }
  }
  function reach(){if(state.stage===0){count('stageReach');state.stage=1;count('contactMs',Math.max(1,now()-state.first));count('contactN');save()}}
  function intent(){if(!state.intent){state.intent=true;count('intent');save()}}
  function edit(){if(!started)return;reach();intent();once('start');if(state.stage===1){state.editTime=now();count('form_'+state.src);count('stageStart');state.stage=2;save()}}
  function interact(){
   if(!valid()||!visible())return;
   const t=now();if(!started)begin();else if(t-last>=1800000){flush();begin(true)}
   if(!seen.has('firstN')){once('firstN');count('firstMs',Math.max(1,t-startedAt))}
   if(t-last>=15000)clock=t;
   if(t-state.last>1000){state.last=t;save()}last=t
  }
  function shown(el){const r=el.getBoundingClientRect(),w=Math.min(innerWidth,r.right)-Math.max(0,r.left),h=Math.min(innerHeight,r.bottom)-Math.max(0,r.top);
   return w>0&&h>0&&w*h>=.5*Math.min(r.height,innerHeight)*Math.min(r.width,innerWidth)&&el.contains(document.elementFromPoint(Math.max(0,r.left)+w/2,Math.max(0,r.top)+h/2))}
  const visibleSince=new Map();
  function exposure(el,key,t,n){if(!shown(el)){visibleSince.delete(el);return}if(!visibleSince.has(el))visibleSince.set(el,t);if(t-visibleSince.get(el)>=1000)once(key);if(n&&key.startsWith('svc'))count('dwell'+key.slice(3),n)}
  function tick(){
   const t=now();if(expiry<=t){apply('');return}
   if(!visible()||!started||t-last>=1800000)return;
   remaining+=Math.max(0,Math.min(2000,Math.min(t,last+15000)-clock));clock=t;
   const n=Math.floor(remaining/1000);remaining-=1000*n;
   let s=sections.find(el=>{const r=el.getBoundingClientRect();return r.top<=innerHeight*.5&&r.bottom>=innerHeight*.5});
   const k=s?.id.replace('hero-section','hero')||'';
   if(k!==section){section=k;since=t}
   if(k&&t-since>=1000)once(k);
   if(n){elapsed+=n;count('active',n);if(k)count('sec_'+k,n);if(page!=='home')count('time_'+page,n);if(elapsed>=15){once('engage');if(page!=='home')once('eng_'+page)}}
   cards.forEach(el=>exposure(el,'show_'+el.dataset.project,t,0));services.forEach((el,i)=>exposure(el,'svc'+i,t,n));
   if(form&&shown(form))reach();
   for(const p of [25,50,75,90])if((scrollY+innerHeight)*100>=root.scrollHeight*p){once('depth'+p);if(page!=='home'&&p===75)once('read_'+page)}
  }
  if(visible())begin();
  for(const ev of ['pointerdown','keydown','touchstart','scroll'])on(window,ev,interact);
  let before=scrollY,turns=[],dir=0,prev,presses=[],hoverAt=0,hoverEl,changed=0;
  on(window,'scroll',()=>{scrollDepth();let delta=scrollY-before;if(Math.abs(delta)<120)return;before=scrollY;let way=Math.sign(delta);if(dir&&dir!==way){turns=turns.filter(x=>now()-x<8000);turns.push(now());if(turns.length>=3){count('backtrack');turns=[]}}dir=way;changed++});
  const mutation=new MutationObserver(()=>changed++);mutation.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','open','aria-expanded','disabled','aria-pressed']});
  on(document,'pointerover',e=>{if(e.pointerType==='mouse'){hoverEl=e.target.closest?.('a,button');hoverAt=now()}});
  on(document,'pointerout',e=>{if(hoverEl&&!hoverEl.contains(e.relatedTarget)){if(now()-hoverAt>=1500)count('hover');hoverEl=null}});
  on(document,'click',e=>{
   if(!started||!e.isTrusted||e.target===host)return;
   const b=e.target.closest?.('a,button'),href=b?.getAttribute('href')||'';
   if(page==='home'&&!e.target.closest('form,dialog,input,textarea,select,[contenteditable]')&&e.detail>0){
    const x=Math.min(2,Math.max(0,Math.floor(e.clientX/innerWidth*3))),y=Math.min(3,Math.max(0,Math.floor(e.pageY/root.scrollHeight*4)));count('zone'+(3*y+x))
   }
   if(!b)return;
   presses=b===prev?presses.filter(t=>now()-t<=2000):[];prev=b;presses.push(now());if(presses.length===3)count('repeatTap');
   if(b.matches('button')&&!b.closest('form,dialog')&&!b.id.includes('theme')){const at=changed;setTimeout(()=>{if(visible()&&b.isConnected&&changed===at)count('dead')},1300)}
   const p=b.closest('[data-project]')?.dataset.project;if(p&&projects.includes(p)&&b.matches('a'))count('open_'+p);
   if(href.endsWith('#contact')||href.endsWith('#brief')){const idx=services.indexOf(b.closest('.service-item'));if(idx>=0)count('ask'+idx);count(idx>=0?'ctaService':page!=='home'?'ctaProject':b.closest('header,nav')?'ctaNav':b.closest('#hero-section')?'ctaHero':'ctaOther')}
   if(b.matches('[value="wa"],#result-whatsapp')||href.includes('wa.me/')){count('whatsapp');count('tap_'+state.src);intent()}
   if(b.hasAttribute('download')){count('cv');if(!state.cv){state.cv=true;count('cv_'+state.src);save()}}
   for(const k of ['linkedin','github'])if(href.includes(k+'.com/'))count(k)
  });
  const form=document.getElementById('brief'),send=form?.querySelector('[value="email"]'),dialog=document.getElementById('contact-result');
  if(form){on(form,'input',edit);on(form,'invalid',e=>{count('invalid');count(e.target.type==='email'?'invalidEmail':'invalidOther')})}
  let pending=false;
  const result=new MutationObserver(()=>{
   if(!started||!valid())return;
   if(send.disabled){if(!pending){count('attempt');if(state.stage===2){state.stage=3;count('stageSend');save()}}pending=true;return}
   if(!pending)return;pending=false;
   const k=dialog.open?(dialog.dataset.state==='sent'?'success':'limited'):'failure';count(k);
   if(k==='success'){count('lead_'+state.src);if(state.stage===3){
     const ms=now()-state.editTime;
     if(ms>=0&&ms<=3600000){count('sendTimeN');count('sendTimeMs',Math.max(1,ms));count('sendB'+[5,10,15,20,30,40,50,60,75,90,120,180,300,600,1800,3600].find(x=>ms<=x*1000))}
     state.stage=4;count('stageOk');save()}if(failedAt){count('recover');count('fixMs',Math.max(1,now()-failedAt));count('fixN');failedAt=0}}
   else if(!failedAt)failedAt=now();flush()
  });
  if(send&&dialog)result.observe(send,{attributes:true,attributeFilter:['disabled']});
  on(window,'error',e=>count(e.target===window?'jsError':'resourceError'));on(window,'unhandledrejection',()=>count('jsError'));on(window,'offline',()=>count('offline'));on(window,'online',()=>count('offlineBack'));
  const observer=new MutationObserver(rs=>rs.forEach(r=>count(r.attributeName==='lang'?'langChange':'themeChange')));observer.observe(root,{attributes:true,attributeFilter:['lang','data-theme']});
  const observers=[];let lcp=0,inp=0,cls=0,clsSeen=false,measured=false;
  function watch(type,fn){try{let o=new PerformanceObserver(list=>{if(visible()&&valid())for(const entry of list.getEntries())fn(entry)});o.observe({type,buffered:type==='largest-contentful-paint',...(type==='event'?{durationThreshold:40}:{})});observers.push(o)}catch{}}
  watch('largest-contentful-paint',e=>{if(e.startTime>0&&e.startTime<3600000)lcp=e.startTime});
  watch('event',e=>{if(e.interactionId)inp=Math.max(inp,e.duration)});
  watch('layout-shift',e=>{if(!e.hadRecentInput){cls+=e.value;clsSeen=true}});
  function navigation(){
   if(!started||!valid())return;const nav=performance.getEntriesByType('navigation')[0];if(!nav||!nav.loadEventEnd||seen.has('loadN'))return;
   if(!missing){count(page+'LoadN');count(page+'LoadMs',nav.loadEventEnd)}once('loadN');count('loadMs',nav.loadEventEnd);if(nav.loadEventEnd>3000)count('slow');
   if(nav.responseStart>0){once('ttfbN');count('ttfbMs',nav.responseStart)}
  }
  function finish(){
   if(!started)return;
   if(!measured){
    if(!started||!valid())return;measured=true;navigation();if(!missing&&depth){count('deepSum',depth);count('deepN')}
    if(lcp){if(!missing){count(page+'PaintMs',lcp);count(page+'PaintN')}count('lcpMs',lcp);count('lcpN');if(lcp>2500)count('slowLcp')}
    if(inp){count('inpMs',inp);count('inpN');if(inp>200)count('slowInp')}
    if(clsSeen){count('clsN');if(cls>=.001)count('clsMilli',cls*1000);if(cls>.1)count('slowCls')}
   }
   flush()
  }
  on(document,'visibilitychange',()=>{clock=since=now();visibleSince.clear();if(!visible())finish();else if(!started){begin();navigation();flush()}else if(now()-last>=1800000){begin(true);flush()}});
  on(window,'pagehide',finish);
  const t=setInterval(tick,1000),u=setInterval(flush,60000),v=setTimeout(()=>{navigation();flush()},4500);
  return ()=>{controller.abort();result.disconnect();observer.disconnect();mutation.disconnect();observers.forEach(o=>o.disconnect());clearInterval(t);clearInterval(u);clearTimeout(v);m={}}
 }
 apply(read());
})();