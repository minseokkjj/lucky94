(() => {
  const opening = document.querySelector('#opening');
  const lesson = document.querySelector('#lesson');
  const sound = document.querySelector('#listen');
  const label = document.querySelector('#listen-label');
  const time = document.querySelector('#elapsed');
  const line = document.querySelector('.song-progress');
  const error = document.querySelector('.error');
  const viewer = document.querySelector('#enlarge');
  const screens = new Map();
  const loop = document.querySelector('.loop-preview');
  let watchdog;
  opening.defaultMuted = true;
  opening.muted = true;
  opening.playsInline = true;

  function shouldRunOpening() {
    const state = screens.get(opening);
    return state.visible && !state.stopped && !document.hidden && !viewer.open;
  }
  // Some Android WebViews require user activation even for silent videos.
  // Use an animated copy of the same clip if playback fails or stalls.
  function showLoop() {
    if (!shouldRunOpening()) return;
    if (!loop.hasAttribute('src')) loop.src = loop.dataset.src;
    if (loop.naturalWidth) {
      loop.hidden = false;
      sync(opening);
    }
  }
  function hideLoop() {
    clearTimeout(watchdog);
    loop.hidden = true;
  }
  function watchOpening() {
    clearTimeout(watchdog);
    const position = opening.currentTime;
    watchdog = setTimeout(() => {
      if (opening.paused || opening.currentTime === position) showLoop();
    }, 1600);
  }
  loop.addEventListener('load', () => {
    if (opening.paused || opening.readyState < 3 || opening.currentTime === 0) showLoop();
  });
  opening.addEventListener('error',showLoop);
  opening.addEventListener('waiting',watchOpening);
  opening.addEventListener('stalled',watchOpening);
  opening.addEventListener('pause',() => {
    if (shouldRunOpening() && loop.hidden) showLoop();
  });
  opening.addEventListener('timeupdate',() => {
    if (!opening.paused && opening.currentTime > 0 && !loop.hidden) {
      hideLoop();
      sync(opening);
    }
  });

  function sync(video) {
    const { button } = screens.get(video);
    const title = video === opening ? '오프닝' : '보컬 영상';
    const paused = video.paused && (video !== opening || loop.hidden);
    button.classList.toggle('paused',paused);
    button.setAttribute('aria-label',title + (paused ? ' 재생' : ' 일시 정지'));
    if (video === lesson) {
      const hear = !lesson.muted && lesson.volume > 0;
      sound.setAttribute('aria-pressed',String(hear));
      label.textContent = hear ? '소리 끄기' : '듣기';
    }
  }
  function play(video) {
    if (video === opening) watchOpening();
    video.play().then(() => {
      if (video === opening) hideLoop();
      if (video === lesson) error.hidden = true;
      sync(video);
    }).catch(e => {
      if (video === opening && video.paused) showLoop();
      if (video === lesson && e.name !== 'AbortError' && !video.muted) error.hidden = false;
      sync(video);
    });
  }
  function update(video) {
    const state = screens.get(video);
    if (!state.visible || document.hidden || viewer.open) {
      if (video === opening) hideLoop();
      if (video === lesson && !state.visible) video.muted = true;
      video.pause();
    } else if (!state.stopped && video.paused) play(video);
    sync(video);
  }
  for (const video of [opening,lesson]) {
    const button = document.querySelector('.transport[aria-controls="'+video.id+'"]');
    const state = { button, visible:video === opening, stopped:false };
    screens.set(video,state);
    video.muted = true;
    for (const event of ['play','pause','volumechange','playing']) {
      video.addEventListener(event,() => sync(video));
    }
    button.addEventListener('click',() => {
      state.stopped = !video.paused || (video === opening && !loop.hidden);
      if (state.stopped) {
        if (video === opening) hideLoop();
        video.pause();
      }
      else play(video);
    });
    sync(video);
  }
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const video = entry.target;
        screens.get(video).visible = entry.isIntersecting && entry.intersectionRatio > 0;
        update(video);
      }
    },{threshold:[0,.025]});
    screens.forEach((_,video) => observer.observe(video));
  } else {
    const onScreen = () => screens.forEach((state,video) => {
      const bounds = video.getBoundingClientRect();
      state.visible = bounds.top < innerHeight && bounds.bottom > 0;
      update(video);
    });
    window.addEventListener('scroll',onScreen,{passive:true});
    onScreen();
  }
  update(opening);
  // Retry directly within a user gesture, preserving explicit pauses.
  function retryOpening(event) {
    if (event.target.closest?.('button,a,dialog,summary')) return;
    if (shouldRunOpening() && opening.paused) play(opening);
  }
  document.querySelector('.cover').addEventListener('touchend',retryOpening,{passive:true});
  document.querySelector('.cover').addEventListener('click',retryOpening);
  const refresh = () => screens.forEach((_,video) => update(video));
  document.addEventListener('visibilitychange',refresh);
  window.addEventListener('pageshow',refresh);
  // Keep the same video and playback position when the user turns on audio.
  sound.addEventListener('click',() => {
    if (lesson.muted || lesson.volume === 0) {
      screens.get(lesson).stopped = false;
      lesson.muted = false;
      if (!lesson.volume) lesson.volume = 1;
      if (lesson.paused) play(lesson);
    } else lesson.muted = true;
    sync(lesson);
  });
  lesson.addEventListener('timeupdate',() => {
    time.textContent = '00:' + String(Math.floor(lesson.currentTime)).padStart(2,'0');
    if (lesson.duration) line.style.transform = 'scaleX('+(lesson.currentTime/lesson.duration)+')';
  });
  lesson.addEventListener('error',() => { error.hidden = false; });
  document.querySelectorAll('[data-zoom]').forEach(button => {
    button.addEventListener('click',() => {
      const img = viewer.querySelector('img');
      img.src = button.dataset.zoom;
      img.alt = button.getAttribute('aria-label').replace(' 크게 보기','');
      if (!viewer.showModal) {
        window.open(button.dataset.zoom, '_blank', 'noopener');
        return;
      }
      viewer.showModal();
      refresh();
    });
  });
  viewer.addEventListener('click',() => viewer.close());
  viewer.addEventListener('close',refresh);
})();
