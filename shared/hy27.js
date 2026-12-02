/* 2026-11-27 27차: 탭 넘김 표시 · 휴대폰 언어 버튼 · 표 가로 이동 표시 · ESG 크게 보기/글로 읽기.
   내용은 JS 없이도 모두 보이고, 여기서는 표시와 조작만 덧붙인다. */
(function () {
  var d = document, root = d.documentElement;
  var L = (root.getAttribute('lang') || 'ko').slice(0, 2);
  var TX = {
    ko: { prev: '이전 메뉴 보기', next: '다음 메뉴 더 보기', lang: '언어', langNow: '한국어', langBtn: '언어 선택 (현재 한국어)', scrollDone: '표 끝까지 보았습니다', zoom: '크게 보기', text: '글로 읽기', textClose: '글 접기', close: '닫기 ×', zoomHint: '손가락으로 밀거나 확대해서 보세요' },
    en: { prev: 'Previous menu items', next: 'More menu items', lang: 'Language', langNow: 'English', langBtn: 'Choose language (current: English)', scrollDone: 'End of table', zoom: 'Enlarge', text: 'Read as text', textClose: 'Hide text', close: 'Close ×', zoomHint: 'Drag or pinch to zoom' },
    zh: { prev: '查看前面的菜单', next: '查看更多菜单', lang: '语言', langNow: '简体中文', langBtn: '选择语言（当前：简体中文）', scrollDone: '已到表格末尾', zoom: '放大查看', text: '以文字阅读', textClose: '收起文字', close: '关闭 ×', zoomHint: '可拖动或双指放大' }
  }[L] || {};

  /* 1 탭: 넘칠 때 양쪽 화살표 버튼, 현재 탭 가운데 */
  [].forEach.call(d.querySelectorAll('.tabs-in'), function (t) {
    var w = t.parentNode;
    var mk = function (cls, label, ch, dir) {
      var b = d.createElement('button'); b.type = 'button'; b.className = 'tabs-more ' + cls; b.setAttribute('aria-label', label);
      b.innerHTML = '<span aria-hidden="true">' + ch + '</span>'; b.tabIndex = -1;
      b.addEventListener('click', function () { t.scrollBy({ left: dir * t.clientWidth * 0.6, behavior: 'smooth' }); });
      w.appendChild(b); return b;
    };
    var l = mk('l', TX.prev, '‹', -1), r = mk('r', TX.next, '›', 1);
    var upd = function () { var max = t.scrollWidth - t.clientWidth; l.classList.toggle('on', t.scrollLeft > 4); r.classList.toggle('on', max - t.scrollLeft > 4); };
    t.addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd);
    var cur = t.querySelector('[aria-current="page"]');
    if (cur && t.scrollWidth > t.clientWidth) {
      var g = cur; while (g.previousElementSibling && !g.classList.contains('tab-g')) g = g.previousElementSibling;
      // 현재 탭이 속한 묶음 이름부터 보이게, 안 되면 현재 탭을 가운데
      var target = g.offsetLeft - 8;
      if (cur.offsetLeft + cur.offsetWidth - target > t.clientWidth - 44) target = cur.offsetLeft - (t.clientWidth - cur.offsetWidth) / 2;
      t.scrollLeft = Math.max(0, target);
    }
    upd(); setTimeout(upd, 300);
  });

  /* 2 언어: 메뉴를 연 첫 줄 + 휴대폰 머리 버튼 */
  var util = d.querySelector('.site-header .util'), dlg = d.getElementById('mmenu'), mbtn = d.querySelector('.site-header .menu-btn');
  if (util && dlg) {
    var row = d.createElement('nav'); row.className = 'mm-lang'; row.setAttribute('aria-label', TX.lang);
    row.innerHTML = '<p>' + ['언어', 'Language', '语言'].join(' · ') + '</p>';
    [].forEach.call(util.querySelectorAll('a'), function (a) { row.appendChild(a.cloneNode(true)); });
    var top = dlg.querySelector('.top'); top.parentNode.insertBefore(row, top.nextSibling);
    if (mbtn) {
      var hb = d.createElement('button'); hb.type = 'button'; hb.className = 'hlang'; hb.setAttribute('aria-label', TX.langBtn);
      hb.setAttribute('aria-haspopup', 'dialog'); hb.setAttribute('aria-controls', 'mmenu');
      hb.textContent = { ko: 'KR', en: 'EN', zh: 'CN' }[L];
      hb.addEventListener('click', function () { mbtn.click(); setTimeout(function () { var c = row.querySelector('[aria-current]') || row.querySelector('a'); if (c) c.focus(); }, 60); });
      mbtn.parentNode.insertBefore(hb, mbtn);
    }
  }

  /* 3 표: 가로로 넘칠 때 표시, 끝까지 보면 흐림 끄기 */
  [].forEach.call(d.querySelectorAll('.table-scroll'), function (s) {
    var wrap = d.createElement('div'); wrap.className = 'ts-wrap'; s.parentNode.insertBefore(wrap, s); wrap.appendChild(s);
    var hint = wrap.previousElementSibling && wrap.previousElementSibling.classList.contains('ts-hint') ? wrap.previousElementSibling : null;
    var upd = function () {
      var over = s.scrollWidth - s.clientWidth > 4, end = s.scrollWidth - s.clientWidth - s.scrollLeft < 4;
      wrap.classList.toggle('at-end', !over || end);
      if (hint) { hint.hidden = !over; hint.classList.toggle('done', over && end); }
    };
    s.addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
  });

  /* 4 ESG: 이미지 크게 보기 + 같은 내용 글로 읽기 */
  var fig = d.querySelector('.esg-figure'), cards = d.querySelector('.esg-cards');
  if (fig) {
    var img = fig.querySelector('img'), bar = d.createElement('div'); bar.className = 'esg-tools';
    var zb = d.createElement('button'); zb.type = 'button'; zb.textContent = '⤢ ' + TX.zoom; bar.appendChild(zb);
    if (cards) {
      if (!cards.id) cards.id = 'esg-text';
      var tb = d.createElement('button'); tb.type = 'button'; tb.textContent = TX.text; tb.setAttribute('aria-expanded', 'false'); tb.setAttribute('aria-controls', cards.id);
      tb.addEventListener('click', function () { var op = tb.getAttribute('aria-expanded') !== 'true'; tb.setAttribute('aria-expanded', op); cards.classList.toggle('is-open', op); tb.textContent = op ? TX.textClose : TX.text; });
      bar.appendChild(tb);
    }
    fig.parentNode.insertBefore(bar, fig.nextSibling);
    var zd = d.createElement('dialog'); zd.id = 'esg-zoom'; zd.setAttribute('aria-label', img.alt);
    zd.innerHTML = '<div class="z-top"><span>' + TX.zoomHint + '</span><button type="button">' + TX.close + '</button></div><div class="z-scroll" tabindex="0"><img alt=""></div>';
    zd.querySelector('img').src = img.currentSrc || img.src; zd.querySelector('img').alt = img.alt;
    d.body.appendChild(zd);
    var open = function () { if (zd.showModal) zd.showModal(); else window.open(img.src); };
    zb.addEventListener('click', open); img.addEventListener('click', open);
    zd.querySelector('.z-top button').addEventListener('click', function () { zd.close(); zb.focus(); });
  }
})();

/* ══ 28차: 고정 머리·탭 높이 측정(바로가기 위치) + 휴대폰 제품 적용 — 고른 칸 바로 아래에 사진 ══ */
(function () {
  var d = document, root = d.documentElement;
  var reduced = function () { return root.classList.contains('reduced') || matchMedia('(prefers-reduced-motion: reduce)').matches; };
  var stickTop = function () {
    var h = d.querySelector('.site-header'), t = d.querySelector('.tabs'), y = 0;
    if (h && getComputedStyle(h).position !== 'static') y = h.getBoundingClientRect().height;
    if (t && getComputedStyle(t).position === 'sticky') y += t.getBoundingClientRect().height;
    return Math.round(y);
  };
  var setStick = function () { root.style.setProperty('--stick-top', stickTop() + 'px'); };
  setStick(); addEventListener('resize', setStick); addEventListener('load', setStick);

  [].forEach.call(d.querySelectorAll('[data-pa]'), function (pa) {
    var list = pa.querySelector('.pa-list'), det = pa.querySelector('.pa-detail'), view = pa.querySelector('.pa-view'), fig = pa.querySelector('.pa-fig');
    if (!list || !det || !view || !fig) return;
    var btns = [].slice.call(list.querySelectorAll('button'));
    var narrow = matchMedia('(max-width:1080px)');
    // 그림 아래 '지금 고른 부품' 띠
    var cap = d.createElement('p'); cap.className = 'pa-cap'; cap.setAttribute('aria-hidden', 'true');
    var k0 = det.querySelector('.pa-k'); var lab = k0 ? k0.textContent : '';
    cap.innerHTML = '<span class="pa-cap-k"></span><b></b>';
    cap.firstChild.textContent = lab;
    fig.parentNode.insertBefore(cap, fig.nextSibling);
    var slot = d.createElement('li'); slot.className = 'pa-slot';
    var cur = null, userTap = false;
    var place = function () {
      var on = btns.filter(function (b) { return b.getAttribute('aria-pressed') === 'true'; })[0];
      cap.lastChild.textContent = on ? on.querySelector('.pa-nm').textContent : '';
      pa.classList.toggle('has-pick', !!on);
      if (!narrow.matches || !on) {
        if (det.parentNode !== view) view.appendChild(det);
        if (slot.parentNode) slot.parentNode.removeChild(slot);
        return;
      }
      var lis = [].slice.call(list.children).filter(function (x) { return x !== slot; });
      var i = lis.indexOf(on.closest('li')), cols = getComputedStyle(list).gridTemplateColumns.split(' ').length || 2;
      var end = Math.min(lis.length - 1, i - (i % cols) + cols - 1);
      slot.className = 'pa-slot col-' + (i % cols) + ' cols-' + cols;
      if (det.parentNode !== slot) slot.appendChild(det);
      lis[end].after(slot);
      if (cur !== on.dataset.k) {
        cur = on.dataset.k;
        det.classList.remove('flash'); void det.offsetWidth; det.classList.add('flash');
      }
    };
    var settle = function (b, instant) {
      // 고른 칸과 바로 아래 사진이 함께 보이도록: 문서 좌표로 목표 위치를 계산(부드러운 스크롤 중간값에 흔들리지 않게)
      var sticky = getComputedStyle(view).position === 'sticky';
      var figB = stickTop() + (sticky ? view.offsetHeight : 0);
      var pn = det.querySelector('.pa-panel:not([hidden])') || det;
      var bTop = b.getBoundingClientRect().top + scrollY, pBot = pn.getBoundingClientRect().bottom + scrollY;
      var y = Math.min(pBot - innerHeight + 12, bTop - figB - 8);
      var cur = scrollY, lo = sticky ? pa.getBoundingClientRect().top + scrollY - stickTop() : 0;
      if (!instant && y < cur) y = Math.max(y, Math.min(cur, bTop - figB - 8));  // 이미 보이면 위로 끌어올리지 않음
      if (instant) y = Math.max(y, lo);
      if (Math.abs(y - cur) > 2) scrollTo({ top: Math.max(0, y), behavior: instant || reduced() ? 'instant' : 'smooth' });
    };
    new MutationObserver(function () { place(); }).observe(list, { attributes: true, subtree: true, attributeFilter: ['aria-pressed'] });
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        if (!narrow.matches) return;
        setTimeout(function () { place(); settle(b); }, 30);
      });
    });
    (narrow.addEventListener ? narrow.addEventListener('change', place) : narrow.addListener(place));
    place();
    // 홈에서 고른 부품으로 들어온 경우(#part-…): 휴대폰에서는 고른 칸이 보이게
    if (/^#part-/.test(location.hash) && narrow.matches) {
      setTimeout(function () {
        place();
        var on = btns.filter(function (b) { return b.getAttribute('aria-pressed') === 'true'; })[0];
        if (!on) return;
        // 앞선 스크립트의 스크롤이 멈춘 뒤에 맞춘다
        var last = -1, still = 0, n = 0;
        var wait = function () {
          n++; if (scrollY === last) still++; else still = 0; last = scrollY;
          if (still >= 2 || n > 30) settle(on, true); else setTimeout(wait, 50);
        };
        wait();
      }, 120);
    }
  });
})();

/* ══ 대분류 제목 배경 사진: 기본은 HTML(apply_27.py hero_photo)에 들어 있음 = 아주 은은한 안(soft, 2026-11-27 가을님 선택).
   비교용 미리보기: 주소 뒤 ?hero=clear(조금 더 선명) / ?hero=off(사진 없음) ══ */
(function () {
  var m = location.search.match(/[?&]hero=(soft|clear|off)/), root = document.documentElement;
  if (!m || !root.hasAttribute('data-sec-photo')) return;
  if (m[1] === 'off') { root.removeAttribute('data-hero'); var p = document.querySelector('.ph-photo'); if (p) p.remove(); }
  else root.setAttribute('data-hero', m[1]);
})();
/* 32차-영상: 화면에 보일 때만 소리 없이 반복 재생, 움직임 줄이기 설정이면 멈춘 채로. 버튼으로 재생/일시정지 */
(function () {
  var boxes = document.querySelectorAll('.pv-box');
  if (!boxes.length) return;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  boxes.forEach(function (box) {
    var v = box.querySelector('video'), b = box.querySelector('.pv-btn');
    if (!v || !b) return;
    var userPaused = reduce;
    function sync() { var on = !v.paused; b.textContent = on ? b.dataset.pause : b.dataset.play; b.setAttribute('aria-pressed', on ? 'true' : 'false'); }
    function play() { var p = v.play(); if (p && p.catch) p.catch(function () { sync(); }); }
    v.addEventListener('play', sync); v.addEventListener('pause', sync);
    b.addEventListener('click', function () { if (v.paused) { userPaused = false; play(); } else { userPaused = true; v.pause(); } });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { if (!userPaused) play(); } else if (!v.paused) v.pause(); });
      }, { threshold: 0.35 }).observe(box);
    } else if (!userPaused) play();
    sync();
  });
})();
/* 38차: 세빈님 검토 반영 */
(function () {
  var d = document, root = d.documentElement, body = d.body;
  var reduced = function () { return root.classList.contains('reduced') || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); };
  var hasIO = 'IntersectionObserver' in window;

  /* 24 아코디언: 하나 열면 나머지는 닫힘 */
  [].forEach.call(d.querySelectorAll('.acc'), function (acc) {
    acc.addEventListener('click', function (e) {
      var b = e.target.closest('.acc-h'); if (!b) return;
      setTimeout(function () {
        if (b.getAttribute('aria-expanded') !== 'true') return;
        [].forEach.call(acc.querySelectorAll('.acc-h[aria-expanded="true"]'), function (o) {
          if (o === b) return;
          o.setAttribute('aria-expanded', 'false');
          var p = d.getElementById(o.getAttribute('aria-controls')); if (p) p.classList.remove('open');
        });
      }, 0);
    });
  });

  /* 7 홈 메뉴바: 내리면 흰 바탕 + 진한 로고 */
  if (body.classList.contains('h01')) {
    var logo = d.querySelector('.site-header .brand img');
    var solid = null;
    var upd = function () {
      var on = scrollY > 40;
      if (on === solid) return; solid = on;
      body.classList.toggle('hd-solid', on);
      if (logo) logo.src = logo.src.replace(on ? '-light.png' : '-dark.png', on ? '-dark.png' : '-light.png');
    };
    addEventListener('scroll', upd, { passive: true }); upd();
  }

  /* 2 펼침 메뉴: Esc로 닫기, 마우스·포커스가 나가면 다시 열 수 있게 */
  [].forEach.call(d.querySelectorAll('.site-header .gnb>li'), function (li) {
    if (!li.querySelector('.sub')) return;
    li.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      li.classList.add('sub-x');
      var top = li.querySelector('a'); if (top) top.focus();
    });
    li.addEventListener('mouseleave', function () { li.classList.remove('sub-x'); });
    li.addEventListener('focusout', function (e) { if (!li.contains(e.relatedTarget)) li.classList.remove('sub-x'); });
    li.addEventListener('mouseenter', function () { li.classList.remove('sub-x'); });
  });

  if (reduced() || !hasIO) return;

  /* 10 제목 단어별로 나타남 */
  var split = function (el) {
    var i = 0;
    (function walk(n) {
      [].slice.call(n.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          if (!c.textContent.trim()) return;
          var f = d.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(function (p) {
            if (!p) return;
            if (/^\s+$/.test(p)) { f.appendChild(d.createTextNode(p)); return; }
            var s = d.createElement('span'); s.className = 'tw'; s.style.setProperty('--i', i++); s.textContent = p; f.appendChild(s);
          });
          c.parentNode.replaceChild(f, c);
        } else if (c.nodeType === 1 && c.tagName !== 'BR' && !c.classList.contains('tw')) walk(c);
      });
    })(el);
    return i;
  };
  var heads = d.querySelectorAll('.c1 .page-hero h1, .c1 main .statement, .c1 main h2, .c1 .doc .sec-head h3');
  var tio = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('tr-in'); tio.unobserve(e.target); } });
  }, { threshold: 0.2, rootMargin: '0px 0px -6% 0px' });
  [].forEach.call(heads, function (h) {
    if (h.closest('.hero, dialog, .acc, .card, .sr-only, [hidden]') || h.classList.contains('tr')) return;
    var t = h.textContent.trim(); if (!t || t.length > 120) return;
    if (split(h) < 1) return;
    h.classList.add('tr'); tio.observe(h);
  });

  /* 16 일체성형: 화면에 들어오면 가운데 → 바깥 하나씩 */
  var rings = d.querySelectorAll('.ring');
  if (rings.length) {
    var rio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('pop'); rio.unobserve(e.target); } });
    }, { threshold: 0.35 });
    [].forEach.call(rings, function (r) { r.setAttribute('data-pop', ''); rio.observe(r); });
  }

  /* 17 제품 적용: 첫 부품 칸 한 번 반짝 */
  [].forEach.call(d.querySelectorAll('[data-pa]'), function (pa) {
    var b = pa.querySelector('.pa-list li:first-child button'); if (!b) return;
    var pio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        pio.disconnect(); b.classList.add('pa-nudge');
        b.addEventListener('animationend', function () { b.classList.remove('pa-nudge'); }, { once: false });
      });
    }, { threshold: 0.4 });
    pio.observe(b);
  });
})();
/* 39차: 오시는길 지도 창 */
(function () {
  var d = document, bt = d.querySelector('.map-open'), m = d.getElementById('map-modal');
  if (!bt || !m) return;
  var fr = m.querySelector('iframe'), x = m.querySelector('.mm-x'), last = null;
  var focusables = function () { return [].slice.call(m.querySelectorAll('button,iframe,[href]')); };
  var close = function () { m.hidden = true; d.documentElement.style.overflow = ''; if (last) last.focus(); };
  bt.addEventListener('click', function () {
    last = bt; if (!fr.src && fr.dataset.src) fr.src = fr.dataset.src;
    m.hidden = false; d.documentElement.style.overflow = 'hidden'; x.focus();
  });
  x.addEventListener('click', close);
  m.addEventListener('click', function (e) { if (e.target === m) close(); });
  d.addEventListener('keydown', function (e) {
    if (m.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    if (e.key === 'Tab') {
      var f = focusables(); if (!f.length) return;
      var a = f[0], z = f[f.length - 1];
      if (e.shiftKey && d.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && d.activeElement === z) { e.preventDefault(); a.focus(); }
    }
  });
})();
/* 41차: 첫 화면 영상 */
(function () {
  var v = document.querySelector('.hero-media .hero-video');
  if (!v || !v.play) return;
  var mq = window.matchMedia ? matchMedia('(min-width:641px)') : null;
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var save = navigator.connection && navigator.connection.saveData;
  if (calm || save || document.documentElement.classList.contains('reduced') || (mq && !mq.matches)) return;
  var box = v.parentNode, img = box.querySelector('img');
  if (img) v.style.objectPosition = getComputedStyle(img).objectPosition;
  v.addEventListener('playing', function () { box.classList.add('is-playing'); });
  v.src = v.getAttribute('data-src');
  var p = v.play();
  if (p && p.catch) p.catch(function () {});
})();
/* 42차: 초록 박스 순서·펼침 메뉴 현재 쪽 */
(function () {
  var d = document;
  /* 4 박스는 박스 안 마지막 단어가 다 나타난 뒤 (단어 하나 55ms 간격, 나타나는 데 0.7초) */
  [].forEach.call(d.querySelectorAll('.statement em'), function (em) {
    var ws = em.querySelectorAll('.tw'), i = 0;
    if (ws.length) i = parseInt(ws[ws.length - 1].style.getPropertyValue('--i'), 10) || 0;
    em.style.setProperty('--hd', (Math.min(i, 14) * 55 + 700) + 'ms');
  });
  /* 6 펼침 메뉴에서 지금 보는 쪽 */
  var here = location.pathname.split('/').pop() || 'index.html';
  [].forEach.call(d.querySelectorAll('.site-header .gnb .sub a'), function (a) {
    if ((a.getAttribute('href') || '').split('/').pop() === here) a.classList.add('is-cur');
  });
})();
/* 43차: ESG 시안 선택 (검토용) */
(function () {
  var box = document.querySelector('.esg-review');
  if (!box) return;
  var btns = [].slice.call(box.querySelectorAll('button[data-esg]'));
  var opts = [].slice.call(document.querySelectorAll('.esg-opt'));
  function show(n, push) {
    n = String(n);
    if (!opts.some(function (o) { return o.getAttribute('data-esg-opt') === n; })) n = '1';
    opts.forEach(function (o) { o.classList.toggle('is-on', o.getAttribute('data-esg-opt') === n); });
    btns.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-esg') === n ? 'true' : 'false'); });
    if (push && window.history && history.replaceState) {
      var u = new URL(location.href);
      if (n === '1') u.searchParams.delete('esg'); else u.searchParams.set('esg', n);
      history.replaceState(null, '', u.pathname + u.search + u.hash);
    }
  }
  btns.forEach(function (b, i) {
    b.addEventListener('click', function () { show(b.getAttribute('data-esg'), true); });
    b.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      var t = btns[(i + d + btns.length) % btns.length];
      t.focus(); t.click();
    });
  });
  var q = new URLSearchParams(location.search).get('esg');
  show(q || '1', false);
})();
/* 44차: 원 이름표 뽀잉 */
(function () {
  var root = document.documentElement;
  if (!window.matchMedia || !matchMedia('(hover:hover) and (pointer:fine)').matches) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || root.classList.contains('reduced')) return;
  [].forEach.call(document.querySelectorAll('.ring'), function (r) {
    var box = r.closest('.ring-wrap') || r, items = [].slice.call(r.querySelectorAll('.ring-item')), core = r.querySelector('.ring-core');
    var pts = [], mx = 0, my = 0, raf = 0;
    function ready() { r.classList.add('bouncy'); }
    if (r.hasAttribute('data-pop') && !r.classList.contains('pop')) {
      var mo = new MutationObserver(function () { if (r.classList.contains('pop')) { mo.disconnect(); setTimeout(ready, 1900); } });
      mo.observe(r, { attributes: true, attributeFilter: ['class'] });
    } else { setTimeout(ready, r.hasAttribute('data-pop') ? 1900 : 0); }
    function measure() {
      var rr = r.getBoundingClientRect();
      pts = items.map(function (it) {
        var b = it.getBoundingClientRect(), s = parseFloat(it.style.getPropertyValue('--s')) || 1;
        var tx = parseFloat(it.style.getPropertyValue('--tx')) || 0, ty = parseFloat(it.style.getPropertyValue('--ty')) || 0;
        return { x: b.left + b.width / 2 - tx - rr.left, y: b.top + b.height / 2 - ty - rr.top, w: b.width / s };
      });
    }
    function frame() {
      raf = 0;
      if (!r.classList.contains('bouncy')) return;
      var rr = r.getBoundingClientRect(), R = 150;
      items.forEach(function (it, i) {
        var p = pts[i]; if (!p) return;
        var dx = rr.left + p.x - mx, dy = rr.top + p.y - my, d = Math.sqrt(dx * dx + dy * dy);
        var k = Math.max(0, 1 - d / R); k = k * k * (3 - 2 * k);
        var push = 9 * k, ux = d ? dx / d : 0, uy = d ? dy / d : 0;
        it.style.setProperty('--s', (1 + 0.22 * k).toFixed(3));
        it.style.setProperty('--tx', (ux * push).toFixed(1) + 'px');
        it.style.setProperty('--ty', (uy * push).toFixed(1) + 'px');
        it.classList.toggle('near', k > 0.35);
      });
      if (core) {
        var cb = core.getBoundingClientRect(), cx = cb.left + cb.width / 2 - mx, cy = cb.top + cb.height / 2 - my;
        core.classList.toggle('near', Math.sqrt(cx * cx + cy * cy) < cb.width * 0.95);
      }
    }
    box.addEventListener('pointerenter', function () { measure(); });
    box.addEventListener('pointermove', function (e) { mx = e.clientX; my = e.clientY; if (!pts.length) measure(); if (!raf) raf = requestAnimationFrame(frame); });
    box.addEventListener('pointerleave', function () {
      items.forEach(function (it) { it.style.removeProperty('--s'); it.style.removeProperty('--tx'); it.style.removeProperty('--ty'); it.classList.remove('near'); });
      if (core) core.classList.remove('near');
      pts = [];
    });
    window.addEventListener('scroll', function () { pts = []; }, { passive: true });
    window.addEventListener('resize', function () { pts = []; });
  });
})();

/* 47차: 큰 메뉴 눌러서 하위 목록 열기 */
(function () {
  return; /* 49차: 끔 — 상단 메뉴는 눌러서 이동 */
  var d = document, lis = [].slice.call(d.querySelectorAll('.site-header .gnb>li'));
  function shut(li, hold) {
    li.classList.remove('is-open');
    li.firstElementChild.setAttribute('aria-expanded', 'false');
    if (hold) { li.classList.add('sub-x'); li.hy47held = true; }
  }
  lis.forEach(function (li, i) {
    var sub = li.querySelector('.sub'), a = li.firstElementChild;
    if (!sub || !a || sub.querySelectorAll('a').length < 2) return;
    if (!sub.id) sub.id = 'gnb-sub-' + (i + 1);
    a.setAttribute('aria-expanded', 'false'); a.setAttribute('aria-controls', sub.id);
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var open = li.classList.contains('is-open');
      lis.forEach(function (o) { if (o !== li && o.classList.contains('is-open')) shut(o, false); });
      if (open) shut(li, true);
      else { li.classList.remove('sub-x'); li.hy47held = false; li.classList.add('is-open'); a.setAttribute('aria-expanded', 'true'); }
    });
    a.addEventListener('keydown', function (e) { if (e.key === ' ' || e.key === 'Spacebar') { e.preventDefault(); a.click(); } });
    li.addEventListener('keydown', function (e) { if (e.key === 'Escape') shut(li, true); });
    /* 닫은 뒤 마우스가 나가도 포커스 때문에 다시 뜨지 않게 */
    li.addEventListener('mouseleave', function () { if (li.hy47held && li.contains(d.activeElement)) li.classList.add('sub-x'); });
    li.addEventListener('mouseenter', function () { li.hy47held = false; });
    li.addEventListener('focusout', function (e) { if (!li.contains(e.relatedTarget)) { li.hy47held = false; if (li.classList.contains('is-open')) shut(li, false); } });
  });
  d.addEventListener('click', function (e) {
    lis.forEach(function (li) { if (li.classList.contains('is-open') && !li.contains(e.target)) shut(li, false); });
  });
})();
/* 48차: 위치 표시 가운데 메뉴 누르면 하위 목록 */
(function () {
  var crumb = document.querySelector('.crumb');
  var gnb = document.querySelector('.gnb');
  if (!crumb || !gnb) return;
  var tops = {};
  Array.prototype.forEach.call(gnb.children, function (li) {
    var a = li.querySelector(':scope > a'), sub = li.querySelector(':scope > .sub');
    if (a && sub && sub.querySelectorAll('a').length > 1) tops[a.textContent.trim()] = sub;
  });
  var here = location.pathname.split('/').pop();
  var host = document.body;
  var links = crumb.querySelectorAll(':scope > a');
  var n = 0;
  Array.prototype.forEach.call(links, function (a, i) {
    if (i === 0) return;
    var sub = tops[a.textContent.trim()];
    if (!sub) return;
    var id = 'cr-menu-' + (++n);
    var m = document.createElement('div');
    m.className = 'cr-menu'; m.id = id;
    Array.prototype.forEach.call(sub.querySelectorAll('a'), function (s) {
      var c = document.createElement('a');
      c.href = s.getAttribute('href'); c.textContent = s.textContent;
      if (c.getAttribute('href').split('/').pop().split('#')[0] === here) { c.className = 'is-cur'; c.setAttribute('aria-current', 'page'); }
      m.appendChild(c);
    });
    host.appendChild(m);
    a.classList.add('cr-dd');
    a.setAttribute('role', 'button');
    a.setAttribute('aria-haspopup', 'true');
    a.setAttribute('aria-expanded', 'false');
    a.setAttribute('aria-controls', id);
    function place() {
      var ar = a.getBoundingClientRect();
      var left = ar.left + ar.width / 2 - m.offsetWidth / 2;
      left = Math.max(12, Math.min(left, document.documentElement.clientWidth - m.offsetWidth - 12));
      m.style.left = (left + window.scrollX) + 'px';
      m.style.top = (ar.bottom + window.scrollY + 6) + 'px';
    }
    function set(open) {
      if (open) place();
      m.classList.toggle('is-open', open);
      a.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
    a.addEventListener('click', function (e) { e.preventDefault(); set(!m.classList.contains('is-open')); });
    a.addEventListener('keydown', function (e) { if (e.key === ' ') { e.preventDefault(); set(!m.classList.contains('is-open')); } });
    document.addEventListener('click', function (e) { if (m.classList.contains('is-open') && e.target !== a && !a.contains(e.target) && !m.contains(e.target)) set(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && m.classList.contains('is-open')) { set(false); a.focus(); } });
    m.addEventListener('focusout', function (e) { if (!m.contains(e.relatedTarget) && e.relatedTarget !== a) set(false); });
    window.addEventListener('resize', function () { if (m.classList.contains('is-open')) place(); });
    window.addEventListener('scroll', function () { if (m.classList.contains('is-open')) set(false); }, { passive: true });
  });
})();

/* 62차: 묶음 서브메뉴 '나'(두 줄) — 묶음 이름을 그 묶음 첫 페이지 링크로 */
(function(){var d=document;[].forEach.call(d.querySelectorAll('.tabs-in.has-g .tgrp'),function(g){var sp=g.querySelector('span.tab-g'),a=g.querySelector('.row a');if(!sp||!a)return;var l=d.createElement('a');l.className='tab-g';l.href=a.getAttribute('href');l.textContent=sp.textContent;if(g.querySelector('.row a[aria-current]')){l.className+=' is-g';l.setAttribute('aria-current','true');}sp.parentNode.replaceChild(l,sp);});})();
