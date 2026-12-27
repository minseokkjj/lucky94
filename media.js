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

  function sync(video) {
    const { button } = screens.get(video);
    const title = video === opening ? '오프닝' : '보컬 영상';
    button.classList.toggle('paused',video.paused);
    button.setAttribute('aria-label',title + (video.paused ? ' 재생' : ' 일시 정지'));
    if (video === lesson) {
      const hear = !lesson.muted && lesson.volume > 0;
      sound.setAttribute('aria-pressed',String(hear));
      label.textContent = hear ? '소리 끄기' : '듣기';
    }
  }
  function play(video) {
    video.play().then(() => {
      if (video === lesson) error.hidden = true;
      sync(video);
    }).catch(e => {
      if (video === lesson && e.name !== 'AbortError' && !video.muted) error.hidden = false;
      sync(video);
    });
  }
  function update(video) {
    const state = screens.get(video);
    if (!state.visible || document.hidden || viewer.open) {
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
      state.stopped = !video.paused;
      if (state.stopped) video.pause();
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
