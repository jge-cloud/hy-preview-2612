/* 홈 리디자인 2차 (문유님 피드백 12/2) — 사본에서만
   1) 화면 높이 맞춤용 변수(--rdh-facts)
   2) "소재 적용부품 11종" 이름을 누르면 오른쪽 그림에서 그 부품을 보여 줌 (제품 적용 페이지와 같은 방식) */
(function () {
  var d = document, root = d.documentElement;

  /* 1 높이 변수 */
  var facts = d.querySelector('main .facts-strip');
  var meas = function () {
    if (facts) root.style.setProperty('--rdh-facts', facts.offsetHeight + 'px');
  };
  meas(); addEventListener('resize', meas); addEventListener('load', meas);

  /* 2 부품 이름 → 그림 강조 */
  var list = d.querySelector('.scene .sc-names'), fig = d.querySelector('.scene .sm-car');
  if (!list || !fig) return;
  // 제품 적용(sub02_1_4) 페이지와 같은 좌표 (part-application.jpg 1677×938 기준)
  var BOX = {
    'door-trim': [129, 136, 172, 170, 693, 604], 'headliner': [721, 136, 186, 170, 817, 567],
    'trunk-trim': [956, 136, 672, 170, 1200, 612], 'covering-shelf': [129, 326, 170, 170],
    'package-tray': [297, 326, 332, 170], 'luggage-cover': [1292, 326, 170, 168, 1250, 667],
    'trunk-mat': [1461, 326, 167, 168], 'seat-back': [127, 511, 172, 169],
    'engine-under-cover': [330, 511, 220, 169, 410, 862], 'wheel-guard': [1461, 513, 167, 169, 1210, 752],
    'pillar': [129, 697, 170, 169]
  };
  var lang = (root.lang || 'ko').slice(0, 2);
  var LBL = { ko: '선택한 부품', en: 'Selected part', zh: '所选部件' }[lang] || '선택한 부품';
  var NS = 'http://www.w3.org/2000/svg';
  var mk = function (tag, attrs, parent) { var e = d.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };

  var svg = mk('svg', { 'class': 'rdh-ov', viewBox: '0 0 1677 938', preserveAspectRatio: 'none', 'aria-hidden': 'true', focusable: 'false' });
  var defs = mk('defs', {}, svg), mask = mk('mask', { id: 'rdh-m', maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: 1677, height: 938 }, defs);
  mk('rect', { width: 1677, height: 938, fill: '#fff' }, mask);
  var hole = mk('rect', { 'class': 'rdh-hole', rx: 10, fill: '#000' }, mask);
  mk('rect', { 'class': 'rdh-dim', width: 1677, height: 938, mask: 'url(#rdh-m)' }, svg);
  var ring = mk('rect', { 'class': 'rdh-ring', rx: 10 }, svg);
  var dot = mk('circle', { 'class': 'rdh-dot', r: 12 }, svg);
  fig.appendChild(svg);
  var cap = d.createElement('figcaption'); cap.className = 'rdh-cap'; cap.setAttribute('aria-live', 'polite');
  fig.appendChild(cap);

  var geo = function (el, r) { ['x', 'y', 'width', 'height'].forEach(function (p, i) { el.setAttribute(p, r[i]); el.style[p] = r[i] + 'px'; }); };
  var btns = [];
  // 링크(<a>)를 버튼으로 바꿈 — 스크립트가 없으면 원래 링크 그대로 남음
  [].forEach.call(list.querySelectorAll('a[href*="#part-"]'), function (a) {
    var k = a.getAttribute('href').split('#part-')[1];
    if (!BOX[k]) return;
    var b = d.createElement('button');
    b.type = 'button'; b.className = 'rdh-part'; b.dataset.k = k; b.textContent = a.textContent;
    b.setAttribute('aria-pressed', 'false');
    a.parentNode.replaceChild(b, a); btns.push(b);
  });
  if (!btns.length) return;
  fig.classList.add('rdh-on');

  var select = function (b) {
    var r = BOX[b.dataset.k];
    btns.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    geo(hole, r); geo(ring, r);
    if (r[4]) { dot.setAttribute('cx', r[4]); dot.setAttribute('cy', r[5]); dot.classList.add('on'); } else dot.classList.remove('on');
    cap.innerHTML = ''; var s = d.createElement('span'); s.textContent = LBL; cap.appendChild(s); cap.appendChild(d.createTextNode(' ' + b.textContent));
  };
  btns.forEach(function (b, i) {
    b.addEventListener('click', function () { select(b); });
    // 방향키로 앞뒤 부품 이동
    b.addEventListener('keydown', function (e) {
      var n = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (e.key === 'Home') n = -i; if (e.key === 'End') n = btns.length - 1 - i;
      if (n === undefined) return;
      e.preventDefault(); var t = btns[(i + n + btns.length) % btns.length]; t.focus(); select(t);
    });
  });
  // 그림 속 부품을 직접 눌러도 선택 (마우스·터치용, 키보드는 위 버튼으로)
  var hit = mk('g', { 'class': 'rdh-hit' }, svg);
  btns.forEach(function (b) {
    var r = BOX[b.dataset.k], h = mk('rect', { rx: 10 }, hit);
    geo(h, r);
    h.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); select(b); });
  });
  select(btns[0]);
})();

/* 63차: 첫 화면 아래 가운데 SCROLL 표시 (꾸밈, 화면읽기 제외) */
(function () {
  var h = document.querySelector('.c1.h01 .hero'); if (!h || h.querySelector('.rdh-scroll')) return;
  var e = document.createElement('div'); e.className = 'rdh-scroll'; e.setAttribute('aria-hidden', 'true');
  e.innerHTML = '<span>SCROLL</span><i></i>'; h.appendChild(e);
})();
