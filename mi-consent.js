// MI • Optional, aggregate-only measurements. No form values or visitor IDs.
(() => {
 const root=document.documentElement, key='mi:choice:v1', stamp='mi:activity:v1';
 const host=document.createElement('div'), box=host.attachShadow({mode:'closed'});
 document.body.append(host);
 const ar=()=>root.lang.startsWith('ar');
 let choice='',open=false,stop=()=>{},expiry=0;
 function read(){try{const [val,t]=(localStorage.getItem(key)||'').split(':');if(+t>Date.now()&&['yes','no'].includes(val)){expiry=+t;return val}}catch{}return ''}
 function draw(){
  const a=ar(),dark=root.dataset.theme==='dark';
  box.innerHTML='<style>:host{display:block;text-align:center;font:15px/1.6 system-ui,sans-serif;color:'+(dark?'#f3f6ff':'#0d1d38')+'}button{font:inherit;color:inherit;cursor:pointer;background:transparent;border:0;padding:12px;text-decoration:underline}aside{position:fixed;z-index:999;bottom:14px;inset-inline-start:14px;width:min(415px,calc(100vw - 28px));max-height:55dvh;overflow:auto;background:'+(dark?'#121f36':'white')+';border:1px solid #8598bd66;border-radius:20px;box-shadow:0 14px 50px #081b3c32;text-align:start;padding:18px;box-sizing:border-box}b{font-size:18px}p{margin:7px 0}summary{cursor:pointer;color:'+(dark?'#98bdff':'#194abb')+'}div{display:flex;gap:10px;margin-top:12px}div button{flex:1;font-weight:600;color:white;background:#2156d9;text-decoration:none;border-radius:11px;padding:11px 4px}button:focus-visible,summary:focus-visible{outline:3px solid #ec724b}button:hover{filter:brightness(1.15)}</style><button id="prefs" aria-expanded="'+open+'">'+(a?'خيارات الخصوصية':'Privacy choices')+'</button>';
  box.getElementById('prefs').onclick=()=>{open=!open;draw();box.querySelector(open?'summary':'button').focus({preventScroll:true})};
  if(!open)return;
  const panel=document.createElement('aside');panel.dir=a?'rtl':'ltr';panel.setAttribute('aria-labelledby','title');
  panel.innerHTML=a?
   '<b id="title">هل تسمح لنا بتحسين تجربتك؟</b><p>بموافقتك، نستخدم إحصاءات عن الصفحات التي تزورها وتفاعلك معها لتحسين الموقع والخدمات. لا نسجّل اسمك أو بيانات التواصل أو محتوى رسالتك ضمن التحليلات. يمكنك المتابعة بكل المزايا حتى لو رفضت.</p><details><summary>التفاصيل وتغيير اختيارك</summary><p>يعالج محمد إبراهيم عبر Cloudflare أعداد المشاهدات والنقرات، ووقت النشاط التقريبي، وفئة الشاشة والمصدر واللغة والمظهر والأخطاء ونتيجة الإرسال. نعرض مجاميع آخر ٣٠ يومًا ونزيل الأقدم عند ورود بيانات جديدة. تمر معلومات الاتصال بالشبكة عبر مزوّد الخدمة، ولا نحفظ عنوان الشبكة في جدول الإحصاءات. نحفظ اختيارك محليًا لمدة ١٨٠ يومًا ومع الموافقة نستخدم وقت آخر نشاط في التبويب. يمكنك إيقاف القياس من خيارات الخصوصية أسفل الصفحة أو التواصل معنا للاستفسار. تبقى الرسائل المرسلة منفصلة.</p></details><div><button>أوافق</button><button>أرفض</button></div>':
   '<b id="title">May we improve your experience?</b><p>With your permission, we use statistics about page visits and interactions to improve this site and our services. Analytics exclude your name, contact details and message content. You can decline and still use every feature.</p><details><summary>Details and your choices</summary><p>Mohammad Ibrahim uses Cloudflare to count views, clicks, estimated activity, screen category, source category, language, theme, errors and submission outcomes. We report 30 days of totals and remove older days on the next collection. Network details pass through the provider. The analytics table stores no IP addresses. Your choice is saved locally for 180 days. If allowed, we keep the last activity time in this tab. Withdraw via Privacy choices at the bottom or contact us with questions. Messages are handled separately.</p></details><div><button>Accept</button><button>Decline</button></div>';
  box.append(panel);panel.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{expiry=Date.now()+180*86400000;const val=i?'no':'yes';try{localStorage.setItem(key,val+':'+expiry)}catch{}apply(val)});
 }
 function apply(v){stop();stop=()=>{};choice=v;open=!v;draw();if(v==='yes')stop=track();else try{sessionStorage.removeItem(stamp)}catch{}}
 addEventListener('storage',e=>{if(!e.key||e.key===key)apply(read())});
 addEventListener('pageshow',e=>{if(e.persisted)apply(read())});
 new MutationObserver(draw).observe(root,{attributes:true,attributeFilter:['lang','data-theme']});
 function track(){
  const ctrl=new AbortController(),on=(el,type,fn)=>el.addEventListener(type,fn,{signal:ctrl.signal,capture:true,passive:true});
  let m=Object.create(null),seen=new Set(),last=Date.now(),clock=last,failed=false,prior,clicks=[],batches=0,active=true,section='',since=0;
  const count=(k,n=1)=>{if(active&&n>0)m[k]=Math.min(1800,(m[k]||0)+n)},once=k=>{if(!seen.has(k)){seen.add(k);count(k)}};
  const d=innerWidth<700?'mobile':innerWidth<1050?'tablet':'desktop';
  function flush(){
   if(!active||expiry<=Date.now()||choice!=='yes'||batches>=18)return;
   const ks=Object.keys(m);if(!ks.length)return;
   const part=Object.create(null);for(const k of ks.slice(0,40)){part[k]=m[k];delete m[k]}
   batches++;
   fetch('https://mi-events.mi-portfolio-03.workers.dev/v1',{method:'POST',referrerPolicy:'no-referrer',credentials:'omit',keepalive:true,signal:ctrl.signal,body:JSON.stringify({d,m:part})}).catch(()=>{});
  }
  const projects=['ramza','nabat','evolvia','servicehub','lancehub'];
  const page=location.pathname.split('/').pop().replace('.html','');
  function begin(){
   let old=0;try{old=Number(sessionStorage.getItem(stamp));sessionStorage.setItem(stamp,String(Date.now()))}catch{}
   if(!old||Date.now()-old>=1800000){
    count('visit');let h='';try{h=new URL(document.referrer).hostname}catch{}
    count(new URLSearchParams(location.search).get('utm_medium')==='qr'?'qr':!h||h===location.hostname?'direct':/(google|bing|duckduckgo)\./.test(h)?'search':/(facebook|instagram|linkedin|t|x)\.com$/.test(h)?'social':'referral')
   }
  }
  begin();count('view');count(projects.includes(page)?page:'home');count(ar()?'arabic':'english');count(root.dataset.theme==='dark'?'dark':'light');
  const sections=[...document.querySelectorAll('main>section[id]')],cards=[...document.querySelectorAll('[data-project]')];
  function tick(){
   const t=Date.now();if(t>=expiry){apply('');return}
   const n=Math.min(5,Math.floor((Math.min(t,last+15000)-clock)/1000));if(t-clock>=1000)clock=t-(t-clock)%1000;
   if(document.hidden)return;
   const s=sections.find(x=>{let r=x.getBoundingClientRect();return r.top<=innerHeight*.5&&r.bottom>=innerHeight*.5});
   let k=s?.id.replace('hero-section','hero')||'';
   if(k!==section){section=k;since=t}
   if(k&&t-since>=1000)once(k);
   if(n>0){count('active',n);if(k)count('sec_'+k,n)}
   for(const el of cards){let r=el.getBoundingClientRect(),x=Math.round(r.left+r.width/2),y=Math.min(innerHeight-1,Math.round((Math.max(r.top,0)+Math.min(innerHeight,r.bottom))/2));
    if(r.width&&r.height&&r.top<innerHeight&&r.bottom>0&&el.contains(document.elementFromPoint(x,y)))once('show_'+el.dataset.project)}
   for(const p of [25,50,75,90])if((scrollY+innerHeight)*100>=document.documentElement.scrollHeight*p)once('depth'+p);
  }
  function input(){const t=Date.now();if(t-last>=1800000){begin();seen.clear()}else if(t-last>1000)try{sessionStorage.setItem(stamp,String(t))}catch{} last=t}
  for(const ev of ['pointerdown','scroll','keydown','touchstart'])on(window,ev,input);
  on(document,'click',e=>{
   const b=e.target.closest?.('a,button');if(!b)return;const href=b.getAttribute('href')||'';
   if(b===prior)clicks=clicks.filter(t=>Date.now()-t<=2000);else clicks=[];
   clicks.push(Date.now());prior=b;if(clicks.length===3)count('repeatTap');
   const p=b.closest('[data-project]')?.dataset.project;
   if(p&&projects.includes(p)&&b.matches('a'))count('open_'+p);
   if(b.matches('[value="wa"],#result-whatsapp')||href.includes('wa.me/'))count('whatsapp');
   if(b.hasAttribute('download'))count('cv');
   for(const k of ['linkedin','github'])if(href.includes(k+'.com/'))count(k)
  });
  const f=document.getElementById('brief');if(f){on(f,'input',()=>once('start'));on(f,'invalid',()=>count('invalid'))}
  const send=f?.querySelector('[value="email"]'),dialog=document.getElementById('contact-result');
  let pending=false;
  const result=new MutationObserver(()=>{
    if(send.disabled){if(!pending)count('attempt');pending=true;return}
    if(!pending)return;
    pending=false;
    const k=dialog.open?(dialog.dataset.state==='sent'?'success':'limited'):'failure';
    count(k);if(k==='success'&&failed)count('recover');failed=k!=='success';flush();
  });
  if(send&&dialog)result.observe(send,{attributes:true,attributeFilter:['disabled']});
  on(window,'error',e=>count(e.target===window?'jsError':'resourceError'));on(window,'offline',()=>count('offline'));
  on(document,'visibilitychange',()=>{clock=Date.now();since=clock;if(document.hidden)flush();else input()});
  on(window,'pagehide',flush);
  const observer=new MutationObserver(rs=>rs.forEach(r=>count(r.attributeName==='lang'?'langChange':'themeChange')));observer.observe(root,{attributes:true,attributeFilter:['lang','data-theme']});
  const t=setInterval(tick,1000),u=setInterval(flush,30000),v=setTimeout(()=>{if(performance.getEntriesByType('navigation')[0]?.loadEventEnd>3000)count('slow');flush()},4000);
  return ()=>{active=false;ctrl.abort();result.disconnect();observer.disconnect();clearInterval(t);clearInterval(u);clearTimeout(v);m={}}
 }
 apply(read());
})();