/* 45차: 첫 화면 다른 시안 보기 (검토용 — 고른 뒤 이 파일 통째로 삭제) */
(function () {
  var hero = document.querySelector('.c1.h01 .hero') || document.querySelector('.hero');
  var media = hero && hero.querySelector('.hero-media');
  if (!media) return;
  var base = (document.querySelector('link[href*="hero-review.css"]').getAttribute('href') || '').replace(/shared\/hero-review\.css.*$/, '');
  var OPTS = {
    a: { src: base + 'assets/r4/hero-alt-a.mp4', poster: base + 'assets/r4/hero-alt-a.jpg' },
    b: { src: base + 'assets/r4/hero-alt-b.mp4', poster: base + 'assets/r4/hero-alt-b.jpg' }
  };
  var box = document.createElement('div');
  box.className = 'hr-box';
  box.innerHTML = '<div class="hr-panel" id="hr-panel"><p>검토용 시안입니다. 지금 사진과 영상 시안 가·나를 비교해 보시고, 마음에 드는 하나를 알려 주시면 그것으로 반영하겠습니다.</p>' +
    '<div class="hr-btns" role="group" aria-label="첫 화면 시안"><button type="button" data-hr="p" aria-pressed="true">지금 사진</button><button type="button" data-hr="a" aria-pressed="false">영상 가</button><button type="button" data-hr="b" aria-pressed="false">영상 나</button></div></div>' +
    '<button type="button" class="hr-toggle" aria-expanded="false" aria-controls="hr-panel">다른 첫 화면 시안 보기</button>';
  hero.appendChild(box);
  var toggle = box.querySelector('.hr-toggle');
  var btns = box.querySelectorAll('.hr-btns button');
  var vid = null;
  function set(k, push) {
    for (var i = 0; i < btns.length; i++) btns[i].setAttribute('aria-pressed', btns[i].getAttribute('data-hr') === k ? 'true' : 'false');
    if (k === 'p' || !OPTS[k]) {
      media.classList.remove('hr-on');
    } else {
      if (!vid) {
        vid = document.createElement('video');
        vid.className = 'hr-video'; vid.muted = true; vid.loop = true; vid.setAttribute('playsinline', ''); vid.setAttribute('aria-hidden', 'true');
        vid.addEventListener('playing', function () { media.classList.add('hr-on'); });
        media.appendChild(vid);
      }
      media.classList.remove('hr-on');
      vid.poster = OPTS[k].poster; vid.src = OPTS[k].src;
      var p = vid.play(); if (p && p.catch) p.catch(function () {});
    }
    if (push && window.history && history.replaceState) {
      var u = new URL(location.href);
      if (k === 'p') u.searchParams.delete('hero'); else u.searchParams.set('hero', k);
      history.replaceState(null, '', u);
    }
  }
  toggle.addEventListener('click', function () {
    var open = !box.classList.contains('is-open');
    box.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  for (var i = 0; i < btns.length; i++) btns[i].addEventListener('click', function () { set(this.getAttribute('data-hr'), true); });
  var q = new URLSearchParams(location.search).get('hero');
  if (q === 'a' || q === 'b') { box.classList.add('is-open'); toggle.setAttribute('aria-expanded', 'true'); set(q, false); }
})();
