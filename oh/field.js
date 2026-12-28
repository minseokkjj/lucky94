(() => {
  'use strict'
  const { $, $$, esc, icon, link, out, figureInfo } = window.UI
  const { photos, media, sources } = window.ARCHIVE
  const anchor = (m, body) => '<a '+(m.file?'href="#'+m.id+'"':'href="'+esc(sources[m.sourceKeys[0]][1])+'" target="_blank" rel="noopener noreferrer"')+'>'+body+'</a>'
  const img = m => '<img alt="'+esc(m.title)+'" width="'+m.width+'" height="'+m.height+'" src="'+m.file+'">'
  const source = m => link(m.sourceKeys[0],m.credit)
  const org=out('https://www.kei.re.kr/','한국환경연구원')
  const note = m => {
    if(m.id==='P07')return '<p>'+m.detail+'</p><div class="references">'+source(m)+out(m.licenseUrl,m.rights)+'<span>사진 원본 유지</span></div>'
    return '<p>'+m.date+' · '+m.detail+'</p><p>'+org+' · '+m.author+' 작성, 「'+m.work+'」 · '+m.credit+' · 원본 유지</p><div class="references">'+link(m.sourceKeys[0],'원문')+link(m.sourceKeys[1],'붙임 (HWP)')+out(m.licenseUrl,'공공누리 제4유형 · 출처표시, 상업적 이용금지, 변경금지')+'</div>'
  }
  window.FIELD={anchor,note}
  const plates = (rid,a,b,heading) => {
    const m=media[a]
    const views=[a,b].map(k=>{
      const f=media[k]
      return '<figure><a class="paper-zoom" href="#'+k+'">'+img(f)+'<span>'+icon('plus')+'</span></a><figcaption>'+
        link(f.sourceKeys[0],f.credit.split(' · ').pop()+' · '+f.title)+'<p>'+esc(f.notes)+'</p></figcaption></figure>'
    }).join('')
    return '<article class="plate-pair"><div class="plate-text"><span class="year">'+m.date+
      '</span><h4>'+heading+'</h4>'+figureInfo(m)+'<a class="line" href="#'+rid+'">논문 상세 '+icon('plus')+'</a></div>'+views+'</article>'
  }
  $('#extra-figures').innerHTML=plates('R045','F13','F14','폐식용유의 반응 속도를 어떻게 측정할까?')+
    plates('R054','F15','F16','하수슬러지를 가열할 때 무엇이 달라질까?')
  const author=photos.P07
  $('#portraits').innerHTML='<div class="author-leaf">'+anchor(author,img(author))+
   '<div><div class="year">2013 &nbsp; / &nbsp; Vol. 22</div><h4>저자 소개에 남은 이름</h4><p>태양광 산업의 부산물을 연구한 공동논문 마지막 쪽. 오세천 교수의 이름과 함께 한양대 학위와 천안공업대학, 공주대의 경력이 실렸다.</p>'+
   '<div class="references">'+link('bio','학술지 35쪽')+link('hd','2019년 연사 약력')+link('news18','2018년 기고문')+'</div></div></div>'+
   '<p class="source-line">권우택 외, 자원리싸이클링 22(3), 2013 · 저자 사진 원본 © The Korean Institute of Resources Recycling · '+out(author.licenseUrl,author.rights)+'</p>'
  const micros=['F17','F18','F19'].map(id=>media[id])
  $('#microscope').innerHTML='<div class="year">2013 &nbsp; / &nbsp; Scanning electron microscopy</div><h3>현미경으로 들여다본 입자</h3>'+
   '<p>태양전지용 웨이퍼를 자르면 실리콘과 탄화규소가 섞인 슬러지가 남는다. 연구진은 공기로 입자를 분리한 뒤 점토와 다른 첨가제를 넣어 구웠다. 전자현미경으로 시료와 첨가제의 미세구조를 살폈다.</p>'+
   '<div class="sem-grid">'+micros.map(m=>'<figure><a class="paper-zoom" href="#'+m.id+'"><img loading="lazy" src="'+m.file+'" width="'+m.width+'" height="'+m.height+'" alt="'+m.title+'"><span>'+icon('plus')+'</span></a>'+
   '<figcaption>'+out(m.referenceUrl,'Fig. '+m.figure+' · '+m.title)+'<p>'+m.notes+'</p></figcaption></figure>').join('')+'</div>'+
   '<p class="source-line">권우택 외, 「태양광 산업에서 발생하는 Si/SiC 혼합물의 소결특성 연구」, 자원리싸이클링 22(3), 2013, 30–32쪽 · © The Korean Institute of Resources Recycling · 원본 픽셀 유지</p>'+
   '<div class="references"><a href="#R042">논문 상세</a>'+out(media.F17.doi,'10.7844/kirr.2013.22.3.28')+out(media.F17.licenseUrl,media.F17.usage)+'</div>'
  const reel=['K02','K01','K03','K04'].map(k=>photos[k])
  const pad=n=>String(n).padStart(2,'0')
  const gallery=$('#photos')
  gallery.innerHTML='<div class="label">Photographs <i></i> 2022 — 2026</div>'+
    '<div class="reel-head"><h3>토론의 현장과 기록</h3><div class="frame-controls">'+
    '<button id="older" aria-label="이전 사진">'+icon('arrow')+'</button><span id="position"></span>'+
    '<button id="newer" aria-label="다음 사진">'+icon('arrow')+'</button></div></div>'+
    '<div class="scene-photo"><div class="frame-view"></div><div class="frame-text" aria-live="polite" aria-atomic="true"></div></div>'+
    '<div class="frames" role="group" aria-label="현장 사진 선택">'+reel.map((m,i)=>
      '<button aria-label="'+(i+1)+'번째 사진 · '+esc(m.title)+'">'+img(m)+'</button>').join('')+
    '</div><p class="source-line">자료 제공 '+org+' · 원본 유지 · '+out(photos.K01.licenseUrl,'공공누리 제4유형')+' · 출처표시, 상업적 이용금지, 변경금지</p>'
  const controls=$$('.frames button'), frame=$('.frame-view')
  let current=0
  function show(i) {
    current=(i+reel.length)%reel.length
    const m=reel[current]
    frame.innerHTML=anchor(m,img(m))
    $('#position').innerHTML=pad(current+1)+' <i>/</i> '+pad(reel.length)
    $('.frame-text').innerHTML='<div class="photo-caption"><span class="year">'+m.date+'</span><h4>'+m.title+
      '</h4><p>'+esc(m.detail)+'</p><p class="source-line">'+m.author+' 작성 · 「'+m.work+'」</p><div class="references">'+source(m)+
      '<a href="#'+m.recordIds[0]+'">연보 기록 '+icon('plus')+'</a>'+anchor(m,'크게 보기 '+icon('plus'))+'</div></div>'
    controls.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===current)))
  }
  controls.forEach((b,i)=>b.onclick=()=>show(i))
  $('#older').onclick=()=>show(current-1)
  $('#newer').onclick=()=>show(current+1)
  gallery.addEventListener('keydown',e=>{
    if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return
    e.preventDefault()
    show(current+(e.key==='ArrowRight'?1:-1))
    if(e.target.closest('.frames'))controls[current].focus({preventScroll:true})
    if(e.target.closest('.frame-view'))frame.firstElementChild.focus({preventScroll:true})
  })
  let start
  frame.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true})
  frame.addEventListener('touchmove',e=>{if(e.touches.length!==1)start=null},{passive:true})
  frame.addEventListener('touchcancel',()=>{start=null},{passive:true})
  frame.addEventListener('touchend',e=>{
    if(!start||e.touches.length||window.visualViewport?.scale>1.01)return
    const end=e.changedTouches[0],x=end.clientX-start.clientX,y=end.clientY-start.clientY
    start=null
    if(Math.abs(x)>40&&Math.abs(x)>Math.abs(y)*1.6)show(current+(x<0?1:-1))
  },{passive:true})
  show(0)
  $('.voice-intro .references').insertAdjacentHTML('beforeend','<a href="#photos">토론회 사진 '+icon('arrow')+'</a>')
})()
