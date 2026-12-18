/* 竹意飞梦 · 顶部显示设置：字号 80–180（默认 100）、高对比。纯本地，存 localStorage。 */
(function () {
  'use strict';

  var KEY_FS = 'zfm-fs';
  var KEY_HC = 'zfm-contrast';
  var MIN = 80;
  var MAX = 180;
  var STEP = 10;
  var DEFAULT = 100;

  var root = document.documentElement;

  function read(key, fallback) {
    try {
      var v = window.localStorage.getItem(key);
      return v === null ? fallback : v;
    } catch (e) {
      return fallback;
    }
  }

  function write(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (e) {
      /* 隐私模式等场景写不进去就只在本次生效 */
    }
  }

  function clampFs(n) {
    if (!isFinite(n)) return DEFAULT;
    n = Math.round(n / STEP) * STEP;
    if (n < MIN) n = MIN;
    if (n > MAX) n = MAX;
    return n;
  }

  var fs = clampFs(parseInt(read(KEY_FS, String(DEFAULT)), 10));
  var hc = read(KEY_HC, '0') === '1';

  function applyFs(n) {
    fs = clampFs(n);
    root.style.setProperty('--fs-scale', String(fs / 100));
    root.setAttribute('data-fs', String(fs));
  }

  function applyHc(on) {
    hc = !!on;
    if (hc) {
      root.setAttribute('data-contrast', 'high');
    } else {
      root.removeAttribute('data-contrast');
    }
  }

  /* 放在 <head> 里同步执行：首屏绘制前就套上已保存的设置，避免闪一下 */
  applyFs(fs);
  applyHc(hc);

  document.addEventListener('DOMContentLoaded', function () {
    var range = document.getElementById('a11y-range');
    var out = document.getElementById('a11y-fs-val');
    var toggle = document.getElementById('a11y-contrast');
    if (!range || !out || !toggle) return;

    var decButtons = document.querySelectorAll('[data-a11y="dec"]');
    var incButtons = document.querySelectorAll('[data-a11y="inc"]');
    var resetButton = document.querySelector('[data-a11y="reset"]');

    function sync() {
      range.value = String(fs);
      range.setAttribute('aria-valuetext', fs + '%');
      out.textContent = fs + '%';
      for (var i = 0; i < decButtons.length; i++) {
        decButtons[i].disabled = fs <= MIN;
      }
      for (var j = 0; j < incButtons.length; j++) {
        incButtons[j].disabled = fs >= MAX;
      }
      if (resetButton) {
        resetButton.disabled = fs === DEFAULT && !hc;
      }
      toggle.setAttribute('aria-pressed', hc ? 'true' : 'false');
      toggle.textContent = hc ? '高对比 已开' : '高对比';
    }

    function setFs(n, persist) {
      applyFs(n);
      if (persist) write(KEY_FS, String(fs));
      sync();
    }

    range.addEventListener('input', function () {
      setFs(parseInt(range.value, 10), false);
      write(KEY_FS, String(fs));
    });

    range.addEventListener('change', function () {
      setFs(parseInt(range.value, 10), true);
    });

    for (var i = 0; i < decButtons.length; i++) {
      decButtons[i].addEventListener('click', function () {
        setFs(fs - STEP, true);
      });
    }

    for (var j = 0; j < incButtons.length; j++) {
      incButtons[j].addEventListener('click', function () {
        setFs(fs + STEP, true);
      });
    }

    if (resetButton) {
      resetButton.addEventListener('click', function () {
        setFs(DEFAULT, true);
        applyHc(false);
        write(KEY_HC, '0');
        sync();
      });
    }

    toggle.addEventListener('click', function () {
      applyHc(!hc);
      write(KEY_HC, hc ? '1' : '0');
      sync();
    });

    sync();
  });
})();
