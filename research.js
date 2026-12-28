// Aggregate study measures only. Wrist study tables 6 and 10, conference slides 12 and 15.
(() => {
  const scores = [
    ['골절 형태',4.59,3.66],
    ['경계 선예도',4.81,3.42],
    ['골절 재현성',4.72,3.56]
  ];
  const years = [
    {school:'천안부성초등학교', days:1306, note:'6년 개근상',photo:'assets/research/buseong.jpg', entries:[
      ['2001.05.05','어린이날 기념 선행상'],['2001.09.10','여름방학 과제물 전시회 종합상'],['2001.11.19','개교 기념 음악경연대회 중창 3위'],['2002.02.22','학년말 학력상'],
      ['2003.02.15','창의상'],['2003.06.16','부성3품제 1차 수상'],['2003.09.01','여름방학 과제물 우수어린이상'],['2003.11.24','부성3품제 2차 수상'],
      ['2004.02.14','창의상'],['2004.11.08','인사상 · 우수'],['2005.02.22','학력상'],['2005.04.04','교내과학경진대회 로켓과학 금상'],
      ['2005.10.10','다독상'],['2006.02.21','예절상'],['2007.02.12','겨울방학과제물상 · 우수'],['2007.02.15','6년 개근상'],['2007.02.15','학력상'],['2007.02.15','충청남도 도의회 도의원상']
    ]},
    {school:'천안성성중학교',days:619, note:'1·2학년 개근, 3년 정근상',photo:'assets/research/seongseong.jpg',entries:[
      ['2007.04.21','교내과학경진대회 로켓과학 은상(2위)'],['2007.07.16','교과우수상 · 컴퓨터'],['2007.10.23','제5회 교내시화전 동상(3위)'],
      ['2007.11.03','선행상'],['2007.12.29','교과우수상 · 국어'],['2008.05.15','선행상'],['2008.07.21','교과우수상 · 미술'],['2009.10.06','봉사상'],['2010.02.11','3년 정근상']
    ]},
    {school:'천안두정고등학교',days:602,note:'근면상',photo:'assets/research/dujeong.jpg',entries:[
      ['2011.02.11','선행상 · 봉사부문'],['2011.12.26','봉사상'],['2012.07.20','봉사상'],['2012.07.20','자기주도적학습상 최우수상(1위)'],['2013.02.07','근면상'],['2013 졸업식','한서대학교 총장상']
    ]}
  ];
  // All strings are local editorial data. The dialogs do not load external material.
  const link=(url,name)=>'<a target="_blank" rel="noopener noreferrer" href="'+url+'">'+name+' ↗</a>';
  const bar=(name,v,max,unit='')=>'<div class="meter"><span>'+name+'</span><div><i style="--length:'+100*v/max+'%"></i></div><b>'+Number(v).toFixed(2)+unit+'</b></div>';
  const bars=scores.map(([label,b,s])=>'<div class="pair"><h3>'+label+'</h3>'+bar('Bone',b,5)+bar('Standard',s,5)+'</div>').join('');
  document.querySelector('.scorebars').innerHTML=bars;
  // Endpoint positions share a single vertical scale. Keep the numbers in HTML for screen readers.
  const contrasts = [['Bone',760,747],['Standard',471,388]];
  const plot='<div class="endpoints"><span>중앙부</span><span>끝부분</span></div><div class="slope">'+
    contrasts.map(([name,center,end])=>{
      const y=value=>(900-value)/6.5;
      return '<div class="trace" style="--from:'+y(center)+'%;--to:'+y(end)+'%">'+
        '<span>'+name+'</span><b>'+center+'</b>'+
        '<svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none"><line x1="0" y1="'+y(center)+'" x2="100" y2="'+y(end)+'" vector-effect="non-scaling-stroke" /></svg>'+
        '<b>'+end+'</b></div>';
    }).join('')+'</div>';
  document.querySelector('.contrast-plot').innerHTML=plot;

  // Both views occupy the same grid cells so switching charts preserves swipe positions.
  const switches=document.querySelectorAll('[data-result]');
  for(const button of switches)button.addEventListener('click',()=>{
    for(const option of switches){
      const active=option===button, id=option.dataset.result;
      option.setAttribute('aria-pressed',active);
      document.getElementById(id).setAttribute('aria-hidden',!active);
      const copy=document.getElementById(id+'-copy');
      copy.setAttribute('aria-hidden',!active);
      if(active)document.getElementById('comparison').setAttribute('aria-labelledby',copy.querySelector('h2').id);
    }
  });
  const angles = [1,1.4,3.6,4.9,4.2,2.9].map((n,j)=>'<div style="--scale:'+n/5+'"><b>'+n.toFixed(1)+'</b><i></i><span>'+(30+5*j)+'°</span></div>').join('');
  const papers={
    wrist:{
      role:'제1저자 · 구연 발표', label:'손목 선상골절',title:'선상 골절 환자를 대상으로 각각의 알고리즘에 따른 삼차원 재구성 영상 평가',
      authors:'오민석 · 강선우 · 황유하 · 윤승민 · 김인수',
      source:'제25회 대한CT영상기술학회 춘계학술대회 초록집 43–45쪽 · 2024. 04. 27.',
      intro:'표면을 매끄럽게 보여 주는 Standard 방식에서 손목의 가는 골절선이 흐려지는 경우가 있었다. 같은 CT 데이터를 뼈의 경계를 강조하는 Bone 방식으로도 재구성했다.',
      figure:'<h3>영상 평가 점수 <small>5점 만점</small></h3>'+bars+
        '<h3>골절선의 대비 <small>평균 CT값 차이 · HU</small></h3><div class="contrast-plot">'+plot+'</div><small>골절선의 중앙과 끝에서 각각 최댓값과 최솟값의 차이를 구했다.</small>',
      text:'2023년 12월부터 2024년 1월까지 보라매병원 응급실에서 손목 선상골절 소견을 받은 30명의 영상을 비교했다. 두께 0.9 mm의 단면을 0.45 mm 간격으로 절반씩 겹쳐 쌓았다. 경력 10년 이상의 방사선사 5명이 3차원 영상을 평가했고, 두 방식으로 재구성한 단면에서는 골절선의 중앙과 끝에서 CT값을 쟀다.',
      finding:'Bone은 세 항목 모두에서 평균 점수가 높았다. 특히 골절 경계의 선명도에서 1.39점 앞섰다. 골절선이 가늘어지는 끝부분에서도 Bone의 대비는 중앙보다 13 HU만 낮았다. 손목 영상의 품질을 비교한 연구여서 실제 골절 진단의 정확도가 높아졌는지는 알 수 없다.',
      refs:'오민석 등 연구 원고 표 6·10 및 학회 발표자료 12·15쪽. 30명 집계값.',
      more:link('https://ebook-product.kyobobook.co.kr/scholar/4010069093653','초록집 서지')+link('https://ksctt.gabia.io/bbs/board.php?bo_table=conference&wr_id=448','학회 자료실')
    },
    neck:{
      role:'공동저자 · 학술대회 초록', label:'경추 촬영',title:'급성 외상환자의 C-spine lateral 영상을 활용하여 변형된 Fuchs법의 입사각도 제안',
      authors:'김재환 · 공진호 · 이길휘 · 노성민 · 오민석 · 조용성 · 김인수',
      source:'제58차 대한방사선사 학술대회 구연 초록 94–95쪽 · 2023',
      intro:'입을 벌리거나 목을 움직이기 어려운 외상 환자의 두 번째 목뼈를 어떻게 촬영할까? 측면 영상에서 환자별로 X선이 들어가는 각도를 정하는 방법을 연구했다.',
      figure:'<h3>입사각에 따른 모형 영상 평가 <small>5점 만점</small></h3><div class="angles">'+angles+'</div>'+
        '<div class="angle-model"><small>모형에서 도출한 식</small><strong>중심 X선 입사각 = 112° − 측정각</strong></div>',
      text:'경추 모형에 목 보호대를 채운 뒤 입사각을 30°부터 55°까지 5°씩 바꿔 촬영했다. 방사선사 10명이 두 번째 목뼈의 치아돌기가 얼마나 잘 보이는지 평가했다. 측면 영상에서 턱 끝과 첫째 목뼈의 후결절을 잇는 선이 뒤통수 가장자리와 이루는 각도는 67°였다.',
      finding:'모형에서 가장 높은 점수는 입사각 45°일 때의 4.9점이었다. 이 각도와 측정각 67°를 더한 112°에서 환자별 측정각을 뺐다. 열 명의 입사각은 34°에서 48°까지 달랐다. 더 많은 사례에서 이 식이 유효한지 검토할 필요가 있다.',
      refs:'김재환 등 연구 원고 식 1 및 표 1·3·5. 그래프는 경추 모형 실험 결과.',
      more:link('https://fund.bscu.ac.kr/bbs/radiology/634/37141/download.do#page=28','구연 초록집 PDF')+link('https://www.bscu.ac.kr/bbs/radiology/634/31771/artclView.do','초록집 게시처')
    },
    chest:{
      role:'공동저자 · 연구 원고',label:'흉부 방사선',title:'흉부 방사선 검사 시 자동노출제어장치 감도와 부가여과 조건이 환자 피폭 및 영상 품질에 미치는 영향',
      authors:'신현진 · 이길휘 · 오민석 · 조용성 · 김인수',
      source:'서울특별시보라매병원 · 공동 연구 원고',
      intro:'흉부를 촬영할 때 자동노출제어장치의 감도를 바꾸면 방사선량과 화질은 어떻게 달라질까? 흉부 모형으로 조건별 변화를 살폈다.',
      figure:'<h3>흉부 모형의 입사표면선량 <small>μGy</small></h3><div class="pair">'+bar('S200',182.14,200)+bar('S400',91.48,200)+'</div>'+
        '<h3>면적선량 <small>μGy·m²</small></h3><div class="pair">'+bar('S200',30.47,35)+bar('S400',15.26,35)+'</div><small>구리 0.1 mm와 알루미늄 1 mm의 여과 조건을 유지했다.</small>',
      text:'감도 세 단계와 필터 세 종류를 조합해 아홉 조건으로 각각 10회씩 촬영했다. 양쪽 폐와 심장 부위에서 영상 신호가 잡음에 비해 얼마나 강한지 측정했다. 이 중 여덟 조건은 화질도 평가했다.',
      finding:'필터를 그대로 두고 감도를 S200에서 S400으로 바꿨다. 입사표면선량은 49.77%, 면적선량은 49.92% 줄었다. 세 부위의 신호대잡음비가 모두 낮아졌고 영상 평점도 소폭 떨어졌다. 모형 실험이라 실제 환자에게 같은 감소율을 기대하기는 어렵다.',
      refs:'신현진 등 연구 원고 표 3·4·6·7. 흉부 모형 측정값.'
    },
    student:{
      role:'학부 공동 발표 · 1조',label:'복부지방 측정',title:'초음파와 CT로 측정한 복부지방 두께 비교',
      authors:'유인오 · 김준하 · 오민석 · 윤나라 · 이윤지 · 김현진 · 이소희 · 이윤이',
      source:'한서대학교 방사선학과 · 학부 공동 발표자료',
      intro:'같은 사람의 복부지방을 초음파와 CT로 재면 두께가 같을까? 대학 시절 여덟 명이 한 조를 이뤄 두 검사의 차이를 살펴봤다.',
      figure:'<div class="study-count"><div><b>6</b>참여자 수</div><div><b>2</b>검사 방법</div><div><b>3</b>측정 부위</div></div>',
      text:'남녀 각 3명을 대상으로 복막전지방, 피하지방, 내장지방의 두께를 측정했다. 초음파 장비는 GE LOGIQ P6 PRO, CT는 Toshiba Aquilion CXL을 사용했다. 같은 여섯 사람의 측정값을 검사 방법과 부위별로 비교했다.',
      finding:'세 부위 모두 CT로 측정한 평균 두께가 더 컸다. 두 검사의 차이는 피하지방에서 가장 크고 내장지방에서 가장 작았다. 초음파 탐촉자로 배를 누르는 힘이나 호흡에 따라 두께가 달라질 수 있어 측정 조건을 맞추는 일이 과제로 남았다.',
      refs:'한서대학교 방사선학과 1조 발표자료 4–14쪽. 제목은 발표 내용을 요약했다.'
    }
  };
  const dialog=document.querySelector('#folio');
  const body=dialog.querySelector('.folio-body');
  const names=Object.keys(papers);
  function school(){
    const awards=years.map(y=>'<article class="school-year"><header><img src="'+y.photo+'" alt="'+y.school+' 재학 시절" width="63" height="80"><div><h3>'+y.school+'</h3><p>'+y.days.toLocaleString('ko')+'일 · '+y.note+'</p></div><b>'+y.entries.length+'건</b></header><ol>'+y.entries.map(([date,award,note])=>'<li><time>'+date+'</time><strong>'+award+(note?'<small>'+note+'</small>':'')+'</strong></li>').join('')+'</ol></article>').join('');
    return '<h2 id="folio-title">수업일 2,527일.<br><em>결석 0일, 수상 33건.</em></h2><p class="summary">초등학교 6년 개근상과 로켓과학 금상, 중학교 로켓과학 은상, 고등학교 자기주도적학습상 1위. 2013년 고등학교 졸업식에서는 한서대학교 총장상을 받았다.</p><p class="source-note">출결은 세 학교의 결석일수 기준이며 지각·조퇴·결과는 별도 항목이다.</p>'+awards;
  }
  function show(key){
    const item=papers[key];
    dialog.querySelector('#folio-category').textContent=item?item.role:'학창 시절 · 수상과 출결';
    body.innerHTML=!item ? school() :
      '<h2 id="folio-title">'+item.title+'</h2><p class="authors">'+item.authors.replace('오민석','<strong>오민석</strong>')+'</p><p class="pub">'+item.source+'</p><p class="summary">'+item.intro+'</p><figure class="study-figure">'+item.figure+'</figure><h3>방법</h3><p>'+item.text+'</p><h3>결과와 한계</h3><p>'+item.finding+'</p><p class="source-note">'+item.refs+'</p><div class="links">'+(item.more||'')+'</div><div class="next-study">'+names.map(n=>'<button type="button" data-entry="'+n+'" '+(n===key?'aria-current="true"':'')+'>'+papers[n].label+'</button>').join('')+'</div>';
    if(!dialog.open)dialog.showModal();
    body.scrollTop=0;
    dialog.querySelector('button').focus({preventScroll:true});
  }
  document.addEventListener('click',e=>{
    const btn=e.target.closest('[data-entry]');
    if(btn)show(btn.dataset.entry);
    if(e.target===dialog || e.target.closest('.folio-mast button'))dialog.close();
  });
  const observer=new IntersectionObserver(entries=>{
    for(const e of entries)e.target.classList.toggle('in-frame',e.isIntersecting);
  },{threshold:.16});
  document.querySelectorAll('.folio-page').forEach(el=>observer.observe(el));
})();
