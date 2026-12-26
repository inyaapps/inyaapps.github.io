/**
 * Kuberly by inya apps — Unified Interactive Slide Showcase Controller
 * Runs the same smooth slide deck, gliding smartphone animation,
 * blur-to-sharp reveal, wheel, keyboard, and touch-swipe experience
 * across desktop, tablet, and mobile viewports.
 */

(function () {
  'use strict';

  const html = document.documentElement;
  const body = document.body;
  const slides = Array.from(document.querySelectorAll('.kb-slide'));
  const ticks = Array.from(document.querySelectorAll('.kb-tick'));
  const phoneStage = document.getElementById('phone-stage');
  const screenLayers = Array.from(document.querySelectorAll('.kb-screen-layer'));
  const progressBar = document.getElementById('top-progress');
  const prevBtn = document.getElementById('slide-prev');
  const nextBtn = document.getElementById('slide-next');
  const replayBtn = document.getElementById('replay-btn');
  const themeBtn = document.getElementById('theme-toggle');
  const themeLabel = document.getElementById('theme-toggle-label');
  const phoneStatusBar = document.getElementById('phone-status-bar');

  const totalSlides = slides.length;
  let current = 0;
  let navLocked = false;

  /* Enable unified slide mode across ALL screen sizes */
  body.classList.add('slide-mode');

  /* 1. Light (White Default) / Dark Theme Toggle */
  function applyTheme(isDark) {
    html.classList.toggle('dark', isDark);
    if (themeBtn) {
      themeBtn.setAttribute('aria-pressed', String(isDark));
    }
    if (themeLabel) {
      themeLabel.textContent = isDark ? 'Light theme' : 'Dark theme';
    }
    try {
      localStorage.setItem('kuberly-theme', isDark ? 'dark' : 'light');
    } catch (e) {
      // Ignore storage errors
    }
  }

  let initialDark = false;
  try {
    if (localStorage.getItem('kuberly-theme') === 'dark') initialDark = true;
  } catch (e) {
    initialDark = false;
  }
  applyTheme(initialDark);

  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      applyTheme(!html.classList.contains('dark'));
    });
  }

  /* 2. Slide State Updater */
  function updateSlide(index) {
    if (index < 0) index = 0;
    if (index >= totalSlides) index = totalSlides - 1;
    current = index;

    slides.forEach(function (slide, idx) {
      const active = idx === current;
      slide.classList.toggle('is-active', active);
      slide.setAttribute('aria-hidden', String(!active));
    });

    ticks.forEach(function (tick, idx) {
      tick.setAttribute('aria-current', idx === current ? 'true' : 'false');
    });

    if (progressBar) {
      const pct = totalSlides > 1 ? (current / (totalSlides - 1)) * 100 : 0;
      progressBar.style.width = pct + '%';
    }

    if (phoneStage) {
      if (current === 0) {
        phoneStage.setAttribute('data-pos', 'peek');
      } else if (current === totalSlides - 1) {
        phoneStage.setAttribute('data-pos', 'hidden');
      } else {
        phoneStage.setAttribute('data-pos', 'center');
      }
    }

    // Hide header while the center phone animation is active (Slides 1 to totalSlides - 2)
    const phoneAnimActive = current > 0 && current < totalSlides - 1;
    body.classList.toggle('phone-anim-active', phoneAnimActive);
    if (phoneAnimActive) {
      const mobMenu = document.getElementById('mobile-menu');
      const mobBtn = document.getElementById('mobile-menu-button');
      if (mobMenu && !mobMenu.classList.contains('hidden')) {
        mobMenu.classList.add('hidden');
        if (mobBtn) mobBtn.setAttribute('aria-expanded', 'false');
      }
    }

    if (phoneStatusBar) {
      phoneStatusBar.style.color = current === 0 ? '#FFFFFF' : '';
    }

    screenLayers.forEach(function (layer, idx) {
      layer.classList.toggle('is-active', idx === current);
    });

    if (prevBtn) prevBtn.disabled = current === 0;
    if (nextBtn) nextBtn.disabled = current === totalSlides - 1;
  }

  function stepSlide(delta) {
    if (navLocked) return;
    const target = current + delta;
    if (target < 0 || target >= totalSlides) return;
    navLocked = true;
    updateSlide(target);
    window.setTimeout(function () {
      navLocked = false;
    }, 560);
  }

  updateSlide(0);

  /* 3. Mouse Wheel / Trackpad Navigation */
  window.addEventListener(
    'wheel',
    function (event) {
      if (Math.abs(event.deltaY) < 18) return;
      event.preventDefault();
      stepSlide(event.deltaY > 0 ? 1 : -1);
    },
    { passive: false }
  );

  /* 4. Touch Swipe Up / Down Navigation (Mobile & Tablet) */
  let touchStartY = 0;
  let touchStartX = 0;
  let touchTracking = false;

  window.addEventListener(
    'touchstart',
    function (event) {
      if (event.touches.length !== 1) return;
      touchStartY = event.touches[0].clientY;
      touchStartX = event.touches[0].clientX;
      touchTracking = true;
    },
    { passive: true }
  );

  window.addEventListener(
    'touchend',
    function (event) {
      if (!touchTracking || event.changedTouches.length !== 1) return;
      touchTracking = false;
      const deltaY = touchStartY - event.changedTouches[0].clientY;
      const deltaX = Math.abs(touchStartX - event.changedTouches[0].clientX);
      if (Math.abs(deltaY) > 36 && Math.abs(deltaY) > deltaX) {
        stepSlide(deltaY > 0 ? 1 : -1);
      }
    },
    { passive: true }
  );

  /* 5. Keyboard Navigation */
  window.addEventListener('keydown', function (event) {
    if (event.target && /INPUT|TEXTAREA|SELECT/.test(event.target.tagName)) return;

    if (event.key === 'ArrowDown' || event.key === 'PageDown' || event.key === ' ') {
      event.preventDefault();
      updateSlide(current + 1);
    } else if (event.key === 'ArrowUp' || event.key === 'PageUp') {
      event.preventDefault();
      updateSlide(current - 1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      updateSlide(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      updateSlide(totalSlides - 1);
    }
  });

  /* 6. Rail Ticks, Arrow Controls & Replay */
  ticks.forEach(function (tick, idx) {
    tick.addEventListener('click', function () {
      updateSlide(idx);
    });
  });

  if (prevBtn) {
    prevBtn.addEventListener('click', function () {
      updateSlide(current - 1);
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', function () {
      updateSlide(current + 1);
    });
  }

  if (replayBtn) {
    replayBtn.addEventListener('click', function () {
      updateSlide(0);
    });
  }
})();
