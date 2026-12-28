(() => {
 'use strict'
 const {sources,media}=window.ARCHIVE
 const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
 const icon=name=>'<svg aria-hidden="true"><use href="#'+name+'"/></svg>'
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
 const out=(url,label)=>'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+icon('ext')+'</a>'
 const link=(key,label)=>out(sources[key][1],(label||sources[key][0])+(['kswm','kswm21'].includes(key)?' (점검 시 404)':''))
 const play=(video,seconds=0)=>'<a target="_blank" rel="noopener noreferrer" href="https://www.youtube.com/watch?v='+video.videoId+(seconds?'&amp;t='+seconds+'s':'')+'">'+icon('play')+' 원본 영상 '+icon('ext')+'</a>'
 const authors={
   R042:'Woo Teck Kwon, Soo Ryong Kim, Younghee Kim, Yoon Joo Lee, Jong Il Kim, Hyun Jae Lee, Sea Cheon Oh',
   R045:'Nawaraj Sanjel, Jae Hoi Gu, Sea Cheon Oh',
   R054:'Sujeeta Karki, Jeeban Poudel, Sea Cheon Oh',
   R056:'Sujeeta Karki, Jeeban Poudel, Sea Cheon Oh',
   R057:'Jeeban Poudel, Sujeeta Karki, Sea Cheon Oh',
   R067:'Hyeok-Jin Kim, Sea-Cheon Oh',
   R081:'Myeongjong Lee, Hyeongtak Ko, Seacheon Oh',
   R088:'Hyeongtak Ko, Myeongjong Lee, Rumduol Sen, Jeongwoo Choi, Seacheon Oh',
   R089:'전지민·임정환·오세천·김재형·김우태·최규성',
   R098:'Rumduol Sen, Hyeongtak Ko, Jeongwoo Choi, Seungki Back, Seacheon Oh'
 }
 const figureInfo=m=>'<div class="figureInfo"><p>'+authors[m.recordIds[0]]+' ('+m.date.slice(0,4)+') · '+esc(m.credit.split(' · ').slice(1).join(' · '))+' · 원도판 변경 없음</p><div class="references">'+(m.referenceUrl?out(m.referenceUrl,'원문 그림'):link(m.sourceKeys[0],'논문 원문'))+out(m.doi,m.doi.slice(16))+out(m.licenseUrl,m.usage)+'</div></div>'
 window.UI={$, $$, icon, esc, out, link, play, figureInfo}
 $('#caption').innerHTML=link('bio','© 한국자원리싸이클링학회 · 2013')+out(window.ARCHIVE.photos.P07.licenseUrl,'CC BY-NC 3.0')+'<span>사진 배경 분리 · AI 배경 삽화</span>'
 for(const el of $$('[data-links]'))el.innerHTML=el.dataset.links.split(',').map(k=>link(k)).join('')
 for(const el of $$('[data-key]')){
  el.href=sources[el.dataset.key][1]
  el.target='_blank';el.rel='noopener noreferrer';el.insertAdjacentHTML('beforeend',icon('ext'))
 }
 const cv=[
  ['R005','1997','한양대학교 화학공학과 공학박사'],
  ['R006','1998','현대엔지니어링 공정부 과장'],
  ['R014','2000','국립천안공업대학 합류'],
  ['R023','2005. 03. 01','천안공업대학과 공주대학교 통합'],
  ['R065','2021–2022','한국열환경공학회 제11대 회장']
 ]
 $('#cv').innerHTML=cv.map(([id,y,title])=>'<a href="#'+id+'"><span>'+y+'</span><strong>'+title+'</strong>'+icon('plus')+'</a>').join('')+
 '<div class="references">'+link('bio','논문 저자 약력 · 2013')+link('hd','심포지엄 연사 소개 · 2019')+'</div>'
 // Decorative lines only. No experimental values or audio samples.
 let curves=''
 for(let i=0;i<46;i++){
  const t=i/45, base=680+217*t
  curves+='<path d="M-30 '+(596+266*t)+' C 265 '+(520+365*t)+', 422 '+(941-235*t)+', 756 '+(base-50)+' S 1240 '+(180+600*t)+' 1650 '+(455+295*t)+'"/>'
 }
 $('#waves').innerHTML=curves
 $('#acoustic').innerHTML=Array.from({length:129},(_,i)=>{
  const a=i/128, h=2+Math.sin(Math.PI*a)**1.7*(7+29*(.5+.5*Math.cos(a*42))*(.2+.8*Math.sin(i*7.32)**2))
  return '<path d="M'+(a*600)+' '+(44-h)+'v'+(h*2)+'"/>'
 }).join('')
 const sections=$$('main > section')
 $('#rail').innerHTML=sections.map((s,i)=>'<a href="#'+s.id+'" aria-label="'+['표지','두 수조와 천안','신문에 실린 이름','커피박 연구','강연과 토론','스승의 시간','논문 아카이브','전체 연보','에필로그 · 오세천'][i]+'"><span>'+s.dataset.scene+'</span><i></i></a>').join('')

 const studies=[
  ['하수슬러지','기체의 흐름으로 입자를 움직이다','기체가 아래에서 위로 흐르면 하수슬러지 입자는 어떻게 움직일까? 연구진은 실험실 규모의 유동층에서 슬러지를 열처리해 고체연료의 성질을 개선하는 방법을 살폈다.',['F01']],
  ['폐목재','나무의 무게와 에너지는 함께 줄어들까?','수평관 안의 폐목재를 온도를 달리해 반탄화했다. 열처리 뒤 얼마나 무거운지, 얼마나 많은 에너지가 남는지는 각각 질량 수율과 에너지 수율로 읽을 수 있다.',['F02','F03']],
  ['커피박','젖은 커피박을 그대로 연료로 바꿀 수 있을까?','커피박을 미리 말리지 않고 밀폐 반응기에서 180°C부터 250°C까지 10°C 간격으로 수열탄화했다. 실험 온도가 높아지면서 생성물의 탄소 함량과 발열량이 증가했다.',['F04','F05'],['R093','2025년 커피박 열분해 연구']],
  ['고형연료','같은 연료, 다른 반응기','고형연료를 고정층과 유동층에서 열분해하면 생성물의 비율은 어떻게 달라질까? 유동층 실험은 온도와 함께 질소 유량도 분당 0.75~1.5 L로 바꿨다.',['F06','F07']],
  ['팜 부산물','열매를 떼어낸 빈 송이에는 무엇이 남을까?','섬유질이 많은 팜 부산물을 가열하고 응축기와 가스 분석기로 생성물을 나눠 살폈다. 세 그래프는 각각 분당 5°C, 10°C, 20°C씩 온도를 높인 실험을 보여준다.',['F08','F09']],
  ['시멘트','프로브의 모양이 공정에 미치는 영향','시멘트 제조 공정에서 염소가 쌓이지 않도록 가스 일부를 빼내는 프로브는 어떤 모양이어야 할까? 연구진은 전산유체역학으로 세 형상의 냉각 성능과 압력 손실을 비교했다.',['F10'],['R099','2026년 프로브 설치 위치 연구']],
  ['왕겨','왕겨에서 액체를 가장 많이 얻은 조건은?','400~600°C에서 온도와 가열 속도를 바꿔 가며 왕겨를 열분해했다. 연구진이 시험한 범위에서는 600°C, 분당 20°C 조건에서 액상 생성물의 수율이 30.57%로 가장 높았다.',['F11','F12']]
 ]
 const topics=$('#topics'), experiments=$('#experiments')
 studies.forEach(([name,question,explain,figures,related],i)=>{
   const m=media[figures[0]], id=m.recordIds[0]
   topics.insertAdjacentHTML('beforeend','<button data-step="'+i+'" aria-pressed="'+(i===0)+'">'+name+'</button>')
   const plates=figures.map(k=>{
     const f=media[k]
     return '<figure><a class="plate" href="#'+k+'" aria-label="'+f.title+' 크게 보기"><img src="'+f.file+'" width="'+f.width+'" height="'+f.height+'" alt="'+f.title+'"><span>'+icon('plus')+'</span></a><figcaption>'+link(m.sourceKeys[0],f.credit.split(' · ').pop()+' · '+f.title)+'</figcaption></figure>'
   }).join('')
   experiments.insertAdjacentHTML('beforeend','<article class="study'+(i===0?' active':'')+'"><div class="prompt"><span class="year">'+m.date+' &nbsp; / &nbsp; '+name+'</span><h3>'+question+'</h3><p>'+explain+'</p><div class="references"><a href="#'+id+'">논문 상세 '+icon('plus')+'</a>'+(related?'<a href="#'+related[0]+'">'+related[1]+'</a>':'')+'</div></div><div class="sheet"><div class="plates">'+plates+'</div><div class="credit">'+esc(m.credit.split(' · ').slice(0,-1).join(' · '))+' ('+m.date.slice(0,4)+') · 원도판 변경 없음 · '+out(m.doi,'DOI')+' · '+out(m.licenseUrl,m.usage)+'</div></div></article>')
 })
 const v=media.V03
 $('#cues').innerHTML=v.chapters.filter(ch=>[682,4028,6915].includes(ch.seconds)).map((ch,i)=>'<a href="'+esc(ch.url)+'" target="_blank" rel="noopener noreferrer"><b>'+icon('play')+'</b><time>'+ch.time+'</time><span>'+['진행 안내','발제 총평','종합 정리'][i]+'</span>'+icon('ext')+'</a>').join('')
 $('#lectures').innerHTML=['V01','V02','V03','V04'].map((id,i)=>{
   const m=media[id], event=i===1?m.date:'행사 '+m.date
   const title=['친환경 패키징 포럼','제4차 폐자원에너지 정책·기술 포럼','바이오플라스틱, 사용해도 될까요?','버리지 않고 고치는 사회'][i]
   const subject=['국내 화학적 재활용 현황과 제도 개선','폐플라스틱 열분해 액화기술의 동향과 전망','국회 바이오플라스틱 토론회','국회 수리권 확대 정책토론회'][i]
   return '<article><span>'+(i<2?'발표':'좌장')+'</span><div><a href="#'+m.recordIds[0]+'">'+title+' '+icon('plus')+'</a><p>'+subject+'</p></div><div class="vmeta">'+event+'<br>게시 '+m.upload+' · '+m.credit+'</div>'+play(m)+'</article>'
 }).join('')
 const dispatches=[
   ['forum','2019.08.19','국회 플라스틱 재활용 정책토론회','파이낸셜뉴스'],
   ['sn20','2020.07.29','서울 코엑스 전문가 간담회','산업인뉴스 · 황무선 기자'],
   ['pic','2022.01.18 보도','열분해 액화기술 발표 화면','산업일보'],
   ['incin','2022.01.28 보도','소각시설의 현황과 발전방안 발제','디지털비즈온'],
   ['speech22','2022.09.21','나주 시민설명회 연단과 객석','뉴스1 · 박영래 기자'],
   ['park25','2025.08.27','드림파크 자원순환 포럼','중도일보']
 ]
 $('#dispatches').innerHTML=dispatches.map(([k,date,title,by])=>'<a href="'+esc(sources[k][1])+'" target="_blank" rel="noopener noreferrer"><span>'+date+'</span><strong>'+title+'</strong><small>'+by+'</small>'+icon('ext')+'</a>').join('')
})()
