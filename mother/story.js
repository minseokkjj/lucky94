const root = document.documentElement
const panels = [...document.querySelectorAll('section')]
const links = [...document.querySelectorAll('#chapters nav a')]
const menu = document.querySelector('#menu')
const chapters = document.querySelector('#chapters')
const next = document.querySelector('.turn')
const count = document.querySelector('#count')
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
const clip = n => Math.min(1, Math.max(0, n))
const smooth = n => n * n * (3 - 2 * n)
let current = -1
let frame = 0
function select(index) {
  if (index === current) return
  if (current >= 0) {
    panels[current].classList.remove('current')
    links[current].removeAttribute('aria-current')
  }
  current = index
  panels[index].classList.add('current','playing')
  links[index].setAttribute('aria-current','location')
  const back = index === panels.length - 1
  next.classList.toggle('back', back)
  next.href = '#' + panels[back ? 0 : index + 1].id
  next.querySelector('span').textContent = back ? '처음으로' : index === 0 ? '이야기 시작' : index === panels.length - 2 ? '에필로그' : '다음 장면'
  root.style.setProperty('--position',(index + 1) / panels.length)
  count.textContent = String(index + 1).padStart(2, '0')
}
function render() {
  frame = 0
  const h = innerHeight
  const boxes = panels.map(el => el.getBoundingClientRect())
  let active = 0
  boxes.forEach((rect, i) => {
    if (rect.top <= h * .5) active = i
    const panel = panels[i]
    const visible = rect.top < h && rect.bottom > 0
    if (visible !== panel.classList.contains('in-view')) panel.classList.toggle('in-view',visible)
    if (!visible) {
      // Keep the outgoing photograph until its dissolve has finished.
      panel.classList.remove('playing')
      return
    }
    const fraction = clip(Math.min(rect.bottom, h - rect.top) / h)
    // Each layer dissolves over the preceding shot in document order.
    const progress = clip(1 - rect.top / h)
    const opacity = reduce.matches ? Number(progress >= .5) : smooth(clip((progress - .12) / .76))
    panel.style.setProperty('--exposure',opacity)
    panel.style.setProperty('--type',reduce.matches ? 1 : smooth(clip((fraction - .48) / .50)))
    panel.style.setProperty('--offset',reduce.matches ? '0px' : Math.round((1-fraction)*42)+'px')
  })
  select(active)
}
function schedule() {
  if (!frame) frame = requestAnimationFrame(render)
}
function jump(i) {
  const panel = panels[i]
  if (!panel) return
  if (chapters.open) chapters.close()
  const hash = '#' + panel.id
  if (location.hash !== hash) history.replaceState(null,'',hash)
  panel.focus({preventScroll:true})
  panel.scrollIntoView({behavior:reduce.matches || Math.abs(i - current) > 1 ? 'instant' : 'smooth',block:'start'})
  schedule()
}
function bind(link, index) {
  link.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    jump(index ? index() : 0)
  })
}
bind(document.querySelector('.brand'))
bind(next,()=> (current + 1) % panels.length)
links.forEach((link, i)=> bind(link,()=>i))
menu.onclick = () => {
  chapters.showModal()
  menu.setAttribute('aria-expanded','true')
  links[current].scrollIntoView({block:'nearest'})
}
chapters.onclose = () => menu.setAttribute('aria-expanded','false')
chapters.addEventListener('click',e=>{
  if (e.clientX < chapters.getBoundingClientRect().left) chapters.close()
})
// A high-resolution wheel can send a whole page of motion in a single event.
// Treat its momentum as part of the same turn. Keep native scrolling for tall text.
let wheelTime = -Infinity
let wheelDistance = 0
let turned = false
addEventListener('wheel',e=>{
  if (chapters.open || e.ctrlKey || e.shiftKey || e.altKey || e.metaKey ||
      !e.cancelable || Math.abs(e.deltaX) >= Math.abs(e.deltaY) ||
      window.visualViewport?.scale > 1 || panels[current].offsetHeight > innerHeight + 3) return
  e.preventDefault()
  const now = performance.now()
  if (now - wheelTime > 200) {
    wheelDistance = 0
    turned = false
  }
  wheelTime = now
  if (turned) return
  wheelDistance += e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1)
  if (Math.abs(wheelDistance) < 22) return
  turned = true
  jump(current + Math.sign(wheelDistance))
},{passive:false})
document.addEventListener('keydown', e=>{
  if (chapters.open || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return
  const box = panels[current].getBoundingClientRect()
  if (box.height > innerHeight + 3 && (
    (box.bottom > innerHeight + 2 && ['ArrowDown','PageDown'].includes(e.key)) ||
    (box.top < -2 && ['ArrowUp','PageUp'].includes(e.key)))) return
  const target = {ArrowDown:current+1,ArrowRight:current+1,PageDown:current+1,ArrowUp:current-1,ArrowLeft:current-1,PageUp:current-1,Home:0,End:panels.length-1}[e.key]
  if (target !== undefined) {
    e.preventDefault()
    if (!e.repeat) jump(target)
  }
})
for (const name of ['pageshow','resize','scroll','hashchange']) addEventListener(name,schedule,{passive:true})
reduce.addEventListener('change',schedule)
document.fonts.ready.then(schedule)
root.classList.add('enhanced')
render()
