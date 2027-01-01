/* (주)효돈세탁기업 — 제주영어교육도시 전용 수거·배송 페이지
   헤더 상태 · 등장 효과 · 유튜브 클릭 재생 · 1탭 문자 수거 신청 폼 · 신청 내용 복사 */
(function () {
  'use strict';

  var SMS_NUMBER = '01035203201';

  /* ---------- 헤더 스크롤 상태 ---------- */
  var header = document.querySelector('.site-header');

  function onScroll() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 12);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- 푸터 연도 ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- 등장 효과 ---------- */
  var reduceMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var revealEls = document.querySelectorAll('.reveal');

  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) {
      el.classList.add('in-view');
    });
  } else {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.02, rootMargin: '0px 0px -20px 0px' }
    );
    revealEls.forEach(function (el) {
      io.observe(el);
    });
  }

  /* ---------- 유튜브 클릭 재생 façade (클릭 전까지 iframe 0개) ---------- */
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
      iframe.src =
        'https://www.youtube-nocookie.com/embed/' +
        encodeURIComponent(id) +
        '?autoplay=1&rel=0&modestbranding=1&playsinline=1';
      iframe.title = title;
      iframe.setAttribute(
        'allow',
        'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share'
      );
      iframe.setAttribute('allowfullscreen', '');
      iframe.setAttribute('loading', 'lazy');
      iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');

      btn.innerHTML = '';
      btn.appendChild(iframe);
      card.classList.add('is-playing');
      btn.setAttribute('aria-label', title + ' 재생 중');
    });
  });

  /* ---------- 1탭 문자 수거 신청 폼 ---------- */
  var form = document.getElementById('apply-form');
  if (!form) return;

  var complexSel = document.getElementById('complex');
  var customField = document.getElementById('custom-field');
  var customInput = document.getElementById('custom-complex');
  var complexError = document.getElementById('complex-error');
  var unitInput = document.getElementById('unit');
  var phoneInput = document.getElementById('phone');
  var previewEl = document.getElementById('sms-preview');
  var smsLink = document.getElementById('sms-submit');
  var copyBtn = document.getElementById('copy-sms');
  var desktopHint = document.getElementById('desktop-hint');
  var toastEl = document.getElementById('toast');

  var visitRadios = form.querySelectorAll('input[name="visit"]');
  var itemChecks = form.querySelectorAll('input[name="item"]');

  var isIOS =
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  var isDesktop =
    window.matchMedia &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (isDesktop && desktopHint) {
    desktopHint.hidden = false;
  }

  /* 토스트 */
  var toastTimer = null;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    // 다음 프레임에 클래스 부여해 트랜지션 동작
    window.requestAnimationFrame(function () {
      toastEl.classList.add('is-visible');
    });
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toastEl.classList.remove('is-visible');
      window.setTimeout(function () {
        toastEl.hidden = true;
      }, 240);
    }, 3200);
  }

  /* 선택 값 읽기 */
  function getVisit() {
    for (var i = 0; i < visitRadios.length; i++) {
      if (visitRadios[i].checked) return visitRadios[i].value;
    }
    return '상담 후 결정';
  }

  function getItems() {
    var items = [];
    itemChecks.forEach(function (cb) {
      if (cb.checked) items.push(cb.value);
    });
    return items;
  }

  function getComplex() {
    if (!complexSel) return '';
    if (complexSel.value === '__custom__') {
      return customInput ? customInput.value.trim() : '';
    }
    return complexSel.value || '';
  }

  /* 신청 문자 본문 만들기 */
  function buildMessage() {
    var complex = getComplex();
    var items = getItems();
    var unit = unitInput ? unitInput.value.trim() : '';
    var phone = phoneInput ? phoneInput.value.trim() : '';

    var lines = [
      '[효돈세탁기업] 제주영어교육도시 수거 신청',
      '· 단지: ' + (complex || '(미선택)'),
      '· 희망 방문: ' + getVisit(),
      '· 품목: ' + (items.length ? items.join(', ') : '상담 후 결정')
    ];
    if (unit) lines.push('· 동·호수/메모: ' + unit);
    if (phone) lines.push('· 연락처: ' + phone);

    return lines.join('\n');
  }

  /* sms: 링크 갱신 (iOS는 &body=, 그 외는 ?body=) */
  function updateSmsLink() {
    var body = buildMessage();
    if (previewEl) previewEl.textContent = body;
    if (smsLink) {
      smsLink.href =
        'sms:' + SMS_NUMBER + (isIOS ? '&' : '?') + 'body=' + encodeURIComponent(body);
    }
    return body;
  }

  /* 단지 직접 입력 표시 */
  function syncCustomField() {
    if (!complexSel || !customField) return;
    var isCustom = complexSel.value === '__custom__';
    customField.hidden = !isCustom;
    if (isCustom && customInput) {
      customInput.focus();
    }
  }

  /* 오류 표시/해제 */
  function setComplexError(message) {
    if (!complexError) return;
    if (message) {
      complexError.textContent = message;
      complexError.hidden = false;
      if (complexSel) complexSel.classList.add('is-invalid');
      if (complexSel && complexSel.value === '__custom__' && customInput) {
        customInput.classList.add('is-invalid');
      }
    } else {
      complexError.hidden = true;
      if (complexSel) complexSel.classList.remove('is-invalid');
      if (customInput) customInput.classList.remove('is-invalid');
    }
  }

  /* 유효성 검사 — 단지만 필수 */
  function validate() {
    if (!complexSel || !complexSel.value) {
      setComplexError('단지를 선택해 주세요. 목록에 없으면 ‘직접 입력 / 기타 단지’를 골라 주세요.');
      if (complexSel) complexSel.focus();
      return false;
    }
    if (complexSel.value === '__custom__') {
      var name = customInput ? customInput.value.trim() : '';
      if (!name) {
        setComplexError('단지명을 직접 입력해 주세요.');
        if (customInput) customInput.focus();
        return false;
      }
    }
    setComplexError('');
    return true;
  }

  /* 복사 */
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(
        function () { return true; },
        function () { return fallbackCopy(text); }
      );
    }
    return Promise.resolve(fallbackCopy(text));
  }

  function fallbackCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-1000px';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, ta.value.length);
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (e) {
      return false;
    }
  }

  function copyAndNotify() {
    var body = updateSmsLink();
    copyText(body).then(function (ok) {
      if (ok) {
        showToast('신청 내용을 복사했어요. 010-3520-3201로 붙여넣어 보내 주세요.');
      } else {
        showToast('복사가 되지 않았어요. 위 ‘문자에 담길 내용’을 길게 눌러 복사해 주세요.');
      }
    });
  }

  /* 이벤트 연결 */
  if (complexSel) {
    complexSel.addEventListener('change', function () {
      syncCustomField();
      setComplexError('');
      updateSmsLink();
    });
  }

  if (customInput) {
    customInput.addEventListener('input', function () {
      setComplexError('');
      updateSmsLink();
    });
  }

  visitRadios.forEach(function (radio) {
    radio.addEventListener('change', updateSmsLink);
  });

  itemChecks.forEach(function (cb) {
    cb.addEventListener('change', updateSmsLink);
  });

  if (unitInput) unitInput.addEventListener('input', updateSmsLink);
  if (phoneInput) phoneInput.addEventListener('input', updateSmsLink);

  if (smsLink) {
    smsLink.addEventListener('click', function (e) {
      if (!validate()) {
        e.preventDefault();
        return;
      }
      var body = updateSmsLink();
      if (isDesktop) {
        // PC에서는 문자 앱이 열리지 않으므로 내용을 복사해 준다.
        e.preventDefault();
        copyText(body).then(function (ok) {
          if (ok) {
            showToast('PC에서는 문자 앱이 열리지 않아 신청 내용을 복사했어요. 010-3520-3201로 보내 주세요.');
          } else {
            showToast('위 ‘문자에 담길 내용’을 복사해 010-3520-3201로 보내 주세요.');
          }
        });
      }
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      if (!validate()) return;
      copyAndNotify();
    });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validate()) return;
    if (isDesktop) {
      copyAndNotify();
    } else {
      updateSmsLink();
      window.location.href = smsLink ? smsLink.href : 'sms:' + SMS_NUMBER;
    }
  });

  /* 초기화 */
  syncCustomField();
  updateSmsLink();
})();
