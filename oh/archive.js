(() => {
  'use strict'
  const { $, $$, esc, icon, link, out, figureInfo, play } = window.UI
  const { entries, sources, media, photos, asOf } = window.ARCHIVE
  const records = new Map(entries.map(r => [r.id, r]))
  const assets = Object.values(media)
  const q = $('#q'), year = $('#year'), sort = $('#sort'), expand = $('#expand')
  const dialog = $('#overlay'), modal = $('#modal'), dismiss = $('#dismiss')
  const categories = ['전체', '연구', '학술지 논문', '학회·정책', '강연·기고', '저술·교육', '약력', '수상·선정']
  let category = '전체', expanded = false

  const normalize = value => value.normalize('NFKC').toLowerCase().replace(/[\s·.\-–,]+/g, '')
  const matches = (text, query) => query.trim().split(/\s+/).every(word => text.includes(normalize(word)))
  function sourceText(key) {
    const [name, url] = sources[key]
    // Some publishers encode parentheses and colons in DOIs.
    if (!url.includes('10.')) return [name]
    try { return [name, url, decodeURIComponent(url)] }
    catch { return [name, url] }
  }
  const index = entries.map(r => {
    const [, from, to] = /^(\d{4})(?:–(\d{4}))?/.exec(r.date)
    const materials = assets.filter(m => m.recordIds.includes(r.id))
    const text = normalize([r.id, r.date, r.title, r.detail, r.original, r.note, r.category, r.kind,
      ...r.sourceKeys.flatMap(sourceText), ...materials.flatMap(m => [m.doi,m.title,m.notes]), ...Object.values(photos).filter(m=>m.recordIds.includes(r.id)).map(m=>m.title)].join(' '))
    return { r, from, to: to || from, text }
  })
  const categoryButtons = $('#categories')
  categoryButtons.innerHTML = categories.map(c =>
    '<button type="button" aria-pressed="false">' + c + '</button>').join('')
  for (let y = Number(asOf.slice(0, 4)); y >= Number(index[0].from); y--) {
    year.add(new Option(y + '년', String(y)))
  }

  const references = keys => '<div class="references">' + keys.map(k => link(k)).join('') + '</div>'
  const metadata = r => [r.date, r.category, r.kind !== r.category && r.kind]
    .filter(Boolean).map(esc).join(' &nbsp;·&nbsp; ')
  const description = r => (r.original ? '<p class="original">' + esc(r.original) + '</p>' : '') +
    '<p>' + esc(r.detail) + '</p>' + (r.note ? '<p class="annotation">' + esc(r.note) + '</p>' : '') +
    references(r.sourceKeys)

  function row(r) {
    return '<article class="record"><a class="entry" href="#' + r.id + '">' +
      '<span class="stamp">' + esc(r.date) + '</span><span class="field">' +
      esc(r.kind === r.category || r.category === '연구' ? r.kind : r.category + ' · ' + r.kind) +
      '</span><strong>' + esc(r.title) + '</strong>' + icon('ext') + '</a>' +
      (expanded ? '<div class="rec-body">' + description(r) + '</div>' : '') + '</article>'
  }

  function render() {
    const selected = index.filter(({ r, text, from, to }) =>
      (category === '전체' || category === r.category || category === r.kind) &&
      (!year.value || (year.value >= from && year.value <= to)) && matches(text, q.value))
    if (sort.value === 'desc') selected.reverse()
    for (const button of categoryButtons.children) {
      button.setAttribute('aria-pressed', String(button.textContent === category))
    }
    $('#count').textContent = category + ' ' + selected.length + '건'
    expand.setAttribute('aria-expanded', String(expanded))
    expand.textContent = expanded ? '전체 접기' : '전체 펼치기'
    expand.disabled = !selected.length
    const noResults = year.value === '2002' && !q.value && category === '전체'
      ? '현재 확인한 자료에는 2002년에 해당하는 기록이 없습니다.'
      : '조건에 맞는 기록이 없습니다. 검색어나 분야를 바꿔 보세요.'
    $('#results').innerHTML = selected.length ? selected.map(item => row(item.r)).join('') :
      '<div class="empty"><p>' + noResults + '</p><button class="line" data-clear>검색 조건 초기화</button></div>'
  }

  function reset(c = '전체') {
    category = c
    expanded = false
    q.value = year.value = ''
    sort.value = 'asc'
    render()
  }
  q.addEventListener('input', render)
  year.addEventListener('change', render)
  sort.addEventListener('change', render)
  $('#reset').onclick = () => reset()
  categoryButtons.onclick = e => {
    if (e.target.tagName !== 'BUTTON') return
    category = e.target.textContent
    render()
  }
  expand.onclick = () => {
    expanded = !expanded
    render()
  }
  expand.setAttribute('aria-controls', 'results')
  render()

  // The bibliography and chronology share one set of records, with independent filters.
  function initLibrary() {
    const papers = index.filter(({r}) => r.category === '연구')
    const figures = assets.filter(m => m.type === 'figure')
    const figureNumber = m => m.figure || m.credit.match(/Fig\. (\d+)/)?.[1] || m.id
    const input = $('#paperQ'), years = $('#paperYear'), order = $('#paperOrder')
    const kinds = $('#paperKinds'), list = $('#paperList')
    const group = r => ['학술지 논문', '학술대회'].includes(r.kind) ? r.kind : '기타 연구'
    let selected = '전체'

    $('#plateCount').textContent = '도판 ' + figures.length + '점'
    $('#paperFigures').innerHTML = figures.map(m =>
      '<figure><a href="#' + m.id + '" aria-label="' + esc(m.title) + ' 확대 및 출처">' +
      '<img loading="lazy" width="' + m.width + '" height="' + m.height + '" src="' + m.file + '" alt="' + esc(m.title) + '">' +
      '<strong>' + esc(m.title) + '</strong></a><figcaption>' +
      out(m.referenceUrl || m.doi, m.date.slice(0,4) + ' · Fig. ' + figureNumber(m)) + ' &nbsp; ' +
      out(m.licenseUrl, m.usage) + '</figcaption></figure>').join('')

    for (const y of [...new Set(papers.map(p => p.from))].sort().reverse()) {
      years.add(new Option(y + '년', y))
    }
    const groups = ['전체','학술지 논문','학술대회','기타 연구']
    kinds.innerHTML = groups.map(label => {
      const size = papers.filter(({r}) => label === '전체' || group(r) === label).length
      return '<button type="button" data-kind="' + label + '">' + label + '<span>' + size + '</span></button>'
    }).join('')

    function paperRow({r}) {
      const source = r.sourceKeys[0]
      const images = figures.filter(m => m.recordIds.includes(r.id))
      return '<article class="paper-entry"><a href="#' + r.id + '" class="paper-info">' +
        '<span class="paper-date">' + esc(r.date) + '</span><span class="paper-kind">' + esc(r.kind) + '</span>' +
        '<span class="paper-title"><strong>' + esc(r.title) + '</strong>' +
        (r.original ? '<small>' + esc(r.original) + '</small>' : '') + '</span>' + icon('plus') + '</a>' +
        '<div class="paper-ref">' + link(source) +
        images.map(m => '<a href="#' + m.id + '" aria-label="' + esc(m.title) + '">그림 ' + figureNumber(m) + '</a>').join('') +
        '</div></article>'
    }

    function show() {
      const visible = papers.filter(({r, from, text}) =>
        (selected === '전체' || group(r) === selected) &&
        (!years.value || from === years.value) && matches(text, input.value))
      if (order.value === 'desc') visible.reverse()
      for (const button of kinds.children) {
        button.setAttribute('aria-pressed', String(button.dataset.kind === selected))
      }
      $('#paperCount').textContent = visible.length + '건'
      list.innerHTML = visible.length ? visible.map(paperRow).join('') :
        '<p class="library-empty">조건에 맞는 연구가 없습니다. <button class="line" type="button">검색 조건 초기화</button></p>'
      const clear = list.querySelector('button')
      if (clear) clear.onclick = () => { clearFilters(); input.focus({preventScroll:true}) }
    }
    function clearFilters() {
      selected = '전체'
      input.value = years.value = ''
      order.value = 'desc'
      show()
    }
    kinds.onclick = e => {
      const button = e.target.closest('button')
      if (!button) return
      selected = button.dataset.kind
      show()
    }
    input.oninput = years.onchange = order.onchange = show
    $('#paperReset').onclick = clearFilters
    show()
  }
  initLibrary()

  // Group repeated source names by the records they support. Search also covers raw URLs.
  function showSources() {
    $('#modalTitle').textContent = '출처 색인'
    modal.innerHTML = '<div class="source-filter"><input type="search" id="sourceQuery" ' +
      'aria-label="출처 검색" placeholder="출처명, 기록 제목, 웹 주소 검색"><span id="sourceCount" role="status"></span></div>' +
      '<div id="sourceList"></div>'
    const items = Object.entries(sources).map(([key, [name, url]]) => {
      const related = entries.filter(r => r.sourceKeys.includes(key))
      const titles = related.map(r => r.date + ' ' + r.title).join(' / ')
      const domain = new URL(url).hostname.replace(/^www\./, '')
      return { name, text: normalize([key, name, url, titles, ...related.map(r => r.id)].join(' ')),
        html: '<div class="source-row">' + link(key) + '<small>' + esc(domain) + '</small>' +
          (titles ? '<p>' + esc(titles) + '</p>' : '') + '</div>' }
    }).sort((a, b) => a.name.localeCompare(b.name, 'ko'))
    const input = $('#sourceQuery')
    input.oninput = () => {
      const filtered = items.filter(item => matches(item.text, input.value))
      $('#sourceCount').textContent = filtered.length + '건'
      $('#sourceList').innerHTML = filtered.map(i => i.html).join('') || '<p>일치하는 출처가 없습니다.</p>'
    }
    input.oninput()
  }

  function showRecord(r) {
    $('#modalTitle').textContent = '연보 기록  /  ' + r.id
    const related = assets.filter(m => m.recordIds.includes(r.id))
    const links = Object.values(photos).filter(m=>m.recordIds.includes(r.id)).map(m=>window.FIELD.anchor(m,esc(m.title)+icon(m.file?'plus':'ext'))).join('') + related.map(m => {
      if (m.type === 'video') return play(m, m.id === 'V03' ? 682 : 0)
      if (m.type === 'figure') return '<a href="#' + m.id + '">' + esc(m.title) + icon('plus') + '</a>'
      return ''
    }).join('')
    modal.innerHTML = '<div class="record-view"><div class="stamp">' + metadata(r) + '</div><h2>' +
      esc(r.title) + '</h2><div class="rec-body">' + description(r) + '</div>' +
      (links ? '<div class="references related">' + links + '</div>' : '') + '</div>'
  }

  function showFigure(m) {
    const photo=!!photos[m.id]
    $('#modalTitle').textContent = m.id + '  /  ' + m.title
    modal.innerHTML = '<div class="zoom-bar"><button data-minus aria-label="축소">−</button>' +
      '<output aria-live="polite"></output><button data-plus aria-label="확대">+</button>' +
      '<button data-fit>화면 맞춤</button><button data-original>원본 크기</button></div><div id="viewer" tabindex="0" role="region" aria-label="자료 보기">' +
      '<img src="' + m.file + '" alt="' + esc(m.title) + '" width="' + m.width + '" height="' + m.height + '"></div>' +
      '<div class="figure-note">' + (photo?window.FIELD.note(m):figureInfo(m)) + '</div>'
    const viewer = $('#viewer'), img = $('#viewer img')
    let zoom = 1, natural = false
    const fitWidth=()=>Math.min(photo?m.width:Infinity, viewer.clientWidth, viewer.clientHeight * m.width / m.height)
    $('#viewer').classList.toggle('photo-view',photo)
    function scale(n) {
      const x = (viewer.scrollLeft + viewer.clientWidth / 2) / zoom
      const y = (viewer.scrollTop + viewer.clientHeight / 2) / zoom
      natural = n==='original'
      zoom = natural?m.width/fitWidth():n
      img.style.width = (natural?m.width:fitWidth()*zoom) + 'px'
      viewer.scrollLeft = x * zoom - viewer.clientWidth / 2
      viewer.scrollTop = y * zoom - viewer.clientHeight / 2
      $('.zoom-bar output').textContent = Math.round(zoom * 100) + '%'
      $('[data-minus]').disabled = zoom === 1
      $('[data-plus]').disabled = zoom >= 4
    }
    $('[data-plus]').onclick = () => scale(Math.min(4, zoom + .5))
    $('[data-minus]').onclick = () => scale(Math.max(1, zoom - .5))
    $('[data-fit]').onclick = () => scale(1)
    $('[data-original]').onclick = () => scale('original')
    const resize = new ResizeObserver(() => scale(natural?'original':zoom))
    resize.observe(viewer)
    return () => resize.disconnect()
  }

  function isOverlay(id) {
    return id==='reactorSource' || records.has(id) || id === 'sources' || (media[id]?.type === 'figure' || !!photos[id]?.file)
  }
  let release, returnFocus, returnScroll, sourceHash
  function openOverlay(id) {
    release?.()
    release = null
    if (!dialog.open) {
      returnFocus = document.activeElement
      returnScroll = window.scrollY
      dialog.showModal()
    }
    dialog.classList.toggle('figure-dialog', (media[id]?.type === 'figure' || !!photos[id]?.file))
    if(id==='reactorSource'){
      $('#modalTitle').textContent='실험 장치 개념도 출처'
      modal.innerHTML='<div class="record-view"><h2>커피박 수열탄화 반응기</h2><p>Hyeok-Jin Kim과 Sea-Cheon Oh의 2021년 논문 「Hydrothermal Carbonization of Spent Coffee Grounds」 그림 2를 바탕으로 교반기와 가열부, 센서 위치를 단순화해 다시 그렸다. 실제 장치의 치수와 비례를 표시한 설계도는 아니다.</p><div class="references"><a href="#F04">원도판 보기 '+icon('plus')+'</a>'+link('coffee','Applied Sciences 11, 6542')+'<a target="_blank" rel="noopener noreferrer" href="https://doi.org/10.3390/app11146542">DOI</a><a target="_blank" rel="noopener noreferrer" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></div></div>'
    } else if (id === 'sources') showSources()
    else if (records.has(id)) showRecord(records.get(id))
    else release = showFigure(photos[id] || media[id])
    modal.scrollTop = dialog.scrollTop = 0
    dismiss.focus({ preventScroll: true })
  }
  function closeOverlay() {
    release?.()
    release = null
    dialog.close()
    modal.replaceChildren()
    returnFocus?.focus({ preventScroll: true })
    window.scrollTo({ top: returnScroll, behavior: 'instant' })
  }
  function requestClose() {
    if (history.state?.overlay) {
      history.back()
    } else {
      // Direct links have no in-page history entry to return to.
      const id = location.hash.slice(1)
      const place = {reactorSource:'research',K05:'start',P07:'home',K06:'voice',K07:'voice',K08:'voice',K01:'recording'}
      const target = '#' + (place[id] || (photos[id] ? 'photos' : dialog.classList.contains('figure-dialog') ? 'research' : 'archive'))
      reveal(target.slice(1))
      history.replaceState(null, '', target)
      closeOverlay()
      $(target).scrollIntoView()
    }
  }
  dismiss.onclick = requestClose
  dialog.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || e.isComposing || e.repeat) return
    e.preventDefault()
    requestClose()
  })
  dialog.oncancel = e => {
    e.preventDefault()
    requestClose()
  }
  dialog.onclick = e => {
    if (e.target !== dialog) return
    const rect = dialog.getBoundingClientRect()
    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) requestClose()
  }

  $('#endIndex').onclick=()=>{
    $('#archive').hidden=true
    history.replaceState(null,'','#readIndex')
    $('#readIndex').focus({preventScroll:true})
    $('#readIndex').scrollIntoView({block:'center'})
  }
  function reveal(id) {
    if (id==='archive') $('#archive').hidden=false
    const el=document.getElementById(id)
    if(el?.matches('details'))el.open=true
    if(id==='recording') $('#talks-book').open=true
  }
  function route() {
    const id = location.hash.slice(1)
    if (isOverlay(id)) openOverlay(id)
    else {
      if (dialog.open) {
        closeOverlay()
        if (location.hash === sourceHash) return
      }
      reveal(id)
    }
  }
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const control = event.target.closest('a[href^="#"], [data-search], [data-sources], [data-clear]')
    if (!control) return
    const id = control.hasAttribute('data-sources') ? 'sources' : control.hash?.slice(1)
    reveal(id)
    if (isOverlay(id)) {
      event.preventDefault()
      if (!dialog.open) sourceHash = location.hash
      history.pushState({ overlay: true }, '', '#' + id)
      openOverlay(id)
    } else if (id === 'archive') {
      if (!control.classList.contains('return')) reset()
    } else if (control.hasAttribute('data-search') || control.hasAttribute('data-clear')) {
      reset()
      reveal('archive')
      if (location.hash !== '#archive') location.hash = 'archive'
      $('#archive').scrollIntoView()
      q.focus({ preventScroll: true })
    }
  })
  window.addEventListener('hashchange', route)
  route()

  // Independent print layout keeps the full chronology intact when the screen is filtered.
  const printArea = $('div#print')
  const profileRows = [
    ['1997', '한양대학교 화학공학과 공학박사'],
    ['1998', '현대엔지니어링 공정부 과장'],
    ['기타 경력', '한일합섬 기술연구소 대리 · 한양대 산업과학연구소 선임연구원 (기간 미상)'],
    ['2000', '국립천안공업대학 합류'],
    ['2005.03.01', '천안공업대학과 공주대학교 통합'],
    ['2007.10.16', '공주대학교, 마르퀴스 후즈후 과학기술편 2008–2009년판 등재 예정 발표'],
    ['2013.06', '폐기물연료 혼소 열병합발전 인력양성사업 총괄책임자'],
    ['2013.12.09', '한국공업화학회 학회발전상'],
    ['2014 춘계', '한국공업화학회 공로상'],
    ['2014.05', '『폐기물에너지』 단독 저술'],
    ['2014.08', '하이브리드형 폐기물 합성가스 분리방법 특허 공동 발명 · KR101434246B1'],
    ['2017.01.02', '공주대학교 2016년도 연구개발사업 우수 연구자 장려상'],
    ['2021–2022', '한국열환경공학회 제11대 회장'],
    ['2024', '『신재생에너지공학』 집필위원'],
    ['2025 1학기', '국립공주대학교 환경공학개론 · 고형폐기물처리 담당'],
    ['2026.03.18', '국회 바이오플라스틱 토론회 좌장'],
    ['2026.07.03', '왕겨 열분해 실험 논문 교신저자 · Applied Sciences 16, 6683']
  ]
  function preparePrint(profile) {
    const heading = profile ? '주요 약력' : '전체 연보'
    printArea.innerHTML = '<header><h1>오세천 &nbsp; ' + heading + '</h1><p>吳世千 &nbsp; / &nbsp; Sea Cheon Oh, Ph.D.</p>' +
      '<p>국립공주대학교 환경공학과 교수 &nbsp; · &nbsp; 폐기물에너지와 자원재활용 &nbsp; · &nbsp; ohsec@kongju.ac.kr</p>' +
      '<small>연구와 삶 &nbsp; / &nbsp; 자료 기준 ' + esc(asOf) +
      (profile ? '' : ' &nbsp; / &nbsp; 학술·교육·공공 활동 111건') + '</small></header>' +
      (profile ? '<dl>' + profileRows.map(([d, t]) => '<dt>' + esc(d) + '</dt><dd>' + esc(t) + '</dd>').join('') +
        '</dl>' + references(['evrProfile', 'grant16', 'grad', 'bio', 'hd', 'kh', 'bio26', 'data']) :
        entries.map(r => '<article><small>' + r.id + ' &nbsp; / &nbsp; ' + metadata(r) +
          '</small><h2>' + esc(r.title) + '</h2>' + description(r) + '</article>').join(''))
  }
  let printProfile = false
  for (const button of $$('[data-print]')) {
    button.onclick = () => {
      printProfile = button.dataset.print === 'profile'
      preparePrint(printProfile)
      window.print()
    }
  }
  window.addEventListener('beforeprint', () => preparePrint(printProfile))
  window.addEventListener('afterprint', () => {
    printProfile = false
    printArea.replaceChildren()
  })
})()
