const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const motion = matchMedia('(prefers-reduced-motion: reduce), (max-width:820px) and (max-height:625px), (min-width:821px) and (max-height:595px)');
const small = matchMedia('(max-width:820px), (max-aspect-ratio:4/5)');
const menu = $('.menu'), mast = $('.mast');
const intro = $('.intro'), profile = $('.identity'), seoul = $('.seoul');
const firstScene = $('.scene'), cover = $('.cover'), websites = $('#websites');
const photo = $('.portrait'), copy = $('.coverCopy'), sign = $('.sign'), cue = $('.scroll');
const money = $('#amount'), progress = $('.progress');
const scenes = $$('.feature').map(el=>({
  el, stage:$('.scene',el), text:$('.feature-text',el), img:$('.visual img',el),
  parts:$$('.feature-text > *',el), rows:$$('.teams li, .credits > div',el)
}));
const spreads = $$('.editorial').map(el=>({
  el,
  items:$$('.clocks, .divisions > div, .lab-text > *',el)
}));
const reels=$$('.reel').map(el=>({
  el, stage:$('.theatre',el), takes:$$('.take',el),
  photos:$$('.picture',el), scripts:$$('.script',el), markers:$$('.timeline i',el)
}));
$('.tape').append($('.tape div').cloneNode(true));

// Use the viewer's clock, with the exchange cities' own daylight saving rules.
const dials = $$('.clock').map(el=>({
  face:$('time',el), hour:$('.hour',el), minute:$('.minute',el),
  format:new Intl.DateTimeFormat('en-GB',{
    timeZone:el.dataset.zone, hour:'2-digit', minute:'2-digit', hourCycle:'h23'
  })
}));
function updateClocks(now = new Date()){
  for(const dial of dials){
    const text=dial.format.format(now);
    const [h,m]=text.split(':').map(Number);
    dial.face.textContent=text;
    dial.hour.style.transform='rotate('+((h%12)*30+m*.5)+'deg)';
    dial.minute.style.transform='rotate('+(m*6)+'deg)';
  }
}
function tick(){
  updateClocks();
  setTimeout(tick,60020 - Date.now()%60000);
}
tick();
document.addEventListener('visibilitychange',()=>{if(!document.hidden)updateClocks()});

function toggleNav(open){
  mast.classList.toggle('menu-open',open);
  menu.setAttribute('aria-expanded',String(open));
  menu.setAttribute('aria-label',open?'메뉴 닫기':'메뉴 열기');
}
menu.addEventListener('click',()=>toggleNav(!mast.classList.contains('menu-open')));
document.addEventListener('click',e=>{if(!menu.contains(e.target)) toggleNav(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggleNav(false)});

const clamp = v=>Math.max(0,Math.min(1,v));
const range = (a,b,n)=>clamp((n-a)/(b-a));
const curve = t=>t*t*(3-2*t);
const mix = (a,b,n)=>curve(range(a,b,n));
const setAlpha=(el,n)=>{el.style.opacity=String(n)};
const offset=(el,y,scale=1)=>{el.style.transform='translate3d(0,'+y+'px,0) scale('+scale+')'};
const anchors=$$('nav a');
let points={}, screenH=0, head=0, pageMax=0, frame=0, current=scrollY;
let features=[], mobile=small.matches, staticCover=false;
const amountFormat = new Intl.NumberFormat('en-US');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const touchDevice = matchMedia('(any-pointer: coarse)');
const reelPadding = .2;
let stops=[], swipe=null, settling=0, destination=null;
function featurePosition(s){
  return s.top+(s.flow ? 0 : screenH*.375);
}

// Reuse the actual camera positions. A reel may contain five photos in
// less than three screen heights, so a viewport-sized jump can skip one.
function measureStops(){
  const next=[];
  const visible=Math.max(1,innerHeight-head);
  function add(key,y){
    const top=Math.round(Math.min(pageMax,Math.max(0,y)));
    if(!next.length || top>next[next.length-1].top+2)next.push({key,top});
  }
  function reading(key,top,height){
    add(key,top);
    // Leave some overlapping text when a page doesn't fit (e.g. large type).
    const overflow=height-visible;
    const tolerance = document.getElementById(key)?.classList.contains('folio-page') ? 12 : 48;
    if(overflow<=Math.min(tolerance,visible*.09))return;
    const steps=Math.ceil(overflow/(visible*.8));
    for(let i=1;i<=steps;i++)add(key+'-'+i,top+overflow*i/steps);
  }
  const start=el=>el.getBoundingClientRect().top+scrollY-head;
  if(staticCover){
    const second=start(profile);
    reading('home',0,second);
    reading('profile',second,intro.offsetHeight-second);
  }else{
    add('home',0);
    add('profile',points.profile);
  }
  for(const section of $$('main > section:not(.intro)')){
    const reel=reels.find(r=>r.el===section);
    const feature=features.find(s=>s.el===section);
    if(reel){
      const last=reel.takes.length-1;
      reel.takes.forEach((take,i)=>{
        const key=section.id+'-'+i;
        if(!reel.pinned)return reading(key,start(take),take.offsetHeight);
        // Inverse of the continuous timeline in develop().
        const pos=i===0 ? 0 : i===last ? 1 : (i+reelPadding)/(last+2*reelPadding);
        add(key,reel.top+pos*reel.run);
      });
    }else if(feature && !feature.flow){
      add(section.id,featurePosition(feature));
    }else{
      reading(section.id,start(section),section.offsetHeight);
    }
  }
  const book=$('.memoir-link');
  if(book)reading('memoir',start(book),book.offsetHeight);
  add('end',pageMax);
  return next;
}

function stopSlide(){
  if(settling)cancelAnimationFrame(settling);
  settling=0;
  destination=null;
  swipe=null;
}
function scrollNow(top){
  window.scrollTo({top,behavior:'instant'});
}
function settleAt(stop){
  const from=scrollY, distance=stop.top-from;
  if(reducedMotion.matches || Math.abs(distance)<2)return scrollNow(stop.top);
  destination=stop;
  const start=performance.now();
  const duration=Math.min(420,180+Math.abs(distance)*.32);
  function step(time){
    const p=clamp((time-start)/duration);
    scrollNow(from+distance*curve(p));
    if(p<1)settling=requestAnimationFrame(step);
    else {
      settling=0;
      destination=null;
    }
  }
  settling=requestAnimationFrame(step);
}

function zoomed(){
  return window.visualViewport && window.visualViewport.scale>1.01;
}
const root=document.documentElement;
function enablePaging(){
  // WebViews can begin native scrolling before touchmove becomes cancelable.
  // Disable that scroll path up front, and let the browser take over for zoom.
  root.classList.toggle('paged',stops.length>1 && !zoomed());
}
function nearestStop(){
  return stops.reduce((a,b)=>Math.abs(a.top-scrollY)<=Math.abs(b.top-scrollY)?a:b);
}
function ignoreGesture(target){
  return zoomed() || $('dialog[open]') ||
    target.closest('nav,dialog,input,textarea,select,[contenteditable]') ||
    window.getSelection()?.isCollapsed===false;
}
function touchStart(event){
  swipe=null;
  if(event.touches.length!==1 || event.defaultPrevented || ignoreGesture(event.target))return;
  if(!stops.length){
    stops=measureStops();
    enablePaging();
  }
  const finger=event.touches[0];
  const origin=destination || nearestStop();
  swipe={x:finger.clientX,y:finger.clientY,origin,turned:false,orbit:event.target.matches('canvas[data-wrist]')};
}
function turnPage(origin,direction){
  const index=stops.findIndex(s=>s.key===origin.key);
  if(index<0)return;
  if(mast.classList.contains('menu-open'))toggleNav(false);
  if(settling)cancelAnimationFrame(settling);
  settling=0;
  destination=null;
  settleAt(stops[index+direction] || stops[index]);
}
function followFinger(event,finger){
  if(!swipe || !finger)return;
  if(!swipe.turned){
    const dy=swipe.y-finger.clientY;
    const dx=swipe.x-finger.clientX;
    if(swipe.orbit && Math.abs(dx)>8 && Math.abs(dx)>Math.abs(dy)){swipe=null;return}
    const threshold=Math.max(24,Math.min(40,innerHeight*.045));
    if(Math.abs(dy)<threshold || Math.abs(dy)<=Math.abs(dx))return;
    // A single commit on crossing the threshold, even while the finger is
    // still down. No amount of trailing movement can trigger a second turn.
    swipe.turned=true;
    turnPage(swipe.origin,Math.sign(dy));
  }
  if(event.cancelable)event.preventDefault();
}
function touchMove(event){
  if(event.touches.length!==1 || zoomed()){
    swipe=null;
    return;
  }
  followFinger(event,event.touches[0]);
}
function touchEnd(event){
  if(event.type==='touchend' && !zoomed())followFinger(event,event.changedTouches[0]);
  swipe=null;
}
window.addEventListener('touchstart',touchStart,{passive:true,capture:true});
window.addEventListener('touchmove',touchMove,{passive:false,capture:true});
window.addEventListener('touchend',touchEnd,{passive:false,capture:true});
window.addEventListener('touchcancel',touchEnd,{passive:true,capture:true});
if(window.visualViewport)window.visualViewport.addEventListener('resize',enablePaging);

// Keep keyboard and accessory scrolling available on touch devices.
let wheelEnd=0;
window.addEventListener('wheel',event=>{
  if(!root.classList.contains('paged') || event.ctrlKey || ignoreGesture(event.target) ||
      Math.abs(event.deltaY)<=Math.abs(event.deltaX))return;
  if(event.cancelable)event.preventDefault();
  if(!wheelEnd)turnPage(destination || nearestStop(),Math.sign(event.deltaY));
  clearTimeout(wheelEnd);
  wheelEnd=setTimeout(()=>{wheelEnd=0},180);
},{passive:false});
document.addEventListener('keydown',event=>{
  if(!root.classList.contains('paged') || event.defaultPrevented || event.altKey ||
      event.metaKey || event.ctrlKey || ignoreGesture(event.target))return;
  const dir={PageUp:-1,ArrowUp:-1,PageDown:1,ArrowDown:1}[event.key];
  if(!dir)return;
  event.preventDefault();
  if(!event.repeat)turnPage(destination || nearestStop(),dir);
});

// Measure the actual type after font load and rotation. Give a chapter
// normal flow when the text would crowd its photograph or be clipped.
function resize(){
  const previous=destination || stops.find(s=>Math.abs(s.top-scrollY)<2) || swipe?.origin;
  // A toolbar resize is not a new gesture. Retain the one-turn latch.
  if(settling)cancelAnimationFrame(settling);
  settling=0;
  destination=null;
  head=mast.offsetHeight;
  mobile=small.matches;
  if(!mobile && menu.offsetWidth===0)toggleNav(false);
  intro.classList.remove('flow');
  for(const s of scenes)s.el.classList.remove('flow');
  for(const r of reels){
    r.el.classList.toggle('pinned',!motion.matches);
    for(const take of r.takes)take.hidden=false;
  }
  screenH=motion.matches ? Math.max(1,innerHeight-head) : cover.offsetHeight || firstScene.offsetHeight;
  staticCover=motion.matches || (screenH>0 && Math.max(copy.offsetHeight,profile.offsetHeight)+130>screenH);
  intro.classList.toggle('flow',staticCover);
  if(staticCover){
    [photo,seoul,sign,cue,profile,copy,...roles,...coverLines].forEach(el=>el.removeAttribute('style'));
    screenH=Math.max(1,innerHeight-head);
  }
  for(const s of scenes){
    const spaceForPhoto=mobile && s.el.id!=='investment' ? Math.min(innerWidth*.37,185) : 0;
    const needs=s.text.offsetHeight+spaceForPhoto+54;
    s.flow=motion.matches || (s.stage.clientHeight>0 && needs>s.stage.clientHeight);
    if(s.flow){
      s.el.classList.add('flow');
      for(const item of [s.img,...s.parts,...s.rows])item.removeAttribute('style');
    }
  }
  for(const r of reels){
    const twoRows=mobile && ['archive','partners','profits','ai'].includes(r.el.id);
    const reserve=twoRows ? Math.min(190,innerWidth*.50) : 0;
    const tooTall=r.stage.clientHeight>0 &&
      r.scripts.some(el=>el.offsetHeight+reserve>r.stage.clientHeight);
    r.pinned=!motion.matches && !tooTall;
    r.el.classList.toggle('pinned',r.pinned);
    if(!r.pinned){
      r.takes.forEach(t=>t.inert=false);
      r.photos.forEach(p=>p.removeAttribute('style'));
    }
  }
  if(scenes.some(s=>s.flow && s.el.id==='investment'))money.textContent='300,000,000';
  pageMax=document.documentElement.scrollHeight-innerHeight;
  const profileTop=profile.getBoundingClientRect().top+scrollY-head-16;
  points={home:0,websites:websites.offsetTop-head,profile:staticCover?Math.max(0,profileTop):(intro.offsetHeight-screenH)*.91};
  for(const r of reels) {
    r.top=r.el.offsetTop-head;
    r.run=Math.max(1,r.el.offsetHeight-r.stage.offsetHeight);
    points[r.el.id]=r.top;
  }
  $$('main > section:not(.intro)').forEach(section=>{
    points[section.id]=section.offsetTop-head;
  });
  points.family=points.profile;
  for(const spread of spreads){
    spread.top=spread.el.offsetTop-head;
    spread.height=spread.el.offsetHeight;
    points[spread.el.id]=spread.top;
  }
  features=scenes.map(s=>({...s,top:points[s.el.id],height:s.el.offsetHeight}));
  if(touchDevice.matches || navigator.maxTouchPoints>0 || stops.length){
    stops=measureStops();
    enablePaging();
    const updated=previous && stops.find(s=>s.key===previous.key);
    if(updated && !zoomed() && Math.abs(scrollY-updated.top)>1)scrollNow(updated.top);
  }
  current=scrollY;
  request();
}
function jump(hash,instant=false){
  stopSlide();
  const key=hash.substring(1);
  if(!(key in points))return;
  const feature=features.find(s=>s.el.id===key);
  window.scrollTo({top:feature ? featurePosition(feature) : points[key],behavior:instant||motion.matches?'instant':'smooth'});
}
$$('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  e.preventDefault();
  if(location.hash!==a.hash) history.pushState(null,'',a.hash);
  jump(a.hash);
}));
window.addEventListener('popstate',()=>jump(location.hash||'#home'));
const coverLines=$$('.coverCopy > *'), roles=$$('.identity h2 span');

function coverMotion(y){
  const p=clamp(y/(points.profile/.91));
  seoul.classList.toggle('arrived',p>.63);
  const exit=mix(0,.51,p),arrival=mix(.31,.64,p);
  photo.style.transform='translate3d('+(mobile?0:2*p)+'%,0,0) scale('+(1+curve(p)*.235)+')';
  const transition=mix(.09,.67,p);
  setAlpha(photo,1-transition);
  setAlpha(seoul,transition);
  offset(seoul,0,1.2-.2*curve(p));
  coverLines.forEach((el,i)=>{
    const n=mix(.04+i*.031,.48+i*.03,p);
    offset(el,-n*screenH*.13,1+n*.035);
    setAlpha(el,1-n);
  });
  setAlpha(sign,1-exit);
  sign.style.visibility=p>.4?"hidden":"visible";
  setAlpha(cue,1-mix(.02,.24,p));
  cue.style.visibility=p>.25?'hidden':'visible';
  copy.style.visibility=p>.51?'hidden':'visible';
  profile.style.visibility=p>.30?'visible':'hidden';
  setAlpha(profile,arrival);
  for(let i=0;i<roles.length;i++){
    const n=mix(.30+i*.062,.61+i*.062,p);
    offset(roles[i],(1-n)*screenH*.085);
    setAlpha(roles[i],n);
  }
}
function featureMotion(scene,y){
  const v=(y-scene.top)/screenH;
  const p=mix(-.95,.61,v), exit=mix(.57,1.32,v);
  const isMoney=scene.el.id==='investment';
  const zoom=scene.el.id==="baseball" ? .08 : .21;
  const scale=1+zoom*(1-p)+exit*.07;
  scene.img.style.transform='translate3d(0%,'+(exit*6)+'%,0) scale('+scale+')';
  setAlpha(scene.img,(.45+.55*mix(-1,-.15,v))*(1-exit*.68));
  scene.parts.forEach((part,i)=>{
    const appear=mix(-.78+i*.072,-.09+i*.068,v);
    const transformScale=isMoney && i===1 ? .68+appear*.32 : 1;
    offset(part,(1-appear)*70+exit*screenH*.14,transformScale);
    setAlpha(part,appear*(1-exit*.9));
  });
  scene.rows.forEach((li,i)=>{
    const a=mix(-.27+i*.1,.12+i*.1,v);
    offset(li,(1-a)*21);
    setAlpha(li,a);
  });
  if(isMoney){
    const amount=amountFormat.format(Math.round(300*mix(-.57,.105,v))*1000000);
    if(money.textContent!==amount)money.textContent=amount;
  }
}
function spreadMotion(spread,y){
  const v=(y-spread.top)/screenH;
  spread.items.forEach((item,i)=>{
    const t=mix(-.83+i*.065,-.19+i*.06,v);
    offset(item, (1-t)*45);
    setAlpha(item,t);
  });
}

// Each stop has a reading interval. The incoming photograph dissolves over
// the preceding one at the same positions on forward and backward scroll.
function develop(reel,y){
  const p=clamp((y-reel.top)/reel.run);
  const steps=reel.takes.length-1;
  const position=p*(steps+2*reelPadding)-reelPadding;
  const active=Math.max(0,Math.min(steps,Math.round(position)));
  for(let i=0;i<=steps;i++){
    const take=reel.takes[i], photo=reel.photos[i];
    const distance=position-i;
    const remote=distance > .92 || distance < -1.1;
    if(take.hidden!==remote)take.hidden=remote;
    take.classList.toggle('active',i===active);
    if(take.inert !== (i!==active))take.inert=i!==active;
    const fill=i===0 ? (distance+.2)/.7 : i===steps ? (distance+.5)/.7 : distance+.5;
    reel.markers[i].style.setProperty('--fill',String(clamp(fill)));
    if(take.hidden)continue;
    const documentSlide=reel.el.id==='profits'||reel.el.classList.contains('records');
    const fade=documentSlide ? (distance >= -.5 ? 1 : 0) : mix(-.86,-.14,distance);
    const drift=1-mix(-.98,.86,distance);
    const scale=reel.el.id==='profits' ? .014 : reel.el.id==='family' ? .105 : .060;
    photo.style.setProperty('--dissolve',String(fade));
    photo.style.setProperty('--focus',String(1+drift*scale));
  }
}
function paint(){
  frame=0;
  const dy=scrollY-current;
  current=settling||motion.matches||Math.abs(dy)<.6||Math.abs(dy)>screenH*.42?scrollY:current+dy*.29;
  const y=current;
  progress.style.transform='scaleX('+clamp(y/(pageMax||1))+')';
  let active=null;
  for(const link of anchors) if(y>=points[link.hash.slice(1)]-screenH*.38)active=link;
  if(y>=pageMax-5)active=anchors[anchors.length-1];
  for(const a of anchors) {
    if(a===active){if(!a.classList.contains('active')){a.classList.add('active');a.setAttribute('aria-current','location')}}
    else if(a.classList.contains('active')){a.classList.remove('active');a.removeAttribute('aria-current')}
  }
  if(!motion.matches){
    for(const reel of reels){
      if(reel.pinned && y>reel.top-screenH*1.5 && y<reel.top+reel.run+screenH*1.5)develop(reel,y);
    }
    if(!staticCover && y<points.baseball+screenH*.25)coverMotion(y);
    for(const s of features)if(!s.flow && y>s.top-screenH*1.16&&y<s.top+s.height+screenH*.15)featureMotion(s,y);
    for(const s of spreads)if(y>s.top-screenH*1.16&&y<s.top+s.height+screenH*.15)spreadMotion(s,y);
  }
  if(Math.abs(current-scrollY)>.3)request();
}
function request(){if(!frame)frame=requestAnimationFrame(paint)}
window.addEventListener('scroll',request,{passive:true});
window.addEventListener('resize',resize);
$$('details').forEach(el=>el.addEventListener('toggle',resize));
function resetLayout(){
  for(const r of reels)r.photos.forEach(p=>p.removeAttribute('style'));
  for(const s of spreads) s.items.forEach(el=>el.removeAttribute('style'));
  [photo,seoul,sign,cue,profile,copy,...roles,...coverLines,...scenes.flatMap(s=>[s.img,...s.parts,...s.rows])].forEach(e=>e.removeAttribute('style'));
  money.textContent='300,000,000';
  resize();
}
if(motion.addEventListener)motion.addEventListener('change',resetLayout);
else if(motion.addListener)motion.addListener(resetLayout);
resize();
if(document.fonts)document.fonts.ready.then(resize);
window.addEventListener('load',()=>{resize();if(location.hash)jump(location.hash,true)});
