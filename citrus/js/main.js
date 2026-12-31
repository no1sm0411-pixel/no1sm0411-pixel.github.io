/* 올레길 귤 농장 — 헤더 스크롤 상태, 등장 효과, 영상 재생 제어 */
(function () {
  'use strict';

  var header = document.querySelector('.site-header');

  function onScroll() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 24);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var video = document.querySelector('.season-video');
  var revealEls = document.querySelectorAll('.reveal');
  var barCards = document.querySelectorAll('.chart-card');

  function revealAll() {
    revealEls.forEach(function (el) { el.classList.add('in-view'); });
    barCards.forEach(function (el) { el.classList.add('in-view'); });
  }

  if (reduceMotion) {
    revealAll();
    if (video) {
      video.removeAttribute('autoplay');
      video.removeAttribute('loop');
      video.pause();
      video.setAttribute('controls', '');
    }
    return;
  }

  if (!('IntersectionObserver' in window)) {
    revealAll();
    return;
  }

  /* 등장 효과 */
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  revealEls.forEach(function (el) { io.observe(el); });
  barCards.forEach(function (el) { io.observe(el); });

  /* 영상: 화면에 보일 때만 재생 */
  if (video) {
    var tryPlay = function () {
      var p = video.play();
      if (p && typeof p.catch === 'function') p.catch(function () {});
    };
    var vo = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) tryPlay();
        else video.pause();
      });
    }, { threshold: 0.15 });
    vo.observe(video);
  }
})();
