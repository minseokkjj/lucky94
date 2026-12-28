(() => {
  'use strict'
  const main = document.querySelector('main')
  const mast = document.querySelector('.mast')
  const mobile = matchMedia('(max-width: 980px) and (prefers-reduced-motion: no-preference)')
  const landmarks = [
    'section', '#cv', '.profile-study', '.early', '.honors',
    '.study.active .sheet', '#papers-extra', '.plate-pair + .plate-pair', '#patent',
    '#microscope', '.sem-grid figure', '.recording', '#photos', '.subhead',
    '.lecture-art', '.education', '#service', '#campus'
  ].join(',')
  const zoomed = () => window.visualViewport?.scale > 1.01
  let swipe, destination, expires
  function setMode() {
    document.documentElement.classList.toggle('paged', mobile.matches && !zoomed())
    swipe = null
  }
  mobile.addEventListener('change', setMode)
  window.visualViewport?.addEventListener('resize', setMode)
  setMode()

  // offsetTop ignores the temporary translateY on incoming .unfold elements.
  // Read on touch, since switching a paper or a photograph can change heights.
  function positions(head) {
    const stops = []
    for (const block of main.querySelectorAll(landmarks)) {
      if (!block.offsetHeight) continue
      // On tablets some landmarks share a row with the preceding column.
      if (block.previousElementSibling &&
          block.matches('#cv,.recording,#service') &&
          block.offsetTop < block.previousElementSibling.offsetTop + block.previousElementSibling.offsetHeight) continue
      let top = -head
      for (let el = block; el; el = el.offsetParent) top += el.offsetTop
      if (!stops.length || top > stops[stops.length - 1] + 12) stops.push(Math.max(0, top))
    }
    return stops
  }

  function start(event) {
    swipe = null
    if (!mobile.matches || event.touches.length !== 1 || event.defaultPrevented || zoomed() ||
        mast.classList.contains('menu-open') || document.querySelector('dialog[open]') ||
        window.getSelection()?.isCollapsed === false ||
        event.target.closest('#archive, nav, input, textarea, select, summary, [contenteditable], [role="slider"]')) return
    const head = mast.offsetHeight
    const stops = positions(head)
    const y = performance.now() < expires ? destination : scrollY
    const finger = event.touches[0]
    swipe = { x: finger.clientX, y: finger.clientY, stops, origin: y, height: innerHeight - head }
  }

  function move(event) {
    if (!swipe) return
    if (event.touches.length !== 1 || zoomed()) {
      swipe = null
      return
    }
    const g = swipe
    const finger = event.touches[0]
    const dx = Math.abs(g.x - finger.clientX), dy = g.y - finger.clientY
    if (g.horizontal) {
      if (event.cancelable) event.preventDefault()
      return
    }
    if (!g.direction) {
      if (Math.max(dx, Math.abs(dy)) < 5) return
      if (Math.abs(dy) <= dx) {
        // Chrome can otherwise consume the next tap as a fling cancellation.
        if (event.target.closest('#experiments,.frame-view')) {
          g.horizontal = true
          if (event.cancelable) event.preventDefault()
        } else swipe = null
        return
      }
      g.direction = Math.sign(dy)
      const order = dy > 0 ? g.stops : g.stops.reverse()
      g.target = order.find(top => (top - g.origin) * g.direction > 12)
      // Split tall blocks into overlapping screenfuls so text stays readable.
      if (g.target == null) g.target = g.direction < 0 ? 0 : document.documentElement.scrollHeight
      if (Math.abs(g.target - g.origin) > g.height + 24) {
        g.target = g.origin + g.direction * Math.round(g.height * .82)
      }
    }
    if (event.cancelable) event.preventDefault()
  }

  function finish(event) {
    const g = swipe
    swipe = null
    if (!g?.direction || event.touches.length || zoomed() || !mobile.matches) return
    const finger = event.changedTouches[0]
    const distance = (g.y - finger.clientY) * g.direction
    if (distance < Math.max(20, Math.min(34, g.height * .04)) ||
        distance <= Math.abs(g.x - finger.clientX)) return
    if (event.cancelable) event.preventDefault()
    // A second flick during the first animation starts from its intended stop.
    destination = g.target
    expires = performance.now() + 500
    window.scrollTo({top: destination, behavior: 'smooth'})
  }

  main.addEventListener('touchstart', start, {passive:true})
  main.addEventListener('touchmove', move, {passive:false})
  main.addEventListener('touchend', finish, {passive:false})
  main.addEventListener('touchcancel', () => { swipe = null }, {passive:true})
})()
