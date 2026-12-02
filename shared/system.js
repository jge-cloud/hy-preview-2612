/* 한양소재 2차 수정 공통 움직임: 블록이 화면에 들어올 때 떠오르기, 숫자 띠 카운트업.
   내용은 처음부터 보이며(JS 실패 시에도), 움직임 줄이기 설정이면 아무것도 하지 않는다. */
(function () {
  var d = document, root = d.documentElement;
  if (root.classList.contains('reduced') || !('IntersectionObserver' in window)) return;
  var SEL = '.facts>div,.card,.milestone,.stages>li,.steps3>li,.flow>li,.org-divs>li,.region,.eq,.use,.cmp,.cert,.principles>li,.cycle>li,.split,.side-block,.mat-col,.mat-core,.place>*,.resource,.lead-row,.goal';
  var els = [].slice.call(d.querySelectorAll(SEL));
  // 같은 부모 안에서는 순서대로 조금씩 늦게
  els.forEach(function (el) {
    var sibs = [].slice.call(el.parentNode.children).filter(function (x) { return els.indexOf(x) > -1; });
    el.style.setProperty('--d', Math.min(sibs.indexOf(el), 6));
    el.classList.add('rv');
  });
  var io = new IntersectionObserver(function (ents) {
    ents.forEach(function (en) {
      if (!en.isIntersecting) return;
      en.target.classList.add('is-in'); io.unobserve(en.target);
      var b = en.target.querySelector && en.target.querySelector('b.num');
      if (b && en.target.matches('.facts>div')) countUp(b);
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  els.forEach(function (el) { io.observe(el); });

  function countUp(b) {
    var node = b.firstChild; if (!node || node.nodeType !== 3) return;
    var txt = node.nodeValue.trim();
    if (!/^\d{1,3}(,\d{3})*$/.test(txt) || /^(19|20)\d\d$/.test(txt)) return; // 연도·범위는 그대로
    var end = +txt.replace(/,/g, ''), t0 = null, dur = 900;
    b.style.minWidth = b.offsetWidth + 'px';
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      node.nodeValue = Math.round(end * e).toLocaleString('en-US');
      if (p < 1) requestAnimationFrame(step); else node.nodeValue = txt;
    }
    requestAnimationFrame(step);
  }
})();

/* ══ 4차: 인터랙션 8선 (정보는 JS 없이도 모두 보임) ══════════════════ */
(function () {
  var d = document, reduce = d.documentElement.classList.contains('reduced') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  var raf = window.requestAnimationFrame || function (f) { return setTimeout(f, 16); };

  /* 1 NPS 단면 분해 */
  var slabs = [].map.call(d.querySelectorAll('.nps-svg'), function (svg) { var f = svg.closest('figure') || svg.parentNode; f.setAttribute('data-slab', ''); return f; });
  if (slabs.length && !reduce) {
    var tick = false;
    var upd = function () { tick = false; var vh = innerHeight; slabs.forEach(function (f) { var b = f.getBoundingClientRect(); var start = vh * 0.9, end = vh * 0.42 - b.height / 2; var p = (start - b.top) / (start - end); f.style.setProperty('--p', Math.max(0, Math.min(1, p)).toFixed(3)); }); };
    addEventListener('scroll', function () { if (!tick) { tick = true; raf(upd); } }, { passive: true }); addEventListener('resize', upd); upd();
  }

  /* 2 공정 단계 선택 */
  [].forEach.call([], function (ol, n) {
    var lis = [].slice.call(ol.children); if (lis.length < 2) return;
    var nav = d.createElement('div'); nav.className = 'stepper-nav'; nav.setAttribute('role', 'tablist'); nav.setAttribute('aria-label', '공정 단계');
    nav.style.setProperty('--n', lis.length); nav.innerHTML = '<span class="bar" aria-hidden="true"></span>';
    var btns = lis.map(function (li, i) {
      var h = li.querySelector('h3'), b = d.createElement('button');
      b.type = 'button'; b.setAttribute('role', 'tab'); b.id = 'stp' + n + '-' + i; li.id = 'stpp' + n + '-' + i;
      b.setAttribute('aria-controls', li.id); li.setAttribute('role', 'tabpanel'); li.setAttribute('aria-labelledby', b.id);
      b.innerHTML = '<span class="dot">0' + (i + 1) + '</span><span class="nm">' + (h ? h.textContent : '') + '</span>';
      b.addEventListener('click', function () { go(i); }); nav.appendChild(b); return b;
    });
    nav.addEventListener('keydown', function (e) {
      var cur = btns.findIndex(function (b) { return b.getAttribute('aria-selected') === 'true'; });
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); var k = Math.max(0, Math.min(lis.length - 1, cur + (e.key === 'ArrowRight' ? 1 : -1))); go(k); btns[k].focus(); }
    });
    function go(i) {
      btns.forEach(function (b, k) { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; b.classList.toggle('done', k < i); });
      lis.forEach(function (li, k) { li.hidden = k !== i; });
      nav.style.setProperty('--s', i / (lis.length - 1));
    }
    ol.parentNode.insertBefore(nav, ol); ol.classList.add('is-stepper'); go(0);
  });

  /* 3 연혁 진행선 */
  [].forEach.call(d.querySelectorAll('.history'), function (h) {
    var ms = h.querySelectorAll('.milestone'); if (!ms.length) return;
    h.classList.add('has-rail');
    var rail = d.createElement('span'), fill = d.createElement('span');
    rail.className = 'hist-rail'; fill.className = 'hist-fill'; rail.setAttribute('aria-hidden', 'true'); fill.setAttribute('aria-hidden', 'true');
    h.appendChild(rail); h.appendChild(fill);
    var tick = false;
    function upd() {
      tick = false; var line = innerHeight * 0.55, top = h.getBoundingClientRect().top, last = 0;
      [].forEach.call(ms, function (m) { var b = m.getBoundingClientRect(); var on = reduce || b.top + 20 <= line; m.classList.toggle('on', on); if (on) last = b.top - top + 30; });
      if (innerHeight + scrollY >= d.documentElement.scrollHeight - 4) { [].forEach.call(ms, function (m) { m.classList.add('on'); }); last = ms[ms.length - 1].getBoundingClientRect().top - top + 30; }
      fill.style.setProperty('--h', Math.max(0, last) + 'px');
    }
    addEventListener('scroll', function () { if (!tick) { tick = true; raf(upd); } }, { passive: true }); addEventListener('resize', upd); upd();
  });

  /* 4 제품 패널 펼치기 */
  [].forEach.call(d.querySelectorAll('.acc'), function (acc) {
    acc.addEventListener('click', function (e) {
      var b = e.target.closest('.acc-h'); if (!b) return;
      var open = b.getAttribute('aria-expanded') !== 'true';
      b.setAttribute('aria-expanded', open); d.getElementById(b.getAttribute('aria-controls')).classList.toggle('open', open);
    });
  });

  /* 5 핵심 문장 강조 */
  var ems = d.querySelectorAll('.statement em');
  if (ems.length && !reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } }); }, { threshold: 0.9 });
    [].forEach.call(ems, function (em) { io.observe(em); });
  }

  /* 6 카드 표면 빛 (마우스만) */
  if (matchMedia('(hover: hover) and (pointer: fine)').matches && !reduce) {
    [].forEach.call(d.querySelectorAll('.card,.cert'), function (c) {
      c.addEventListener('pointermove', function (e) { var b = c.getBoundingClientRect(); c.style.setProperty('--gx', (e.clientX - b.left) + 'px'); c.style.setProperty('--gy', (e.clientY - b.top) + 'px'); c.style.setProperty('--go', 1); });
      c.addEventListener('pointerleave', function () { c.style.setProperty('--go', 0); });
    });
  }

  /* 7 흐르는 목록 */
  if (!reduce) [].forEach.call(d.querySelectorAll('[data-marquee]'), function (m) {
    var ul = m.querySelector('.chips2'); if (!ul) return;
    [].slice.call(ul.children).forEach(function (li) { var c = li.cloneNode(true); c.setAttribute('aria-hidden', 'true'); ul.appendChild(c); });
    m.classList.add('is-on'); m.tabIndex = 0;
    var btn = d.createElement('button'); btn.type = 'button'; btn.className = 'mq-btn'; btn.textContent = '흐름 멈추기'; btn.setAttribute('aria-pressed', 'false');
    btn.addEventListener('click', function () { var p = btn.getAttribute('aria-pressed') !== 'true'; btn.setAttribute('aria-pressed', p); btn.textContent = p ? '다시 흐르기' : '흐름 멈추기'; m.classList.toggle('paused', p); });
    m.parentNode.insertBefore(btn, m.nextSibling);
  });

  /* 8 탭 끝 흐림 */
  [].forEach.call(d.querySelectorAll('.tabs-in'), function (t) {
    function upd() { var max = t.scrollWidth - t.clientWidth; t.style.setProperty('--fl', max > 2 ? Math.min(1, t.scrollLeft / 40) : 0); t.style.setProperty('--fr', max > 2 ? Math.min(1, (max - t.scrollLeft) / 40) : 0); }
    t.addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
    var cur = t.querySelector('[aria-current="page"]'); if (cur && t.scrollWidth > t.clientWidth) t.scrollLeft = Math.max(0, cur.offsetLeft - t.clientWidth / 2 + cur.offsetWidth / 2);
    upd();
  });
})();

/* 11차: 메인 장(章) 표시 — 첫 화면을 지나면 나타나고, 지금 보는 장을 표시 */
(function () {
  var nav = document.querySelector('.chapters'); if (!nav) return;
  var links = [].slice.call(nav.querySelectorAll('a')), hero = document.querySelector('.hero');
  var secs = links.map(function (a) { return document.querySelector(a.getAttribute('href')); });
  var tick = false;
  function upd() {
    tick = false;
    var heroBottom = hero ? hero.getBoundingClientRect().bottom : 0, foot = document.querySelector('.site-footer').getBoundingClientRect().top;
    nav.classList.toggle('show', heroBottom < innerHeight * 0.3 && foot > innerHeight * 0.6);
    var cur = -1;
    secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < innerHeight * 0.5) cur = i; });
    links.forEach(function (a, i) { if (i === cur) a.setAttribute('aria-current', 'step'); else a.removeAttribute('aria-current'); });
  }
  addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
  addEventListener('resize', upd); upd();
})();

/* 18차: 머리 큰 영문 글자, 기업정보 탭 회사/사업 묶음 */
(function () {
  var d = document;
  // 하위 페이지 머리: 영문 섹션 이름을 큰 외곽선 글자로
  var hero = d.querySelector('.page-hero'), eb = hero && hero.querySelector('.ph-eyebrow');
  if (hero && eb) {
    var m = d.createElement('span'); m.className = 'ph-mark'; m.setAttribute('aria-hidden', 'true');
    m.textContent = eb.textContent.replace(/[.]$/, '').replace(/ INFO$/, '').replace(/ CENTER$/, '');
    m.textContent = m.textContent.replace(/ INFO$/i, ''); m.style.setProperty('--len', m.textContent.length); hero.appendChild(m);
  }
  // 기업정보 탭: 회사 / 사업 두 묶음으로 (수출현황을 사업 쪽으로, 사이에 구분선)
  var tabs = d.querySelector('.tabs-in');
  if (tabs && !tabs.querySelector('.tgrp') && tabs.querySelector('a[href="sub01_2.html"]') && tabs.querySelector('a[href="sub01_1.html"]')) {
    var biz = tabs.querySelector('a[href="sub01_2.html"]'), exp = tabs.querySelector('a[href="sub01_2_3.html"]');
    var sep = d.createElement('span'); sep.className = 'tab-sep'; sep.setAttribute('aria-hidden', 'true');
    tabs.insertBefore(sep, biz);
    var fin = tabs.querySelector('a[href="sub01_4.html"]');
    /* 20차: 과장님 옛 사이트 묶음대로 수출현황은 회사소개 쪽에 둠 */
  }
})();

/* 21차: 휴대폰 전체 메뉴 접기/펼치기 */
(function () {
  var d = document, dlg = d.getElementById('mmenu'); if (!dlg) return;
  [].forEach.call(dlg.querySelectorAll('.groups > section'), function (sec, i) {
    var h = sec.querySelector('h2'); if (!h) return; var links = sec.querySelectorAll('a'); if (links.length === 1) { links[0].className = 'mm-one'; links[0].textContent = h.textContent; h.remove(); return; } if (links.length < 2) return;
    var b = d.createElement('button'); b.type = 'button'; b.className = 'mm-tg'; b.textContent = h.textContent;
    var box = d.createElement('div'); box.className = 'mm-list'; box.id = 'mm-' + i;
    [].slice.call(sec.querySelectorAll('a')).forEach(function (a) { box.appendChild(a); });
    var here = box.querySelector('[aria-current="page"]') || [].filter.call(box.querySelectorAll('a'), function (a) { return a.getAttribute('href') && location.pathname.split('/').pop() === a.getAttribute('href').split('/').pop(); })[0];
    b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', box.id); box.hidden = true;
    b.addEventListener('click', function () { var op = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', op); box.hidden = !op; });
    h.replaceWith(b); sec.appendChild(box);
  });
})();
