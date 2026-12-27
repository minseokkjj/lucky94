(() => {
  const menu = document.querySelector('.contents');
  const toggle = menu.querySelector('summary');
  const line = document.querySelector('.reading-line');
  const links = Array.from(menu.querySelectorAll('a'));
  const chapters = links.map(link => document.querySelector(link.hash));

  document.addEventListener('click', event => {
    if (menu.open && (!menu.contains(event.target) || event.target.closest('a'))) {
      menu.open = false;
    }
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.open) {
      menu.open = false;
      toggle.focus();
    }
  });
  document.addEventListener('focusin', event => {
    if (menu.open && !menu.contains(event.target)) menu.open = false;
  });

  let scheduled = false;
  let selected = -1;
  function draw() {
    scheduled = false;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const progress = Math.min(1, Math.max(0, window.scrollY / max));
    line.style.transform = 'scaleX(' + progress + ')';
    const threshold = Math.max(100, window.innerHeight * .34);
    let current = -1;
    chapters.forEach((chapter, index) => {
      if (chapter.getBoundingClientRect().top <= threshold) current = index;
    });
    if (progress === 1) current = chapters.length - 1;
    if (selected !== current) {
      if (selected >= 0) links[selected].removeAttribute('aria-current');
      if (current >= 0) links[current].setAttribute('aria-current', 'location');
      selected = current;
    }
  }
  function requestDraw() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(draw);
  }
  window.addEventListener('scroll', requestDraw, {passive:true});
  window.addEventListener('resize', requestDraw);
  window.addEventListener('pageshow', requestDraw);
  if (document.fonts) document.fonts.ready.then(requestDraw);
  draw();
})();
