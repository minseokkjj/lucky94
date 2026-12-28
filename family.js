(() => {
  const roster = document.getElementById('members');
  const nav = document.querySelectorAll('.bar nav a');
  function markSection() {
    const onRoster = roster.getBoundingClientRect().top < innerHeight * .55;
    nav.forEach((a, i) => {
      if (i === Number(onRoster)) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
    if (onRoster) roster.classList.add('visible');
  }
  addEventListener('scroll', markSection, {passive:true});
  addEventListener('resize', markSection);
  addEventListener('pageshow', markSection);
  markSection();

  const photo = document.getElementById('original');
  document.getElementById('photo').addEventListener('click', () => {
    if (photo.showModal) photo.showModal();
    else location.href = photo.querySelector('img').src;
  });
  photo.addEventListener('click', event => {
    if (event.target === photo) photo.close();
  });

  const notice = document.getElementById('toast');
  const share = document.getElementById('share');
  const url = document.querySelector('link[rel="canonical"]').href;
  let timer;
  function notify(message) {
    clearTimeout(timer);
    notice.textContent=message;
    timer=setTimeout(()=> { notice.textContent=''; },2400);
  }
  share.addEventListener('click', async () => {
    if(navigator.share){
      try { await navigator.share({title: document.title, url}); return; }
      catch(error) { if (error.name === 'AbortError') return; }
    }
    try { await navigator.clipboard.writeText(url); notify('가족 홈페이지 주소를 복사했어요.'); }
    catch {
      const copy = document.getElementById('copy-url');
      copy.value = url;
      document.getElementById('copy-dialog').showModal();
      copy.select();
    }
  });
})();
