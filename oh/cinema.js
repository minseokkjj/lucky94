(() => {
 'use strict'
 const {$,$$}=window.UI
 const mast=$('.mast'), menu=$('#menu'), sections=$$('main>section')
 const rail=$('#rail'), dots=$$('#rail a'), nav=$$('nav a')
 const home=$('#home'), epilogue=$('#epilogue')
 const slides=$$('.study'), topics=$$('#topics button'), end=slides.length-1
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const wide=matchMedia('(min-width:981px)')
 let step=-1, pending=0, resizeFrame=0, head=0
 const clamp=(n,max=1)=>Math.min(max,Math.max(n,0))
 function menuState(open){
  mast.classList.toggle('menu-open',open)
  menu.setAttribute('aria-expanded',String(open))
  menu.setAttribute('aria-label',open?'메뉴 닫기':'메뉴 열기')
 }
 menu.onclick=()=>menuState(!mast.classList.contains('menu-open'))
 document.addEventListener('click',e=>{
   if(!e.target.closest('#menu'))menuState(false)
 })
 document.addEventListener('focusin',e=>{if(!mast.contains(e.target))menuState(false)})
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&mast.classList.contains('menu-open')){menuState(false);menu.focus()}
 })
 function render(i){
  if(i===step)return
  step=i
  slides.forEach((el,n)=>{
    el.classList.toggle('active',i===n)
    el.inert=i!==n
    el.setAttribute('aria-hidden',String(i!==n))
    topics[n].setAttribute('aria-pressed',String(i===n))
  })
  $('#counter').textContent='0'+(i+1)+' / 0'+slides.length
  $('#meter').style.setProperty('--position',((i+1)/slides.length*100)+'%')
  $('#prev').disabled=i===0
  $('#next').disabled=i===end
 }
 function choose(i,backToTop=false){
   i=clamp(i,end)
   render(i)
   if(backToTop&&$('#topics').getBoundingClientRect().top<head)
     $('#topics').scrollIntoView({behavior:reduced.matches?'instant':'smooth'})
 }
 $('#prev').onclick=()=>choose(step-1,true)
 $('#next').onclick=()=>choose(step+1,true)
 topics.forEach((button,i)=>{
   button.onclick=()=>choose(i)
   button.onkeydown=e=>{
    if(['ArrowRight','ArrowLeft','Home','End'].includes(e.key)){
      e.preventDefault()
      const n=e.key==='Home'?0:e.key==='End'?end:clamp(i+(e.key==='ArrowRight'?1:-1),end)
      topics[n].focus({preventScroll:true})
      choose(n)
    }
   }
 })
 // Horizontal swipes only inside the figure sheet. Vertical reading and pinch zoom stay native.
 let finger=null
 const exp=$('#experiments')
 exp.addEventListener('touchstart',e=>{
   finger=e.touches.length===1&&(!window.visualViewport||window.visualViewport.scale<=1.01)?e.touches[0]:null
 },{passive:true})
 exp.addEventListener('touchcancel',()=>{finger=null},{passive:true})
 exp.addEventListener('touchend',e=>{
   if(!finger||e.touches.length)return
   const dx=finger.clientX-e.changedTouches[0].clientX,dy=finger.clientY-e.changedTouches[0].clientY
   finger=null
   if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.6)choose(step+Math.sign(dx))
 },{passive:true})
 // The cover and reading indicators follow native scrolling.
 function paint(){
   pending=0
   const y=scrollY, h=innerHeight
   const cover=clamp(y/home.offsetHeight)
   const travel=clamp(y/Math.max(1,document.documentElement.scrollHeight-h))
   $('#progress').style.setProperty('--progress',travel)
   if(!reduced.matches&&y<home.offsetHeight+h){
     home.style.setProperty('--float',cover*80+'px')
     home.style.setProperty('--lift',-cover*72+'px')
     home.style.setProperty('--visible',clamp(1.06-cover*1.55))
     home.style.setProperty('--drift',cover*110+'px')
   }
   const horizon=epilogue.getBoundingClientRect().top
   if(!reduced.matches && horizon<h && horizon>head-h){
     const approach=clamp((horizon-head)/Math.max(1,h-head))
     epilogue.style.setProperty('--approach',approach)
   }
   const current=sections.reduce((idx,s,i)=>!s.hidden&&s.getBoundingClientRect().top<=h*.51?i:idx,0)
   const endPage=$('.afterword').getBoundingClientRect()
   const onDark=sections[current].classList.contains('night') ||
     (endPage.top<=h*.51 && endPage.bottom>h*.51) || $('footer').getBoundingClientRect().top<h*.51
   rail.classList.toggle('dark',onDark)
   dots.forEach((a,i)=>{
     a.classList.toggle('current',i===current)
     if(i===current)a.setAttribute('aria-current','location')
     else a.removeAttribute('aria-current')
   })
   const reel=$('#photos').getBoundingClientRect()
   const active=reel.top<h*.51&&reel.bottom>h*.51?'photos':sections[current].id
   const menuItem=({start:'profile',voice:'recording',research:'papers'})[active]||active
   nav.forEach(a=>a.classList.toggle('current',a.hash==='#'+menuItem))
   const wave=$('#acoustic'), r=wave.getBoundingClientRect()
   if(!reduced.matches&&r.top<h&&r.bottom>0)wave.style.clipPath='inset(0 '+(100-clamp((h-r.top)/(h*.44))*100)+'% 0 0)'
 }
 function update(){if(!pending)pending=requestAnimationFrame(paint)}
 function layout(){
   resizeFrame=0
   if(wide.matches)menuState(false)
   head=mast.offsetHeight
   if(reduced.matches){
    home.removeAttribute('style')
    epilogue.style.removeProperty('--approach')
    $('#acoustic').removeAttribute('style')
   }
   paint()
 }
 function measure(){if(!resizeFrame)resizeFrame=requestAnimationFrame(layout)}
 const observer=new IntersectionObserver(items=>items.forEach(({target,isIntersecting})=>{
   if(isIntersecting){target.classList.add('in');observer.unobserve(target)}
 }),{rootMargin:'0px 0px 1% 0px'})
 for(const s of $$('.closing-copy,.passage,.newsleaf,.tank,.instrument,.plate-story,.written,.plate-pair,#microscope,.sem-grid figure,#photos,#lecture-photos,#campus,.recognition,.honors,.voice-stage,#lectures article,#dispatches a,.books,#service article')){
    s.classList.add('unfold');observer.observe(s)
 }
 document.documentElement.classList.add('ready')
 render(0)
 layout()
 for(const book of $$('details'))book.addEventListener('toggle',measure)
 window.addEventListener('resize',measure)
 window.addEventListener('scroll',update,{passive:true})
 reduced.addEventListener('change',measure)
 window.addEventListener('pageshow',measure)
 document.fonts.ready.then(()=>{
  layout()
  // Resolve a direct chapter entry once local font metrics are available.
  const target=document.getElementById(location.hash.slice(1))
  if(target&&!$('#overlay').open&&scrollY<10)target.scrollIntoView()
 })
})()
