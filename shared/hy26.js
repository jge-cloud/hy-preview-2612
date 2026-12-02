/* 2026-11-26 25차 인터랙션. 내용은 JS 없이도 모두 보이고, 여기서는 선택·표시만 덧붙인다. */
(function () {
  var d = document, root = d.documentElement;
  var reduced = function () { return root.classList.contains('reduced') || matchMedia('(prefers-reduced-motion: reduce)').matches; };
  var here = location.pathname.split('/').pop() || 'index.html';

  /* 1 메뉴 버튼 아이콘(세 줄 ↔ X) + 모바일 메뉴 현재 페이지 표시 */
  var mbtn = d.querySelector('.menu-btn');
  if (mbtn && !mbtn.querySelector('.mb-ic')) {
    var ic = d.createElement('span'); ic.className = 'mb-ic'; ic.setAttribute('aria-hidden', 'true'); ic.innerHTML = '<i></i><i></i><i></i>';
    mbtn.insertBefore(ic, mbtn.firstChild);
  }
  var dlg = d.getElementById('mmenu');
  if (dlg) {
    [].forEach.call(dlg.querySelectorAll('a[href]'), function (a) {
      if (a.getAttribute('href').split('/').pop().split('#')[0] === here && !a.closest('section:last-child')) {
        a.setAttribute('aria-current', 'page');
        var box = a.closest('.mm-list'), tg = box && d.querySelector('[aria-controls="' + box.id + '"]');
        if (tg && box.hidden) { box.hidden = false; tg.setAttribute('aria-expanded', 'true'); }
      }
    });
    // 바로가기의 언어 링크도 지금 보는 내용의 번역 페이지로 (머리 언어 링크와 같게)
    var util = d.querySelector('.site-header .util');
    if (util) [].forEach.call(util.querySelectorAll('a[lang]'), function (u) {
      [].forEach.call(dlg.querySelectorAll('a[lang="' + u.getAttribute('lang') + '"]'), function (a) { a.setAttribute('href', u.getAttribute('href')); });
    });
  }

  /* 2 주 메뉴: 지금 페이지가 속한 묶음 표시 */
  [].forEach.call(d.querySelectorAll('.gnb>li'), function (li) {
    var hit = [].some.call(li.querySelectorAll('a[href]'), function (a) { return a.getAttribute('href').split('/').pop() === here; });
    if (hit && here !== 'index.html') li.firstElementChild.setAttribute('aria-current', 'true');
  });

  /* 3 메인 장면: 자동차 → 성형 부품 → 시트 */
  var sc = d.querySelector('[data-scenes]');
  if (sc) {
    var scenes = [].slice.call(sc.querySelectorAll('.scene')), steps = [].slice.call(sc.querySelectorAll('.sc-steps button'));
    var mq = matchMedia('(min-width:1100px) and (min-height:640px)'), cur = -1, tick = false;
    var span = function () { return Math.max(1, sc.offsetHeight - innerHeight); };
    var set = function (i) {
      if (i === cur) return; cur = i;
      scenes.forEach(function (s, k) { s.classList.toggle('on', k === i); });
      steps.forEach(function (b, k) { if (k === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
    };
    var upd = function () { tick = false; if (!sc.hasAttribute('data-ready')) return; var p = Math.min(1, Math.max(0, -sc.getBoundingClientRect().top / span())); set(Math.min(scenes.length - 1, Math.floor(p * scenes.length))); };
    var goTo = function (i) { var top = sc.getBoundingClientRect().top + scrollY + span() * ((i + 0.5) / scenes.length); scrollTo({ top: top, behavior: reduced() ? 'auto' : 'smooth' }); };
    var mode = function () {
      if (mq.matches && !reduced()) { sc.setAttribute('data-ready', ''); cur = -1; upd(); }
      else { sc.removeAttribute('data-ready'); cur = -1; scenes.forEach(function (s) { s.classList.remove('on'); }); }
    };
    steps.forEach(function (b, i) { b.addEventListener('click', function () { goTo(i); }); });
    // 키보드로 숨은 장면 안의 링크에 들어가면 그 장면으로 이동
    scenes.forEach(function (s, i) { s.addEventListener('focusin', function () { if (sc.hasAttribute('data-ready') && i !== cur) { set(i); goTo(i); } }); });
    addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
    addEventListener('resize', upd);
    (mq.addEventListener ? mq.addEventListener('change', mode) : mq.addListener(mode));
    mode();
  }

  /* 4 제품 적용: 그림 강조 + 목록 선택 + 상세 */
  [].forEach.call(d.querySelectorAll('[data-pa]'), function (pa) {
    var btns = [].slice.call(pa.querySelectorAll('.pa-list button')), hits = [].slice.call(pa.querySelectorAll('.pa-hit'));
    var panels = [].slice.call(pa.querySelectorAll('.pa-panel')), view = pa.querySelector('.pa-view');
    var hole = pa.querySelector('.pa-hole'), ring = pa.querySelector('.pa-ring'), dot = pa.querySelector('.pa-dot');
    if (!btns.length || !hole) return;
    pa.classList.add('js-on');
    var sel = null;
    var byK = function (k) { return btns.filter(function (b) { return b.dataset.k === k; })[0]; };
    var geo = function (el, x, y, w, h) {
      ['x', 'y', 'width', 'height'].forEach(function (p, i) { var v = [x, y, w, h][i]; el.setAttribute(p, v); el.style[p] = v + 'px'; });
    };
    var show = function (k) {
      var b = byK(k); if (!b) return;
      var r = b.dataset.box.split(',').map(Number);
      geo(hole, r[0], r[1], r[2], r[3]); geo(ring, r[0], r[1], r[2], r[3]);
      if (b.dataset.dot) { var p = b.dataset.dot.split(','); dot.setAttribute('transform', 'translate(' + p[0] + ' ' + p[1] + ')'); dot.classList.add('on'); }
      else dot.classList.remove('on');
      pa.classList.add('has-sel');
    };
    var select = function (k, opts) {
      sel = k;
      btns.forEach(function (b) { var on = b.dataset.k === k; b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.classList.remove('is-peek'); });
      panels.forEach(function (p) { p.hidden = p.dataset.k !== k; });
      show(k);
      if (opts && opts.hash && history.replaceState) history.replaceState(null, '', '#part-' + k);
      if (opts && opts.reveal && view) {
        var r = view.getBoundingClientRect();
        if (r.top < 70 || r.top > innerHeight * 0.35) scrollTo({ top: r.top + scrollY - 80, behavior: reduced() ? 'auto' : 'smooth' });
        /* 63차: 휴대폰처럼 그림이 위에 붙어 있으면, 열린 부품 설명이 그림 밑에 가리지 않게 */
        if (getComputedStyle(view).position === 'sticky') {
          var pn = [].filter.call(panels, function (p) { return !p.hidden; })[0];
          if (pn) setTimeout(function () { var vb = view.getBoundingClientRect().bottom, pr = pn.getBoundingClientRect();
            if (pr.top < vb + 8 || pr.top > innerHeight - 120) scrollTo({ top: scrollY + pr.top - vb - 56, behavior: reduced() ? 'auto' : 'smooth' }); }, 30);
        }
      }
    };
    var peek = function (k) { btns.forEach(function (b) { b.classList.toggle('is-peek', b.dataset.k === k && k !== sel); }); show(k); };
    var unpeek = function () { btns.forEach(function (b) { b.classList.remove('is-peek'); }); if (sel) show(sel); };
    var narrow = matchMedia('(max-width:1080px)');
    btns.forEach(function (b, i) {
      b.addEventListener('click', function () { select(b.dataset.k, { hash: true, reveal: narrow.matches }); });
      b.addEventListener('mouseenter', function () { if (!narrow.matches) peek(b.dataset.k); });
      b.addEventListener('focus', function () { if (!narrow.matches) peek(b.dataset.k); });
      b.addEventListener('blur', unpeek);
      b.addEventListener('keydown', function (e) {
        var k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
        if (k) { e.preventDefault(); btns[(i + k + btns.length) % btns.length].focus(); }
        else if (e.key === 'Home') { e.preventDefault(); btns[0].focus(); }
        else if (e.key === 'End') { e.preventDefault(); btns[btns.length - 1].focus(); }
      });
    });
    pa.querySelector('.pa-list').addEventListener('mouseleave', unpeek);
    hits.forEach(function (h) {
      h.addEventListener('click', function () { select(h.dataset.k, { hash: true }); });
      h.addEventListener('mouseenter', function () { peek(h.dataset.k); });
      h.addEventListener('mouseleave', unpeek);
    });
    var fromHash = (location.hash.match(/^#part-([\w-]+)/) || [])[1];
    select(byK(fromHash) ? fromHash : btns[0].dataset.k);
    if (byK(fromHash)) setTimeout(function () { var r = pa.getBoundingClientRect(); scrollTo({ top: r.top + scrollY - 90, behavior: 'auto' }); }, 60);
  });
})();
