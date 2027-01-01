const gallery = document.querySelector('#projects');
const track = gallery.querySelector('.project-evidence-grid');
const slides = [...track.children];
const controls = gallery.querySelector('.controls');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let current = 0;
const rotation = document.querySelector('#rotation');
let paused = reduced.matches;
let touching = false;
let timer;
function schedule() {
  clearTimeout(timer);
  rotation.dataset.paused = String(paused);
  rotation.title = tr(paused ? 'Play slideshow' : 'Pause slideshow');
  rotation.setAttribute('aria-label',rotation.title);
  const blocked = paused || touching || document.hidden ||
    track.contains(document.activeElement) || gallery.querySelector('button:not(#rotation):focus-visible');
  controls.querySelector('output').setAttribute('aria-live',blocked ? 'polite' : 'off');
  if (!blocked) timer = setTimeout(() => show(current+1,1),5000);
}
rotation.onclick = () => { paused = !paused; schedule(); };
gallery.addEventListener('touchstart',()=>{ touching=true; schedule(); },{passive:true});
for (const event of ['touchend','touchcancel']) {
  gallery.addEventListener(event,()=>{ touching=false; schedule(); });
}
gallery.onfocusin = schedule;
gallery.onfocusout = () => queueMicrotask(schedule);
document.addEventListener('visibilitychange',schedule);
reduced.onchange = () => { paused = reduced.matches; schedule(); };
function show(index, direction = 0) {
  schedule();
  current = (index + slides.length) % slides.length;
  if (track.contains(document.activeElement)) track.focus({preventScroll:true});
  slides.forEach((slide,i) => slide.inert = i !== current);
  controls.querySelector('output').textContent = (current + 1) + ' / ' + slides.length;
  if (direction && !reduced.matches) {
    slides[current].animate([{opacity:.3,transform:'translateX('+ direction*12 +'px)'},{opacity:1,transform:'none'}],{duration:260,easing:'ease-out'});
  }
}
// Overlap slides so the tallest one sizes the grid at each viewport width.
track.classList.add('carousel-ready');
controls.hidden = false;
const selected = new URLSearchParams(location.search).get('project');
show(Math.max(0, slides.findIndex(slide => slide.dataset.project === selected)));
controls.firstElementChild.onclick = () => show(current-1,-1);
controls.querySelectorAll('button')[2].onclick = () => show(current+1,1);
gallery.onkeydown = e => {
  const delta = {ArrowLeft:-1,ArrowRight:1}[e.key];
  if (!delta || e.altKey || e.ctrlKey || e.metaKey) return;
  e.preventDefault();
  show(current+(document.dir==="rtl"?-delta:delta),delta);
};
let start;
track.ontouchstart = e => start = e.touches.length === 1 ? e.touches[0] : null;
track.ontouchend = e => {
  if (!start) return;
  const end = e.changedTouches[0];
  const dx = start.clientX - end.clientX;
  if (Math.abs(dx)>45 && Math.abs(dx)>1.5*Math.abs(start.clientY-end.clientY)) show(current+(document.dir==="rtl"?-1:1)*Math.sign(dx),Math.sign(dx));
  start = null;
};
window.addEventListener('hashchange',()=> {
  if (location.hash === '#ramza-project') {
    show(0);
    slides[0].scrollIntoView();
  }
});

const path = document.querySelector('.process-grid');
const steps = [...path.children];
function updatePath() {
  const y = innerHeight*.72;
  const box = path.getBoundingClientRect();
  const positions = steps.map(step => step.offsetTop + 39);
  path.style.setProperty('--progress', Math.max(0,Math.min(box.height,y-box.top))+'px');
  steps.forEach((step,i)=>step.classList.toggle('reached',positions[i]<=y-box.top));
}
addEventListener('scroll',updatePath,{passive:true});
addEventListener('resize',updatePath);
addEventListener('load',updatePath);
updatePath();

// Keep the portrait intact above the lower jacket. Use a repeatable pixel edge.
let pixels = '';
for (let row = 0; row < 11; row++) {
  for (let col = 0; col < 42; col++) {
    const noise = Math.sin(31*col + 71*row)*43758.5453;
    const depth = row + 3*Math.abs(col-21)/21;
    if (noise - Math.floor(noise) < (depth-2)/9) continue;
    const size = Math.max(12, Math.min(38, 56-depth*4));
    pixels += 'M'+col*38+' '+(1700+row*38)+'h'+size+'v'+size+'h-'+size+'Z';
  }
}
document.querySelector('#pixels').setAttribute('d',pixels);

// Let tall cards scroll far enough to reveal their bottom before sticking.
const serviceList = document.querySelector('.services-list');
const serviceCards = [...serviceList.querySelectorAll('.service-item')];
const siteHeader = document.querySelector('header');
function positionServices() {
  const headerBottom = getComputedStyle(siteHeader).position === 'sticky' ? siteHeader.offsetHeight : 0;
  const tallest = Math.max(...serviceCards.map(card => card.offsetHeight));
  document.documentElement.style.setProperty('--header-space', headerBottom + 10 + 'px');
  const top = Math.min(headerBottom + 8, window.innerHeight - tallest - 36);
  serviceList.style.setProperty('--stack-top', top + 'px');
}
const serviceResize = new ResizeObserver(positionServices);
[siteHeader, ...serviceCards].forEach(element => serviceResize.observe(element));
window.addEventListener('resize', positionServices);
positionServices();

const brief = document.querySelector('#brief');
const draftKey='portfolio:brief:v2';
const draftTTL=30*60*1000;
let deadline=0,draftTimer;
function forgetDraft(){
  clearTimeout(draftTimer);deadline=0;
  try{sessionStorage.removeItem(draftKey);sessionStorage.removeItem('portfolio:brief:v1')}catch{}
}
function checkDraft(){
  if(!deadline)return;
  clearTimeout(draftTimer);
  if(Date.now()>=deadline){forgetDraft();return}
  draftTimer=setTimeout(checkDraft,deadline-Date.now());
}
document.addEventListener('visibilitychange',checkDraft);
window.addEventListener('pageshow',checkDraft);
document.querySelector('#clear-brief').onclick=()=>{forgetDraft();brief.reset();brief.elements.namedItem('client').focus()};
try{sessionStorage.removeItem('portfolio:brief:v1')}catch{}
const draftNames = ['client','email','type','budget','timeline','idea'];
function saveBrief() {
  try {
    const draft = Object.fromEntries(draftNames.map(name => [name, brief.elements.namedItem(name).value]));
    deadline=Date.now()+draftTTL;checkDraft();sessionStorage.setItem(draftKey, JSON.stringify({draft,deadline}));
  } catch { /* The form still works when storage is blocked. */ }
}
try {
  const saved=JSON.parse(sessionStorage.getItem(draftKey));
  if(!Number.isFinite(saved?.deadline)||saved.deadline<=Date.now()||saved.deadline>Date.now()+draftTTL){forgetDraft();throw Error('expired')}
  deadline=saved.deadline;checkDraft();const draft=saved.draft;
  for (const name of draftNames) {
    const field = brief.elements.namedItem(name);
    if (typeof draft?.[name] !== 'string') continue;
    if (field.options && !Array.from(field.options).some(o => o.value === draft[name])) continue;
    field.value = draft[name];
  }
} catch { /* Ignore unavailable or invalid drafts. */ }
brief.addEventListener('input', saveBrief);
brief.addEventListener('change', saveBrief);
document.querySelectorAll('.service-item a[href="#contact"]').forEach(link => {
  link.addEventListener('click', () => {
    brief.elements.type.selectedIndex = serviceCards.indexOf(link.closest('.service-item')) + 1;
    saveBrief();
  });
});
brief.addEventListener('submit', event => {
  event.preventDefault();







  if (event.submitter?.value === 'wa') {
    window.open('https://wa.me/962789788274','_blank','noopener,noreferrer');
  } else {
    startVerification();
  }
});

const endpoint = 'https://portfolio-inquiries.mi-portfolio-03.workers.dev'; // Public Worker URL, without trailing slash
const sitekey = '0x4AAAAAAHJlrVT5k3L3XNYp'; // Public Turnstile site key
const statusLine = document.querySelector('#feedback');
const send = brief.querySelector('[value="email"]');
const resultDialog = document.querySelector('#contact-result');
resultDialog.addEventListener('click', event => {
  if (event.target.closest('[data-dismiss]')) return resultDialog.close();
  if (event.target !== resultDialog) return;
  const rect = resultDialog.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom) resultDialog.close();
});
resultDialog.querySelector('#result-whatsapp').addEventListener('click', () => {
  resultDialog.close();
  if (resultDialog.dataset.state === 'sent') {
    window.open('https://wa.me/962789788274', '_blank', 'noopener,noreferrer');
    return;
  }
  brief.requestSubmit(brief.querySelector('[value="wa"]'));
});
function showContactResult(sent) {
  statusLine.textContent = '';
  send.disabled = false;
  resultDialog.dataset.state = sent ? 'sent' : 'later';
  resultDialog.querySelector('h2').textContent = sent ? tr('Message sent!') : tr('Sending temporarily limited');
  resultDialog.querySelector('p').textContent = sent
    ? tr('Thanks for reaching out. I’ve received your message and will reply by email.')
    : tr('You’ve sent too many requests in a short time. You can message me on WhatsApp or try again later.');
  resultDialog.showModal();
}
let widget;
function startVerification() {
  if (send.disabled) return;
  if (!endpoint || !sitekey) {
    statusLine.textContent = tr('The form is temporarily unavailable. Please use WhatsApp.');
    return;
  }
  send.disabled = true;
  statusLine.textContent = tr('Verifying your request…');
  const fail = message => {
    statusLine.textContent = message;
    send.disabled = false;
  };
  const retry = () => fail(tr('Verification failed. Try again or use WhatsApp.'));
  const render = () => {
    if (widget !== undefined) turnstile.remove(widget);
    widget = turnstile.render('#verify', {
      sitekey, language:document.documentElement.lang, action: 'contact', size: 'flexible', retry: 'never',
      'error-callback': retry, 'expired-callback': retry, 'timeout-callback': retry,
      callback: async token => {
        if (!brief.reportValidity()) return fail(tr('Check the required fields and try again.'));
        const fields = Object.fromEntries(new FormData(brief));
        delete fields['cf-turnstile-response'];
        statusLine.textContent = tr('Submitting…');
        try {
          const res = await fetch(endpoint + '/contact', {
            method: 'POST', credentials:'omit',referrerPolicy:'no-referrer', headers: {'Content-Type':'application/json'},
            body: JSON.stringify({...fields,token}), signal: AbortSignal.timeout(15000)
          });
          if (res.status === 429) return showContactResult(false);
          if (res.status === 403) return retry();
          if (!res.ok || !(await res.json()).ok) return fail(tr('Your request could not be sent. Try again later or use WhatsApp.'));
          if (draftNames.every(name => brief.elements.namedItem(name).value === fields[name])) {
            brief.reset();
            forgetDraft();
          }
          showContactResult(true);
        } catch { fail(tr('Your request could not be sent. Try again later or use WhatsApp.')); }
        finally { turnstile.remove(widget); widget = undefined; }
      }
    });
  };
  if (window.turnstile) return render();
  const script = document.createElement('script');
  script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
  script.onload = render;
  script.onerror = retry;
  document.head.append(script);
}

const navLinks = [...siteHeader.querySelectorAll('a[href^="#"]')];
const sections = [...document.querySelectorAll('main > section[id]')];
let framePending = false;
function highlightSection() {
  framePending = false;
  const marker = Math.max(0,siteHeader.getBoundingClientRect().bottom) + innerHeight * .18;
  let section = sections[0];
  for (const candidate of sections) {
    if (candidate.getBoundingClientRect().top <= marker) section = candidate;
  }
  if (innerHeight + scrollY >= document.documentElement.scrollHeight-2) section=sections.at(-1);
  const target = section.id === 'why' ? 'hero-section' : section.id;
  navLinks.forEach(a=>{
    if(a.hash === '#'+target) a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  });
}
function queueHighlight() {
  if(!framePending) {framePending=true;requestAnimationFrame(highlightSection);}
}
for(const event of ['scroll','resize','load','pageshow','hashchange']) window.addEventListener(event,queueHighlight,{passive:true});
new ResizeObserver(queueHighlight).observe(document.querySelector('main'));
document.addEventListener('languagechange',()=>{
  for(const [en,ar] of Object.entries(messages)) {
    if (statusLine.textContent===en || statusLine.textContent===ar) {statusLine.textContent=tr(en);break;}
  }
  schedule(); positionServices(); updatePath(); queueHighlight();
});
highlightSection();
