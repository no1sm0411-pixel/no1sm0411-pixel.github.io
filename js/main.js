/* (주)효돈세탁기업 — 경량 인터랙션 스크립트 */
(function () {
  'use strict';

  var root = document.documentElement;
  root.classList.add('js');

  // ----- Sticky header state -----
  var header = document.querySelector('.site-header');
  var onScroll = function () {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 8);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // ----- Mobile menu -----
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('mainNav');

  var setNav = function (open) {
    if (!toggle || !nav) return;
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
  };

  if (toggle && nav) {
    toggle.addEventListener('click', function (e) {
      e.stopPropagation();
      setNav(!nav.classList.contains('is-open'));
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setNav(false);
    });
    document.addEventListener('click', function (e) {
      if (!nav.classList.contains('is-open')) return;
      if (nav.contains(e.target) || toggle.contains(e.target)) return;
      setNav(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        setNav(false);
        toggle.focus();
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 960) setNav(false);
    });
  }

  // ----- YouTube click-to-play facade (zero iframes until click) -----
  var ytCards = document.querySelectorAll('.yt-card');
  Array.prototype.forEach.call(ytCards, function (card) {
    var btn = card.querySelector('.yt-thumb');
    if (!btn) return;
    btn.addEventListener('click', function () {
      if (card.classList.contains('is-playing')) return;
      var id = card.getAttribute('data-video-id');
      if (!id) return;
      var title = card.getAttribute('data-title') || '유튜브 작업 영상';

      var iframe = document.createElement('iframe');
      iframe.className = 'yt-iframe';
      iframe.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) +
        '?autoplay=1&rel=0&modestbranding=1&playsinline=1';
      iframe.title = title;
      iframe.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share');
      iframe.setAttribute('allowfullscreen', '');
      iframe.setAttribute('loading', 'lazy');
      iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');

      btn.innerHTML = '';
      btn.appendChild(iframe);
      card.classList.add('is-playing');
      btn.setAttribute('aria-label', title + ' 재생 중');
    });
  });

  // ----- Gentle scroll reveal -----
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) return;

  var targets = document.querySelectorAll(
    '.section-head, .stat, .service-card, .case-card, .case-video, .yt-card, .store-figure, ' +
    '.store-copy, .step-card, .contact-card, .faq-item, .cta-inner'
  );
  if (!targets.length) return;

  Array.prototype.forEach.call(targets, function (el, i) {
    el.classList.add('reveal');
    el.style.transitionDelay = (i % 3) * 70 + 'ms';
  });

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });

  Array.prototype.forEach.call(targets, function (el) { io.observe(el); });
})();
