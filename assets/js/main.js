/* 별별딜리버리 공식 홈페이지 — 공통 스크립트 */
(function () {
  'use strict';

  var root = document.documentElement;

  // 미리보기 iframe 안에서는 미리보기 버튼을 숨긴다
  try {
    if (new URLSearchParams(window.location.search).has('preview')) {
      root.classList.add('preview-embed');
    }
  } catch (e) { /* noop */ }

  // 연도 표시
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // PC / 모바일 화면 미리보기 모달
  var modal = document.getElementById('previewModal');
  if (!modal) return;

  var frame = document.getElementById('pmFrame');
  var stage = document.getElementById('pmStage');
  var tabs = modal.querySelectorAll('[data-preview-mode]');
  var SIZES = {
    mobile: { w: 390, h: 844 },
    pc: { w: 1440, h: 900 }
  };
  var current = 'mobile';
  var loaded = false;

  function layout() {
    if (!frame || !stage) return;
    var size = SIZES[current];
    var rect = stage.getBoundingClientRect();
    var pad = current === 'mobile' ? 40 : 28;
    var scale = Math.min((rect.width - pad) / size.w, (rect.height - pad) / size.h, 1);
    if (!isFinite(scale) || scale <= 0) scale = 0.5;
    frame.style.width = size.w + 'px';
    frame.style.height = size.h + 'px';
    frame.style.transform = 'translate(-50%, -50%) scale(' + scale + ')';
    frame.classList.toggle('is-mobile', current === 'mobile');
  }

  function setMode(mode) {
    current = mode === 'pc' ? 'pc' : 'mobile';
    tabs.forEach(function (tab) {
      var on = tab.getAttribute('data-preview-mode') === current;
      tab.classList.toggle('is-active', on);
      tab.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    layout();
  }

  function openPreview(mode) {
    modal.hidden = false;
    document.body.classList.add('modal-open');
    if (!loaded) {
      var base = window.location.pathname || '/';
      frame.src = base + '?preview=1';
      loaded = true;
    }
    var fallback = window.innerWidth < 820 ? 'pc' : 'mobile';
    setMode(mode || fallback);
    window.requestAnimationFrame(layout);
  }

  function closePreview() {
    modal.hidden = true;
    document.body.classList.remove('modal-open');
  }

  document.querySelectorAll('[data-preview-open]').forEach(function (btn) {
    btn.addEventListener('click', function () { openPreview(); });
  });
  modal.querySelectorAll('[data-preview-close]').forEach(function (btn) {
    btn.addEventListener('click', closePreview);
  });
  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      setMode(tab.getAttribute('data-preview-mode'));
    });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !modal.hidden) closePreview();
  });
  window.addEventListener('resize', function () {
    if (!modal.hidden) layout();
  });
})();
