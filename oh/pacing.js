// Only explicit chapter navigation requests a smooth transition.
// The browser owns vertical scrolling, toolbar resizes and pinch zoom.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  document.addEventListener('click', e => {
    if (reduce.matches || e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return
    const a = e.target.closest('a[href^="#"]')
    if (!a) return
    const target = document.getElementById(a.hash.slice(1))
    if (!target || !target.matches('#home, #start, #profile, #recognition, #research, #voice, #photos, #teaching, #papers, #archive, #recording, #epilogue')) return
    e.preventDefault()
    if (location.hash !== a.hash) history.pushState(null, '', a.hash)
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1')
    target.focus({preventScroll: true})
    target.scrollIntoView({behavior:'smooth', block:'start'})
  })
})()
